// node --test prooflab/server/deepseek-test.mjs
// Only the local HTTP boundary is real. Always inject both credentials and fetch.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer, request} from 'node:http'
import test from 'node:test'
import {createProofHandler} from './deepseek.mjs'

const key='synthetic-prooflab-credential'
const input={problem:'证明 $x^2>0$。',given:'$x>0$',language:'zh',preferences:{}}
const proof={verdict:'proof',title:'正数的平方',subject:'代数',steps:[
  {id:1,type:'hypothesis',title:'条件',text:'已知 $x>0$。',from:[]},
  {id:2,type:'conclusion',title:'结论',text:'不等式两边乘以正数 $x$。',latex:'x^2>0',from:[1]}
]}
function completion(answer,finish_reason='stop') {
  const content=typeof answer==='string'?answer:JSON.stringify(answer)
  return Response.json({choices:[{finish_reason,message:{content,reasoning_content:'private-reasoning'}}]})
}

async function local(t,reply=()=>completion(proof),apiKey=key) {
  const calls=[]
  const fetchImpl=async(url,options)=>{
    calls.push({url,...options})
    return reply()
  }
  const server=createServer(createProofHandler({apiKey,fetchImpl}))
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const port=server.address().port
  const host='127.0.0.1:'+port
  function send(body=input,{path='prove',method='POST',headers={}}={}) {
    const data=method==='GET'?'':typeof body==='string'?body:JSON.stringify(body)
    const options={hostname:'127.0.0.1',port,method,path:'/api/prooflab/'+path,agent:false,
      headers:{host,origin:'http://'+host,'x-prooflab-client':'1','content-type':'application/json',
        'content-length':Buffer.byteLength(data),...headers}}
    for(const name in options.headers)if(options.headers[name]===null)delete options.headers[name]
    return new Promise((resolve,reject)=>{
      const req=request(options,async res=>{
        try {
          let raw=''
          for await(const chunk of res.setEncoding('utf8'))raw+=chunk
          assert.match(res.headers['content-type'],/^application\/json/)
          assert.equal(res.headers['cache-control'],'no-store')
          assert.doesNotMatch(raw+JSON.stringify(res.headers),/synthetic-prooflab-credential|private-reasoning|provider-detail/)
          resolve({status:res.statusCode,body:JSON.parse(raw)})
        } catch(err){reject(err)}
      })
      req.on('error',reject)
      req.end(data)
    })
  }
  return {send,calls,host}
}

test('status works offline and never contacts the provider',async t=>{
  for(const apiKey of ['',key]){
    const {send,calls}=await local(t,undefined,apiKey)
    const {status,body}=await send(input,{path:'status',method:'GET',headers:{origin:null,'x-prooflab-client':null}})
    assert.equal(status,200)
    assert.equal(body.enabled,Boolean(apiKey))
    if(!apiKey)assert.deepEqual(await send(),{status:503,body:{error:'aiMissing'}})
    assert.equal(calls.length,0)
  }
})

test('only proof data is sent to DeepSeek and only the proof is returned',async t=>{
  const {send,calls}=await local(t,()=>completion({...proof,reasoning_content:'private-reasoning',
    steps:proof.steps.map(step=>({...step,notes:'provider-detail'}))}))
  const body={...input,model:'unused',url:'https://example.invalid',messages:[],preferences:{level:'beginner',extra:'ignore'}}
  assert.deepEqual(await send(body,{headers:{cookie:'session=local',authorization:'client'}}),{status:200,body:proof})
  assert.equal(calls.length,1)
  const call=calls[0]
  assert.equal(call.url,'https://api.deepseek.com/chat/completions')
  assert.equal(call.method,'POST')
  assert.equal(call.redirect,'manual')
  assert.deepEqual(Object.fromEntries(new Headers(call.headers)),{authorization:'Bearer '+key,'content-type':'application/json'})
  assert.ok(!call.body.includes(key))
  const payload=JSON.parse(call.body)
  assert.deepEqual(payload.response_format,{type:'json_object'})
  assert.notEqual(payload.model,body.model)
  assert.deepEqual(payload.messages.map(m=>m.role),['system','user'])
  assert.match(payload.messages[0].content,/Simplified Chinese/)
  assert.deepEqual(JSON.parse(payload.messages[1].content),{problem:input.problem,given:input.given,preferences:{level:'beginner'}})
})

test('counterexamples and unresolved claims remain distinct from proofs',async t=>{
  for(const [language,verdict,message] of [['en','counterexample','Take $x=0$.'],['ja','unresolved','仮定が不足しています。']]){
    const {send}=await local(t,()=>completion({verdict,message,steps:proof.steps}))
    assert.deepEqual(await send({...input,language,given:''}),{status:200,body:{verdict,message}})
  }
})

