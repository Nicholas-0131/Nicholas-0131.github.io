// Node 22+ · No packages to install. Checks editorial invariants, not truth.
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {catalogs,networks,demos,connect,filterGraph,pathBetween,search,present} from '../graph.js'
import {types,relations} from '../locales.js'
const katex=createRequire(import.meta.url)('../vendor/katex.min.js')
const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'))
const nodes=catalogs.flatMap(read),edges=networks.flatMap(read),journeys=read('journeys')
const map=new Map(),seen=new Set(),counts={}
let errors=0,formulas=0
function check(ok,msg){if(!ok){console.error(msg);errors++}}
const text=s=>typeof s==='string'&&s.trim().length>0
const validYear=y=>Number.isInteger(y)&&y>=-4000&&y!==0&&y<=present
function localized(obj,id){
  for(const lang of ['en','zh','ja']) check(text(obj?.[lang]),id+' missing '+lang)
}
for(const n of nodes){
  const id=n.id
  check(/^[a-z0-9-]+$/.test(id)&&!map.has(id),'Invalid or duplicate ID '+id)
  map.set(id,n)
  counts[n.type]=(counts[n.type]??0)+1
  check(types.includes(n.type),id+' invalid node type')
  localized(n.name,id+' name')
  localized(n.description,id+' description')
  check(validYear(n.year),id+' invalid date')
  check(Array.isArray(n.fields)&&(n.fields.length||n.center)&&new Set(n.fields).size===n.fields.length,id+' check fields')
  if(n.center)check(n.type==='discipline'&&n.center.length===3&&n.center.every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(n.color),id+' invalid cluster')
  if(n.type==='mathematician') check(text(n.life),id+' missing life dates')
  check(n.importance>=1&&n.importance<=10,id+' check importance')
  check(Array.isArray(n.sources)&&n.sources.length&&n.sources.every(s=>text(s)&&s.length>6&&!/^(TODO|TBD|javascript:)/i.test(s)),id+' missing source')
  if(n.type==='theorem')check(['established','solved'].includes(n.status),id+' check theorem status')
  if(['conjecture','problem'].includes(n.type))check(['open','partial','solved'].includes(n.status),id+' check problem status')
  if(n.status==='solved')check(validYear(n.solvedYear)&&n.solvedYear>=n.year,id+' check solution date')
  else check(!n.solvedYear,id+' unexpected solution date')
  if(n.formula!==undefined){
    check(text(n.formula),id+' empty formula')
    try{katex.renderToString(n.formula,{throwOnError:true,strict:'error',displayMode:true});formulas++}
    catch(e){check(false,id+' '+e.message)}
  }
}
for(const n of nodes){
  for(const f of n.fields||[])check(map.get(f)?.type==='discipline'&&f!==n.id,n.id+' invalid field '+f)
  let p=n,visited=new Set()
  while(p&&!p.center&&!visited.has(p)){visited.add(p);p=map.get(p.fields?.[0])}
  check(p?.center,n.id+' cyclic or missing parent')
}
for(const e of edges){
  const key=[e.source,e.type,e.target].join(' ')
  check(!seen.has(key)&&e.source!==e.target,'Duplicate or self edge '+key)
  seen.add(key)
  check(relations.includes(e.type),'Invalid relation '+key)
  const a=map.get(e.source),b=map.get(e.target)
  check(a&&b,'Missing endpoint '+key)
  localized(e.description,key)
  if(!a||!b)continue
  if(e.year!==undefined) check(validYear(e.year)&&e.year>=Math.max(a.year,b.year),'Check relation date '+key)
  if(e.type==='HISTORICAL_INFLUENCE')check(a.year<=b.year,'Historical order '+key)
  if(e.type==='PROVED_BY'||e.type==='INTRODUCED_BY'){
    check(b.type==='mathematician','Check direction '+key)
    const date=e.year??(e.type==='PROVED_BY'?a.solvedYear:null)??a.year
    check(Math.abs(date-b.year)<85,'Check attribution date '+key)
    if(e.type==='PROVED_BY') check(['established','solved'].includes(a.status),'Unresolved proof '+key)
  }
}
for(const j of journeys)localized(j.name,'Journey')
for(const d of demos)check(map.has(d),'Missing demo '+d)
if(!errors){
  const graph=connect(nodes,edges)
  const state={filter:{},year:present}
  filterGraph(graph,state)
  for(const j of journeys){
    for(const [i,id] of j.steps.entries()){
      const n=map.get(id),prev=map.get(j.steps[i-1])
      check(n&&(!i||n.links.some(e=>e.a===prev||e.b===prev)),'Missing journey link '+j.steps[i-1]+' / '+id)
    }
  }
  for(const q of ['Gauss–Bonnet','黎曼','Kakeya','Stokes','de Rham','上同调','リーマン'])check(search(graph,q).length,'Search '+q)
  check(pathBetween(map.get('euclid'),map.get('riemann')).length>1,'Path failure')
  for(const x of ['forms','exterior-derivative','oriented-manifold','ftc','green-theorem','classical-stokes','divergence']){
    check(map.get('stokes').links.some(e=>e.source===x&&e.target==='stokes'&&['PREREQUISITE_OF','SPECIAL_CASE_OF'].includes(e.type)),'Stokes direction '+x)
  }
  filterGraph(graph,{...state,year:1990})
  check(!map.get('poincare-conjecture').links.some(e=>e.allowed&&e.type==='PROVED_BY'),'Premature proof')
  console.log(counts, {nodes:nodes.length,curated:edges.length,fields:graph.edges.length-edges.length,edges:graph.edges.length,formulas,journeys:journeys.length})
}
if(errors) {console.error(errors+' problems');process.exitCode=1}
else console.log('Validation passed.')

