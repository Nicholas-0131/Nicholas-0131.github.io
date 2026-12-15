import {createStars} from './stars.js'
import {place, createCamera, constellation} from './layout.js?v=2'

const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{const t=clamp(x);return t*t*(3-2*t)}
const cache=new Map()
const epochs=[
  ['pythagoras','euclid','archimedes'],
  ['newton','leibniz','euler'],
  ['gauss','riemann','galois'],
  ['hilbert','poincare','noether','cartan'],
  ['mirzakhani','tao','deng','frontier']
]
function sprite(color, shape){
  const key=color+shape
  if(cache.has(key)) return cache.get(key)
  const el=document.createElement('canvas')
  el.width=el.height=128
  const c=el.getContext('2d')
  c.translate(64,64)
  const g=c.createRadialGradient(0,0,0,0,0,64)
  for(const [at,alpha] of [[0,'ff'],[.065,'ef'],[.13,'7a'],[.25,'2a'],[.5,'0e'],[1,'00']])
    g.addColorStop(at,color+alpha)
  c.fillStyle=g;c.fillRect(-64,-64,128,128)
  if(shape==='theorem'||shape==='discipline'||shape==='mathematician'){
    const a=shape==='mathematician'?14:shape==='theorem'?36:62
    for(let i=0;i<4;i++){
      const ray=c.createLinearGradient(0,0,0,-a)
      ray.addColorStop(0,'#ffffff');ray.addColorStop(1,color+'00')
      c.fillStyle=ray
      c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(-1,-3,-.6,-10,0,-a)
      c.bezierCurveTo(.6,-10,1,-3,4,0);c.fill();c.rotate(Math.PI/2)
    }
  }
  c.fillStyle=shape==='problem'?'#040811':'white'
  c.beginPath();c.arc(0,0,shape==='problem'?7:4.2,0,7);c.fill()
  c.strokeStyle=color;c.lineWidth=1.9
  if(shape==='book'||shape==='research'||shape==='problem'){
    c.beginPath();c.ellipse(0,0,shape==='problem'?8:21,shape==='book'?7:shape==='problem'?8:21,-.52,0,7);c.stroke()
  }
  cache.set(key,el)
  return el
}

// Build a still of the homepage globe once per departure. Work in CSS
// pixels so the two canvases can use different pixel ratios.
function landingGrid(nodes,canvas,w,h){
  const figure=document.querySelector('#math-figure canvas')?.getBoundingClientRect()
  if(!figure?.width||!figure.height) return null
  const rect=canvas.getBoundingClientRect()
  const cx=figure.left-rect.left+figure.width/2, cy=figure.top-rect.top+figure.height/2
  if(cx<0||cx>w||cy<0||cy>h) return null
  const r=163*Math.min(figure.width/520,figure.height/420)
  const cp=Math.cos(.34),sp=Math.sin(.34),cr=Math.cos(.35),sr=Math.sin(.35)
  const front=new Path2D(),back=new Path2D(),points=[]
  function project(u,v){
    const x=Math.cos(u+.15)*Math.cos(v),z=Math.sin(u+.15)*Math.cos(v)
    const y=Math.sin(v)*cp-z*sp
    return {x:cx+r*(x*cr-y*sr),y:cy-r*(x*sr+y*cr),depth:z*cp+Math.sin(v)*sp}
  }
  function arc(meridian,angle){
    let last
    for(let i=0;i<=(meridian?48:96);i++){
      const a=i*Math.PI/48
      const p=meridian?project(angle,a-Math.PI/2):project(a,angle)
      if(meridian&&i%2===0&&i>0&&i<48) points.push(p)
      if(last){
        const path=p.depth>0?front:back
        path.moveTo(last.x,last.y);path.lineTo(p.x,p.y)
      }
      last=p
    }
  }
  for(let i=0;i<24;i++) arc(true,i*Math.PI/12)
  for(let i=-5;i<=5;i++) arc(false,i*Math.PI/12)
  // Pair neighbours in horizontal bands to keep their paths coherent.
  const rows=nodes.slice().sort((a,b)=>a.sy-b.sy)
  points.sort((a,b)=>a.y-b.y)
  const step=Math.ceil(Math.sqrt(rows.length)),targets=new Map()
  const samples=rows.map((_,i)=>points[Math.floor((i+.5)*points.length/rows.length)])
  for(let i=0;i<rows.length;i+=step){
    const row=rows.slice(i,i+step).sort((a,b)=>a.sx-b.sx)
    const band=samples.slice(i,i+step).sort((a,b)=>a.x-b.x)
    row.forEach((n,j)=>targets.set(n,band[j]))
  }
  return {front,back,targets}
}

