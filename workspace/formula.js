// Only this page's lifetime. Navigation and language changes can remount the editor.
const tex = String.raw
const examples = [
  [tex`\int_{-\infty}^{\infty} e^{-x^2}\,\mathrm{d}x = \sqrt{\pi}`, '高斯积分', 'Gaussian integral', 'ガウス積分'],
  [tex`\int_{M} \mathrm{d}\omega = \int_{\partial M} \omega`, '斯托克斯定理', 'Stokes’ theorem', 'ストークスの定理'],
  [tex`K_t(x)=\frac{1}{\sqrt{4\pi t}}\,e^{-\frac{x^2}{4t}},\quad t>0`, '热核', 'Heat kernel', '熱核'],
  [tex`R_\theta=\begin{pmatrix}
  \cos\theta & -\sin\theta \\
  \sin\theta & \cos\theta
\end{pmatrix}`, '旋转矩阵', 'Rotation matrix', '回転行列'],
  [tex`\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}`, '巴塞尔问题', 'Basel problem', 'バーゼル問題']
]
let draft = examples[0][0]
const inserts = [
  ['a/b', tex`\frac{§}{b}`, 'a'], ['√', tex`\sqrt{§}`, 'x'],
  ['x²', tex`^{§}`, '2'], ['xᵢ', tex`_{§}`, 'i'],
  ['∫', tex`\int_a^b §\,\mathrm{d}x`, 'f(x)'], ['∑', tex`\sum_{i=1}^{n} §`, 'a_i'],
  ['lim', tex`\lim_{x\to 0} §`, 'f(x)'], ['∞', tex`\infty `],
  ['π', tex`\pi `], ['θ', tex`\theta `], ['∂', tex`\partial `], ['∇', tex`\nabla `]
]
const config = {displayMode:true, trust:false, maxSize:20, maxExpand:750, strict:'ignore'}
const limit = 4096

function formulaBody(source) {
  const raw = source.trim()
  for (const [left,right] of [['$$','$$'],['$','$'],['\\[','\\]'],['\\(','\\)']]) {
    if (raw.startsWith(left) && raw.endsWith(right) && raw.length >= left.length + right.length) {
      return raw.slice(left.length, -right.length).trim()
    }
  }
  return raw
}