test('assistance forwards selected context and hint level, and returns just a message',async t=>{
  const message='观察 $x$ 的符号。'
  const {send,calls}=await local(t,()=>completion({message,reasoning_content:'private-reasoning'}))
  const options={path:'assist'}
  const node={id:'1',type:'hypothesis',text:input.given,latex:'',reason:'',from:[]}
  const hint={...input,task:'hint',hintLevel:1,target:'1',context:[{...node,notes:'local-only'}]}
  for(const fields of [{task:'other'},{hintLevel:6},{hintLevel:1.5},{context:null},{context:Array(31).fill(node)}])
    assert.equal((await send({...hint,...fields},options)).status,400)
  assert.deepEqual(await send(hint,options),{status:200,body:{message}})
  assert.equal(calls.length,1)
  const data=JSON.parse(JSON.parse(calls[0].body).messages[1].content)
  assert.deepEqual(data.context,[node])
  assert.equal(data.target,'1')
  assert.equal(data.hintLevel,1)
  assert.equal(data.task,'hint')
})

test('requests must come from the matching local origin and ProofLab client',async t=>{
  const {send,calls,host}=await local(t)
  for(const headers of [{origin:null},{origin:'https://'+host},{origin:'http://localhost:1'},
    {host:'example.invalid',origin:'http://example.invalid'},{host:'127.0.0.1:1',origin:'http://127.0.0.1:1'},
    {'sec-fetch-site':'cross-site'},{'x-prooflab-client':null},{'x-prooflab-client':'0'}]){
    assert.equal((await send(input,{headers})).status,403,JSON.stringify(headers))
  }
  assert.equal((await send(input,{method:'GET'})).status,405)
  assert.equal((await send(input,{headers:{'content-type':'text/plain'}})).status,415)
  assert.equal(calls.length,0)
})

test('invalid, oversized and credential-like input never reaches DeepSeek',async t=>{
  const {send,calls}=await local(t)
  for(const body of ['{',null,[],{},...[
    {problem:'  '},{problem:'x'.repeat(16001)},{given:42},{language:'constructor'},
    {preferences:[]},{preferences:{level:{}}},{problem:'sk-'+'x'.repeat(24)}
  ].map(fields=>({...input,...fields}))]){
    assert.deepEqual(await send(body),{status:400,body:{error:'aiInput'}})
  }
  assert.equal((await send('x'.repeat(131073))).status,413)
  assert.equal(calls.length,0)
})

test('provider and connection errors yield safe local codes only',async t=>{
  const detail='provider-detail '+key
  for(const [code,status,error] of [[401,401,'aiKey'],[403,401,'aiKey'],[402,402,'aiFunds'],
    [429,429,'aiBusy'],[500,502,'aiUpstream'],[0,502,'aiNetwork']]){
    const {send}=await local(t,()=>{
      if(!code)throw Error(detail)
      return Response.json({error:{message:detail}},{status:code})
    })
    assert.deepEqual(await send(),{status,body:{error}})
  }
})

test('the local rate limit prevents an eleventh provider call in one minute',async t=>{
  const {send,calls}=await local(t)
  for(let i=0;i<10;i++)assert.equal((await send()).status,200)
  assert.deepEqual(await send(),{status:429,body:{error:'aiBusy'}})
  assert.equal(calls.length,10)
})

test('length and empty responses are distinct; a shorter answer needs a second explicit request',async t=>{
  for(const [reply,error] of [[()=>completion(proof,'length'),'aiLength'],[()=>completion('  '),'aiEmpty']]){
    const {send,calls}=await local(t,reply)
    assert.deepEqual(await send(),{status:502,body:{error}})
    assert.equal(calls.length,1)
    assert.equal(JSON.parse(calls[0].body).thinking.type,'enabled')
    await send({...input,brief:true})
    assert.equal(calls.length,2)
    assert.equal(JSON.parse(calls[1].body).thinking.type,'disabled')
  }
})

test('invalid or sensitive completions fail safely',async t=>{
  for(const reply of [()=>new Response('provider-detail'),()=>Response.json({choices:[]}),
    ()=>completion('{'),
    ()=>completion({verdict:'proof',steps:[]}),()=>completion({verdict:'unresolved',message:key}),
    ()=>completion({verdict:'counterexample',message:' '}),()=>completion({verdict:'unknown'})]){
    const {send}=await local(t,reply)
    assert.deepEqual(await send(),{status:502,body:{error:'aiFormat'}})
  }
})
