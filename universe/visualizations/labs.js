// Every experiment is self-contained, drawn on demand, with no animation loop.
export function mount(host,id,lang) {
  const L=s=>s.split('|')[{en:0,zh:1,ja:2}[lang]]
  const canvas=document.createElement('canvas'), note=document.createElement('small'), result=document.createElement('p')
  canvas.width=680;canvas.height=420
  canvas.style.cssText='width:100%;display:block;background:#0b1625;touch-action:none;cursor:crosshair;margin:10px 0'
  result.style.cssText='color:#f0d8a1;font-size:14px'
  result.setAttribute('aria-live','polite')
  host.append(note,canvas,result)
  const c=canvas.getContext('2d')
  c.scale(2,2)
  const {PI,cos,sin,hypot,acos,sqrt,abs}=Math
  const gold='#efc884', blue='#87c9ff', teal='#8be1cd', line='#466077'
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  const fix=x=>x.toFixed(2)
  const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
  const path=(points,color=blue,fill,width=1.5)=>{
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const dot=([x,y],r=5,color=gold)=>{
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
  }
  const text=(txt,x,y,color='#e7edf4')=>{
    c.fillStyle=color;c.font='13px Georgia, serif';c.fillText(txt,x,y)
  }
  let paint,down,move,drag=false
  function draw(){c.clearRect(0,0,340,210);paint()}
  const help=s=>canvas.ariaLabel=note.textContent=L(s)
  const output=s=>result.textContent=s
  function range(label,min,max,value,step=1){
    const box=document.createElement('label'), input=document.createElement('input')
    box.style.whiteSpace='nowrap'
    input.type='range';Object.assign(input,{min,max,step,value})
    input.style.cssText='flex:1;min-width:0'
    input.oninput=draw
    box.append(L(label),input);host.append(box)
    return input
  }
  const val=input=>Number(input.value)
  const nearest=(points,x,y)=>points.reduce((a,p,i)=>hypot(p[0]-x,p[1]-y)<hypot(points[a][0]-x,points[a][1]-y)?i:a,0)
  const xy=e=>{
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*340/r.width,(e.clientY-r.top)*210/r.height]
  }
  canvas.onpointerdown=e=>{
    if(!down&&!move)return
    canvas.setPointerCapture(e.pointerId);drag=true
    down?.(...xy(e));move?.(...xy(e));draw()
  }
  canvas.onpointermove=e=>{if(drag&&move){move(...xy(e));draw()}}
  canvas.onlostpointercapture=()=>drag=false

  if(id==='pythagorean'){
    help('Drag a golden vertex. The three squares show the areas.|拖动金色顶点，比较三个正方形的面积。|金色の頂点を動かし、三つの正方形の面積を比べます。')
    const a=range('a|a|a',1,6,4,.1),b=range('b|b|b',1,6,3,.1)
    let side
    const A=()=>[140+10*val(a),133],B=()=>[140,133-10*val(b)]
    down=(x,y)=>side=nearest([A(),B()],x,y)
    move=(x,y)=>{if(side)b.value=(133-y)/10;else a.value=(x-140)/10}
    paint=()=>{
      function square([x,y],[u,v],color,label){
        const dx=v-y,dy=x-u
        path([[x,y],[u,v],[u+dx,v+dy],[x+dx,y+dy]],color,color+'33')
        text(label,(x+u+dx)/2-5,(y+v+dy)/2+4,color)
      }
      const o=[140,133]
      square(o,B(),blue,'b²');square(B(),A(),gold,'c²');square(A(),o,teal,'a²')
      path([[140,126],[147,126],[147,133]],'#ffffff')
      dot(A());dot(B())
      const x=val(a),y=val(b)
      output('a = '+x+'   b = '+y+'   c ≈ '+fix(hypot(x,y))+'    ⟶    '+fix(x*x)+' + '+fix(y*y)+' = '+fix(x*x+y*y))
    }
  } else if(id==='ftc'){
    help('Drag the interval ends. The lower curve is accumulated area.|拖动区间端点。下方曲线表示从 a 起的累计积分。|区間の端を動かします。下の曲線は a からの累積積分です。')
    const a=range('a|a|a',0,6.2,1,.01),b=range('b|b|b',0,6.28,4,.01)
    let end
    down=x=>end=abs(20+48*val(a)-x)<abs(20+48*val(b)-x)?a:b
    move=x=>end.value=clamp((x-20)/48,end===a?0:val(a),end===a?val(b):6.28)
    paint=()=>{
      if(val(a)>val(b)) (document.activeElement===a?b:a).value=document.activeElement.value
      const [l,r]=[val(a),val(b)]
      const f=x=>[20+48*x,87-31*(1.3+sin(x))]
      const F=x=>1.3*(x-l)+cos(l)-cos(x)
      const g=x=>[20+48*x,192-9*F(x)]
      path([[20,87],[322,87]],line)
      path([[f(l)[0],87],...series(100,t=>f(l+t*(r-l))),[f(r)[0],87]],teal,teal+'44')
      path(series(150,t=>f(6.28*t)))
      path([[20,192],[322,192]],line)
      path(series(150,t=>g(l+(6.28-l)*t)),gold)
      dot(f(l));dot(f(r));dot(g(r));text('f(x) = 1.3 + sin x',204,28)
      text('F′(x) = f(x)',26,129,gold)
      output('a = '+fix(l)+'   b = '+fix(r)+'   ∫ₐᵇ f(x) dx = F(b) ≈ '+fix(F(r)))
    }
  } else if(id==='fourier-series'){
    help('Odd harmonics approximate a square wave.|用奇次谐波逼近方波。|奇数次の高調波で矩形波を近似します。')
    const count=range('Terms|项数|項数',1,48,4)
    paint=()=>{
      path([[12,105],[328,105]],line)
      path([[12,165],[170,165],[170,45],[328,45]],teal)
      const n=val(count)
      path(series(720,t=>{
        let y=0
        for(let k=1;k<2*n;k+=2)y+=4/PI*sin(k*(2*t-1)*PI)/k
        return [12+316*t,105-60*y]
      }),gold)
      text('−π',12,120);text('π',318,120)
      output('N = '+n+'    ·    (4/π) Σ sin((2k−1)x)/(2k−1),   k = 1 … N')
    }
  } else if(id==='convex-hull'){
    help('Drag any point. The outline is the convex hull.|拖动任一点，轮廓为实时计算的凸包。|点を動かすと凸包の輪郭が変わります。')
    const pts=[[25,89],[47,145],[118,33],[184,67],[163,175],[108,103],[294,53],[305,148],[201,126]]
    let i
    down=(x,y)=>i=nearest(pts,x,y)
    move=(x,y)=>pts[i]=[clamp(x,8,332),clamp(y,8,202)]
    const cross=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(u-x)*(b-y)
    function half(arr){
      const h=[]
      for(const p of arr){
        while(h.length>=2&&cross(h.at(-2),h.at(-1),p)<=0)h.pop()
        h.push(p)
      }
      return h.slice(0,-1)
    }
    paint=()=>{
      const order=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
      const hull=[...half(order),...half(order.reverse())]
      path(hull,teal,teal+'20')
      pts.forEach(p=>dot(p,5,hull.includes(p)?gold:blue))
      const area=abs(hull.reduce((s,p,i)=>s+cross([0,0],p,hull[(i+1)%hull.length]),0))/2
      output(L('Vertices|顶点数|頂点数')+' '+hull.length+'    ·    '+L('Area|面积|面積')+' ≈ '+fix(area)+' px²')
    }
  } else if(id==='convex-kakeya'){
    help('Unit segments inside an equilateral triangle of height 1. Choose a direction.|在高为 1 的等边三角形中转动单位线段，观察平移如何随方向改变。|高さ 1 の正三角形に入る単位線分の方向を選びます。')
    const angle=range('θ|θ|θ',0,180,27)
    paint=()=>{
      const a=val(angle)*PI/180,d=[cos(a),sin(a)]
      const V=[[0,2/3],[-1/sqrt(3),-1/3],[1/sqrt(3),-1/3]]
      const plot=([x,y])=>[170+171*x,192-171*(y+1/3)]
      path(V.map(plot),blue,blue+'18')
      // Inward normals. A segment fits iff each endpoint lies in all half-planes.
      // Barycentric weights opposite each side equal distances, since altitude = 1.
      const weights=V.map(([x,y])=>.75*abs(x*d[0]+y*d[1]))
      const spare=(1-weights.reduce((x,y)=>x+y,0))/3
      const p=V.reduce((s,v,i)=>v.map((x,j)=>s[j]+x*(weights[i]+spare)),[0,0])
      const ends=[-.5,.5].map(t=>plot(p.map((x,i)=>x+t*d[i])))
      path(ends,gold,null,2.4)
      ends.forEach(p=>dot(p,4))
      dot(plot(p),3,teal)
      output('θ = '+val(angle)+'°   ·   |AB| = 1   ·   A△ = 1/√3')
    }
  } else if(id==='clt'){
    help('Repeat 4,000 samples of n fair coin tosses. Compare the standardized means with a normal density.|重复 4000 组，每组抛 n 次公平硬币，比较标准化均值与正态密度。|公平な硬貨を n 回投げる試行を4000組行い、標準化平均と正規密度を比較します。')
    const count=range('n|n|n',1,120,12)
    const rerun=document.createElement('button')
    rerun.textContent=L('↻ Repeat|↻ 重复实验|↻ 再実験')
    rerun.onclick=draw;host.append(rerun)
    paint=()=>{
      const n=val(count),vals=new Array(n+1).fill(0)
      for(let j=0;j<4000;j++){
        let k=0
        for(let i=0;i<n;i++)if(Math.random()<.5)k++
        vals[k]++
      }
      const width=2/sqrt(n)
      c.fillStyle=blue+'99'
      vals.forEach((v,i)=>{const x=(2*i-n)/sqrt(n);c.fillRect(170+40*(x-width/2),180,40*width-1,-360*v/4000/width)})
      path(series(160,t=>[10+t*320,180-360*Math.exp(-.5*(8*t-4)**2)/sqrt(2*PI)]),gold)
      path([[10,180],[330,180]],line)
      for(let i=-3;i<=3;i++) text(i,166+i*40,197)
      output('n = '+n+'   ·   Z = 2√n (X̄ − ½)')
    }
  } else {

    // Orthographic projection, depth-sorted quadrilaterals for orientable
    // surfaces and for the Möbius strip (no global choice of normals).
    let tilt=.58,yaw=.6,px,py
    const rotate=([x,y,z])=>{
      const a=x*cos(yaw)-y*sin(yaw),b=x*sin(yaw)+y*cos(yaw)
      return [a,b*sin(tilt)-z*cos(tilt),b*cos(tilt)+z*sin(tilt)]
    }
    const screen=([x,y])=>[170+85*x,105+85*y]
    function mesh(fn,m,n){
      const faces=[]
      for(let i=0;i<m;i++)for(let j=0;j<n;j++){
        const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>rotate(fn(a/m,b/n)))
        const z=p.reduce((s,r)=>s+r[2]/4,0)
        faces.push({p,z})
      }
      for(const {p,z} of faces.sort((a,b)=>a.z-b.z)){
        path(p.map(screen),'#76bce4aa','hsl(211 58% '+(23+z*11)+'%)',.5)
      }
    }
    down=(x,y)=>{px=x;py=y}
    move=(x,y)=>{yaw+=(x-px)*.018;tilt+=(y-py)*.018;px=x;py=y}
    if(id==='geodesic'){
      help('Choose two points on the visible unit hemisphere. The shorter great-circle arc is shown.|在可见单位半球上点选两点，显示较短的大圆弧。|見えている単位半球で2点を選ぶと短い方の大円弧を示します。')
      const pts=[[-.7,.1,sqrt(.5)],[.4,-.6,sqrt(.48)]]
      let ix=0
      down=()=>ix=1-ix
      move=(x,y)=>{
        const u=(x-170)/85,v=(y-105)/85
        if(u*u+v*v<1)pts[ix]=[u,v,sqrt(1-u*u-v*v)]
      }
      paint=()=>{
        mesh((u,v)=>[sin(PI*v)*cos(u*2*PI),sin(PI*v)*sin(u*2*PI),cos(PI*v)],24,16)
        const [a,b]=pts
        const angle=acos(clamp(a.reduce((s,x,i)=>s+x*b[i],0),-1,1))
        path(series(60,t=>screen(angle<1e-6?a:a.map((x,i)=>(sin((1-t)*angle)*x+sin(t*angle)*b[i])/sin(angle)))),gold,null,2.6)
        pts.forEach(p=>dot(screen(p)))
        output('d(A,B) = arccos(A · B) ≈ '+fix(angle))
      }
    } else if(id==='mobius-strip'){
      help('Drag to rotate this one-sided surface. Follow the single gold boundary.|拖动旋转单侧曲面，沿金线追踪唯一的边界。|ドラッグで回転し、一本につながる金色の境界をたどります。')
      const strip=(u,v)=>{
        const s=.52*(v-.5),r=1+s*cos(PI*u)
        return [r*cos(2*PI*u),r*sin(2*PI*u),s*sin(PI*u)]
      }
      paint=()=>{
        mesh(strip,64,8)
        path(series(200,t=>screen(rotate(strip(t*2,0)))),gold)
        output('(0, v) ∼ (2π, −v)')
      }
    } else if(id==='gauss-bonnet'){
      help('Unit spherical cap of polar angle θ. Drag to rotate.|特例：极角为 θ 的单位球冠。拖动旋转。|特例は極角 θ の単位球冠です。ドラッグで回転します。')
      const angle=range('θ|θ|θ',15,162,74)
      paint=()=>{
        const t=val(angle)*PI/180
        const cap=(u,v)=>[sin(v*t)*cos(2*PI*u),sin(v*t)*sin(2*PI*u),cos(v*t)]
        mesh(cap,32,15)
        path(series(120,u=>screen(rotate(cap(u,1)))),gold,null,2)
        output('∫K dA + ∮kᵍ ds ≈ '+fix(2*PI*(1-cos(t)))+' + ('+fix(2*PI*cos(t))+') = 2πχ,  χ = 1')
      }
    } else if(id==='stokes'){
      help('Example on the upward-oriented paraboloid z = x² + y², with ω = x dy. Vary its radius or drag to rotate.|特例：取向向上的抛物面 z = x² + y²，ω = x dy。调节半径或拖动旋转。|上向きの放物面 z = x² + y² と ω = x dy の例。半径を変えたり、ドラッグで回転できます。')
      const radius=range('r|r|r',.1,1, .86,.01)
      paint=()=>{
        const r=val(radius)
        const shape=(u,v)=>[v*r*cos(2*PI*u),v*r*sin(2*PI*u),(r*v)**2-.5]
        mesh(shape,32,12)
        path(series(100,u=>screen(rotate(shape(u,1)))),gold,null,2.3)
        output('∫∫ dx ∧ dy = ∮ x dy = πr² ≈ '+fix(PI*r*r))
      }
    }
  }
  draw()
}
