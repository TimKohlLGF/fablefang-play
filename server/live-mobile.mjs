import {createRequire} from 'node:module'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,env} from './harness.mjs'
const {chromium,webkit}=createRequire(import.meta.url)('playwright')
const engine=process.argv[2]||'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch(process.env.FF_CHROMIUM&&engine==='chromium'?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}: {})
const source=readFileSync(new URL('../index.html',import.meta.url)),errors=[]
const tap=(p,t)=>p.getByText(t,{exact:true}).filter({visible:true}).first().click()
async function player(w,h){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(url==='https://local.test/')return r.fulfill({contentType:'text/html',body:source})
  if(url.startsWith('https://fablefang-test.tim-kohl.workers.dev/v1/')){
   const result=await api.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()}),env)
   return r.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:await result.text()})
  }
  return r.fulfill({status:404})
 })
 await p.addInitScript(()=>localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)})))
 await p.goto('https://local.test/')
 await p.waitForFunction(()=>window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&!document.querySelector('#loading:not([hidden])'))
 await p.evaluate(()=>window.ffTestServer())
 await tap(p,'Nieuwe speler');await tap(p,'Profiel aanmaken');await tap(p,'Ik heb mijn code bewaard')
 await tap(p,'Online duel')
 return p
}
try{
 const a=await player(390,844),b=await player(320,568)
 await tap(a,'Team en arena · Zonnewoud')
 assert.equal(await a.locator('.ffTeamGrid button').count(),47)
 await a.locator('.ffTeamGrid button[data-hero="7"]').tap()
 await a.locator('.ffTeamGrid button[data-hero="46"]').tap()
 await a.locator('#ffCloud select').selectOption('2')
 await tap(a,'Team opslaan')
 const before=await a.evaluate(()=>JSON.stringify(profile))
 await tap(a,'Privéduel maken')
 const code=(await a.locator('#ffCloud p').filter({hasText:'Kamercode'}).first().textContent()).match(/[A-F0-9]{10}/)[0]
 await b.locator('#ffCloud input').fill(code)
 await tap(b,'Kamer in')
 await Promise.all([a,b].map(p=>p.locator('main.ffLive').waitFor()))
 for(const p of [a,b]){
  assert.equal(await p.locator('#hand .card img').count(),4)
  assert.equal(await p.locator('#arena canvas').isVisible(),true)
  assert.equal(await p.evaluate(()=>active),false)
  assert.equal(await p.evaluate(()=>over),true)
  assert.equal(await p.evaluate(()=>window.ffLivePlaying),true)
  assert.equal(await p.locator('#ffEmotes').isVisible(),true);assert.equal(await p.locator('.ffLiveSpellBar').isVisible(),true);assert.equal(await p.evaluate(()=>window.ffOnlinePresentation.inspect().towers.length),6);assert.equal(await p.evaluate(()=>level),2)
  assert.equal(await p.locator('#arena .ffLiveHidden:visible').count(),0)
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#hand .card')].every(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})))
 }
 await a.locator('#hand .card').first().tap()
 await a.locator('.route').first().tap()
 await a.waitForFunction(()=>units.some(u=>u.id===0&&u.side===0))
 await b.waitForFunction(()=>units.some(u=>u.id===0&&u.side===1))
 const card=await b.locator('#hand .card').nth(1).boundingBox(),canvas=await b.locator('#arena canvas').boundingBox()
 await b.mouse.move(card.x+card.width/2,card.y+card.height/2);await b.mouse.down();await b.mouse.move(canvas.x+canvas.width/2,canvas.y+canvas.height*.6,{steps:10});await b.mouse.up()
 await a.waitForFunction(()=>units.some(u=>u.id===1&&u.side===1))
 await a.waitForFunction(()=>units.some(u=>u.side===0&&u.x>264))
 await a.locator('.ffLiveSpellBar button').nth(1).tap()
 await a.locator('.route').last().tap()
 await a.waitForFunction(()=>window.ffOnlinePresentation.inspect().towers.some(t=>t.kind==='wall'&&t.side===0))
 await b.waitForFunction(()=>window.ffOnlinePresentation.inspect().towers.some(t=>t.kind==='wall'&&t.side===1))
 await b.locator('#ffEmotes button').filter({hasText:'GG'}).tap()
 await a.waitForFunction(()=>window.ffOnlinePresentation.inspect().bubbles.some(b=>b.text==='GG'&&b.side===1))
 await a.waitForFunction(()=>window.ffOnlinePresentation.inspect().towers.some(t=>t.h<t.max))

 mkdirSync('screen-proofs',{recursive:true})
 await a.screenshot({path:'screen-proofs/live-arena-390.png'})
 await b.screenshot({path:'screen-proofs/live-arena-320.png'})
 assert.equal(await a.evaluate(()=>JSON.stringify(profile)),before)
 await b.locator('#ffLiveExit').tap()
 await b.getByRole('button',{name:'Ja, opgeven'}).tap()
 await a.locator('#ffLiveResult').waitFor()
 await a.locator('#ffLiveResult button').tap()
 assert.equal(await a.locator('main.ffLive').count(),0)
 assert.equal(await b.locator('main.ffLive').count(),0)
 // Offline game still opens from its original launch path after visiting online.
 await a.evaluate(()=>{dlg.close();launch('normal')})
 assert.equal(await a.locator('#hand .card').count(),4)
 assert.equal(await a.evaluate(()=>over),false)
 await a.locator('.route').first().tap()
 await a.waitForFunction(()=>active===true)
 await a.waitForTimeout(2400)
 await a.screenshot({path:'screen-proofs/offline-arena-390.png'})
 assert.deepEqual(errors,[])
 console.log('OK: real illustrated arena at 390×844 and 320×568, both opponents, tap and drag, synchronized movement, surrender, offline unchanged')
}finally{await browser.close()}
