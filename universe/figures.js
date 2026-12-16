// Interactive plates on the home page. All coordinates are in a 520 × 420 viewport.
const { PI, cos, sin, abs, sqrt, cosh, sinh, hypot } = Math
const tau = PI * 2
const origin = [260, 210]
const radius = 163
const scale = (v, s) => v.map(x => s * x)
const add = (a, b) => a.map((x, i) => x + b[i])
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
const unit = v => scale(v, 1 / hypot(...v))
const circle = a => [cos(a), sin(a)]
const sphere = (u, v) => [cos(u) * cos(v), sin(v), sin(u) * cos(v)]
const sample = (n, f) => Array.from({ length:n + 1 }, (_, i) => f(i / n))

const models = [
  ['Geodesic on a sphere|球面测地线|球面上の測地線', 'd(p, q) = arccos ⟨p, q⟩', 'geometry', 'geodesic'],
  ['Catenoid|悬链面|カテノイド', 'r(z) = a cosh(z/a)', 'minimal-surfaces', 'curvature'],
  ['Convex body & support line|凸体与支撑线|凸体と支持直線', 'h<sub>K</sub>(u) = max { ⟨x, u⟩ ∣ x ∈ K }', 'convex-geometry', 'support-function'],
  ['Convex Kakeya cover|凸 Kakeya 覆盖|凸掛谷被覆', '|p − q| = 1', 'convex-kakeya', 'convex-kakeya'],
  ['Function on the sphere|球面函数|球面上の関数', 'f(x, y, z) = xy', 'sphere-poisson', 'laplace-beltrami'],
  ['Spherical harmonic|球谐函数|球面調和関数', 'Re Y₂² ∝ x² − y²', 'spectral-geometry', 'eigenvalue']
]

