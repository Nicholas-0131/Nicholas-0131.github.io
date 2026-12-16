import { illustrations } from './illustrations.js'

const tools = [
  {
    id: 'kakeya',
    title: ['Kakeya 几何挑战', 'Kakeya challenge', '掛谷チャレンジ'],
    summary: ['一根长为 1 的针，每个方向都要能放下。你能把凸多边形的面积缩到多小？',
      'A needle of length one must fit in every direction. How small can you make its convex container?',
      '長さ 1 の針がどの向きにも入る凸図形。面積をどこまで小さくできますか？'],
    links: [['kakeya.html', '凸 Kakeya 研究', 'Convex Kakeya research', '凸掛谷研究'],
      ['#paths/convex', '从凸包到挂谷', 'From hulls to Kakeya', '凸包から掛谷問題へ']]
  },
  {
    id: 'formula',
    title: ['LaTeX 公式编辑器', 'LaTeX editor', 'LaTeX 数式エディター'],
    summary: ['实时预览公式，导出 PNG 或 SVG。', 'Preview formulas and export PNG or SVG.', '数式をプレビューし、PNG や SVG で保存。'],
    links: [['#dictionary', '查找数学术语', 'Look up a term', '数学用語を調べる']]
  },
  {
    id: 'dictionary',
    title: ['三语数学词典', 'Math dictionary', '三言語数学辞典'],
    summary: ['用中文、英文或日文查术语和定义。', 'Look up terms in Chinese, English or Japanese.', '中国語、英語、日本語で用語と定義を検索。'],
    links: [['#paths', '数学学习路线', 'Learning paths', '学習コース']]
  },
  {
    id: 'pde',
    title: ['PDE 模拟器', 'PDE simulator', '偏微分方程式シミュレーター'],
    summary: ['画一条曲线，观察热的扩散与波的传播。', 'Draw a curve and watch heat diffuse or waves travel.', '曲線を描いて、熱の拡散や波の伝播を観察。'],
    links: [['#paths/equations', '热与波的学习路线', 'Study heat and waves', '熱と波の学習コース'],
      ['blog.html?topic=pde', '偏微分方程笔记', 'PDE notes', '偏微分方程式のノート']]
  },
  {
    id: 'paths',
    title: ['数学学习路线', 'Learning paths', '数学の学習コース'],
    summary: ['从微积分到球面几何，边学边练。', 'Follow a topic through short lessons and exercises.', 'テーマを選び、問いと練習を一歩ずつ進める。'],
    links: [['index.html#universe', '探索数学宇宙', 'Explore the atlas', '数学宇宙を探索']]
  }
]

const home = document.querySelector('#lab-home')
const tool = document.querySelector('#lab-tool')
const body = document.querySelector('#lab-body')
const chooser = tool.querySelector('select')
const resultsEndpoint = 'https://nicholas-math-inbox.youngflute8193.chatgpt.site/results'
const published = ['https://nicholasshu.com','https://www.nicholasshu.com','https://nicholas-0131.github.io'].includes(location.origin)
const note = tool.querySelector('.lab-results-note')
const status = note.querySelector('[role=status]')
let reportNumber = 0
const lastLesson = new Map()
body.addEventListener('lab:result', async ({ detail }) => {
  if (!published) return
  let result
  if (current?.id === 'kakeya' && detail?.kind === 'kakeya') {
    result = {kind:'kakeya',points:detail.points}
  } else if (current?.id === 'paths' && detail?.kind === 'lesson') {
    const now = Date.now()
    if (now - (lastLesson.get(detail.lesson)||0) < 30000) return
    lastLesson.set(detail.lesson,now)
    result = {kind:'lesson',lesson:detail.lesson}
  } else return
  const id = ++reportNumber
  const i = ['zh','en','ja'].indexOf(document.documentElement.lang)
  status.removeAttribute('data-failed')
  status.textContent = ['正在上传…','Sending…','送信中…'][i]
  try {
    const response = await fetch(resultsEndpoint, {
      method:'POST', body:JSON.stringify(result), credentials:'omit',
      referrerPolicy:'no-referrer', keepalive:true, redirect:'error'
    })
    if (response.status !== 204) throw Error('Upload not confirmed')
    if (id === reportNumber) status.textContent = ['已匿名上传','Sent anonymously','匿名で送信済み'][i]
  } catch {
    if (result.kind === 'lesson') lastLesson.delete(result.lesson)
    if (id !== reportNumber) return
    status.setAttribute('data-failed','')
    status.textContent = ['未确认上传，可继续使用。','Upload unconfirmed. You can keep working.','送信を確認できません。引き続き利用できます。'][i]
  }
})
const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.4"><path d="M4 10h12m-6-6 6 6-6 6"/></svg>'
let cleanup, current, load = 0
function renderHome(i) {
  const launch = ['开始挑战', 'Start challenge', '挑戦する'][i]
  document.querySelector('#lab-cards').innerHTML = tools.map(({id, title, summary}, index) => `
    <a class="lab-card lab-card-${id}" href="#${id}">
      <span class="lab-index" aria-hidden="true">0${index+1}</span>
      ${index ? arrow : ''}
      ${illustrations[id]()}
      <div class="lab-copy">
        <h2>${title[i]}</h2><p>${summary[i]}</p>
        ${index ? '' : `<span class="lab-go">${launch} ${arrow}</span>`}
      </div>
    </a>`).join('')
}