function bindPointers(el,camera,pick,actions){
  const pointers=new Map()
  let drag,dist,tap
  const point=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
  el.onpointerdown=e=>{
    if(e.button!==0) return
    el.setPointerCapture(e.pointerId)
    camera.stop()
    const p=point(e)
    pointers.set(e.pointerId,p)
    if(pointers.size===1) drag={p,last:p,moved:false}
    else {dist=distance();drag.moved=true;drag.pinch=true;drag.swipe=false;actions.engage()}
  }
  el.onpointermove=e=>{
    const p=point(e)
    if(!pointers.has(e.pointerId)){
      const n=pick(...p)
      el.style.cursor=n?'pointer':'grab'
      actions.hover(n)
      return
    }
    pointers.set(e.pointerId,p)
    if(pointers.size>1){
      const d=distance()
      if(d>1 && dist>1) camera.magnify(d/dist)
      dist=d
      return
    }
    if(drag.pinch) return
    const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1]
    if(!drag.moved && Math.hypot(dx,dy)<6) return
    if(!drag.moved) {
      drag.swipe=e.pointerType==='touch'&&!actions.exploring()&&dy<0&&-dy>Math.abs(dx)*1.6
      actions.engage()
    }
    drag.moved=true
    if(!drag.swipe) camera.rotate(p[0]-drag.last[0],p[1]-drag.last[1])
    drag.last=p
  }
  el.onpointerleave=()=>actions.hover(null)
  el.onlostpointercapture=e=>pointers.delete(e.pointerId)
  el.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||pointers.size) return
    const p=point(e)
    if(!drag.pinch&&drag.swipe&&drag.p[1]-p[1]>48) return actions.enter()
    if(drag.moved) return
    const n=pick(...p,e.pointerType==='touch'?16:9)
    const double=n&&tap?.n===n&&performance.now()-tap.time<420
    tap={n,time:performance.now()}
    actions.select(n,double)
  }
}

