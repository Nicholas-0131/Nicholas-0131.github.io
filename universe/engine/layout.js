import {seeded} from './stars.js'

// Positions are stable across reloads and independent of JSON order.
export function place(nodes,edges,aspect) {
  const portrait=aspect<.86
  for(const n of nodes){
    const [u,v,z] = n.cluster.center
    let seed=19
    for (const c of n.id) seed=Math.imul(seed,31)+c.charCodeAt(0)
    const rand=seeded(seed), normal=()=>rand()+rand()+rand()-1.5
    const anchor=n===n.cluster
    const depth = anchor?z:z+normal()*36+Math.tanh((n.year-1650)/500)*11
    let a=u, b=v
    if(!anchor){
      a+=normal()*.18
      b+=normal()*.23
      // Leave a quiet belt for the title on the initial view.
      if(Math.abs(a)<.35 && Math.abs(b)<.115) b+=(b<0?-1:1)*.12
    }
    if(portrait && Math.abs(b)<.16) b=b===0?.2:Math.sign(b)*(.14+Math.abs(b)*.5)
    const k=(148-depth)/1.48
    n.x=a*k*aspect; n.y=b*k; n.z=depth
    n.anchor=anchor
    n.color=n.type==='research'?'#f4cf89':n.cluster.color
    n.x0=n.x;n.y0=n.y
  }
  // Short springs for semantic neighbours and local repulsion with anchored centres.
  for(let pass=0;pass<13;pass++) {
    for(const {a,b,type} of edges) {
      if(type==='BELONGS_TO') continue
      const f=a.cluster===b.cluster?.008:.001
      const x=(b.x-a.x)*f,y=(b.y-a.y)*f
      if(!a.anchor) { a.x+=x;a.y+=y }
      if(!b.anchor) { b.x-=x;b.y-=y }
    }
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i]
      if(a.anchor) continue
      for(let j=0;j<nodes.length;j++){
        if(i===j) continue
        const b=nodes[j]
        const x=a.x-b.x, y=a.y-b.y, z=(a.z-b.z)*.09
        const d=x*x+y*y+z*z
        if(d>18 || d===0) continue
        const f=.11*(4.3/Math.sqrt(d)-1)
        a.x+=x*f; a.y+=y*f
      }
      a.x+=(a.x0-a.x)*.045;a.y+=(a.y0-a.y)*.045
    }
  }
}

// Relax the visible neighbours once on selection. Preserve their relative depth
// and general direction while separating pairs that would lie on the same ray.
export function constellation(nodes,target) {
  const group=nodes.filter(n=>n.near&&n.show)
  for (const n of group) {
    const x=n.x-target.x,y=n.y-target.y,z=n.z-target.z
    const r=Math.hypot(x,y,z)||1
    n.local={x:x/r,y:y/r,z:z/r*.6}
  }
  const gap=Math.min(.78,2.7/Math.sqrt(group.length))
  for(let k=0;k<32;k++)for(const a of group){
    const p=a.local
    for(const b of group){
      if(a===b)continue
      const dx=p.x-b.local.x,dy=p.y-b.local.y
      const d=Math.hypot(dx,dy)||1
      if(d<gap){
        const push=(gap-d)*.28/d
        p.x+=dx*push;p.y+=dy*push
      }
    }
    const r=Math.hypot(p.x,p.y)||1
    const scale=Math.min(1.04,Math.max(.57,r))/r
    p.x*=scale;p.y*=scale
  }
}

export function createCamera(reduce) {
  const base={x:0,y:0,z:0,yaw:0,pitch:0,zoom:1}
  const c={...base}
  let flight, scale=1
  const clamp=x=>Math.min(12, Math.max(.48,x))
  function fly(node){
    const to=node?{...c,x:node.x,y:node.y,z:node.z,zoom:3.65}:base
    flight={from:{...c},to,start:performance.now()}
    scale=to.zoom
  }
  function stop() {flight=null;scale=c.zoom}
  return Object.assign(c,{
    fly,stop,
    rotate(dx,dy) {
      stop()
      c.yaw-=dx*.004
      c.pitch=Math.max(-1.4,Math.min(1.4,c.pitch+dy*.004))
    },
    magnify(f) {if(flight) stop();scale=clamp(scale*f)},
    update(now,dt,intro,depart,drift,destination){
      if(flight) {
        const t=reduce.matches?1:Math.min(1,Math.max(0,(now-flight.start)/1150))
        const ease=t*t*(3-2*t)
        const {from,to}=flight
        for(const k in base) c[k]=from[k]+(to[k]-from[k])*ease
        if(t===1) flight=null
      } else c.zoom+=(scale-c.zoom)*(reduce.matches?1:1-Math.exp(-dt/88))
      // Keep the departure independent of the user's zoom/flight. Use the
      // same temporary camera for the WebGL sky and the projected stars.
      const view=depart&&destination?{
        x:c.x+(destination.x-c.x)*depart,
        y:c.y+(destination.y-c.y)*depart,
        z:c.z+(destination.z-c.z)*depart,
        yaw:c.yaw,pitch:c.pitch,zoom:c.zoom+(1.52-c.zoom)*depart
      }:c
      const r=148/(view.zoom*(1+.38*(1-intro)))
      const ca=Math.cos(c.yaw),sa=Math.sin(c.yaw),cb=Math.cos(c.pitch),sb=Math.sin(c.pitch)
      view.dx=r*sa*cb; view.dy=r*sb; view.dz=r*ca*cb
      c.project=(n,w,h) => {
        const x=n.x-view.x,y=n.y-view.y,z=n.z-view.z
        const p=x*sa+z*ca
        const depth=r-(p*cb+y*sb)
        const m=h*1.48/Math.max(2,depth)
        n.sx=w/2+(x*ca-z*sa)*m+drift*m
        n.sy=h/2-(y*cb-p*sb)*m
        n.scale=148/depth
        n.on=depth>2 && n.sx>-40 && n.sx<w+40 && n.sy>-40 && n.sy<h+40
      }
      return view
    }
  })
}