async function render(transition = false) {
  const token = ++load
  const lang = document.documentElement.lang
  const i = ['zh', 'en', 'ja'].indexOf(lang)
  const [id, key] = location.hash.slice(1).split('/')
  const active = tools.find(t => t.id === id)
  const changed = current !== active
  cleanup?.()
  current = active
  reportNumber++
  status.textContent = ''
  note.hidden = !published || !['kakeya','paths'].includes(active?.id)
  if (!note.hidden) note.firstElementChild.textContent = (id === 'kakeya'
    ? ['调整后，符合条件的图形顶点会自动匿名上传，供站主查看近 30 天的图形和面积。','After edits, qualifying polygon vertices are sent anonymously. Only the owner can see shapes and areas from the last 30 days.','編集後、条件を満たす図形の頂点を自動で匿名送信します。過去 30 日分の図形と面積を管理者のみが閲覧できます。']
    : ['标记完成时自动匿名上传练习编号，供站主统计近 30 天的完成次数。取消标记只影响本机进度。','Marking a step complete anonymously sends its lesson ID for the owner’s 30-day counts. Undoing it only changes local progress.','完了時に練習 ID を自動で匿名送信し、管理者が過去 30 日間の回数を確認できます。取り消しは端末の進捗のみに反映されます。'])[i]
  cleanup = null
  body.replaceChildren()
  home.hidden = !!active
  tool.hidden = !active
  const heading = (active ? tool : home).querySelector('h1')
  const name = document.documentElement.getAttribute('data-title-' + lang)
  document.title = active ? active.title[i] + ' · ' + name : name
  if (!active) {
    renderHome(i)
  } else {
    const label = ['切换工具','Switch tools','ツールの切り替え'][i]
    tool.querySelector('nav').setAttribute('aria-label',label)
    chooser.setAttribute('aria-label',label)
    chooser.replaceChildren(...tools.map(t => new Option(t.title[i],t.id)))
    chooser.value = id
    heading.textContent = active.title[i]
    tool.querySelector('.lab-heading p').textContent = active.summary[i]
    tool.querySelector('.lab-related').replaceChildren(...active.links.map(([path,...title]) => {
      const a = document.createElement('a')
      a.href = path
      if (!path.startsWith('#')) {
        const url = new URL(a.href)
        url.searchParams.set('lang',lang)
        a.href = url.href
      }
      a.textContent = title[i] + ' →'
      return a
    }))
  }
  if (changed && transition) {
    window.scrollTo({top:0, behavior:'instant'})
    heading.focus({preventScroll:true})
  }
  if (!active) return
  const panel = document.createElement('div')
  body.append(panel)
  panel.setAttribute('aria-busy','true')
  panel.textContent = ['正在载入…','Loading…','読み込み中…'][i]
  try {
    const { mount } = await import('./' + active.id + '.js')
    if (token !== load) return
    panel.replaceChildren()
    const dispose = await mount(panel, lang, key)
    if (token === load) cleanup = dispose
    else dispose?.()
  } catch (error) {
    if (token !== load) return
    console.error(error)
    const retry = document.createElement('button')
    retry.className = 'lab-btn'
    retry.textContent = ['重新加载','Reload','再読み込み'][i]
    retry.onclick = () => location.reload()
    panel.replaceChildren(['工具加载失败，请检查网络后重试。','Could not load this tool. Check your connection. ','読み込めませんでした。接続をご確認ください。'][i],retry)
  } finally {
    panel.removeAttribute('aria-busy')
  }
}

chooser.addEventListener('change', () => { location.hash = chooser.value })
window.addEventListener('hashchange', () => render(true))
document.addEventListener('site:language', () => render())
render()