export function mount(root, lang) {
  const i = {zh:0, en:1, ja:2}[lang] ?? 1
  const t = (...labels) => labels[i]
  const abort = new AbortController()
  const listen = (el, event, fn) => el.addEventListener(event, fn, {signal:abort.signal})
  const find = name => root.querySelector('.fx-' + name)
  const saveLabel = t('下载', 'Download', 'ダウンロード')
  const empty = t('输入公式即可预览', 'Type a formula to see it here', '数式を入力するとここに表示されます')
  const tooLong = t('公式最多 4096 个字符。','Use up to 4,096 characters.','数式は 4096 文字以内で入力してください。')
  const down = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v11M5 8l5 5 5-5M3 14v3h14v-3"/></svg>'
  root.innerHTML = `
    <div class="fx-grid">
      <div class="lab-panel fx-pane">
        <div class="lab-row fx-head">
          <label class="lab-label" for="fx-input">LaTeX</label>
          <select class="lab-select fx-examples" aria-label="${t('载入示例','Load an example','入力例を読み込む')}">
            <option value="" disabled selected>${t('载入示例','Load an example','入力例を読み込む')}</option>
          </select>
        </div>
        <div class="fx-tools" role="group" aria-label="${t('插入模板','Insert template','テンプレートを挿入')}"></div>
        <textarea id="fx-input" class="lab-field fx-input" rows="5" spellcheck="false" autocapitalize="off" autocorrect="off"
          placeholder="\\frac{a}{b}" aria-describedby="fx-message"></textarea>
        <div class="lab-row fx-foot">
          <button class="lab-btn fx-clear" type="button">${t('清空','Clear','クリア')}</button>
          <button class="lab-btn primary fx-copy" type="button">${t('复制 LaTeX','Copy LaTeX','LaTeX をコピー')}</button>
        </div>
      </div>
      <div class="lab-panel fx-pane">
        <div class="lab-row fx-head">
          <span class="lab-label fx-live">${t('实时预览','Live preview','プレビュー')}</span>
          <span class="fx-engine">KaTeX</span>
        </div>
        <div class="fx-scroll" tabindex="0" role="region" aria-label="${t('公式预览','Formula preview','数式プレビュー')}">
          <div class="fx-preview"></div>
        </div>
        <div class="lab-row fx-foot">
          <span class="lab-hint">${t('透明背景 · 默认黑色','Transparent · black by default','背景透過・標準は黒文字')}</span>
          <div class="lab-row">
            <button class="lab-btn fx-svg" aria-label="${saveLabel} SVG" type="button">${down} SVG</button>
            <button class="lab-btn fx-png" aria-label="${saveLabel} PNG" type="button">${down} PNG</button>
          </div>
        </div>
      </div>
    </div>
    <div id="fx-message" class="fx-message lab-hint" role="status"></div>
  `

  const input = find('input'), preview = find('preview'), message = find('message')
  const menu = find('examples'), copy = find('copy'), clear = find('clear')
  const svg = find('svg'), png = find('png')
  let busy = false
  const hint = t('输入一条 LaTeX 数学公式即可，无需加 $。','Enter one LaTeX math expression. Dollar signs are optional.','LaTeX の数式をひとつ入力してください。$ は省略できます。')
  function report(text, error = false) {
    message.textContent = text
    message.classList.toggle('fx-warn', error)
  }
  function update() {
    draft = input.value
    const body = formulaBody(draft)
    input.removeAttribute('aria-invalid')
    preview.replaceChildren()
    report(hint)
    svg.disabled = png.disabled = true
    clear.disabled = !draft
    copy.disabled = !draft.trim()
    if (!body) {
      preview.textContent = empty
      return
    }
    try {
      if (draft.length > limit) throw new Error(tooLong)
      window.katex.render(body, preview, config)
      svg.disabled = png.disabled = busy
    } catch (error) {
      input.setAttribute('aria-invalid','true')
      preview.textContent = t('请检查公式','Check your formula','数式を確認してください')
      const at = Number.isInteger(error.position) ? error.position + draft.indexOf(body) + 1 : 0
      const position = error.position === body.length ? t('公式末尾','End of formula','数式の末尾') + ' · ' :
        at ? t('第 ' + at + ' 个字符','Character ' + at, at + ' 文字目') + ' · ' : ''
      let detail = error.rawMessage || error.message
      if (detail.startsWith('Undefined control sequence')) detail = t('未知命令','Unknown command','不明なコマンド') + ' ' + detail.split(' ').at(-1)
      else if (detail === "Expected '}', got 'EOF'") detail = t('缺少右花括号 }','Missing closing brace }','閉じ括弧 } が必要です')
      else if (detail === "Expected 'EOF', got '}'") detail = t('多余的右花括号 }','Extra closing brace }','余分な閉じ括弧 } があります')
      else if (/Unexpected end|Expected group/.test(detail)) detail = t('请补全命令参数或括号','Complete the argument or close the braces','引数または括弧を確認してください')
      else if (detail.startsWith('Double ')) detail = t('上下标重复，请用花括号分组','Group repeated scripts with braces','添字の重複を確認し、波括弧でまとめてください')
      else if (detail.includes('\\right')) detail = t('请配对使用 \\left 和 \\right','Match \\left with \\right','\\left と \\right は対で使ってください')
      else if (detail.includes('\\end')) detail = t('请检查行分隔符和 \\end','Check row separators and \\end','行の区切りと \\end を確認してください')
      else if (detail.includes("'$'")) detail = t('请去掉 $ 符号','Remove the dollar signs','$ を取り除いてください')
      report(position + detail, true)
    }
  }
  function replace(text, start = 0, end = input.value.length, mark = text.length, count = 0) {
    if (input.value.length - (end - start) + text.length > limit) return report(tooLong,true)
    input.focus({preventScroll:true})
    input.setSelectionRange(start, end)
    // Native insertion preserves the undo stack for templates and sample changes.
    if (!document.execCommand?.('insertText',false,text)) input.setRangeText(text,start,end,'end')
    input.setSelectionRange(start+mark, start+mark+count)
    update()
  }
  for (const [index, sample] of examples.entries()) menu.add(new Option(sample[i+1],index))
  listen(menu, 'change', () => {
    replace(examples[Number(menu.value)][0])
    menu.value = ''
  })
  for (const [label, pattern, fallback] of inserts) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.title = pattern.replace('§',fallback ?? '').trim()
    btn.setAttribute('aria-label',btn.title)
    btn.textContent = label
    find('tools').append(btn)
    listen(btn,'click',() => {
      const start = input.selectionStart, end = input.selectionEnd
      if (!fallback) return replace(pattern,start,end)
      const selection = input.value.slice(start,end)
      const code = pattern.replace('§',() => selection || fallback)
      replace(code,start,end,selection ? code.length : pattern.indexOf('§'),selection ? 0 : fallback.length)
    })
  }
  listen(input,'input',update)
  listen(clear,'click',() => replace(''))
  listen(copy,'click',async () => {
    const done = t('LaTeX 已复制。','LaTeX copied.','LaTeX をコピーしました。')
    try {
      await navigator.clipboard.writeText(input.value)
      report(done)
    } catch {
      input.select()
      report(document.execCommand?.('copy') ? done : t('已选中公式，请手动复制。','Formula selected. Copy it manually.','選択した数式を手動でコピーしてください。'))
    }
  })
  for (const [button, format] of [[svg,'svg'],[png,'png']]) {
    listen(button, 'click', async () => {
      busy = svg.disabled = png.disabled = true
      const before = draft
      report(t('正在生成图片…','Preparing image…','画像を作成中…'))
      try {
        const vector = await renderVector(formulaBody(before))
        const file = format === 'svg' ? vector : await rasterize(vector)
        if (abort.signal.aborted) return
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = 'formula.' + format
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(link.href),30000)
        if (before === draft) report(t('已生成 ','Prepared ','作成完了 · ') + link.download)
      } catch {
        if (before === draft) report(t('未能生成图片，请缩短公式或重试。','Could not prepare the image. Shorten the formula or try again.','画像の作成に失敗しました。数式を短くするか、もう一度お試しください。'),true)
      } finally {
        busy = false
        svg.disabled = png.disabled = !formulaBody(input.value) || input.hasAttribute('aria-invalid')
      }
    })
  }
  input.value = draft
  update()
  return () => abort.abort()
}

