// Keep navigation independent of the data, WebGL and ES module loader.
(() => {
  const atlas = document.querySelector('#universe')
  const home = document.querySelector('#homepage')
  const sky = document.querySelector('#sky')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const pref = {
    get(key, fallback = false) {
      try { return JSON.parse(localStorage.getItem('atlas.' + key) ?? 'null') ?? fallback }
      catch { return fallback }
    },
    set(key, value) { try { localStorage.setItem('atlas.' + key, JSON.stringify(value)) } catch {} }
  }
  let active, leaving = false, busy = false, app
  function visibility() {
    active = atlas.getBoundingClientRect().bottom > 1 && !document.hidden
    document.querySelector('.site-header').inert = active && scrollY < 2
    app?.visible(active)
  }
  document.addEventListener('visibilitychange', visibility)
  addEventListener('scroll', visibility, {passive:true})
  const jump = el => {
    window.scrollTo({top:el.offsetTop, behavior:'instant'})
    el.focus({preventScroll:true})
    visibility()
  }
  function enter() {
    if (busy) return
    if (location.hash) history.replaceState(history.state,'','#homepage')
    busy = leaving = true
    atlas.classList.add('depart')
    window.scrollTo({top:0,behavior:'instant'})
    const finish = () => {
      atlas.classList.remove('depart')
      jump(home)
      leaving = false
      busy = false
      app?.leave()
    }
    // Always schedule the exit, even if a renderer subsequently fails.
    if (!reduce.matches) setTimeout(finish, 1360)
    window.dispatchEvent(new CustomEvent('atlas:arrival'))
    app?.depart()
    if (reduce.matches) finish()
  }
  atlas.querySelectorAll('a[href$="#homepage"]').forEach(a => a.onclick = e => {
    if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); enter() }
  })
  function route(){
    if(leaving) return
    if(location.hash.startsWith('#star=')){
      jump(atlas)
      app?.focusStar(location.hash.slice(6))
    } else if(location.hash==='#homepage') jump(home)
    else if(location.hash==='#universe') {jump(atlas);app?.home()}
  }
  addEventListener('hashchange',route)
  const back = document.querySelector('.back-atlas')
  back.onclick = e => {
    e.preventDefault()
    if(location.hash) history.replaceState(history.state,'','#universe')
    jump(atlas)
    sky.focus({preventScroll:true})
    app?.home()
  }
  atlas.addEventListener('wheel', e => {
    if (e.target.closest('.atlas-panel, .history-bar, select, input') || !e.deltaY) return
    if (!busy && app && (app.exploring() || e.ctrlKey)) {
      e.preventDefault()
      app.zoom(Math.exp(-Math.max(-160,Math.min(160,e.deltaY * (e.deltaMode ? 24 : 1))) * .0026))
    } else if (e.deltaY > 0 && !e.ctrlKey && scrollY < 3) {
      e.preventDefault()
      enter()
    }
  }, {passive:false})
  document.addEventListener('keydown', e => {
    if (!active || leaving || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
    if (!atlas.contains(e.target) && (e.target!==document.body || scrollY>2)) return
    if (e.target.closest('input,select,textarea,[contenteditable]') && e.key !== 'Escape') return
    if (e.code === 'Space' && !e.target.closest('button,a,summary') && scrollY < 3) {
      e.preventDefault()
      enter()
    } else if (app?.key(e.key)) e.preventDefault()
  })
  if (location.hash==='#homepage') jump(home)
  if (!location.hash && pref.get('direct')) {
    // Browser reload restoration can otherwise overwrite the initial scroll.
    if ('scrollRestoration' in history) history.scrollRestoration='manual'
    jump(home)
    addEventListener('pageshow',()=>{if(scrollY<2) jump(home)}, {once:true})
  }
  visibility()
  if (location.protocol !== 'file:') {
    if(!location.hash&&!pref.get('seen')&&!reduce.matches&&scrollY===0){
      atlas.classList.add('opening')
      const skip=document.createElement('button')
      skip.className='skip'
      const labels={en:'Skip intro',zh:'跳过开场',ja:'イントロをスキップ'}
      skip.textContent=(labels[document.documentElement.dataset.lang] || labels.en)+' ↠'
      skip.onclick=()=>{pref.set('seen',true);atlas.classList.remove('opening')}
      atlas.querySelector('#toolset').append(skip)
      setTimeout(()=>{if(!app)skip.onclick()},4800)
    }
    import('./atlas.js?v=4').then(async ({createAtlas}) => {
      app = await createAtlas({atlas, sky, pref, enter, reduce})
      if(location.hash.startsWith('#star=')) route()
      visibility()
    }).catch(err => {
      atlas.classList.remove('opening')
      console.warn('Atlas Mathematica', err)
    })
  }
})()