export async function renderer({sky,atlas,reduce},graph,state,actions) {
  const {nodes,edges}=graph
  const stars=await createStars(sky,state.lite)
  const canvas=document.createElement('canvas')
  sky.append(canvas)
  const c=canvas.getContext('2d')
  const camera=createCamera(reduce)
  const geometry=graph.map.get('geometry')
  let landing,departure
  let w,h,dpr,labels=[],running=false,frame,prev=0,offsetX=0,offsetY=0
  let slow=0,adaptive=false,lastSelection,lite
  const heading=atlas.querySelector('.atlas-heading')
  let titleHeight=heading.offsetHeight
  new ResizeObserver(()=>{titleHeight=heading.offsetHeight}).observe(heading)
  function resize(){
    const old=w/h
    const width=sky.clientWidth,height=sky.clientHeight
    const lowPower=state.lite||adaptive
    const ratio=Math.min(devicePixelRatio,lowPower?1.15:1.8)
    if(!height||!width||(w===width&&h===height&&dpr===ratio&&lowPower===lite)) return
    w=width;h=height;dpr=ratio;lite=lowPower
    departure=0
    canvas.width=w*dpr;canvas.height=h*dpr
    c.setTransform(dpr,0,0,dpr,0,0)
    stars.resize(w,h,dpr,lite)
    if(old!==w/h){
      place(nodes,edges,w/h)
      lastSelection=null
      if(state.selected) camera.fly(state.selected)
    }
  }
  resize()
  new ResizeObserver(resize).observe(sky)
  function pick(x,y,pad=8) {
    for(const box of labels) if(x>=box.x&&x<=box.r&&y>=box.y&&y<=box.b) return box.n
    let best,score=Infinity
    for(const n of nodes){
      if(!n.on||!n.show||n.alpha<.06) continue
      const d=Math.hypot(x-n.sx,y-n.sy)
      const rank=d/(1+Math.min(48,n.radius)*.035)+(state.selected&&!n.near&&n!==state.selected?6:0)
      if(d<pad+n.radius*.16 && rank<score) {best=n;score=rank}
    }
    return best
  }
  bindPointers(sky,camera,pick,actions)

  function drawLabels(dt,opacity) {
    const mobile=w<680
    const limit=mobile?5:8
    const level=camera.zoom>5?3:camera.zoom>2.25?2:camera.zoom>1.25||state.engaged?1:0
    const focus=state.hover||state.selected
    const priority=n=>n===focus?200:n===state.selected?180:n.near?(n.type==='discipline'?65:80+n.importance):n.anchor?30+n.importance:n.importance
    const candidates=nodes.filter(n=>n.on&&n.show&&n.alpha>.1&&
      (n===focus||n===state.selected||n.near||(!state.selected&&
      (n.anchor||level>0&&n.importance>=10-level*3))))
      .sort((a,b)=>priority(b)-priority(a))
    labels=[]
    const rects=state.engaged?[]:[{x:w*(mobile?.03:.135),y:h*.485-titleHeight/2-12,r:w*(mobile?.97:.865),b:h*.485+titleHeight/2+8}]
    rects.push({x:w*.5-124,y:h-131,r:w*.5+124,b:h})
    if(state.panel==='detail') rects.push(mobile?{x:0,y:h*.43,r:w,b:h}:{x:w-410-w*.034,y:70,r:w,b:h})
    c.textBaseline='middle'
    for(const n of candidates) {
      if(labels.length>=limit+level*(mobile?3:7)) break
      const name=n.name[state.lang],large=n.anchor||n===focus
      const txt=n.anchor&&state.lang==='en'?name.toUpperCase():name
      const size=large?(mobile?10:Math.max(11,Math.min(14,w/113))):12
      c.font=(large?'500 ':'400 ')+size+'px '+(large?'Arial, sans-serif':'Georgia, serif')
      c.letterSpacing=large?(mobile?'1.1px':'2px'):'0.2px'
      const width=c.measureText(txt).width+8
      const pad=large?(mobile?16:23):10
      const x=n.sx, y=n.sy
      let placed=false
      for(const [xx,yy] of [[x-width/2,y+pad+5],[x-width/2,y-pad-5],[x+pad,y],[x-width-pad,y]]){
        const box={x:xx,y:yy-9,r:xx+width,b:yy+9,n}
        if(box.x<10||box.r>w-10||box.y<70||box.b>h-84) continue
        if(rects.some(q=>box.r>q.x-10&&box.x<q.r+10&&box.b>q.y-6&&box.y<q.b+6)) continue
        labels.push(box);rects.push(box);placed=true
        n.label=reduce.matches?1:Math.min(1,(n.label||0)+dt/250)
        c.globalAlpha=n.label*opacity*clamp(n.alpha*1.5)
        c.fillStyle=n===focus?'#ffe4a8':n.anchor?n.color:'#d9e1f2'
        c.shadowColor='#010407';c.shadowBlur=5
        c.fillText(txt,xx+4,yy);c.shadowBlur=0
        break
      }
      if(!placed) n.label=0
    }
    c.letterSpacing='0px'
  }
  function render(now){
    if(!running) return
    frame=requestAnimationFrame(render)
    if(now-prev<(reduce.matches?66:state.lite||adaptive?30:14)) return
    const dt=Math.min(100,now-prev);prev=now
    if(!reduce.matches&&!adaptive&&!state.lite&&now-state.start>4000){
      slow=Math.max(0,slow+(dt>39?1:-1))
      if(slow>45){adaptive=true;resize()}
    }
    const t=reduce.matches?0:now*.001
    const intro=state.intro?clamp((now-state.start)/3250):1
    const epoch=intro*6.5
    const highlights=epochs[Math.floor(epoch)]
    const flare=highlights?Math.sin(Math.PI*(epoch%1)):0
    const elapsed=state.exit&&!reduce.matches?Math.max(0,now-state.exit):0
    if(departure!==state.exit){
      departure=state.exit
      landing=departure&&!reduce.matches?landingGrid(nodes,canvas,w,h):null
    }
    const flight=ease(elapsed/640)
    const gather=landing?ease((elapsed-235)/695):0
    const trail=landing?ease(elapsed/200)*(1-ease((elapsed-600)/320)):0
    const links=clamp((intro-.61)*4)*(1-ease((elapsed-90)/320))
    const fade=reduce.matches?1:1-Math.exp(-dt/165)
    const detail=state.panel==='detail'&&state.flying
    offsetX+=((detail&&w>680?-Math.min(w*.2,215):0)-offsetX)*fade
    offsetY+=((detail&&w<=680?-h*.25:0)-offsetY)*fade
    const view=camera.update(now,dt,intro,flight,Math.sin(t*.15)*.52,geometry)
    stars.draw(view,t)
    c.clearRect(0,0,w,h)
    // A smooth local focus lens compresses distant neighbours in 3D, before
    // projecting, so the constellation stays visible on narrow screens.
    const selected=state.selected
    if(selected!==lastSelection){
      if(selected) constellation(nodes,selected)
      lastSelection=selected
    }
    const lens=detail?clamp((camera.zoom-1)/2.55):0
    const spread=Math.min(w/h*.32,w<=680?.145:.30)*100/3.65
    const f=reduce.matches?1:1-Math.exp(-dt/112)
    if(trail) c.beginPath()
    for(const n of nodes){
      const near=selected&&n.near&&n.show
      let tx=n.x,ty=n.y,tz=n.z
      if(near && lens>0 && n.local){
        tx+=(selected.x+spread*n.local.x-tx)*lens
        ty+=(selected.y+spread*n.local.y-ty)*lens
        tz+=(selected.z+spread*n.local.z-tz)*lens
      }
      const pos=n.renderPos??={x:tx,y:ty,z:tz}
      pos.x+=(tx-pos.x)*f;pos.y+=(ty-pos.y)*f;pos.z+=(tz-pos.z)*f
      camera.project(pos,w,h)
      const x=n.sx,y=n.sy
      n.sx=pos.sx;n.sy=pos.sy;n.scale=pos.scale
      n.sx+=offsetX;n.sy+=offsetY
      const p=gather&&landing.targets.get(n)
      if(p){
        n.sx+=(p.x-n.sx)*gather
        n.sy+=(p.y-n.sy)*gather
      }
      n.on=n.scale>0&&n.scale<74&&n.sx>-50&&n.sx<w+50&&n.sy>-50&&n.sy<h+50
      if(trail&&n.on&&n.alpha>.18){
        const dx=x-n.sx,dy=y-n.sy,d=Math.hypot(dx,dy)
        if(d>1&&d<Math.max(w,h)*.35){
          const k=Math.min(48/d,32/dt)
          c.moveTo(n.sx-dy*.53/d,n.sy+dx*.53/d)
          c.lineTo(n.sx+dx*k,n.sy+dy*k)
          c.lineTo(n.sx+dy*.53/d,n.sy-dx*.53/d)
        }
      }
      const focus=n===state.selected||n===state.hover
      const seq=n.year<500?0:n.year<1780?1:n.year<1870?2:n.year<1960?3:4
      const appear=clamp((epoch-seq)*1.8)
      const title=!state.engaged && Math.abs(n.sy/h-.5)<.116&&Math.abs(n.sx/w-.5)<.38
      const ui=n.sy<90||n.sy>h-114&&Math.abs(n.sx-w/2)<145
      const featured=highlights?.includes(n.id)
      const target=!n.show?0:focus||featured?1:state.selected&&!n.near?.13:ui?.15:title?.19:n.anchor||n.near?1:.34+n.importance*.055
      n.alpha=(n.alpha??0)+(target*appear-(n.alpha??0))*fade
      const size=n.anchor?(near?21:42):n.type==='concept'?(near?15:10):8+n.importance*1.33
      n.radius=size*Math.min(2.1,Math.sqrt(Math.max(.62*.62,n.scale)))*(focus?1.5:w<680?.64:1)
      if(featured) n.radius*=1+flare*(n.type==='research'?.35:1.6)
      if(p) n.radius+=(8+p.depth*3-n.radius)*gather
    }

    c.globalCompositeOperation='lighter'
    if(trail){
      c.fillStyle='#c9dfff';c.globalAlpha=.36*trail;c.fill()
    }
    if(landing&&elapsed>530){
      const wire=ease((elapsed-530)/370)
      c.strokeStyle='#a5c9f8';c.lineWidth=.75
      c.globalAlpha=wire*.13;c.stroke(landing.back)
      c.globalAlpha=wire*.42;c.stroke(landing.front)
    }
    if(links) for(const edge of edges){
      const {a,b}=edge
      if((!a.on&&!b.on)||a.scale<0||b.scale<0||!edge.allowed) continue
      const dx=a.sx-b.sx,dy=a.sy-b.sy
      const hot=edge.hot
      const opacity=hot?.62:state.selected?.05:state.filter.relation?.72:edge.type==='BELONGS_TO'?.14:
        Math.min(a.importance,b.importance)>=8?.46:.22
      const attenuation=hot?1:Math.min(1,(h*.18*camera.zoom)**2/(dx*dx+dy*dy||1))
      const alpha=opacity*attenuation*Math.min(a.alpha,b.alpha)*links
      if(alpha<.014) continue
      c.globalAlpha=alpha;c.lineWidth=hot?1.15:.72;c.strokeStyle=hot?'#ffdf9d':a.color
      c.beginPath();c.moveTo(a.sx,a.sy)
      if(a.cluster!==b.cluster && !hot) c.quadraticCurveTo((a.sx+b.sx)*.5+(a.sy-b.sy)*.18,(a.sy+b.sy)*.5+(b.sx-a.sx)*.18,b.sx,b.sy)
      else c.lineTo(b.sx,b.sy)
      c.stroke()
    }
    for(const n of nodes){
      if(!n.on || n.alpha<.01) continue
      const focus=n===state.selected||n===state.hover
      const pulse=n.type==='conjecture'?.84+.16*Math.sin(2*t+n.z):1
      const r=n.radius*pulse
      c.globalAlpha=n.alpha
      const s=sprite(n.color,n.type)
      if(n.anchor&&gather<1){
        c.save()
        c.translate(n.sx,n.sy);c.rotate(-.38+n.z*.015);c.scale(1,.42)
        c.globalAlpha=n.alpha*.52*(1-gather)
        c.drawImage(sprite(n.color,'cloud'),-r*4,-r*4,r*8,r*8)
        c.restore()
      }
      if(n.type==='problem') c.globalCompositeOperation='source-over'
      c.drawImage(s,n.sx-r,n.sy-r,2*r,2*r)
      if(n.type==='problem') c.globalCompositeOperation='lighter'
      if(focus&&!elapsed){
        c.strokeStyle='#ffde9d';c.lineWidth=1
        c.beginPath();c.arc(n.sx,n.sy,Math.max(12,r*.29)+Math.sin(2*t),0,Math.PI*2);c.stroke()
      }
    }
    c.globalCompositeOperation='source-over'
    const labelOpacity=clamp((intro-.77)*6)*(1-ease(elapsed/260))
    if(labelOpacity) drawLabels(dt,labelOpacity)
    else labels=[]
    c.globalAlpha=1
  }
  return {camera,resize,visible(on){
    if(running===on) return
    running=on
    if(on) frame=requestAnimationFrame(render)
    else cancelAnimationFrame(frame)
  }}
}
