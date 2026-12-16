// Dirichlet data on [0,1]. Keep one experiment in memory across language changes.
const N = 160
const end = 4
const samples = fn => Float64Array.from({length:N+1}, (_,i) => i && i<N ? fn(i/N) : 0)
const profiles = [
  samples(x => Math.exp(-120*(x-.30)**2) - .78*Math.exp(-180*(x-.72)**2)),
  samples(x => Math.exp(-90*(x-.5)**2)),
  samples(x => 1-Math.abs(2*x-1)),
  samples(x => Math.sin(3*Math.PI*x))
]
const state = {mode:'heat', initial:profiles[0].slice(), preset:0, heat:.035, wave:.5, rate:1, time:.24}

// Eigenvectors of the second difference with fixed zero endpoints.
const modes = Array.from({length:N-1}, (_,i) => {
  const k = (i+1)*Math.PI
  return {basis:samples(x => Math.sin(k*x)), eigenvalue:-4*N*N*Math.sin(k/(2*N))**2}
})

function project(f) {
  return modes.map(({basis}) => {
    let b = 0
    for (let i=1; i<N; i++) b += f[i]*basis[i]
    return 2*b/N
  })
}

function solveHeat(coefficients, diffusionTime) {
  const y = new Float64Array(N+1)
  for (let k=0; k<modes.length; k++) {
    const {basis,eigenvalue} = modes[k]
    const amplitude = coefficients[k]*Math.exp(eigenvalue*diffusionTime)
    if (Math.abs(amplitude)<1e-14) continue
    for (let i=1; i<N; i++) y[i] += amplitude*basis[i]
  }
  return y
}

// D'Alembert solution with zero initial velocity. Odd reflection about both
// endpoints gives a 2-periodic extension of the piecewise linear profile.
function solveWave(f, travel) {
  function extended(x) {
    const r = x - 2*Math.floor(x/2)
    const p = N*(r>1 ? 2-r : r)
    const j = Math.min(N-1, Math.floor(p))
    return (r>1 ? -1 : 1)*(f[j]+(p-j)*(f[j+1]-f[j]))
  }
  return samples(x => .5*(extended(x-travel)+extended(x+travel)))
}

const words = {
  zh: {
    equation:'方程', heat:'热方程', wave:'波动方程', now:'当前', start:'初始',
    play:'播放', pause:'暂停', reset:'回到初始时刻', time:'时间', rate:'播放速度',
    profile:'初始曲线', presets:['双脉冲','高斯峰','三角波','正弦波'], clear:'清空曲线',
    draw:'在图上拖动可重画初始曲线。用 ← → 移动光标，↑ ↓ 调整高度。',
    heatParam:'热扩散率', waveParam:'波速', model:'模型与计算方法',
    bounds:'区间为 [0, 1]，两端的函数值始终为 0。初始曲线由 161 个等距点线性连接。',
    heatInfo:'沿空间方向用二阶中心差分离散，再将每个离散正弦模态按指数规律衰减。峰越尖，开始时就越容易看出扩散。',
    waveInfo:'初速度为 0。将初始曲线在两端作奇延拓，按达朗贝尔公式取左右行波的平均值。波在固定端反射时会翻转。'
  },
  en: {
    equation:'Equation', heat:'Heat', wave:'Wave', now:'Current', start:'Initial',
    play:'Play', pause:'Pause', reset:'Return to time zero', time:'Time', rate:'Playback speed',
    profile:'Initial profile', presets:['Two pulses','Gaussian','Triangle','Sine'], clear:'Clear curve',
    draw:'Drag on the graph to redraw the initial profile. Use ← → to move and ↑ ↓ to edit the height.',
    heatParam:'Thermal diffusivity', waveParam:'Wave speed', model:'Model and method',
    bounds:'Both ends of [0, 1] stay at zero. The initial profile connects 161 equally spaced samples with straight lines.',
    heatInfo:'A second-order central difference in space gives discrete sine modes that decay exponentially. Try a sharp peak to see diffusion at early times.',
    waveInfo:'Initial velocity is zero. Odd reflection at each end extends the profile. The d’Alembert formula averages its left- and right-moving copies. Watch the wave invert at each fixed end.'
  },
  ja: {
    equation:'方程式', heat:'熱方程式', wave:'波動方程式', now:'現在', start:'初期',
    play:'再生', pause:'一時停止', reset:'初期時刻に戻る', time:'時刻', rate:'再生速度',
    profile:'初期波形', presets:['二つのパルス','ガウス型','三角波','正弦波'], clear:'波形を消去',
    draw:'グラフをドラッグして初期波形を描けます。← → で移動し、↑ ↓ で高さを調整できます。',
    heatParam:'熱拡散率', waveParam:'波の速さ', model:'モデルと計算方法',
    bounds:'区間 [0, 1] の両端で値を 0 に固定します。初期波形は等間隔の 161 点を線分で結んだものです。',
    heatInfo:'空間を 2 次精度の中心差分で離散化し、各正弦モードを指数関数的に減衰させます。鋭い山ほど初期の拡散がよく見えます。',
    waveInfo:'初速度は 0 です。両端で奇関数として延長した初期波形を用い、ダランベールの公式で左右に進む波の平均を求めます。固定端で波が反転する様子を観察できます。'
  }
}

