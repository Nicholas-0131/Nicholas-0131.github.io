// Browser integration with simulated responses. Never makes a paid API call.
const assert=require('node:assert/strict')
module.exports=async function checkAI(browser,url){
  const page=await browser.newPage({viewport:{width:1366,height:820}})
  page.setDefaultTimeout(5000)
  const calls=[],errors=[]
  const proof={verdict:'proof',title:'平方非负',subject:'代数',steps:[
    {id:1,type:'hypothesis',title:'实数',text:'$x$ 为实数。',from:[]},
    {id:2,type:'conclusion',title:'非负性',text:'实数的平方非负。',latex:'x^2\\ge 0',from:[1]}
  ]}
  let next={json:proof}
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async r=>{
    const req=r.request(),to=new URL(req.url())
    if(to.origin!==new URL(url).origin){errors.push('External request');return r.abort()}
    if(to.pathname==='/api/prooflab/status')return r.fulfill({json:{enabled:true,model:'deepseek-flash'}})
    if(req.method()!=='POST')return r.continue()
    assert.equal(req.headers()['x-prooflab-client'],'1')
    assert.equal(req.headers().authorization,undefined)
    calls.push({path:to.pathname,...req.postDataJSON()})
    if(next==='hold'){
      await new Promise(resolve=>setTimeout(resolve,400))
      return r.fulfill({json:proof}).catch(()=>{})
    }
    return r.fulfill(next)
  })
  const $=selector=>page.locator(selector).first()
  const click=action=>$('[data-act="'+action+'"]:visible').click()
  const submit=()=>$('#pl-form [type=submit]').click()
  const text=async(selector,part)=>page.locator(selector).filter({hasText:part}).first().waitFor()
  try{
    await page.goto(url+'?lang=zh')
    await text('#pl-help','DeepSeek Flash')
    assert.equal(await page.locator('#pl-provider').count(),0)
    for(const lang of ['en','ja','zh']){
      await page.selectOption('.lang-select',lang)
      await text('#pl-help','DeepSeek Flash')
      assert.equal((await page.locator('body').innerText()).match(/DeepSeek/gi)?.length,1)
      assert.equal(await page.locator('#pl-provider').count(),0)
      await page.setViewportSize({width:320,height:780})
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1))
    }
    await page.setViewportSize({width:1366,height:820})
    await click('quickSample')
    await $('.pfc-node').waitFor()
    await click('home')
    assert.equal(calls.length,0)
    await $('#pl-input').fill('证明 x²≥0')
    await click('start')
    await text('#pl-left','AI 草稿')
    assert(!/DeepSeek/i.test(await page.locator('body').innerText()))
    assert.equal(calls.length,1)
    assert.equal(calls[0].path,'/api/prooflab/prove')
    assert.equal(calls[0].language,'zh')
    assert.equal(calls[0].problem,'证明 x²≥0')
    await click('aiNode')
    assert(!/DeepSeek/i.test(await $('dialog').innerText()))
    await $('#pl-ai-question').fill('为什么？')
    next={json:{message:'这是对选中步骤的说明。'}}
    await submit()
    await text('dialog','选中步骤')
    assert.equal(calls[1].path,'/api/prooflab/assist')
    assert.equal(calls[1].target,'2')
    assert.equal(calls[1].question,'为什么？')
    await submit()
    await text('#pl-right','本步记录')
    assert(!/DeepSeek/i.test(await $('#pl-right').textContent()))
    await click('home')
    next={status:503,json:{error:'aiUpstream'}}
    await $('#pl-input').fill('证明 √13 是无理数')
    await click('start')
    await text('#pl-left','本地推导')
    assert.equal(calls.length,3)
    await click('home')
    for(const [original,term] of [['H^0\\_{dR}(Z)无穷维','整数集'],['对于联通拓扑流行M和任何两点p,q证明存在同胚使得f(p)=q','无边界']]){
      const before=calls.length
      await $('#pl-input').fill(original)
      await click('start')
      await text('#pl-left',term)
      assert.equal(calls.length,before+1)
      assert.equal(calls.at(-1).brief,true)
      assert.equal(calls.at(-1).problem,original)
      assert(calls.at(-1).interpretation.includes(term))
      assert(!calls.at(-1).nodes)
      await click('home')
    }
    const originalClaim='设M是一个联通拓扑流行，证明任何两点p，q之间一定存在autohomeo满足f(p)=q'
    await $('#pl-input').fill(originalClaim)
    const countBefore=calls.length
    await click('start')
    await text('#pl-left','无边界')
    assert.equal(calls.length,countBefore+1)
    assert.equal(calls.at(-1).brief,true)
    assert.equal(calls.at(-1).problem,originalClaim)
    assert.match(calls.at(-1).interpretation,/无边界.*自同胚.*f\(p\)=q/)
    assert((await $('#pl-left').textContent()).includes(originalClaim))
    await click('whole')
    await text('dialog','每条轨道都是开集')
    await click('close')
    await click('home')
    // A recognized problem keeps the independent proof next to the AI draft.
    next={json:proof}
    const beforePair=calls.length
    await $('#pl-input').fill('H^0\\_{dR}(Z)无穷维')
    await click('start')
    await text('#pl-left','AI 草稿')
    assert(!/DeepSeek/i.test(await page.locator('body').innerText()))
    await click('whole')
    await text('dialog','内置参考证明')
    await text('dialog','构造指示函数')
    assert.equal(await page.locator('dialog .pl-list').count(),2)
    assert.equal(calls.length,beforePair+1)
    await click('close')
    await click('home')
    const question='证明这是一道未被内置规则覆盖的测试题'
    await $('#pl-input').fill(question)
    for(const response of [
      {verdict:'proof',title:'说明',steps:[
        {title:'前提',text:'取实数 $x$。',type:'hypothesis',id:'a',from:[]},
        {title:'计算',text:'文字解答依然可读。',type:'conclusion',id:'b',from:['missing']}
      ]},
      {verdict:'explanation',message:'文字解答依然可读。 <img src=x onerror=alert(1)> $x^2$'}
    ]){
      const previous=calls.length
      next={json:response}
      await click('start')
      await text('dialog','文字解答依然可读')
      assert.equal(calls.length,previous+1)
      assert.equal(calls.at(-1).problem,question)
      assert.equal(calls.at(-1).interpretation,undefined)
      assert.equal(await page.locator('dialog img, .pfc-node').count(),0)
      await click('close')
      assert.equal(await $('#pl-input').inputValue(),question)
    }
    for(const [mock,expected] of [
      [{status:402,json:{error:'aiFunds'}},'证明服务暂时不可用'],
      [{json:{verdict:'proof',steps:[]}},'证明服务暂时不可用'],
      [{status:429,json:{error:'aiQuota'}},'北京时间零点恢复'],
      [{json:{verdict:'counterexample',message:'反例见此'}},'反例见此'],
      [{json:{verdict:'unresolved',message:'缺少条件'}},'缺少条件']
    ]) {
      next=mock
      await click('start')
      await text('dialog',expected)
      await click('close')
      assert.equal(await $('#pl-input').inputValue(),question)
    }
    const previous=calls.length
    await $('#pl-input').fill('证明 √13 是无理数')
    next={status:502,json:{error:'aiFormat'}}
    await click('start')
    await text('#pl-left','本地推导')
    assert.equal(calls.length,previous+1)
    await click('home')
    await $('#pl-input').fill(question)
    next='hold'
    await click('start')
    await $('#pl-elapsed').waitFor()
    assert.equal(await $('#dialog-title').innerText(),'正在推导')
    assert(!/DeepSeek/i.test(await $('dialog').innerText()))
    await click('close')
    await page.waitForTimeout(550)
    assert.equal(await $('#pl-input').inputValue(),question)
    assert.equal(await page.locator('.pfc-node').count(),0)
    await page.click('[data-id=guide]')
    await click('start')
    await click('hint')
    await click('close')
    assert.equal(await page.locator('.pl-meter .on').count(),0)
    await click('hint')
    next={json:{message:'提示示例'}}
    await submit()
    await text('dialog','提示示例')
    assert.equal(calls.at(-1).hintLevel,1)
    assert.equal(calls.at(-1).task,'hint')
    assert.equal(await page.locator('.pl-meter .on').count(),1)
    await page.goto(url+'?lang=zh')
    await text('#pl-help','DeepSeek Flash')
    assert.equal(await page.locator('#pl-provider').count(),0)
    assert.deepEqual(errors,[])
    console.log('ProofLab simulated DeepSeek browser checks passed.')
  }finally{await page.close()}
}
