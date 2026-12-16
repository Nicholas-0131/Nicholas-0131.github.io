import { catalog, renderFormula, star, t } from './catalog.js'
import { courses } from './courses.js'

const storageKey = 'workspace.lessons.v1'
const stepNumber = n => String(n + 1).padStart(2,'0')
const activeStep = new Map()
let saved = true
const done = new Set()
try {
  const stored = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(stored)) stored.forEach(id => done.add(id))
} catch { saved = false }

export async function mount(root, lang, key) {
  const L = t(lang)
  const groups = await Promise.all(['concepts','theorems'].map(catalog))
  const nodes = new Map(groups.flat().map(node=>[node.id,node]))
  const course = courses.find(c=>c.id === key) || courses[0]
  const {steps} = course
  const position = activeStep.get(course.id) ?? Math.max(0,steps.findIndex(([id])=>!done.has(id)))
  const count = c => c.steps.filter(([id])=>done.has(id)).length
  const related = {
    'convex-kakeya':['#kakeya', L('参加几何挑战','Try the challenge','チャレンジに挑戦')],
    'fourier-series':['#pde', L('打开模拟器','Open simulator','シミュレーターを開く')],
    'heat-equation':['#pde', L('打开模拟器','Open simulator','シミュレーターを開く')],
    'wave-equation':['#pde', L('打开模拟器','Open simulator','シミュレーターを開く')],
    'dalembert-wave':['posts/2026-1-22-Evens-5.html?lang='+lang, L('阅读波动方程笔记','Read the wave notes','波動方程式のノート')],
    'ftc':['#formula', L('试写公式','Write a formula','数式を入力')]
  }
  root.innerHTML = `
    <div class="path-board">
      <div>
        <nav class="path-list" aria-label="${L('选择路线','Choose a path','コースを選ぶ')}">
          ${courses.map((c,k)=>`
            <a href="#paths/${c.id}" ${c===course?'aria-current="page"':''}>
              <span class="path-index">${stepNumber(k)}</span>
              <span>${L(...c.title)}</span>
              <span class="path-count">${count(c)} / ${c.steps.length}</span>
            </a>`).join('')}
        </nav>
        <p class="lab-hint path-notice"></p>
      </div>
      <div class="lab-panel path-course">
        <h2>${L(...course.title)}</h2>
        <p class="path-intro">${L(...course.intro)}</p>
        <div class="path-steps"></div>
        <div class="path-complete" role="status"></div>
      </div>
    </div>`

  const list = root.querySelector('.path-steps')
  const items = []
  function updateProgress() {
    const total = count(course)
    root.querySelector('[aria-current] .path-count').textContent = total+' / '+steps.length
    root.querySelector('.path-complete').textContent = total === steps.length
      ? L('✓ 已完成这条路线的全部练习。','✓ You finished all the exercises on this path.','✓ このコースの練習をすべて完了しました。') : ''
    root.querySelector('.path-notice').textContent = saved
      ? L('进度保存在当前浏览器中。','Progress is saved in this browser.','進捗はこのブラウザに保存されます。')
      : L('进度仅在本页打开期间保留。','Progress lasts until you leave this page.','このページを開いている間だけ進捗が残ります。')
    items.forEach(({id,number,button},i) => {
      const checked = done.has(id)
      number.textContent = checked ? '✓' : stepNumber(i)
      number.classList.toggle('path-checked',checked)
      button.classList.toggle('primary', !checked)
      button.textContent = checked
        ? L('取消完成','Mark incomplete','完了を取り消す')
        : L('标记完成','Mark complete','完了にする')
    })
  }

  function activate(i) {
    activeStep.set(course.id,i)
    items.forEach(({panel,tab},j) => {
      panel.hidden = i !== j
      tab.setAttribute('aria-expanded',String(i===j))
    })
  }
  steps.forEach(([id,question,answer],i) => {
    const node = nodes.get(id)
    const row = document.createElement('section')
    row.className = 'path-step'
    row.innerHTML = `
      <h3><button type="button" class="path-tab" aria-controls="lesson-${i}">
        <span class="path-num"></span>
        <span class="path-title"></span>
        <span class="path-caret" aria-hidden="true"></span>
      </button></h3>
      <div class="path-content" id="lesson-${i}">
        <p></p>
        <div class="lex-formula" hidden></div>
        <div class="path-links lab-row">
          <a href="${star(id,lang)}">✧ ${L('探索星图','Explore in atlas','星図で見る')}</a>
          <a href="#dictionary/${id}">${L('三语对照','Translations','三言語で見る')}</a>
          ${related[id] ? `<a href="${related[id][0]}">${related[id][1]} →</a>` : ''}
        </div>
        <div class="path-task">
          <span class="lab-label">${L('练习','Exercise','練習')}</span>
          <p>${L(...question)}</p>
          <details><summary>${L('查看参考答案','Show solution','解答を見る')}</summary>
            <p>${L(...answer)}</p></details>
        </div>
        <div class="lab-row">
          <button class="lab-btn path-check" type="button"></button>
          ${i < steps.length-1 ? `<button class="path-next" type="button">${L('下一站','Next step','次のステップ')} →</button>`:''}
        </div>
      </div>`
    row.querySelector('.path-title').textContent = node.name[lang]
    row.querySelector('.path-content p').textContent = node.description[lang]
    if (node.formula) {
      const math = row.querySelector('.lex-formula')
      math.hidden = false
      renderFormula(math,node.formula)
    }
    const tab = row.querySelector('.path-tab')
    const button = row.querySelector('.path-check')
    const panel = row.querySelector('.path-content')
    items.push({id,tab,button,panel,number:row.querySelector('.path-num')})
    tab.onclick = () => {
      const previous = items.findIndex(item=>!item.panel.hidden)
      activate(previous===i ? -1 : i)
      if (previous>=0 && previous<i) tab.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    button.onclick = () => {
      if (done.has(id)) done.delete(id)
      else {
        done.add(id)
        root.dispatchEvent(new CustomEvent('lab:result',{bubbles:true, detail:{kind:'lesson',lesson:id}}))
      }
      try {
        localStorage.setItem(storageKey,JSON.stringify([...done]))
        saved = true
      } catch { saved = false }
      updateProgress()
    }
    if (i < steps.length-1) row.querySelector('.path-next').onclick = () => {
      activate(i+1)
      items[i+1].tab.focus({preventScroll:true})
      items[i+1].tab.scrollIntoView({block:'start'})
    }
    list.append(row)
  })
  activate(position)
  updateProgress()
}
