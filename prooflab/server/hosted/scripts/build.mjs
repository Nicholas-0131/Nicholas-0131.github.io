import {readFileSync,mkdirSync,readdirSync,writeFileSync,cpSync} from 'node:fs'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

const here=fileURLToPath(new URL('../',import.meta.url))
const root=fileURLToPath(new URL('../../../../',import.meta.url))
const read=path=>readFileSync(join(here,path),'utf8')
const assets={}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.txt':'text/plain'}

// Use the same frontend as GitHub Pages. Never bundle the repository tree,
// the local server, its tests, or a copy of the desktop credential store.
const paths=['prooflab.html','script.js','style.css','favicon.jpg',
  'universe/vendor/katex-LICENSE.txt','universe/vendor/katex.min.css','universe/vendor/katex.min.js']
for(const [folder,allow] of [
  ['prooflab',/^[\w-]+\.(?:js|css)$/],
  ['prooflab/solutions',/^[\w-]+\.js$/],
  ['universe/vendor/fonts',/^KaTeX_[\w-]+\.woff2$/]
]){
  for(const file of readdirSync(join(root,folder)).sort()){
    if(allow.test(file))paths.push(folder+'/'+file)
  }
}
for(const path of paths.sort()){
  const disk=join(root,path),name='/'+path
  const mime=types[extname(name)]
  if(!mime)throw Error('Non-public asset '+disk)
  const encoded=!mime.startsWith('text/')
  let body=readFileSync(disk,encoded?'base64':'utf8')
  if(!encoded&&/sk-[\w-]{20,}/.test(body))throw Error('Possible credential')
  if(name==='/prooflab.html')body=body.replace('</body>',`<script>
    (function(){
      function backLinks(){
        document.querySelectorAll('.site-header a[href]').forEach(function(a){
          var u=new URL(a.href)
          if(u.pathname==='/prooflab.html')return
          u.host='nicholasshu.com'
          u.protocol='https:'
          u.searchParams.set('lang',document.documentElement.lang)
          a.href=u.href
        })
      }
      document.addEventListener('site:language',backLinks)
      backLinks()
    })()
  </script></body>`)
  assets[name]=[mime+(encoded?'':'; charset=utf-8'),body,encoded]
}
if(!assets['/prooflab.html']||!assets['/prooflab/app.js'])throw Error('Missing page')
const code=['../provider.mjs','worker/quota.js','worker/assets.js','worker/index.js'].map(file=>
  read(file).replace(/^import .* from '\.\.?\/.*'$/gm,'').replace(/^export \{.*\}$/gm,'').replace(/^export (?!default)/gm,'')
).join('\n').replace('/*INJECT_ASSETS*/{}',()=>JSON.stringify(assets))
const dist=join(here,'dist')
for(const folder of ['.openai','server'])mkdirSync(join(dist,folder),{recursive:true})
const manifest={d1:'DB',r2:null}
if(process.env.PROOFLAB_SITE_ID)manifest.project_id=process.env.PROOFLAB_SITE_ID
writeFileSync(join(dist,'.openai/hosting.json'),JSON.stringify(manifest,null,2))
cpSync(join(here,'drizzle'),join(dist,'drizzle'),{recursive:true})
writeFileSync(join(dist,'server/index.js'),code)
console.log('Packaged',Object.keys(assets).length,'public files')
