// Plane coordinates have y pointing up. Only the SVG projection flips the axis.
const DEG = Math.PI / 180;
const EPS = 1e-9;
const LIMIT_X = 1.16, LIMIT_Y = .83;
let experiment;
const recentResults = new Map();
const roundedPoints = points => points.map(([x, y]) => [+x.toFixed(6), +y.toFixed(6)]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const lerp = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const px = ([x, y]) => [300 + 220 * x, 220 - 220 * y];

function preset(id) {
  const h = 1.14;
  if (id === 'square') return [[-.55, -.55], [.55, -.55], [.55, .55], [-.55, .55]];
  if (id === 'hexagon') return Array.from({length: 6}, (_, i) =>
    [.64 * Math.cos(i * Math.PI / 3), .64 * Math.sin(i * Math.PI / 3)]);
  if (id === 'pentagon') return [[-.8, -.4], [.29, -.61], [.77, .08], [.15, .54], [-.54, .47]];
  return [[-h / Math.sqrt(3), -h / 2], [h / Math.sqrt(3), -h / 2], [0, h / 2]];
}

// K contains a translate of the segment in direction d iff d belongs to K-K.
// K-K contains the unit disk iff every support width of K is at least one.
// For a polygon the sides of K-K are parallel to sides of K.
function measure(points) {
  let width = Infinity, angle, normal, lower, upper, area = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length], [x, y] = sub(q, p);
    area += cross(p, q) / 2;
    const length = Math.hypot(x, y), n = [-y / length, x / length];
    const values = points.map(v => dot(v, n));
    const min = Math.min(...values), max = Math.max(...values);
    if (max - min < width - 1e-13) {
      width = max - min;
      angle = (Math.atan2(n[1], n[0]) / DEG + 180) % 180;
      normal = n;
      lower = min;
      upper = max;
    }
  });
  return {area, width, angle, normal, lower, upper};
}

