// Launcher drawings share the page palette. Coordinates are in the local SVG viewBox.
const sequence = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const pt = (x, y) => x.toFixed(2) + ',' + y.toFixed(2)
const svg = (body, box = '0 0 250 116') =>
  `<svg class="lab-art" aria-hidden="true" viewBox="${box}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

// The three vertices are a distance 2/3 from the centroid. To keep both
// endpoints inside, each barycentric coordinate needs |n · d|/2 of clearance.
function triangle() {
  const V = [[0, -2/3], [-1/Math.sqrt(3), 1/3], [1/Math.sqrt(3), 1/3]]
  function segment(deg, focus) {
    const a = deg * Math.PI / 180, u = Math.cos(a), v = Math.sin(a)
    const w = V.map(([x, y]) => .75 * Math.abs(x*u + y*v))
    const [cx, cy] = V.reduce(([X,Y],[x,y],i) => [X+x*w[i], Y+y*w[i]], [0,0])
    const s = pt(202*(cx-u/2), 202*(cy-v/2))
    const e = pt(202*(cx+u/2), 202*(cy+v/2))
    return focus ? `<g class="art-gold"><path d="M${s}L${e}" stroke-width="2.3"/>
      <circle transform="translate(${s})" r="3.5" fill="currentColor"/><circle transform="translate(${e})" r="3.5" fill="currentColor"/></g>`
      : `<path d="M${s}L${e}"/>`
  }
  return svg(`
    <defs><radialGradient id="needle-wash"><stop stop-color="currentColor" stop-opacity=".23"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs>
    <g transform="translate(215 181)">
      <circle r="166" fill="url(#needle-wash)" stroke="none"/>
      <g opacity=".3" stroke-width=".8"><circle r="135"/><circle r="150" stroke-dasharray="2 6"/>
        <path d="M-199 0H199M0 -168V155M-136 78.52L136 -78.52M-136 -78.52L136 78.52" stroke-dasharray="3 5"/>
      </g>
      <g opacity=".6">${sequence(120, i=>`<path transform="rotate(${i*3})" d="M0 -139v-${i%10===0?10:i%5===0?6:2}"/>`)}</g>
      <g class="art-fan" stroke-width=".85" opacity=".7">${sequence(72,i=>segment(i*2.5))}</g>
      <path d="M0 -134.67L-116.63 67.33H116.63Z" stroke-width="1.5"/>
      ${V.map(([x,y])=>`<circle cx="${202*x}" cy="${202*y}" r="3" fill="currentColor"/>`).join('')}
      ${segment(-37,true)}
      <g fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="14" font-style="italic">
        <text x="9" y="-138">A</text><text x="-131" y="81">B</text><text x="123" y="81">C</text>
      </g>
    </g>`, '0 0 430 345')
}

function integral() {
  const f = i => 91 - 59*Math.exp(-((i-126)**2)/1350)
  return svg(`
    <g opacity=".36"><path d="M38 91H217M62 104V16M59 20L62 16L65 20M212 88L217 91L212 94"/>
      <path d="M126 32V91" stroke-dasharray="3 4"/></g>
    <g stroke-width="1.7" opacity=".48">${sequence(25, i => `<path d="M${pt(90+i*3,f(90+i*3))}V90"/>`)}</g>
    <path stroke-width="1.8" d="M${sequence(154, i => pt(i+51,f(i+51))+' ')}"/>
    <g class="art-gold" font-family="Georgia,serif" font-style="italic" stroke="none" fill="currentColor">
      <text x="164" y="46" font-size="29">∫</text><text x="177" y="43" font-size="15">f dx</text>
      <text x="86" y="105" font-size="12">a</text><text x="159" y="105" font-size="12">b</text></g>
    <path d="M90 91V${f(90)}M162 91V${f(162)}" class="art-gold" stroke-width="1.6"/>`)
}

function lexicon() {
  return svg(`
    <g opacity=".32" stroke-dasharray="2 4"><path d="M28 79H222M28 37H222M67 19V96M125 19V96M183 19V96"/></g>
    <g font-family="var(--font-serif)" fill="currentColor" stroke="none" text-anchor="middle">
      <text x="67" y="73" font-size="35" lang="zh">曲</text>
      <text x="125" y="74" font-size="53" font-style="italic" class="art-gold">κ</text>
      <text x="183" y="73" font-size="35" lang="ja">率</text>
    </g>
    <g class="art-gold" opacity=".8"><path d="M44 46V34H56M194 82H206V70M95 54V62M155 54V62"/></g>
    <path d="M59 89Q126 112 191 89" opacity=".7"/><circle cx="125" cy="100.5" r="2.5" fill="currentColor"/>`)
}

function waves() {
  const line = j => sequence(95, i => {
    const t = i/94
    return pt(21+168*t+1.8*j, 47 + j*1.65 + 29*Math.sin(t*3*Math.PI-j*.21)*Math.sin(Math.PI*t))+' '
  })
  return svg(sequence(21, j=>`<path opacity="${.38+j*.025}" stroke-width="1.1" d="M${line(j)}"/>`)+
    `<path class="art-gold" d="M${line(6)}" stroke-width="2"/>`)
}

function paths() {
  const main = [[44,79],[85,49],[121,68],[159,28],[204,49]]
  const branch = [[60,24],[103,18],[159,85],[191,95],[214,75]]
  return svg(`
    <g opacity=".44" stroke-dasharray="3 4">
      <path d="M44 79L60 24L103 18L121 68L159 85L191 95L214 75L204 49L159 85M60 24L85 49L103 18L159 28M44 79L121 68"/>
    </g>
    <path d="M${main.join(' ')}" stroke-width="1.8"/>
    ${branch.map(p=>`<circle transform="translate(${p})" r="2.8" fill="currentColor" opacity=".55"/>`).join('')}
    ${main.map((p,i)=>`<g transform="translate(${p})" class="${i===4?'art-gold':''}"><circle r="4" fill="currentColor"/><circle r="${i===4?11:8}" opacity=".6"/></g>`).join('')}
    <path d="M193 24v-9m-4 4.5h8M88 85v6m-3-3h6" class="art-gold"/>`)
}

export const illustrations = {kakeya:triangle, formula:integral, dictionary:lexicon, pde:waves, paths}
