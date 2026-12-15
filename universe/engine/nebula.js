// A low-frequency dust lane with filaments at several spatial scales.
// Evaluated once off the main thread, then moved at a different depth to the stars.
onmessage = ({ data: [w,h] }) => {
  let seed = 1837
  const random = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296
  const grid = Float32Array.from({length:65536},random)
  function noise(x,y){
    const i = Math.floor(x), j = Math.floor(y)
    let a=x-i, b=y-j
    a*=a*(3-2*a); b*=b*(3-2*b)
    const k=i+j*256
    return (1-b)*(grid[k&65535]*(1-a)+grid[k+1&65535]*a)
      + b*(grid[k+256&65535]*(1-a)+grid[k+257&65535]*a)
  }
  function fbm(x,y){
    let n=0,s=.51
    for(let i=0;i<8;i++){
      n+=s*noise(x,y)
      const u=x*1.71-y*1.09
      y=x*1.09+y*1.71; x=u; s*=.54
    }
    return n
  }
  const pixels=new Uint8ClampedArray(w*h*4)
  for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++){
    const u=x/w-.5, v=y/h-.5, a=8*u+31, b=6*v+8
    const n=fbm(a,b), f=fbm(a*2+n,b*2-n)
    const lane=v+.57*u+.09*Math.sin(8*u+.2)+.23*(n-.52)
    const m=Math.exp(-lane*lane*35)
    const fine=Math.max(0,(n*.58+f*.42-.26)*3.25)
    const clouds=fine*fine*(.19+.81*m)
    const dust=Math.exp(-Math.abs(lane+.02+.09*f)*33)
    const core=(.4+Math.min(1,Math.abs(u)*4))
    const ice=clouds*(16+random()*6)*core*(1-.85*dust)
    const amber=clouds*8*m*core*Math.max(0,noise(a*1.6+5,b*1.6)*2-.56)
    pixels[p++]=ice*.42+amber*1.6
    pixels[p++]=ice*.67+amber*1.24
    pixels[p++]=ice*1.07+amber
    pixels[p++]=255
  }
  postMessage(pixels,[pixels.buffer])
}