function curve(values, width, halfHeight) {
  return 'M'+Array.from(values,(v,i) =>
    (width*i/N).toFixed(2)+','+(halfHeight*(1-v)).toFixed(2)
  ).join(' ')
}

export function mount(root, lang) {
  const w = words[lang] || words.en
  root.innerHTML = `
    <div class="pde-layout">
      <div class="lab-panel pde-main">
        <div class="pde-head">
          <div class="pde-modes" role="group" aria-label="${w.equation}">
            <button type="button" data-mode="heat">${w.heat}</button>
            <button type="button" data-mode="wave">${w.wave}</button>
          </div>
          <div class="pde-formula"></div>
        </div>
        <svg class="pde-graph" role="group" tabindex="0" aria-label="${w.draw}" aria-describedby="pde-reading">
          <defs><linearGradient id="pde-fill" x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="var(--lab-ink)" stop-opacity=".29" />
            <stop offset=".5" stop-color="var(--lab-ink)" stop-opacity=".035" />
            <stop offset="1" stop-color="var(--lab-ink)" stop-opacity=".29" />
          </linearGradient></defs>
          <g transform="translate(32 16)">
            <g class="pde-grid"></g>
            <path class="pde-fill" fill="url(#pde-fill)" />
            <path class="pde-first" />
            <path class="pde-curve" />
            <g class="pde-probe"><line/><circle r="4" /></g>
          </g>
        </svg>
        <div class="pde-key">
          <span>${w.now} u(x, t)</span><span>${w.start} f(x)</span>
          <span id="pde-reading" class="pde-reading"></span>
          <span class="sr-only pde-announcement" role="status"></span>
        </div>
        <div class="pde-player">
          <button type="button" class="lab-btn primary pde-play"></button>
          <button type="button" class="lab-btn pde-reset" aria-label="${w.reset}" title="${w.reset}">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 3v5h5M3 8a7 7 0 1 1 .5 5" />
            </svg>
          </button>
          <input class="pde-time" type="range" min="0" max="${end}" step=".001" aria-label="${w.time}">
          <span class="pde-clock"></span>
        </div>
        <p class="lab-hint">${w.draw}</p>
      </div>
      <div class="lab-panel pde-controls">
        <div>
          <div class="pde-head">
            <span class="lab-label">${w.profile} f(x)</span>
            <button type="button" class="pde-clear">${w.clear}</button>
          </div>
          <div class="pde-presets" role="group" aria-label="${w.profile}">
            ${profiles.map((f,i)=>`<button type="button" data-preset="${i}">
              <svg viewBox="-2 -2 84 30" width="84" height="30" aria-hidden="true">
                <path d="M0 13H80" stroke="currentColor" opacity=".33" />
                <path d="${curve(f,80,13)}" fill="none" stroke="currentColor" stroke-width="1.7" />
              </svg>${w.presets[i]}</button>`).join('')}
          </div>
        </div>
        <div>
          <div class="pde-head">
            <label for="pde-param" class="lab-label"></label><span class="pde-value"></span>
          </div>
          <input id="pde-param" class="pde-param" type="range">
        </div>
        <label class="pde-head">
          <span class="lab-label">${w.rate}</span>
          <select class="lab-select pde-speed">
            ${[.25,.5,1,2,4].map(v=>`<option value="${v}">${v}×</option>`).join('')}
          </select>
        </label>
        <details class="pde-model">
          <summary>${w.model}</summary>
          <p class="lab-hint">${w.bounds}</p>
          <p class="lab-hint pde-method"></p>
        </details>
      </div>
    </div>`

  const get = name => root.querySelector('.pde-'+name)
  const graph = get('graph'), timer = get('time'), param = get('param'), play = get('play')
  const line = get('curve'), fill = get('fill'), probe = get('probe'), reading = get('reading')
  const clock = get('clock'), start = get('first')
  const presets = root.querySelectorAll('[data-preset]'), buttons = root.querySelectorAll('[data-mode]')
  let width, height, coefficients, current, frame, previous, dragging
  let point = Math.round(N*.30)

  function showReading() {
    const x = width*point/N, y = height*(1-current[point])
    probe.setAttribute('transform',`translate(${x} 0)`)
    probe.lastElementChild.setAttribute('cy',y)
    const value = Math.abs(current[point])<.0005 ? 0 : current[point]
    reading.textContent = `x = ${(point/N).toFixed(3)}   u = ${value.toFixed(3)}`
  }

  function render() {
    if (!width) return
    const {initial, time, mode} = state
    current = !time ? initial : mode==='wave'
      ? solveWave(initial, state.wave*time)
      : solveHeat(coefficients ??= project(initial), state.heat*time)
    const d = curve(current,width,height)
    line.setAttribute('d',d)
    fill.setAttribute('d',d+'Z')
    start.style.visibility = time ? 'visible' : 'hidden'
    clock.textContent = 't = '+time.toFixed(3)
    timer.value = time
    showReading()
  }

  function resize() {
    width = Math.max(graph.clientWidth-46,1)
    height = Math.max((graph.clientHeight-46)/2,1)
    const ticks = width<300 ? 2 : 4
    let grid = ''
    for (let i=0; i<=16; i++) {
      const x = width*i/16
      grid += `<path d="M${x} 0v${2*height}" opacity="${i%4 ? .54 : 1}"/>`
      if (!(i%(16/ticks))) grid += `<text x="${x}" y="${2*height+19}">${i/16}</text>`
    }
    for (let i=0; i<=8; i++) {
      const y = height*i/4
      grid += `<path d="M0 ${y}h${width}" opacity="${i%2 ? .54 : 1}"/>`
      if (!(i%2)) grid += `<text x="-18" y="${y+4}">${1-i/4}</text>`
    }
    get('grid').innerHTML = grid+`<path d="M0 ${height}h${width}" style="stroke:var(--border-strong)" />`
    probe.firstElementChild.setAttribute('y2',2*height)
    start.setAttribute('d',curve(state.initial,width,height))
    render()
  }

  function showMode() {
    const heat = state.mode==='heat'
    for (const b of buttons) b.setAttribute('aria-pressed',b.dataset.mode===state.mode)
    get('formula').innerHTML = heat
      ? 'u<sub>t</sub> = α u<sub>xx</sub>'
      : 'u<sub>tt</sub> = c² u<sub>xx</sub>'
    get('method').textContent = heat ? w.heatInfo : w.waveInfo
    root.querySelector('label[for="pde-param"]').textContent = heat ? w.heatParam+' α' : w.waveParam+' c'
    Object.assign(param,heat ? {min:.005,max:.1,step:.005} : {min:.25,max:2,step:.05})
    param.value = state[state.mode]
    get('value').textContent = param.value
    render()
  }

  function tick(now) {
    state.time = Math.min(end, state.time+Math.max(0,now-previous)*state.rate/4000)
    previous = now
    render()
    if (state.time>=end) playback(false)
    else frame = requestAnimationFrame(tick)
  }

  function playback(active) {
    if (!active && frame===null) return
    cancelAnimationFrame(frame)
    frame = null
    play.innerHTML = active
      ? `<span aria-hidden="true">Ⅱ</span> ${w.pause}`
      : `<span aria-hidden="true">▶</span> ${w.play}`
    if (active) {
      if (state.time>=end) state.time = 0
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  function rewind() {
    playback(false)
    state.time = 0
    render()
  }

  function edit(index=-1) {
    state.preset = index
    for (const b of presets) b.setAttribute('aria-pressed',+b.dataset.preset===index)
    coefficients = null
    start.setAttribute('d',curve(state.initial,width,height))
    rewind()
  }

  function draw(event) {
    const r = graph.getBoundingClientRect()
    const i = Math.max(1,Math.min(N-1,Math.round(N*(event.clientX-r.left-32)/width)))
    if (dragging && dragging.id===event.pointerId) {
      const v = Math.max(-1,Math.min(1,1-(event.clientY-r.top-16)/height))
      // Interpolate across fast pointer moves to keep the stroke continuous.
      const j = dragging.last ?? i, old = state.initial[j]
      for (let k=1; k<Math.abs(i-j); k++) {
        state.initial[j+k*Math.sign(i-j)] = old+(v-old)*k/Math.abs(i-j)
      }
      state.initial[i] = v
      point = dragging.last = i
      edit()
    } else if (!dragging) {
      point = i
      showReading()
    }
  }

  graph.onpointerdown = event => {
    if (event.button!==0 || dragging) return
    graph.setPointerCapture(event.pointerId)
    dragging = {id:event.pointerId}
    draw(event)
  }
  graph.onpointermove = draw
  graph.onlostpointercapture = () => { dragging = null }
  graph.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
      const step = event.shiftKey ? 8 : 1
      point = Math.max(1,Math.min(N-1,point+(event.key==='ArrowLeft' ? -step : step)))
      showReading()
    } else {
      const v = state.initial[point]+(event.key==='ArrowUp' ? .05 : -.05)
      state.initial[point] = Math.max(-1,Math.min(1,v))
      edit()
    }
    get('announcement').textContent = reading.textContent
  }
  for (const b of presets) {
    const index = +b.dataset.preset
    b.setAttribute('aria-pressed',index===state.preset)
    b.onclick = () => {
      state.initial.set(profiles[index])
      edit(index)
    }
  }
  for (const b of buttons) b.onclick = () => {
    state.mode = b.dataset.mode
    showMode()
  }
  get('clear').onclick = () => { state.initial.fill(0); edit() }
  get('reset').onclick = rewind
  get('speed').value = state.rate
  get('speed').onchange = event => { state.rate = +event.target.value }
  param.oninput = () => {
    get('value').textContent = param.value
    state[state.mode] = +param.value
    render()
  }
  timer.oninput = () => {
    playback(false)
    state.time = +timer.value
    render()
  }
  play.onclick = () => playback(frame===null)
  const stopHidden = () => { if (document.hidden) playback(false) }
  document.addEventListener('visibilitychange',stopHidden)
  const observer = new ResizeObserver(resize)
  observer.observe(graph)
  playback(false)
  showMode()
  resize()
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    document.removeEventListener('visibilitychange',stopHidden)
  }
}
