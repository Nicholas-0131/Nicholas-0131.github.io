// Run with Node 22.7+ from any directory. No dependencies outside the site.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { courses } from './courses.js'
import { basics } from './basics.js'
import { illustrations } from './illustrations.js'

const katex = createRequire(import.meta.url)('../universe/vendor/katex.min.js')
const file = name => new URL(name, import.meta.url)
const read = name => readFileSync(file(name),'utf8')
const catalog = name => JSON.parse(read('../universe/data/'+name+'.json'))
const topics = ['concepts','theorems'].flatMap(catalog)
const subjects = catalog('disciplines')
const terms = [...topics,...subjects,...catalog('conjectures'),...basics]
const localized = (strings, description) => {
  assert.equal(strings.length,3,description)
  assert(strings.every(text=>typeof text==='string' && text.trim()),description)
}
assert.equal(new Set(terms.map(t=>t.id)).size,terms.length,'Duplicate dictionary ID')
for (const term of terms) {
  for (const key of ['name','description']) localized(['zh','en','ja'].map(l=>term[key][l]),term.id+' '+key)
  for (const field of term.fields) assert(subjects.some(s=>s.id===field),term.id+' invalid subject '+field)
  if (term.formula) katex.renderToString(term.formula,{throwOnError:true,strict:'error',displayMode:true})
}
const lessons = new Set()
assert.equal(new Set(courses.map(c=>c.id)).size,courses.length,'Duplicate course ID')
for (const {id,title,intro,steps} of courses) {
  localized(title,id)
  localized(intro,id)
  assert(steps.length,id+' has no lessons')
  for (const [node,question,answer] of steps) {
    assert(topics.some(t=>t.id===node),'Missing lesson topic '+node)
    assert(!lessons.has(node),'Shared progress key '+node)
    lessons.add(node)
    localized(question,node+' question')
    localized(answer,node+' answer')
  }
}
for (const [id,draw] of Object.entries(illustrations)) {
  const svg = draw()
  assert(svg.startsWith('<svg') && !/NaN|Infinity/.test(svg),id+' drawing')
  const tool = await import('./'+id+'.js')
  assert.equal(typeof tool.mount,'function',id+' missing mount')
}
for (const dir of ['../','../posts/']) {
  const prefix = dir==='../'?'':'../'
  for (const name of readdirSync(file(dir)).filter(n=>n.endsWith('.html'))) {
    const nav = read(dir+name).match(/<nav\b[^>]*id="nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    assert(nav,name+' primary navigation')
    for (const page of ['workspace.html','prooflab.html']) {
      if (name === page) continue
      const link = nav.split('href="'+prefix+page+'"')[1]?.split('</a>')[0]
      assert(link,name+' navigation to '+page)
      for (const lang of ['zh','en','ja']) assert(link.includes('data-lang="'+lang+'"'),name+' '+lang+' link to '+page)
    }
  }
}
const fonts = readdirSync(file('../universe/vendor/fonts/')).filter(n=>n.endsWith('.woff2'))
assert(fonts.length>0)
for (const name of fonts) {
  const glyphs = JSON.parse(read('formula-fonts/'+name.slice(6,-6)+'.json'))
  assert(Object.keys(glyphs).length,name+' missing glyphs')
}
console.log(terms.length+' terms, '+courses.length+' paths, '+lessons.size+' lessons and '+fonts.length+' font maps validated.')
