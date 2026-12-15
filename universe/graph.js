import {era} from './locales.js'

export const catalogs=['disciplines','mathematicians','theorems','concepts','conjectures','library']
export const networks=['relations','theorem-relations','concept-relations','people-relations','contributions','bridges']
export const demos=['pythagorean','ftc','fourier-series','geodesic','mobius-strip','gauss-bonnet','stokes','convex-hull','convex-kakeya','clt']
export const present=new Date().getFullYear()
export const statusAt=(n,year)=>n.solvedYear>year?'open':n.status
export const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\p{M}\p{P}\s]/gu,'')

export function connect(nodes,explicit){
  const map=new Map(nodes.map(n=>[n.id,n]))
  function cluster(n){return n.center?n:cluster(map.get(n.fields[0]))}
  const edges=explicit.slice()
  for (const n of nodes) {
    n.links=[]
    n.cluster=cluster(n)
    n.terms=[...Object.values(n.name),...(n.aliases||[]),n.id].map(normalize)
    for(const target of n.fields){
      const f=map.get(target)
      edges.push({source:n.id,target,type:'BELONGS_TO',description:{
        en:n.name.en+' · '+f.name.en,zh:n.name.zh+' · '+f.name.zh,ja:n.name.ja+' · '+f.name.ja
      }})
    }
  }
  for(const e of edges){
    e.a=map.get(e.source);e.b=map.get(e.target)
    e.a.links.push(e);e.b.links.push(e)
  }
  return {nodes,edges,map}
}

export function filterGraph({nodes,edges},state){
  const {filter:f,selected,year}=state
  for (const n of nodes){
    const kind=n.solvedYear>year&&n.type==='theorem'?'conjecture':n.type
    n.show=n.year<=year&&(!f.type||kind===f.type)&&(!f.era||'era'+era(n.year)===f.era)
      &&(!f.discipline||n.id===f.discipline||n.fields.includes(f.discipline)||n.cluster.id===f.discipline)
      &&(!f.status||statusAt(n,year)===f.status)
    n.near=false
  }
  for (const e of edges){
    e.allowed=(!f.relation||e.type===f.relation)&&(!e.year||e.year<=year)
      &&!(e.type==='PROVED_BY'&&e.a.solvedYear>year)
    e.hot=e.allowed&&(e.a===selected||e.b===selected)
    if(e.hot) (e.a===selected?e.b:e.a).near=true
  }
}
export function search(graph,q){
  const key=normalize(q)
  return graph.nodes.filter(n=>n.show).map(n=>{
    const score=!key?1:n.terms.some(t=>t===key)?5:n.terms.some(t=>t.startsWith(key))?4:
      n.terms.some(t=>t.includes(key))?3:n.fields.some(f=>graph.map.get(f).terms.some(t=>t.includes(key)))?2:0
    return {n,score}
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score||b.n.importance-a.n.importance).map(x=>x.n)
}
export function pathBetween(a,b){
  if(!a?.show||!b?.show) return []
  // Use specific links before falling back to broader classification links.
  for (const broad of [false,true]){
    const q=[[a]],seen=new Set([a])
    for (const path of q){
      const u=path.at(-1)
      if(u===b) return path
      for(const e of u.links){
        if(!e.allowed||!broad&&e.type==='BELONGS_TO') continue
        const v=u===e.a?e.b:e.a
        if(v.show&&!seen.has(v)){q.push([...path,v]);seen.add(v)}
      }
    }
  }
  return []
}
export async function loadGraph(){
  const read=async name=>{
    const response=await fetch(new URL('./data/'+name+'.json',import.meta.url))
    if(!response.ok) throw Error(name)
    return response.json()
  }
  const [nodes,edges,journeys]=await Promise.all([Promise.all(catalogs.map(read)),Promise.all(networks.map(read)),read('journeys')])
  return {...connect(nodes.flat(),edges.flat()),journeys}
}
