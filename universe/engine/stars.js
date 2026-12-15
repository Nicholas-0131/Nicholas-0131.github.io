export function seeded(seed) {
  return () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296
}

// Put a diffuse shell around the observer, then sample denser clouds at finite depth.
function samples() {
  const rand=seeded(820), vertices=[], light=[]
  for(let i=0;i<36000;i++){
    const cloud=i%4!==0, r=240+rand()*490
    const a=rand()*Math.PI*2, y=rand()*2-1, l=Math.sqrt(1-y*y)
    if(!cloud) vertices.push(l*Math.cos(a)*r, y*r, l*Math.sin(a)*r)
    else {
      const u=rand()*1.65-.825
      const v=.53*u+.088*Math.sin(8*u+.35)+(rand()+rand()+rand()-1.5)*(.13+rand()*.43)
      vertices.push(u*r*1.16, v*r*.72, 148-r)
    }
    const b=rand()**6
    light.push(.55+1.42*b, (.12+b*.68)*(.45+rand()*.6),rand())
  }
  return {vertices,light}
}
export async function createStars(sky, lightMode) {
  const canvas=document.createElement('canvas')
  sky.append(canvas)
  let gpu, fallback
  function useCanvas() {
    if(fallback) return
    fallback=document.createElement('canvas')
    canvas.replaceWith(fallback)
    const c=fallback.getContext('2d'),rand=seeded(551)
    fallback.width=1900;fallback.height=1200
    for(let i=0;i<10500;i++){
      const b=rand()**6
      c.fillStyle=rand()<.2?'#fff2ce':'#cddfff'
      c.globalAlpha=.12+b*.66
      c.fillRect(rand()*1900,rand()*1200,.65+b*1.2,.65+b*1.2)
    }
    fallback.style.cssText='inset:-12%;width:124%;height:124%'
  }
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
  if (gl) try {
    const T=await import('../vendor/three.js')
    const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
    const camera=new T.PerspectiveCamera(2*Math.atan(50/148)*180/Math.PI,1,.5,1600)
    const scene=new T.Scene()
    const {vertices,light}=samples()
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vertices),3))
    geo.setAttribute('light',new T.BufferAttribute(new Float32Array(light),3))
    const uniforms={time:{value:0},size:{value:1}}
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec3 light;
        uniform float time, size;
        varying vec4 col;
        void main() {
          vec4 view=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*view;
          gl_PointSize=size*light.x*clamp(410./-view.z,.78,3.);
          vec3 tint=mix(vec3(.63,.79,1.),vec3(1.,.86,.66),pow(light.z,3.));
          col=vec4(tint,light.y*(.9+.18*sin(time*(light.z+1.)+position.x)));
        }`,
      fragmentShader:`
        varying vec4 col;
        void main() {
          vec2 p=gl_PointCoord-.5;
          gl_FragColor=vec4(col.rgb,col.a*exp(-dot(p,p)*8.));
        }`
    })
    scene.add(new T.Points(geo,material))
    canvas.addEventListener('webglcontextlost', useCanvas)
    gpu = {
      resize(w,h,dpr,lite) {
        camera.aspect=w/h
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(dpr)
        renderer.setSize(w,h,false)
        uniforms.size.value=1.45*dpr
        geo.setDrawRange(0,lite?12000:vertices.length/3)
      },
      draw({x,y,z,dx,dy,dz},t){
        camera.position.set(x+dx,y+dy,z+dz)
        camera.lookAt(x,y,z)
        uniforms.time.value=t
        renderer.render(scene,camera)
      }
    }
  } catch { useCanvas() }
  else useCanvas()

  const dust=document.createElement('canvas')
  dust.className='dust'
  sky.prepend(dust)
  try {
    const worker=new Worker(new URL('./nebula.js',import.meta.url))
    dust.width=lightMode?880:1650
    dust.height=lightMode?560:1050
    worker.onmessage=({data})=>{
      dust.getContext('2d').putImageData(new ImageData(data,dust.width,dust.height),0,0)
      dust.style.opacity='1'
      worker.terminate()
    }
    worker.postMessage([dust.width,dust.height])
  } catch { /* The sky also works without a worker. */ }
  return {
    resize(...args){gpu?.resize(...args)},
    draw(camera,t){
      const a=Math.sin(camera.yaw), b=Math.sin(camera.pitch)
      dust.style.transform='translate('+(a*8)+'%,'+(-b*8)+'%) scale('+(1+camera.zoom*.015)+')'
      if(fallback) fallback.style.transform='translate('+(a*5)+'%,'+(-b*5)+'%)'
      else gpu.draw(camera,t)
    }
  }
}