// Chord lengths vary linearly between the projected vertex heights. Find
// the whole interval admitting a unit chord and use its middle for the needle.
function needle(points, angle) {
  const c = Math.cos(angle * DEG), s = Math.sin(angle * DEG);
  const rotated = points.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  function slice(y) {
    let left = Infinity, right = -Infinity;
    for (let i = 0; i < rotated.length; i++) {
      const [x0, y0] = rotated[i], [x1, y1] = rotated[(i + 1) % rotated.length];
      if (Math.abs(y - y0) < 1e-12) {
        left = Math.min(left, x0);
        right = Math.max(right, x0);
      }
      if ((y - y0) * (y - y1) < 0) {
        const x = x0 + (x1 - x0) * (y - y0) / (y1 - y0);
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
    return {y, length: right - left, mid: (right + left) / 2};
  }
  const slices = rotated.map(p => slice(p[1])).sort((a, b) => a.y - b.y);
  const longest = Math.max(...slices.map(v => v.length));
  const required = Math.min(1, longest);
  const heights = [];
  slices.forEach((a, i) => {
    const b = slices[i + 1];
    if (a.length >= required - 1e-12) heights.push(a.y);
    if (b && (a.length - required) * (b.length - required) < 0)
      heights.push(a.y + (b.y - a.y) * (required - a.length) / (b.length - a.length));
  });
  const y = (Math.min(...heights) + Math.max(...heights)) / 2;
  const {mid} = slice(y);
  const at = t => [(mid + t) * c - y * s, (mid + t) * s + y * c];
  return {start: at(-.5), end: at(.5), longest};
}

function bounds(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const left = Math.min(...xs), bottom = Math.min(...ys);
  const w = Math.max(...xs) - left, h = Math.max(...ys) - bottom;
  return {x: left + w / 2, y: bottom + h / 2, w, h};
}

function resize(points, factor) {
  const {x, y, w, h} = bounds(points);
  const mx = Math.max(0, LIMIT_X - w * factor / 2), my = Math.max(0, LIMIT_Y - h * factor / 2);
  return points.map(([u, v]) => [clamp(x, -mx, mx) + (u - x) * factor, clamp(y, -my, my) + (v - y) * factor]);
}

function moveVertex(points, index, target) {
  // Keep each vertex strictly inside the left half-planes of all nonincident
  // edges. Clipping the drag here preserves vertex identity and convexity.
  const destination = [clamp(target[0], -LIMIT_X, LIMIT_X), clamp(target[1], -LIMIT_Y, LIMIT_Y)];
  function attempt(fraction) {
    const copy = points.slice();
    copy[index] = lerp(points[index], destination, fraction);
    return copy;
  }
  const valid = arr => {
    const {width} = measure(arr);
    if (width < .2 - 1e-12) return false;
    // Relative clearances survive any subsequent uniform scaling.
    return arr.every((a, i) => {
      const j = (i + 1) % arr.length, dir = sub(arr[j], a);
      return Math.hypot(...dir) >= .13 * width - 1e-12 &&
        arr.every((p, k) => k === i || k === j || cross(dir, sub(p, a)) >= .025 * width * width - 1e-12);
    });
  };
  if (valid(attempt(1))) return attempt(1);
  let lo = 0, hi = 1;
  for (let i = 0; i < 28; ++i) {
    const t = (lo + hi) / 2;
    if (valid(attempt(t))) lo = t;
    else hi = t;
  }
  return attempt(lo);
}

export function mount(root, lang) {
  const t = (zh, en, ja) => ({zh, en, ja})[lang] || en;
  const shapes = {
    triangle: t('等边三角形', 'Equilateral triangle', '正三角形'),
    square: t('正方形', 'Square', '正方形'),
    pentagon: t('不规则五边形', 'Irregular pentagon', '不等辺五角形'),
    hexagon: t('正六边形', 'Regular hexagon', '正六角形')
  };
  const vertex = t('顶点', 'Vertex', '頂点');
  const start = t('自动转动', 'Rotate', '自動回転'), stop = t('暂停', 'Pause', '一時停止');
  const dragHelp = t('拖动顶点改变形状，或选中顶点后用方向键微调。',
    'Drag a vertex or focus it and use the arrow keys to move it.',
    '頂点をドラッグするか、頂点を選択して矢印キーで微調整できます。');
  const choose = t('初始图形', 'Start with', '初期図形');
  const angleTitle = t('线段方向', 'Direction', '線分の方向');
  const widthTitle = t('最小宽度', 'Minimum width', '最小幅');
  const goal = t('两条虚线之间的距离是最小宽度。只要它不小于 1，所有方向就都能放下。',
    'The dashed lines show the minimum width. Keep it at least 1 to fit every direction.',
    '破線の間隔が最小幅です。これが 1 以上なら、どの向きにも線分が入ります。');
  root.innerHTML = `
    <div class="kg-page">
      <div class="kg-layout">
        <div class="kg-plate lab-panel">
          <div class="kg-head lab-row">
            <label class="kg-presets"><span class="lab-label">${choose}</span>
              <select class="kg-shape lab-select" aria-label="${choose}">${Object.entries(shapes).map(([key, title]) =>
                `<option value="${key}">${title}</option>`).join('')}</select>
            </label>
            <button class="kg-reset lab-btn" type="button">${t('重置', 'Reset', 'リセット')}</button>
          </div>
          <svg class="kg-sketch" viewBox="0 0 600 440" role="group" aria-label="${dragHelp}">
            <defs>
              <pattern id="kg-grid" width="55" height="55" patternUnits="userSpaceOnUse" x="25">
                <path d="M55 0H0V55" fill="none" stroke="var(--lab-grid)" stroke-width="2"/>
              </pattern>
              <linearGradient id="kg-tint" x1="0" y1="0" x2=".75" y2="1">
                <stop stop-color="var(--lab-ink)" stop-opacity=".24"/>
                <stop offset="1" stop-color="var(--lab-ink)" stop-opacity=".045"/>
              </linearGradient>
            </defs>
            <rect width="600" height="440" fill="url(#kg-grid)"/>
            <path class="kg-guides"/>
            <polygon class="kg-outline" fill="url(#kg-tint)"/>
            <g class="kg-stick">
              <path class="kg-stick-shadow"/>
              <path class="kg-segment"/>
              <circle class="kg-start" r="5"/>
              <circle class="kg-end" r="5"/>
            </g>
            <g class="kg-vertices"></g>
            <g class="kg-scale" aria-hidden="true">
              <path d="M25 411v8m0-4h55m0-4v8"/>
              <text x="91" y="420">0.25</text>
            </g>
          </svg>
          <p class="kg-instructions lab-hint">${dragHelp}</p>
        </div>
        <div class="kg-controls lab-panel">
          <div>
            <p class="kg-goal">${goal}</p>
            <p class="kg-outcome" role="status"></p>
            <dl class="kg-results">
              <div><dt>${t('当前面积', 'Area', '面積')}</dt><dd class="kg-area"></dd></div>
              <div><dt>${t('本次最佳面积', 'Best this session', '今回の最小面積')}</dt><dd class="kg-best">—</dd></div>
            </dl>
          </div>
          <div class="kg-section">
            <label class="kg-control">
              <span class="kg-key"><span class="lab-label">${widthTitle}</span><span class="kg-width-value"></span></span>
              <input class="kg-width" type="range" step="0.001" aria-label="${widthTitle}"/>
            </label>
            <div class="kg-tools">
              <span class="kg-resize-help lab-hint"></span>
              <button class="kg-unit lab-btn" type="button">${t('宽度设为 1', 'Set width to 1', '幅を 1 にする')}</button>
            </div>
          </div>
          <div class="kg-section">
            <label class="kg-control">
              <span class="kg-key"><span class="lab-label">${angleTitle}</span><span class="kg-angle-value"></span></span>
              <input class="kg-angle" type="range" min="0" max="180" step="0.1" aria-label="${angleTitle}"/>
            </label>
            <div class="lab-row">
              <button class="kg-rotate lab-btn primary" type="button">${start}</button>
              <button class="kg-tight lab-btn" type="button">${t('转到最窄方向', 'Narrowest direction', '最も狭い向きへ')}</button>
            </div>
            <p class="kg-current lab-hint"></p>
          </div>
        </div>
      </div>
      <details class="kg-proof">
        <summary>${t('为什么检查最小宽度就够了？', 'Why does minimum width decide the challenge?', 'なぜ最小幅だけで判定できるのか？')}</summary>
        <p>${t(
          '两条虚线是夹住图形的最窄一对平行支撑线。对凸多边形 K，能放下方向为 u 的单位线段，等价于单位向量 u 能写成 K 中两点之差。所有这样的差组成凸多边形 K − K。它包含整个单位圆盘，恰好等价于 K 在每个方向的投影宽度都至少为 1。',
          'The dashed lines are the closest parallel lines enclosing the polygon. A unit segment in direction u fits in a convex polygon K precisely when u is the difference of two points of K. All point differences form the convex polygon K − K. It contains the unit disk exactly when every projection of K has width at least 1.',
          '破線は図形を挟む平行な支持線のうち、間隔が最も狭い一組です。凸多角形 K に方向 u の単位線分が入るのは、単位ベクトル u が K の 2 点の差で表せるときです。すべての差からなる凸多角形 K − K が単位円板を含むことと、K のどの方向への射影の幅も 1 以上であることは同値です。')}</p>
        <p>${t(
          'K − K 的每条边都与 K 的某条边平行，因此只需检查原多边形各边的法向。判定使用未四舍五入的数据，容差为 10⁻⁹。每个方向可以单独平移线段，判定不要求连续转动。',
          'Every side of K − K is parallel to a side of K, so we only need the normals of the original sides. The test uses unrounded values with a tolerance of 10⁻⁹. Each direction allows a separate translation. A continuous motion is not required.',
          'K − K の各辺は K のいずれかの辺と平行なので、元の多角形の各辺の法線方向を調べれば十分です。判定は丸める前の値で行い、許容誤差は 10⁻⁹ です。方向ごとに平行移動を選べます。連続的に動かせることは要求しません。')}</p>
      </details>
    </div>`;

  const el = name => root.querySelector('.kg-' + name);
  const svg = el('sketch'), shape = el('shape'), handles = el('vertices');
  const size = el('width'), angle = el('angle'), play = el('rotate'), unit = el('unit');
  const ctrl = new AbortController();
  const on = (target, name, fn) => target.addEventListener(name, fn, {signal: ctrl.signal});
  let points, info, theta, frame = null, drag = null, best = Infinity;
  // Track edits separately from drawing. Rotation, presets and remounts also
  // redraw the polygon, but none of them count as a visitor's attempt.
  let editOrigin, reportTimer;
  function finishEdit(send = true) {
    clearTimeout(reportTimer);
    const before = editOrigin;
    editOrigin = undefined;
    if (!send || !before || info.width < 1 - EPS) return;
    const vertices = roundedPoints(points), key = JSON.stringify(vertices);
    if (key === before) return;
    const now = performance.now();
    for (const [id, time] of recentResults) {
      if (now - time >= 5000) recentResults.delete(id);
    }
    if (recentResults.has(key)) return;
    recentResults.set(key, now);
    root.dispatchEvent(new CustomEvent('lab:result', {
      bubbles: true, detail: {kind: 'kakeya', points: vertices}
    }));
  }
  function editShape(next, immediate = false) {
    editOrigin ??= JSON.stringify(roundedPoints(points));
    clearTimeout(reportTimer);
    points = next;
    drawShape();
    if (drag) {
      drag.edited = true;
      return;
    }
    if (immediate) finishEdit();
    else reportTimer = setTimeout(finishEdit, 800);
  }
  function drawNeedle() {
    const {start, end, longest} = needle(points, theta);
    const a = px(start), b = px(end), fits = longest >= 1 - EPS;
    // Keep the entire red needle visible even if the failed placement
    // extends past the drawing area near a corner.
    if (!fits) [600, 440].forEach((limit, i) => {
      const shift = Math.max(0, 10 - Math.min(a[i], b[i])) - Math.max(0, Math.max(a[i], b[i]) + 10 - limit);
      a[i] += shift;
      b[i] += shift;
    });
    const path = 'M' + a + 'L' + b;
    el('stick-shadow').setAttribute('d', path);
    el('segment').setAttribute('d', path);
    for (const [side, p] of [['start', a], ['end', b]]) {
      el(side).setAttribute('cx', p[0]);
      el(side).setAttribute('cy', p[1]);
    }
    el('stick').classList.toggle('kg-miss', !fits);
    el('current').classList.toggle('kg-miss', !fits);
    el('current').textContent = (fits ? t('当前方向可放下', 'Fits at this angle', 'この向きでは入ります') :
      t('当前方向放不下', 'Too long at this angle', 'この向きでは入りません')) +
      ' · ' + t('最长弦 ', 'Max chord ', '最長の弦 ') + longest.toFixed(4);
    angle.value = theta;
    el('angle-value').textContent = theta.toFixed(1) + '°';
  }
  function drawShape() {
    info = measure(points);
    const {area, width, normal, lower, upper} = info;
    const fits = width >= 1 - EPS;
    if (fits) best = Math.min(best, area);
    el('area').textContent = area.toFixed(4);
    el('best').textContent = isFinite(best) ? best.toFixed(4) : '—';
    const message = fits ? t('✓ 所有方向都能放下', '✓ Fits in every direction', '✓ 全方向で入ります') :
      t('部分方向放不下', 'Some directions do not fit', '入らない方向があります');
    if (el('outcome').textContent !== message) el('outcome').textContent = message;
    el('outcome').classList.toggle('kg-miss', !fits);
    el('outline').setAttribute('points', points.map(px).join(' '));
    const [a, b] = normal;
    el('guides').setAttribute('d', [lower, upper].map(k => {
      const at = t => px([k * a + t * b, k * b - t * a]);
      return 'M' + at(-2) + 'L' + at(2);
    }).join(' '));
    const {x, y, w, h} = bounds(points);
    points.forEach((p, i) => {
      const g = handles.children[i], label = g.querySelector('text');
      const direction = Math.atan2(y - p[1], p[0] - x);
      g.setAttribute('transform', 'translate(' + px(p) + ')');
      g.setAttribute('aria-label', vertex + ' ' + String.fromCharCode(65 + i) + ' (' +
        p[0].toFixed(3) + ', ' + p[1].toFixed(3) + ')');
      label.setAttribute('x', 24 * Math.cos(direction));
      label.setAttribute('y', 24 * Math.sin(direction));
    });
    const maximum = width * Math.min(2 * LIMIT_X / w, 2 * LIMIT_Y / h);
    size.min = .2;
    size.max = Math.floor((maximum + EPS) * 1000) / 1000;
    size.value = width;
    el('width-value').textContent = width.toFixed(4);
    unit.disabled = maximum < 1 - EPS;
    el('resize-help').textContent = unit.disabled ?
      t('图形太扁，先调整顶点', 'Too narrow. Move a vertex.', '幅が足りません。頂点を移動してください。') :
      t('等比缩放图形', 'Scale the shape', '図形の拡大・縮小');
    drawNeedle();
  }
  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    play.textContent = start;
  }
  function reset(saved) {
    finishEdit(false);
    pause();
    drag = null;
    theta = saved?.theta ?? 28;
    points = saved?.points ?? preset(shape.value);
    handles.innerHTML = points.map((_, i) =>
      `<g class="kg-handle" data-vertex="${i}" tabindex="0" role="group" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight">
         <circle class="kg-touch" r="24"/><circle class="kg-ring" r="12"/><circle class="kg-knot" r="7"/>
         <text text-anchor="middle" dominant-baseline="central">${String.fromCharCode(65 + i)}</text>
       </g>`).join('');
    drawShape();
  }
  function setWidth(width, immediate = false) {
    if (width <= 0) return;
    editShape(resize(points, width / info.width), immediate);
  }
  function pointerPoint(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [(p.x - 300) / 220, (220 - p.y) / 220];
  }
  on(shape, 'change', () => reset());
  on(el('reset'), 'click', () => reset());
  on(angle, 'input', () => { pause(); theta = angle.valueAsNumber; drawNeedle(); });
  on(size, 'input', () => setWidth(size.valueAsNumber));
  on(unit, 'click', () => setWidth(1, true));
  on(el('tight'), 'click', () => { pause(); theta = info.angle; drawNeedle(); });
  on(play, 'click', () => {
    if (frame !== null) return pause();
    play.textContent = stop;
    let prev = performance.now();
    function tick(now) {
      theta = (theta + .025 * clamp(now - prev, 0, 80)) % 180;
      prev = now;
      drawNeedle();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });
  on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
  on(handles, 'pointerdown', e => {
    const handle = e.target.closest('[data-vertex]');
    if (!handle || drag || e.button !== 0) return;
    e.preventDefault();
    const index = Number(handle.dataset.vertex);
    drag = {id: e.pointerId, index, offset: sub(pointerPoint(e), points[index])};
    handle.focus({preventScroll: true});
    handle.setPointerCapture(e.pointerId);
  });
  on(handles, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    editShape(moveVertex(points, drag.index, sub(pointerPoint(e), drag.offset)));
  });
  function endDrag(e) {
    if (drag?.id !== e.pointerId) return;
    const edited = drag.edited;
    drag = null;
    if (edited) finishEdit(e.type !== 'pointercancel');
  }
  on(handles, 'pointerup', endDrag);
  on(handles, 'lostpointercapture', endDrag);
  on(handles, 'pointercancel', endDrag);
  on(handles, 'keydown', e => {
    const shift = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key];
    if (!shift || !e.target.hasAttribute('data-vertex')) return;
    e.preventDefault();
    const i = Number(e.target.dataset.vertex);
    editShape(moveVertex(points, i, points[i].map((v, j) => v + shift[j] * (e.shiftKey ? .05 : .01))));
  });
  if (experiment) {
    best = experiment.best;
    shape.value = experiment.shape;
  }
  reset(experiment);
  return () => {
    finishEdit(document.documentElement.lang === lang);
    experiment = {points, theta, best, shape: shape.value};
    pause();
    ctrl.abort();
  };
}