function draw(ctx, index, angle, tilt, dark) {
  const blue = dark ? '#95b4cf' : '#405e72'
  const gold = dark ? '#e6c68d' : '#906833'
  const white = dark ? '#fff1d0' : '#664614'
  const cyan = dark ? '#c6e6ff' : '#28526a'
  const bg = dark ? '#050910' : '#f5f2eb'
  ctx.clearRect(0, 0, 520, 420)
  ctx.lineJoin = ctx.lineCap = 'round'

  function line(points, color, alpha = 1, width = 1, dash = []) {
    ctx.globalAlpha = alpha
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.setLineDash(dash)
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.stroke()
  }
  function disk([x, y], r, color, alpha = 1) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fill()
  }
  function glow([x, y], r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color + '00')
    disk([x, y], r, g, alpha)
  }
  function label(p, text, offset = [8, -10], color = gold) {
    ctx.globalAlpha = 1
    ctx.fillStyle = color
    ctx.font = 'italic 19px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, p[0] + offset[0], p[1] + offset[1])
  }
  function pin(p, text, offset) {
    glow(p, 16, gold, .55)
    disk(p, 5, bg)
    disk(p, 3.5, white)
    if (text) label(p, text, offset)
  }

  // Orthographic camera. Depth is positive towards the viewer.
  const yaw = .15 + angle
  const pitch = .34 + tilt
  const roll = index === 1 ? -.21 : .35
  const cr = cos(roll), sr = sin(roll), cp = cos(pitch), sp = sin(pitch)
  const cy = cos(yaw), sy = sin(yaw)
  function project([x, y, z], r = radius) {
    const a = x * cy - z * sy, c = x * sy + z * cy
    const b = y * cp - c * sp
    return [260 + r * (a * cr - b * sr), 210 - r * (a * sr + b * cr), y * sp + c * cp]
  }
  function wire(points, color = blue, opacity = .64, width = .85, depth = p => p[2]) {
    let start = 0, front = depth(points[0]) >= 0
    for (let i = 1; i < points.length; i++) {
      if ((depth(points[i]) >= 0) !== front || i === points.length - 1) {
        line(points.slice(start, i + 1), color, opacity * (front ? 1 : .27), width)
        front = !front
        start = i
      }
    }
  }
  function dial(r, count = 96) {
    line(sample(200, t => add(origin, scale(circle(t * tau), r))), blue, .21, .65)
    for (let i = 0; i < count; i++) {
      const u = circle(tau * i / count)
      const major = i % 8 === 0
      line([r, r + (major ? 6 : 2.5)].map(v => add(origin, scale(u, v))), blue, major ? .6 : .34, .85)
    }
  }
  function globe(field) {
    const edge = ctx.createRadialGradient(239, 183, 5, ...origin, radius)
    edge.addColorStop(0, blue + '20')
    edge.addColorStop(.75, blue + '08')
    edge.addColorStop(.98, blue + '2a')
    edge.addColorStop(1, blue + '18')
    disk(origin, radius, edge)
    dial(179)
    const pole = z => project([0, z, 0])
    line([pole(-1.32), pole(1.32)], blue, .64, .8, [6, 4, 1, 4])
    for (const z of [-1, 1]) disk(pole(z), 2.2, cyan, .95)
    label(pole(1.25), 'S²', [16, -7], cyan)
    if (!field) wire(sample(180, t => project(sphere(t * tau, 0), 225)), gold, .67, .95)
    for (let i = 0; i < 24; i++) {
      wire(sample(64, t => project(sphere(i * PI / 12, PI * (t - .5)))), blue, field ? .31 : .72)
    }
    for (let j = -5; j <= 5; j++) {
      wire(sample(128, t => project(sphere(t * tau, j * PI / 12))), j ? blue : cyan,
        field ? .31 : j ? .68 : .9, j ? .85 : 1.15)
    }
    line(sample(192, t => add(origin, scale(circle(t * tau), radius))), cyan, .86, 1.1)

    if (field) {
      // Level sets xy = c on S². Rotate to (x ± y)/√2 to solve for the two branches.
      for (let i = 1; i <= 11; i++) {
        const c = i / 12
        for (const sign of [-1, 1]) for (const branch of [-1, 1]) {
          const points = sample(96, t => {
            const b = sqrt((1 - c) / 2) * cos(t * tau), a = branch * sqrt(c + b * b)
            return project([(a + b) / sqrt(2), sign * (a - b) / sqrt(2), sqrt(1 - c) * sin(t * tau)])
          })
          wire(points, sign > 0 ? gold : cyan, .9, 1.25)
        }
      }
      return
    }
    // Shorter great-circle arc p → q and its central angle.
    const p = unit([-.91, .065, .4]), q = unit([.57, .69, .46])
    const theta = Math.acos(dot(p, q))
    const arc = (t, r = radius) => project(scale(add(scale(p, sin(theta * (1 - t))), scale(q, sin(theta * t))), 1 / sin(theta)), r)
    line([arc(0), origin, arc(1)], gold, .79, 1, [4, 4])
    line(sample(48, t => arc(t, 29)), gold, .86, 1.2)
    disk(origin, 2.4, gold)
    label(origin, 'O', [10, 14], cyan)
    const path = sample(112, t => arc(t))
    line(path, gold, .13, 8)
    line(path, gold, .36, 4.3)
    line(path, gold, 1, 2.5)
    line(path, white, 1, 1)
    pin(arc(0), 'p', [-16, 10])
    pin(arc(1), 'q', [12, -14])
  }

  function catenoid() {
    const surface = (u, z) => {
      const p = project([cos(u) * cosh(z), z, sin(u) * cosh(z)], 90)
      // Front-facing normals of r = cosh z.
      p[2] = cp * sin(u + yaw) - sp * sinh(z)
      return p
    }
    line([project([0, -1.25, 0]), project([0, 1.25, 0])], blue, .7, .9, [6, 4])
    for (let i = 0; i < 40; i++) wire(sample(56, t => surface(i * tau / 40, 2.4 * t - 1.2)))
    for (let j = -10; j <= 10; j++) {
      const ring = sample(128, t => surface(t * tau, j * .12))
      if (abs(j) === 10) line(ring, gold, .95, 1.7)
      else wire(ring, j ? blue : cyan, j ? .72 : 1, j ? .9 : 1.35)
    }
    const p = surface(-.4, 0)
    line([origin, p], gold, .93, 1.2)
    pin(p)
    label(scale(add(p, origin), .5), 'a', [0, -12])
  }

  function support() {
    // h+h″ > 0, so h n + h′ t traces the boundary of a strictly convex body.
    const h = t => 1 + .105 * cos(3 * t - .82) + .035 * cos(2 * t)
    const dh = t => -.315 * sin(3 * t - .82) - .07 * sin(2 * t)
    const normal = t => [cos(t), -sin(t)]
    const boundary = t => add(origin, add(scale(normal(t), 137 * h(t)), scale(normal(t + PI / 2), 137 * dh(t))))
    dial(183)
    for (let j = 0; j < 64; j++) {
      const a = j * tau / 64, p = boundary(a), v = normal(a + PI / 2)
      line([-85, 85].map(d => add(p, scale(v, d))), blue, .32, .9)
    }
    line(sample(200, t => boundary(t * tau)), cyan, .9, 1.65)
    const t = .92 + angle, u = normal(t), v = normal(t + PI / 2)
    const p = boundary(t), foot = add(origin, scale(u, h(t) * 137))
    line([-128, 128].map(d => add(foot, scale(v, d))), gold, .93, 1.65)
    line([origin, foot], gold, .95, 1.2, [5, 4])
    line([origin, p], blue, .85)
    const a = add(foot, scale(u, -10)), b = scale(v, dh(t) > 0 ? -10 : 10)
    line([a, add(a, b), add(foot, b)], gold)
    disk(origin, 2.5, cyan)
    label(origin, 'O', [-12, 12], cyan)
    label(origin, 'K', [-55, -44], cyan)
    label(foot, 'u', scale(u, 17))
    pin(p)
  }

  function kakeya() {
    const V = [[0, 2 / 3], [-1 / sqrt(3), -1 / 3], [1 / sqrt(3), -1 / 3]]
    const plot = ([x, y]) => [260 + 337 * x, 266 - 337 * y]
    // In a triangle of altitude one, barycentric coordinates are distances to the sides.
    function segment(t) {
      const v = circle(t)
      const w = V.map(p => .75 * abs(dot(p, v)))
      const spare = (1 - w[0] - w[1] - w[2]) / 3
      const m = V.reduce((s, p, i) => add(s, scale(p, w[i] + spare)), [0, 0])
      return [-.5, .5].map(d => plot(add(m, scale(v, d))))
    }
    for (let i = 0; i < 90; i++) line(segment(PI * i / 90), blue, .46, .85)
    line([...V, V[0]].map(plot), cyan, .88, 1.45)
    const ends = segment(angle + .55)
    line(ends, gold, .2, 7)
    line(ends, gold, 1, 2.5)
    pin(ends[0], 'p', [-13, 10])
    pin(ends[1], 'q', [12, -12])
  }

  function harmonic() {
    // Plot |Re Y₂²| as a radial surface, shading the two signs separately.
    const cells = []
    for (let i = 0; i < 4; i++) {
      const mesh = sample(20, s => sample(24, t => {
        const u = PI * (.5 * i + .5 * s - .25), v = PI * (t - .5)
        const p = [cos(u) * cos(v), sin(u) * cos(v), sin(v)]
        return project(p, 193 * abs(p[0] ** 2 - p[1] ** 2))
      }))
      for (let j = 1; j < mesh.length; j++) for (let k = 1; k < mesh[j].length; k++) {
        const a = mesh[j - 1], b = mesh[j]
        const quad = [a[k - 1], b[k - 1], b[k], a[k], a[k - 1]]
        cells.push({ quad, color:i % 2 ? blue : gold, depth:a[k - 1][2] + b[k][2] })
      }
    }
    dial(190)
    cells.sort((a, b) => a.depth - b.depth)
    for (const { quad, color } of cells) {
      line(quad, color, .64, .95)
      ctx.fillStyle = bg
      ctx.globalAlpha = 1
      ctx.fill()
      ctx.fillStyle = color
      ctx.globalAlpha = .12
      ctx.fill()
    }
  }
  ;[() => globe(false), catenoid, support, kakeya, () => globe(true), harmonic][index]()
}

