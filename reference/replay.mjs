import {chromium} from 'playwright'
import {listen} from './serve.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'

const out='runs/'+Date.now()+'/'
mkdirSync(out,{recursive:true})
const save=(name,value)=>writeFileSync(out+name+'.json',JSON.stringify(value,null,2),{flag:'wx'})
const errors=[],checks=[]
let browser,page,label='launch'
const server=await listen(0)
const root='http://127.0.0.1:'+server.address().port
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,timeout:20000,args:['--renderer-process-limit=2']})
  page=await browser.newPage({viewport:{width:1080,height:660}})
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+new URL(r.url()).pathname)})
  const snapshot=()=>page.evaluate(()=>window.inspectRun())
  const wait=p=>page.waitForFunction(x=>window.inspectRun?.().phase===x,p)
  const check=(name,actual,expected)=>{
    label=name
    checks.push({name,actual,expected})
    assert.deepEqual(actual,expected,name)
    console.log('OK',name,JSON.stringify(actual))
  }
  async function shot(name){
    label=name
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
    await page.screenshot({path:out+name+'.png'})
  }
  async function press(k){await page.keyboard.press(k)}
  async function until(f){
    const n=f-(await snapshot()).state.f
    if(n<0)throw Error('Cannot rewind to frame '+f)
    if(n>0)await page.evaluate(n=>window.advance(n),n)
    return (await snapshot()).state
  }
  async function at(f,...actions){
    await until(f-1)
    for(const a of actions){
      if(a.startsWith('+'))await page.keyboard.down(a.slice(1))
      else if(a.startsWith('-'))await page.keyboard.up(a.slice(1))
      else await press(a)
    }
    return until(f)
  }
  await page.goto(root+'/?step');await wait('title')
  const info=await snapshot()
  check('runtime',[info.engine,info.canvas],['3.90.0',true])
  await shot('title')
  await press('Enter');await wait('play')
  const initial=await snapshot()
  async function reset(tag){
    await press('r');await wait('play')
    const now=await snapshot()
    check(tag+' clean reset',JSON.stringify(now)===JSON.stringify(initial),true)
    await shot(tag+'-reset')
  }
  const early=await at(1,'z')
  check('W4 early cut rejected',[early.cut,early.threads[3].live],[0,true])
  const first=await until(47)
  check('W3 one block',[first.threads[3].blocked,first.threads[3].shield,first.hits],[1,false,0])
  await shot('block')
  const second=await until(73)
  check('W3 second crossed',[second.threads[3].through,second.bullets.find(b=>b.id==='4-2')?.y],[1,330])
  await shot('pass')
  await until(119);await shot('hit')
  const lose=await until(189);await wait('result')
  check('W5 loss',[lose.over,lose.hits,lose.log.filter(e=>e.kind==='hit').map(e=>e.frame)],['loss',3,[119,171,189]])
  save('loss',await snapshot());await shot('loss')
  await reset('loss')
  const path={"75":"Z","94":"L","127":"R","132":"R","137":"Z","148":"L","181":"R","187":"R","192":"Z","195":"L","205":"L","273":"R","281":"R","292":"R","296":"Z","308":"L","316":"L","324":"L","352":"L","360":"Z","370":"R","405":"L","414":"L","425":"Z","435":"R","468":"L","480":"L","491":"Z"}
  for(const [f,k] of Object.entries(path)){
    if(+f===281){
      const t=await until(280)
      check('W4 stopped over full cycle',[t.f,t.threads[3].fired,t.threads[3].live,t.threads[0].fired>6],[280,2,false,true])
      save('cycle',await snapshot());await shot('cycle')
    }
    const s=await at(+f,({L:'ArrowLeft',R:'ArrowRight',Z:'z'})[k])
    if(+f===75){
      check('W4 cut',[s.threads[3].live,s.cut,s.bullets.some(b=>b.id==='4-2')],[false,1,true])
      await shot('cut')
    }
    if(+f===148)await shot('wave')
  }
  await wait('result');const win=await snapshot()
  check('W5 win',[win.state.over,win.state.cut,win.state.hits,win.state.f],['win',7,2,491])
  save('win',win);await shot('win')
  await reset('win')
  await page.goto(root+'/');await wait('title')
  await press('Enter');await wait('play')
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(()=>window.inspectRun().state.lane===4)
  await page.keyboard.up('ArrowRight')
  await press('p');const live=await snapshot()
  await page.waitForTimeout(180)
  const frozen=await snapshot()
  check('live keyboard, clock, pause',live.paused&&live.state.f>0&&live.state.f===frozen.state.f&&live.state.lane===initial.state.lane+1,true)
  await press('p')
  await page.waitForFunction(f=>window.inspectRun().state.f>f,live.state.f)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  const blur=await snapshot()
  await page.waitForTimeout(180)
  check('W1 blur event freezes live clock',blur.paused&&blur.state.f===(await snapshot()).state.f,true)
  await press('p')
  await page.waitForFunction(f=>window.inspectRun().state.f>f,blur.state.f)
  save('blur',blur)
  save('live',live)
  check('page errors',errors,[])
  save('checks',{at:new Date().toISOString(),browser:browser.version(),node:process.version,checks})
  console.log('Evidence',out,browser.version())
}catch(e){
  console.error('Failed at',label,e)
  save('failure',{label,errors,checks,error:e.message,actual:await page?.evaluate(()=>window.inspectRun?.()).catch(()=>null)})
  process.exitCode=1
}finally{
  await browser?.close()
  server.close()
}
