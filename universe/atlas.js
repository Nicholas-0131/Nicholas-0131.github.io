import {tr,types,relations,era,yearText} from './locales.js'
import {icon} from './icons.js'
import {loadGraph,filterGraph,search,pathBetween,present,statusAt,demos} from './graph.js'
import {renderer} from './engine/renderer.js?v=2'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let formulaLib
function formula(el,source){
  el.textContent=source
  if(!formulaLib) formulaLib=new Promise(resolve=>{
    const style=document.createElement('link')
    style.rel='stylesheet'
    style.href='universe/vendor/katex.min.css'
    const script=document.createElement('script')
    script.src='universe/vendor/katex.min.js'
    script.onload=()=>resolve(window.katex)
    document.head.append(style,script)
  })
  formulaLib.then(k=>k.render(source,el,{throwOnError:false,displayMode:true}))
}

export async function createAtlas(env){
  const {atlas,sky,pref,enter,reduce}=env
  const $=s=>atlas.querySelector(s)
  const root=document.documentElement
  // Use the site's language selection even if a browser translator rewrites html.lang.
  function siteLanguage(){
    const lang=root.dataset.lang
    return ['en','zh','ja'].includes(lang)?lang:'en'
  }
  const graph=await loadGraph()
  const {nodes,map,journeys}=graph
  const fields=nodes.filter(n=>n.type==='discipline')
  const state={
    lang:siteLanguage(), panel:'',filter:{},year:present,
    sound:pref.get('sound'), direct:pref.get('direct'),lite:pref.get('lite',innerWidth<680),
    intro:!location.hash&&!reduce.matches&&!pref.get('seen')&&scrollY===0, selected:null,
    explore:false,engaged:false,history:false,playing:false,speed:1
  }
  let audio,screen,tour,timer,clock,playTime,query='',pathStart,pathEnd,active=false,returnFocus
  const t=key=>tr(state.lang,key)
  function updateTitle(){
    const title=root.getAttribute('data-title-'+state.lang)?.trim()
    const fallback=state.lang==='en'?'Nicholas Shu | Mathematics':'舒屹扬 | 数学'
    const homeTitle=title && !/^(null|undefined)$/i.test(title)?title:fallback
    document.title=active?t('title')+' · Nicholas Shu':homeTitle
  }
  const name=n=>escape(n.name[state.lang])
  const year=y=>yearText(state.lang,y)
  const btn=(id,title=t(id),cls='')=>'<button class="'+cls+'" data-act="'+id+'">'+title+'</button>'
  const tool=(id,label=false,cls='',txt=t(id))=>'<button aria-label="'+txt+'" title="'+txt+'" class="tool '+cls+'" data-act="'+id+'">'+icon(id)+(label?'<span>'+txt+'</span>':'')+'</button>'
  const kicker=key=>'<div class="kicker">'+t(key)+'</div>'
  const row=html=>'<div class="atlas-row">'+html+'</div>'
  const nodeBtn=(n,content)=>btn('node:'+n.id,content||name(n),'item')
  const kind=n=>n.solvedYear>state.year?'conjecture':n.type
  const info=n=>t(kind(n))+' · '+name(n.cluster)
  const allFilters=()=>Object.values(state.filter).some(Boolean)
  function tone(frequency=528) {
    if(!state.sound) return
    try{
      audio??=new AudioContext()
      const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime
      osc.frequency.value=frequency
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(.035,now+.05)
      gain.gain.exponentialRampToValueAtTime(.0001,now+.95)
      osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+1)
    }catch{}
  }

  // The first visit already has a persisted flag for the opening sequence.
  let introduceResearch=!pref.get('seen') && (!location.hash || location.hash==='#universe') && scrollY===0
  function skip(){
    state.intro=false
    atlas.classList.remove('opening')
    if(introduceResearch){
      introduceResearch=false
      atlas.classList.add('introduce-research')
      setTimeout(()=>atlas.classList.remove('introduce-research'),3000)
    }
    pref.set('seen',true)
  }
  function engage(){
    skip()
    state.engaged=true
    atlas.classList.add('engaged')
  }
  function controls(){
    $('#toolset').innerHTML=tool('search')+tool('filter')+
      tool('explore',true,'explore',t(state.explore?'exit':'explore'))+tool('settings')+
      btn('skip',t('skip')+'  ↠','skip')
    const research={en:'My Research',zh:'我的研究',ja:'私の研究'}[state.lang]
    $('#atlas-controls').innerHTML='<div class="atlas-dock">'+tool('history',true,'timeline-toggle')+
      btn('frontier','<span aria-hidden="true">✧</span>'+research,'tool research-toggle')+'</div>'+
      '<div class="zoom-tools">'+tool('minus')+tool('plus')+tool('reset')+'</div>'+
      '<aside class="atlas-panel" hidden></aside><section class="history-bar" hidden></section><div class="hint"></div>'
    sky.setAttribute('aria-label',t('title')+'. '+t('guide'))
    updateControls()
    timeline()
  }
  function updateControls(){
    atlas.classList.toggle('in-explore',state.explore)
    const el=$('.explore')
    const text=t(state.explore?'exit':'explore')
    el.title=text;el.setAttribute('aria-label',text)
    el.setAttribute('aria-pressed',state.explore)
    el.querySelector('span').textContent=text
    for(const id of ['search','filter','settings']) $('[data-act="'+id+'"]').setAttribute('aria-expanded',state.panel===id)
    $('.timeline-toggle').hidden=state.history
    $('.research-toggle').hidden=state.history
    $('.research-toggle').setAttribute('aria-expanded',state.selected?.id==='frontier')
    $('.hint').textContent=state.explore&&!state.panel&&!state.history?t(innerWidth<680?'mobileHint':'hint'):''
    if(allFilters()&&!state.panel) $('.hint').innerHTML=btn('clear',t('clear')+' ×')
  }
  function panel(title,html){
    const box=$('.atlas-panel')
    const focus=box.contains(document.activeElement)||document.activeElement?.matches('.atlas-tools button:focus-visible')
    box.hidden=false
    box.classList.toggle('detail',state.panel==='detail')
    box.innerHTML='<div class="panel-head"><span>'+title+'</span>'+tool('close')+'</div>'+html
    box.setAttribute('aria-label',title)
    box.scrollTop=0
    if(focus) box.querySelector('button').focus({preventScroll:true})
    updateControls()
  }
  function refresh(){
    filterGraph(graph,state)
    if(state.selected&&!state.selected.show) closePanel()
  }
  function closePanel(){
    state.panel=''
    state.selected=null
    stopTour()
    $('.atlas-panel').hidden=true
    $('.atlas-panel').replaceChildren()
    updateControls()
    refresh()
    if(!state.history&&!state.explore&&!allFilters()&&screen.camera.zoom<1.1){
      state.engaged=false;atlas.classList.remove('engaged')
    }
  }
  function openPanel(id,keep=false){
    if(!keep){
      if(state.panel===id) return closePanel()
      closePanel()
      returnFocus=document.activeElement
      if(id==='search'){query='';pathStart=pathEnd=null}
      pause()
    }
    state.panel=id
    skip()
    if(id==='detail') return detail()
    if(id==='settings'){
      const checks=['lite','sound','direct'].map(k=>'<label><input type="checkbox" data-opt="'+k+'" '+(state[k]?'checked':'')+'>'+t(k)+'</label>').join('')
      panel(t(id),checks+kicker('help')+'<p>'+t('guide')+'</p><small>'+t('scaleNote')+'</small>')
    }
    if(id==='filter'){
      const select=(k,values)=>'<label>'+t(k)+'</label><select aria-label="'+t(k)+'" data-filter="'+k+'"><option value="">'+t('all')+'</option>'+
        values.map(v=>'<option value="'+v+'" '+(state.filter[k]===v?'selected':'')+'>'+(k==='discipline'?name(map.get(v)):t(v))+'</option>').join('')+'</select>'
      panel(t(id),select('discipline',fields.map(n=>n.id))+select('type',types)+select('era',[0,1,2,3,4,5].map(i=>'era'+i))+
        select('status',['established','solved','partial','open'])+select('relation',relations)+row(btn('clear')+'<small id="count">'+nodes.filter(n=>n.show).length+' / '+nodes.length+'</small>'))
    }
    if(id==='search'||id==='path'){
      if(id==='path'&&pathEnd) return pathTo(pathEnd)
      panel(t(id),(id==='path'?'<p>'+t(pathStart?'to':'from')+(pathStart?' · '+name(pathStart):'')+'</p>':'')+
        '<input type="search" autocomplete="off" aria-label="'+t('query')+'" id="atlas-query" placeholder="'+t('query')+'"><div id="results"></div>')
      $('#atlas-query').value=query
      results()
      $('#atlas-query').focus({preventScroll:true})
    }
  }
  function results(){
    const list=search(graph,query)
    let html=''
    if(!query&&state.panel==='search'&&state.year===present&&!allFilters()){
      html=row(btn('random:theorem','⤨ '+t('theorem'))+btn('random:mathematician','⤨ '+t('mathematician'))+btn('path'))+
        nodeBtn(map.get('frontier'),'✧ '+name(map.get('frontier')))+
        kicker('routes')+journeys.map((j,i)=>btn('journey:'+i,escape(j.name[state.lang]),'item')).join('')+
        kicker('labs')+demos.map(id=>nodeBtn(map.get(id))).join('')
    } else {
      html=list.map(n=>btn((state.panel==='path'?'point:':'node:')+n.id,name(n)+'<small>'+info(n)+'</small>','item')).join('')||'<p>'+t('empty')+'</p>'
      if(!query&&state.panel==='search') html=row(btn('path'))+html
    }
    if(allFilters()) html=row(btn('clear'))+html
    $('#results').innerHTML=html
  }
  function pathTo(n){
    if(!pathStart){pathStart=n;query='';return openPanel('path',true)}
    pathEnd=n
    const path=pathBetween(pathStart,n)
    let html='<small>'+t('pathNote')+'</small>'
    path.forEach((node,i)=>{
      if(i){
        const last=path[i-1],e=last.links.find(e=>e.allowed&&(e.a===node||e.b===node))
        html+='<small>'+(e.a===last?'↓ ':'↑ ')+t(e.type)+' · '+escape(e.description[state.lang])+'</small>'
      }
      html+=nodeBtn(node)
    })
    panel(t('path'),(path.length?html:t('noPath'))+row(btn('path')))
  }
  function select(n,fly=false,journey=false){
    engage()
    pause()
    if(!journey) stopTour()
    if(!n) return closePanel()
    if(!n.show) return
    if(!fly && (sky.clientWidth<=680?n.sy>sky.clientHeight*.43:n.sx>sky.clientWidth*.965-396)) fly=true
    state.panel='detail';state.selected=n;state.flying=!!fly
    state.hover=null
    if(fly) screen.camera.fly(n)
    refresh()
    detail()
    tone(fly?264:523)
  }
  function detail(){
    const n=state.selected
    const rel=n.links.filter(e=>e.allowed&&e.a.show&&e.b.show).sort((a,b)=>Number(a.type==='BELONGS_TO')-Number(b.type==='BELONGS_TO'))
    const other=state.lang==='en'?'zh':'en'
    const life=state.lang==='en'?n.life:n.life?.replace('fl. ',state.lang==='zh'?'活跃于 ':'活動期 ').replace('c. ',t('APPROX')).replace(/(.*) BCE/,'$1').replace(' CE','')
    const label=[...new Set([life?(n.life.includes('BCE')&&state.lang!=='en'?t('bce'):'')+life:t('APPROX')+year(n.year),...n.fields.map(f=>name(map.get(f)))])].join(' · ')
    const sources=n.sources.map(s=>{
      if(s.startsWith('research.html')){
        const [href,hash]=s.split('#')
        return '<a href="'+href+'?lang='+state.lang+(hash?'#'+hash:'')+'">'+t('project')+' ↗</a>'
      }
      return s.startsWith('https://')||s.startsWith('http://')?'<a href="'+escape(s)+'" target="_blank" rel="noopener noreferrer">'+escape(new URL(s).hostname)+' ↗</a>':escape(s)
    })
    const status=statusAt(n,state.year)
    const tourBar=tour?row('<span>'+(tour.i+1)+' / '+tour.steps.length+'</span>'+btn('tourPlay',t(timer?'pause':'resume'))+btn('next')+btn('end')):''
    panel(t(kind(n))+(status?' · '+t(status):''),tourBar+
      '<h3>'+name(n)+'</h3><small>'+escape(n.name[other])+'</small><p>'+label+(n.solvedYear&&n.solvedYear<=state.year?' · '+t('solved')+' '+year(n.solvedYear):'')+'</p>'+
      (n.formula?'<div class="math"></div>':'')+'<p>'+escape(n.description[state.lang])+'</p>'+
      row(btn('focus')+btn('path')+(n.type==='research'?sources[0]:''))+
      (window.AtlasLinks?.forStar(n.id,state.lang)||'')+
      (demos.includes(n.id)?kicker('labs')+'<div class="lab"></div>':'')+
      (n.type!=='research'?kicker('sources')+sources.map(s=>'<small>'+s+'</small>').join(''):'')+
      kicker('about')+rel.map(e=>{
        const v=e.a===n?e.b:e.a
        return nodeBtn(v,name(v)+'<small>'+(e.a===n?'→ ':'← ')+t(e.type)+(e.type==='BELONGS_TO'?'':' · '+escape(e.description[state.lang]))+'</small>')
      }).join('')+(allFilters()?row(btn('clear')):''))
    if(n.formula) formula($('.math'),n.formula)
    const lab=$('.lab')
    if(lab) import('./visualizations/labs.js').then(({mount})=>{if(lab.isConnected)mount(lab,n.id,state.lang)})
  }

  function stopTour(){clearInterval(timer);timer=null;tour=null}
  function next(){
    if(!tour) return
    if(++tour.i>=tour.steps.length){stopTour();detail();return}
    select(map.get(tour.steps[tour.i]),true,true)
  }
  function pause(){
    clearInterval(clock);clock=null;state.playing=false
    if(state.history) updateYear()
  }
  function updateYear(){
    if(!state.history) return
    $('#year').value=state.year
    $('.history-bar output').textContent=year(state.year)+' · '+t('era'+era(state.year))
    $('[data-act="play"]').textContent=t(state.playing?'pause':state.year===present||state.year===-600?'play':'resume')
  }
  function timeline(){
    const bar=$('.history-bar')
    bar.hidden=!state.history
    $('.timeline-toggle').hidden=state.history
    if(!state.history) return
    bar.innerHTML=row(btn('play')+'<output></output><select id="speed" aria-label="'+t('speed')+'">'+[.5,1,2,4].map(s=>'<option value="'+s+'" '+(s===state.speed?'selected':'')+'>'+s+'×</option>').join('')+'</select>'+tool('history',false,'',t('close')).replace(icon('history'),icon('close')))+
      '<input type="range" id="year" aria-label="'+t('year')+'" min="-600" max="'+present+'">'
    updateYear()
  }
  function play(){
    if(state.playing) return pause()
    closePanel()
    engage()
    if(state.year===present) state.year=-600
    state.playing=true
    playTime=performance.now()
    let cursor=state.year
    clock=setInterval(()=>{
      const now=performance.now()
      const rates=[140,120,32,22,15,9]
      cursor=Math.min(present,cursor+rates[era(cursor)]*(now-playTime)*.001*state.speed)
      playTime=now
      state.year=Math.floor(cursor)||1
      updateYear()
      refresh()
      if(cursor===present) pause()
    },90)
  }
  function clear(){
    state.filter={};state.year=present
    pause();updateYear();refresh();updateControls()
  }
  function home(){
    skip();clear();closePanel()
    state.engaged=state.explore=state.history=state.flying=false
    state.hover=null
    atlas.classList.remove('engaged')
    screen.camera.fly(null)
    updateControls();timeline()
  }
  function focusStar(id){
    const n=map.get(id)
    if(!n) return
    state.history=false
    clear();timeline()
    select(n,true)
    $('.atlas-panel .panel-head button')?.focus({preventScroll:true})
  }
  function zoom(f){engage();screen.camera.magnify(f)}
  function action(id){
    const [cmd,arg]=id.split(':')
    if(cmd==='frontier'){
      if(state.selected?.id==='frontier')return action('close')
      returnFocus=$('.research-toggle')
      return focusStar('frontier')
    }
    if(cmd==='skip') return skip()
    if(cmd==='close'){closePanel();(returnFocus?.isConnected?returnFocus:sky).focus({preventScroll:true});return}
    if(cmd==='reset') return home()
    if(cmd==='plus'||cmd==='minus') return zoom(cmd==='plus'?1.32:1/1.32)
    if(cmd==='explore'){
      if(state.explore) return home()
      closePanel();engage();state.explore=true;updateControls()
      sky.focus({preventScroll:true})
      return
    }
    if(cmd==='history'){
      if(state.history){pause();state.year=present;refresh()}
      state.history=!state.history
      closePanel()
      if(state.history) engage()
      timeline();updateControls()
      return
    }
    if(cmd==='play') return play()
    if(cmd==='path'){
      pathStart=state.selected
      pathEnd=null
      closePanel();query='';openPanel('path',true)
      return
    }
    if(cmd==='point') return pathTo(map.get(arg))
    if(cmd==='node') return select(map.get(arg),true)
    if(cmd==='focus'){state.flying=true;screen.camera.fly(state.selected);tone(220);return}
    if(cmd==='clear'){
      clear()
      if(state.panel) openPanel(state.panel,true)
      return
    }
    if(cmd==='random'){
      let pool=nodes.filter(n=>n.show&&n.type===arg)
      if(!pool.length){clear();pool=nodes.filter(n=>n.type===arg)}
      select(pool[Math.floor(Math.random()*pool.length)],true)
      return
    }
    if(cmd==='journey'){
      clear();stopTour()
      tour={i:-1,steps:journeys[arg].steps}
      timer=setInterval(next,8500)
      next()
      return
    }
    if(cmd==='next') return next()
    if(cmd==='end'){stopTour();detail();return}
    if(cmd==='tourPlay'){
      if(timer){clearInterval(timer);timer=null}
      else timer=setInterval(next,8500)
      detail();return
    }
    openPanel(cmd)
  }
  const actions={
    engage,select,enter,exploring:()=>state.explore,
    hover(n){state.hover=n}
  }
  filterGraph(graph,state)
  screen=await renderer(env,graph,state,actions)
  // The selection may have changed during the asynchronous renderer setup.
  state.lang=siteLanguage()
  controls()
  state.start=performance.now()
  if(state.intro&&!pref.get('seen')){atlas.classList.add('opening');setTimeout(skip,3120)}
  else skip()
  atlas.addEventListener('click',e=>{
    const el=e.target.closest('[data-act]')
    if(el) action(el.dataset.act)
  })
  atlas.addEventListener('change',({target:el})=>{
    if(el.dataset.filter){
      state.filter[el.dataset.filter]=el.value
      engage();refresh()
      $('#count').textContent=nodes.filter(n=>n.show).length+' / '+nodes.length
    }
    if(el.dataset.opt){
      const key=el.dataset.opt
      state[key]=el.checked
      pref.set(key,el.checked)
      if(key==='lite') screen.resize()
      if(key==='sound') tone()
    }
    if(el.id==='speed') state.speed=Number(el.value)
  })
  atlas.addEventListener('input',({target:el})=>{
    if(el.id==='atlas-query'){query=el.value;results()}
    if(el.id==='year'){
      pause()
      state.year=Number(el.value)||1
      updateYear();refresh()
      if(state.selected) detail()
      else if(state.panel==='search') results()
      else if(state.panel==='path'){
        if(pathStart&&!pathStart.show){pathStart=pathEnd=null;query=''}
        if(pathEnd&&!pathEnd.show){pathEnd=null;query=''}
        openPanel('path',true)
      } else if(state.panel==='filter') $('#count').textContent=nodes.filter(n=>n.show).length+' / '+nodes.length
    }
  })
  document.addEventListener('site:language',()=>{
    state.lang=siteLanguage()
    updateTitle()
    controls()
    if(state.panel) openPanel(state.panel,true)
  })
  updateTitle()
  function visible(on){
    if(on===active) return
    active=on
    screen.visible(on)
    updateTitle()
    if(!on){
      pause()
      if(timer){clearInterval(timer);timer=null;detail()}
    }
  }
  function key(k){
    if(k==='Escape'){
      if(state.panel) action('close')
      else home()
    } else if(k==='Home')home()
    else if(k==='/'||k==='s')openPanel('search')
    else if(k==='+'||k==='=')zoom(1.25)
    else if(k==='-')zoom(.8)
    else if(k.startsWith('Arrow')&&document.activeElement===sky){
      engage()
      screen.camera.rotate(k==='ArrowLeft'?-20:k==='ArrowRight'?20:0,k==='ArrowUp'?-20:k==='ArrowDown'?20:0)
    } else return false
    return true
  }
  return {visible,key,zoom,home,focusStar,exploring:actions.exploring,
    depart(){skip();pause();state.exit=performance.now();tone(164)},
    leave(){state.exit=0;home()}
  }
}