function mount(figure) {
  const icon = path => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'
  figure.innerHTML = '<canvas width="520" height="420" role="img" tabindex="0"></canvas>' +
    '<figcaption><button type="button" class="plate-prev">' + icon('M21 12H3m6-6-6 6 6 6') + '</button>' +
    '<div class="plate-desc" aria-live="polite" aria-atomic="true"><div><small></small><a class="plate-name"></a></div><i></i></div>' +
    '<button type="button" class="plate-next">' + icon('M3 12h18m-6-6 6 6-6 6') + '</button>' +
    '<button type="button" class="plate-cycle" aria-pressed="false"><span></span><span class="plate-switch" aria-hidden="true"></span></button></figcaption>' +
    '<button type="button" class="plate-play"></button>' +
    '<a class="plate-star">' + icon('M12 2C11 10 10 11 2 12C10 13 11 14 12 22C13 14 14 13 22 12C14 11 13 10 12 2ZM19 2v5m-2.5-2.5h5') + '</a>'
  const get = s => figure.querySelector(s)
  const canvas = get('canvas'), ctx = canvas.getContext('2d')
  const cycle = get('.plate-cycle')
  const cycleSeconds = 12
  let cycling = false, cycleTimer
  const root = document.documentElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !motion.matches, visible = false
  let index = 0, angle = 0, tilt = 0, phase = 0, drag = null, frame = 0, last = 0, waitUntil = 0
  const tr = s => s.split('|')[({ en:0, zh:1, ja:2 })[root.dataset.lang] ?? 0]
  function describe(el, text) {
    el.title = tr(text)
    el.setAttribute('aria-label', el.title)
  }
  function translate() {
    const [title, formula, anchor, node] = models[index]
    get('small').textContent = 'FIG. 0' + (index + 1)
    get('.plate-name').textContent = tr(title)
    get('.plate-name').href = 'research.html?lang=' + (root.dataset.lang || 'en') + '#' + anchor
    get('i').innerHTML = formula
    get('.plate-star').href = '#star=' + node
    get('.plate-play').innerHTML = icon(playing ? 'M9 5v14M15 5v14' : 'M7 5l12 7L7 19Z')
    describe(get('.plate-play'), playing ? 'Pause rotation|暂停旋转|回転を停止' : 'Rotate|自动旋转|自動回転')
    describe(get('.plate-prev'), 'Previous figure|上一个模型|前の図')
    describe(get('.plate-next'), 'Next figure|下一个模型|次の図')
    cycle.firstElementChild.textContent = tr('Slideshow|自动轮播|自動切替') + ' · ' + cycleSeconds + tr(' s| 秒| 秒')
    describe(get('.plate-star'), 'Locate in the atlas|在星图中定位|星図で見る')
    describe(canvas, title.split('|').map((s, i) => s + [' · Drag or use arrow keys to rotate',' · 拖动或按方向键旋转',' · ドラッグまたは矢印キーで回転'][i]).join('|'))
  }
  function redraw() {
    // Keep the geodesic on the near side during automatic rotation.
    const yaw = index ? angle : angle + .32 * sin(phase) + .1 * (cos(phase) - 1)
    draw(ctx, index, yaw, tilt, root.dataset.theme === 'dark')
  }
  function size() {
    const w = Math.round(canvas.clientWidth * Math.min(2.5, devicePixelRatio))
    if (!w) return
    canvas.width = w
    canvas.height = Math.round(w * 420 / 520)
    ctx.setTransform(w / 520, 0, 0, w / 520, 0, 0)
    redraw()
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now < waitUntil || now - last < 32) return
    const elapsed = Math.min(55, now - last)
    if (index) angle += elapsed * [0, .00012, .00019, .00022, .00011, .00013][index]
    else phase -= elapsed * .00018
    last = now
    redraw()
  }
  function sync() {
    cancelAnimationFrame(frame)
    clearTimeout(cycleTimer)
    if (!visible || document.hidden || drag) return
    if (playing) frame = requestAnimationFrame(tick)
    if (cycling) cycleTimer = setTimeout(() => {
      change(1)
      sync()
    }, cycleSeconds * 1000)
  }
  function setCycling(on) {
    if (cycling === on) return
    cycling = on
    cycle.setAttribute('aria-pressed', String(on))
    get('.plate-desc').setAttribute('aria-live', on ? 'off' : 'polite')
    sync()
  }
  function change(step) {
    index = (index + step + models.length) % models.length
    angle = tilt = phase = 0
    translate()
    redraw()
  }
  // Keep a manually selected or rotated figure on screen until explicitly restarted.
  cycle.onclick = () => setCycling(!cycling)
  figure.addEventListener('focusin', e => {
    if (e.target.matches('canvas, .plate-star, .plate-name')) setCycling(false)
  })
  get('.plate-prev').onclick = () => { setCycling(false); change(-1) }
  get('.plate-next').onclick = () => { setCycling(false); change(1) }
  get('.plate-play').onclick = () => { playing = !playing; translate(); sync() }
  function rotate(dx, dy) {
    angle -= dx
    if (index === 2 || index === 3) angle += dy
    else tilt = Math.max(-1.28, Math.min(1.15, tilt + dy))
    redraw()
  }
  canvas.onkeydown = e => {
    const step = { ArrowLeft:[-.1, 0], ArrowRight:[.1, 0], ArrowUp:[0, -.1], ArrowDown:[0, .1] }[e.key]
    if (step) { e.preventDefault(); setCycling(false); rotate(...step) }
  }
  canvas.onpointerdown = e => {
    if (e.button || drag) return
    drag = e
    setCycling(false)
    canvas.setPointerCapture(e.pointerId)
    sync()
  }
  canvas.onpointermove = e => {
    if (e.pointerId !== drag?.pointerId) return
    const k = 4 / canvas.clientWidth
    rotate((e.clientX - drag.clientX) * k, (e.clientY - drag.clientY) * k)
    drag = e
  }
  canvas.onlostpointercapture = () => { drag = null; sync() }
  motion.addEventListener('change', () => {
    playing = !motion.matches
    if (motion.matches) setCycling(false)
    translate()
    sync()
  })
  document.addEventListener('site:language', translate)
  document.addEventListener('visibilitychange', sync)
  new MutationObserver(redraw).observe(root, { attributes:true, attributeFilter:['data-theme'] })
  new ResizeObserver(size).observe(canvas)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(figure)
  window.addEventListener('atlas:arrival', e => {
    if (motion.matches) return
    const delay = e.detail?.delay ?? 650
    waitUntil = performance.now() + delay + 600
    change(-index)
    canvas.animate([{ opacity:0 }, { opacity:1 }], { duration:600, delay, fill:'backwards', easing:'ease-out' })
  })
  translate()
  size()
}

const figure = document.getElementById('math-figure')
if (figure) mount(figure)
