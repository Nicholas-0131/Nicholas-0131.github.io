import { catalog, renderFormula, star, t } from './catalog.js'
import { basics } from './basics.js'

const languages = ['zh','en','ja']
const pageSize = 12
const state = { query:'', field:'', page:0, selected:'curvature' }
const fold = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[\s'’‐‑–—-]+/g,'')

export async function mount(root, lang, key) {
  const L = t(lang)
  const [fields, ...groups] = await Promise.all(['disciplines','concepts','theorems','conjectures'].map(catalog))
  const terms = [...fields, ...groups.flat(), ...basics]
  const index = terms.map(term => ({
    term, words:[...Object.values(term.name), ...(term.aliases || [])].map(fold)
  }))
  const spotlight = ['curvature','convex-hull','heat-equation','derivative','manifold','fourier-series']
  const collator = new Intl.Collator(lang, {sensitivity:'base'})
  const direct = terms.find(term => term.id === key)
  if (direct) Object.assign(state,{query:direct.name[lang],field:'',page:0,selected:direct.id})

  const all = L('全部学科','All subjects','全分野')
  const prompt = L('搜索术语，如 测地线、geodesic','Search terms, e.g. geodesic','用語を検索（例：測地線）')
  root.innerHTML = `
    <div class="lex-filters">
      <label class="lex-query">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5"/></svg>
        <input type="search" class="lab-field" autocomplete="off" spellcheck="false" aria-label="${prompt}" placeholder="${prompt}">
      </label>
      <select class="lab-select" aria-label="${L('学科','Subject','分野')}"></select>
    </div>
    <div class="lex-info lab-hint"><span role="status"></span><button type="button">${L('清除筛选','Clear filters','条件をクリア')}</button></div>
    <div class="lex-head" aria-hidden="true"><span>中文</span><span>English</span><span>日本語</span></div>
    <div class="lex-body"></div>
    <div class="lex-pages lab-row">
      <button class="lab-btn">← ${L('上一页','Previous','前へ')}</button>
      <span class="lab-hint"></span>
      <button class="lab-btn">${L('下一页','Next','次へ')} →</button>
    </div>`
  const input = root.querySelector('input')
  const select = root.querySelector('select')
  select.replaceChildren(new Option(all,''),...fields.map(f=>new Option(f.name[lang],f.id)))
  select.value = state.field
  input.value = state.query
  const body = root.querySelector('.lex-body')
  const count = root.querySelector('[role=status]')
  const clear = root.querySelector('.lex-info button')
  const pages = root.querySelector('.lex-pages')
  const [prev, next] = pages.querySelectorAll('button')

  function definition(term) {
    const box = document.createElement('div')
    box.className = 'lex-entry'
    const description = document.createElement('p')
    description.textContent = term.description[lang]
    box.append(description)
    if (term.formula) {
      const math = document.createElement('div')
      math.className = 'lex-formula'
      renderFormula(math, term.formula)
      box.append(math)
    }
    const actions = document.createElement('div')
    actions.className = 'lab-row'
    const link = document.createElement('a')
    link.href = star(term.id,lang)
    link.textContent = L('✧ 在星图中查看','✧ View in atlas','✧ 星図で見る')
    if (!basics.includes(term)) actions.append(link)
    function copyButton(text, label) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text)
          b.textContent = L('已复制','Copied','コピーしました')
          setTimeout(()=>{ b.textContent = label },1400)
        } catch {
          const area = document.createElement('textarea')
          area.value = text
          area.readOnly = true
          area.setAttribute('aria-label',label)
          area.className = 'lab-field'
          b.replaceWith(area)
          area.select()
        }
      }
      actions.append(b)
    }
    copyButton(languages.map(k=>term.name[k]).join(' · '), L('复制三语词条','Copy all names','三言語をコピー'))
    if (term.formula) copyButton(term.formula,L('复制 LaTeX','Copy LaTeX','LaTeX をコピー'))
    box.append(actions)
    return box
  }

  function show(first = false) {
    const query = fold(state.query)
    const matches = []
    for (const {term,words} of index) {
      if (state.field && term.id !== state.field && !term.fields.includes(state.field)) continue
      const featured = spotlight.indexOf(term.id)
      const rank = !query ? (featured < 0 ? spotlight.length : featured)
        : words.includes(query) ? 0 : fold(term.id) === query ? 1 : words.some(w=>w.startsWith(query)) ? 2
        : words.some(w=>w.includes(query)) ? 3 : -1
      if (rank >= 0) matches.push({term,rank})
    }
    matches.sort((a,b)=>a.rank-b.rank || collator.compare(a.term.name[lang],b.term.name[lang]))
    const n = matches.length
    const total = Math.ceil(n/pageSize)
    state.page = Math.max(0, Math.min(state.page,total-1))
    const rows = matches.slice(state.page*pageSize,(state.page+1)*pageSize)
    if (first) state.selected = rows[0]?.term.id
    body.replaceChildren()
    count.textContent = L(`${n} 个词条`,n===1?'1 term':n+' terms',n+' 件')
    clear.hidden = !state.field && !state.query
    pages.hidden = total < 2
    prev.disabled = state.page === 0
    next.disabled = state.page >= total-1
    pages.querySelector('span').textContent = (state.page+1)+' / '+total
    if (!n) {
      const empty = document.createElement('p')
      empty.className = 'lab-panel'
      empty.textContent = L('没有匹配的词条，试试缩短关键词或切换学科。','No terms found. Try a shorter query or change the subject.','一致する用語はありません。検索語を短くするか、分野を変更してください。')
      body.append(empty)
    }
    for (const {term} of rows) {
      const row = document.createElement('details')
      row.name = 'terms'
      const summary = document.createElement('summary')
      for (const k of languages) {
        const name = document.createElement('span')
        name.lang = k
        name.textContent = term.name[k]
        summary.append(name)
      }
      row.append(summary)
      function expand() {
        state.selected = term.id
        if (row.children.length === 1) row.append(definition(term))
      }
      if (term.id === state.selected) {
        row.open = true
        expand()
      }
      row.ontoggle = () => {
        if (!row.isConnected) return
        if (row.open) expand()
        else if (state.selected === term.id) state.selected = ''
      }
      body.append(row)
    }
  }

  const filter = () => {
    Object.assign(state,{query:input.value,field:select.value,page:0})
    if (location.hash.includes('/')) history.replaceState(null,'','#dictionary')
    show(true)
  }
  input.oninput = select.onchange = filter
  clear.onclick = () => {input.value = select.value = '';filter();input.focus()}
  for (const button of [prev,next]) button.onclick = () => {
    state.page += button===prev ? -1 : 1
    show(true)
    body.querySelector('summary')?.focus({preventScroll:true})
    root.querySelector('.lex-filters').scrollIntoView({block:'start'})
  }
  show()
}