// Reuse KaTeX's layout, including multiline arrays and scripts. Resolve only
// the glyph sets in this formula, then embed outlines in the downloaded SVG.
const fonts = new Map()
function fontKey(style) {
  const family = style.fontFamily.match(/^["']?KaTeX_([A-Za-z0-9]+)/)?.[1]
  if (!family) return null
  const bold = +style.fontWeight >= 600 && ['Main','SansSerif','Fraktur','Caligraphic','Math'].includes(family)
  const italic = family === 'Math' || (style.fontStyle === 'italic' &&
    (family === 'Main' || (family === 'SansSerif' && !bold)))
  return family + '-' + (bold ? 'Bold' : '') + (italic ? 'Italic' : '') + (bold || italic ? '' : 'Regular')
}

async function loadFont(name) {
  if (fonts.has(name)) return
  const res = await fetch(new URL('./formula-fonts/' + name + '.json', import.meta.url))
  if (!res.ok) throw new Error('Could not load glyphs')
  fonts.set(name,await res.json())
}

const svgNode = (tag,attrs) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg',tag)
  for (const [key,val] of Object.entries(attrs)) node.setAttribute(key,val)
  return node
}

async function renderVector(body) {
  const box = document.createElement('div')
  box.className = 'fx-measure'
  box.setAttribute('aria-hidden','true')
  window.katex.render(body,box,{...config,output:'html'})
  // A zero-size inline block gives the actual baseline of each text run.
  const walker = document.createTreeWalker(box,NodeFilter.SHOW_TEXT)
  const runs = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (/[^\s\u200b]/.test(node.data) && !node.parentElement.closest('svg')) runs.push(node)
  }
  for (const node of runs) {
    const probe = document.createElement('i')
    probe.className = 'fx-baseline'
    node.before(probe)
  }
  document.body.append(box)
  try {
    const styles = runs.map(node => getComputedStyle(node.parentElement))
    const names = new Set(styles.map(fontKey).filter(Boolean))
    box.getBoundingClientRect() // trigger layout and font loading before measuring
    await Promise.all([document.fonts.ready,...Array.from(names,loadFont)])
    const bounds = box.getBoundingClientRect()
    const pad = 16
    const width = Math.ceil(bounds.width + pad*2), height = Math.ceil(bounds.height + pad*2)
    const svg = svgNode('svg',{width,height,viewBox:'0 0 '+width+' '+height})
    const x0 = bounds.left - pad, y0 = bounds.top - pad

    // Lines, fraction bars, frames and colored boxes are CSS rules in KaTeX.
    for (const el of box.querySelectorAll('span')) {
      const style = getComputedStyle(el)
      const bg = style.backgroundColor
      const painted = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'
      if (!painted && style.borderWidth === '0px') continue
      const r = el.getBoundingClientRect(), x = r.left-x0, y = r.top-y0
      if (painted) svg.append(svgNode('rect',{x,y,width:r.width,height:r.height,fill:bg}))
      for (const side of ['Top','Bottom','Left','Right']) {
        const edge = 'border' + side
        const size = parseFloat(style[edge+'Width'])
        if (!size) continue
        const dx = side==='Right' ? r.width-size : 0, dy = side==='Bottom' ? r.height-size : 0
        const horizontal = side==='Top' || side==='Bottom'
        svg.append(svgNode('rect',{x:x+dx,y:y+dy,width:horizontal?r.width:size,
          height:horizontal?size:r.height,fill:style[edge+'Color']}))
      }
    }
    // Stretchy radicals, wide accents and arrows already have SVG geometry.
    for (const el of box.querySelectorAll('svg')) {
      const r = el.getBoundingClientRect(), copy = el.cloneNode(true), color = getComputedStyle(el).color
      const attrs = {x:r.left-x0,y:r.top-y0,width:r.width,height:r.height,fill:color,color,overflow:'hidden'}
      for (const [k,v] of Object.entries(attrs)) copy.setAttribute(k,v)
      for (const line of copy.querySelectorAll('line')) line.setAttribute('stroke',color)
      svg.append(copy)
    }

    const range = document.createRange()
    for (const [index,node] of runs.entries()) {
      const style = styles[index], glyphs = fonts.get(fontKey(style))
      const size = parseFloat(style.fontSize), scale = size / 1000
      const y = node.previousSibling.getBoundingClientRect().top - y0
      let offset = 0
      for (const ch of node.data) {
        range.setStart(node,offset)
        offset += ch.length
        if (/[\s\u200b]/.test(ch)) continue
        range.setEnd(node,offset)
        const x = range.getBoundingClientRect().left - x0, fill = style.color
        const d = glyphs?.[ch]
        if (d) {
          svg.append(svgNode('path',{fill,d,transform:'translate('+x+' '+y+') scale('+scale+' '+(-scale)+')'}))
        } else {
          // Text beyond the bundled fonts, including Chinese and Japanese.
          const text = svgNode('text',{x,y,fill,'font-size':size,'font-family':'serif'})
          text.textContent = ch
          svg.append(text)
        }
      }
    }
    return new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'})
  } finally {
    box.remove()
  }
}

async function rasterize(vector) {
  const image = new Image()
  const url = URL.createObjectURL(vector)
  try {
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    const w = image.naturalWidth, h = image.naturalHeight
    const scale = Math.min(3,8192/Math.max(w,h),Math.sqrt(16000000/(w*h)))
    canvas.width = Math.ceil(scale*w)
    canvas.height = Math.ceil(scale*h)
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
    return await new Promise((resolve,reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')),'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}
