import {createRequire} from 'node:module'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,env} from './harness.mjs'
const {chromium,webkit}=createRequire(import.meta.url)('playwright')
const engine=process.argv[2]||'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch(process.env.FF_CHROMIUM&&engine==='chromium'?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}: {})
const source=readFileSync(new URL('../index.html',import.meta.url)),errors=[]
const realNow=Date.now
let offset=0,dropNext=false,dropped=false,rejectNext=false
let releaseReject
const rejection=new Promise(resolve=>{releaseReject=resolve})
let heldTime
Date.now=()=>heldTime??(realNow()+offset)
const tap=(p,t)=>p.getByText(t,{exact:true}).filter({visible:true}).first().click()
async function player(w,h){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(url==='https://local.test/')return r.fulfill({contentType:'text/html',body:source})
  if(url.startsWith('https://fablefang-test.tim-kohl.workers.dev/v1/')){
   if(url.endsWith('/duel')&&dropNext){dropNext=false;dropped=true;return r.abort()}
   if(url.endsWith('/move'))await new Promise(resolve=>setTimeout(resolve,300))
   if(url.endsWith('/move')&&rejectNext){
    rejectNext=false
    await rejection
    return r.fulfill({status:400,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify({error:'Pad vol.'})})
   }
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
 mkdirSync('screen-proofs',{recursive:true})
 assert.equal(await a.locator('.ffArenaPreview img').count(),8)
 if(engine==='chromium')await a.screenshot({path:'screen-proofs/online-lobby.png'})
 await tap(a,'Team en arena · Zonnewoud')
 if(engine==='chromium')await a.screenshot({path:'screen-proofs/online-team.png'})
 assert.equal(await a.locator('.ffTeamGrid button').count(),47)
 await a.locator('.ffTeamGrid button[data-hero="7"]').tap()
 await a.locator('.ffTeamGrid button[data-hero="46"]').tap()
 await a.locator('#ffCloud select').selectOption('2')
 await tap(a,'Team opslaan')
 await a.evaluate(()=>{profile.lv[0]=5;realm.up.lv[0]=7})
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
 assert.equal(await a.locator('#hand .card sup').first().textContent(),'Lv 5')
 await a.locator('#hand .card').first().tap()
 rejectNext=true
 await a.locator('.route').first().tap()
 await a.waitForFunction(()=>units.some(u=>u.uid===-1)).finally(releaseReject)
 await a.waitForFunction(()=>units.length===0&&document.querySelector('#hint').textContent==='Pad vol.')
 assert.equal(await a.locator('#hand .card').first().getAttribute('data-hero'),'0')
 await a.locator('.route').first().tap()
 await a.waitForFunction(()=>units.some(u=>u.id===0&&u.side===0&&u.uid>0))
 await b.waitForFunction(()=>units.some(u=>u.id===0&&u.side===1))
 assert.ok(await b.evaluate(()=>units.some(u=>u.lv===5&&u.gear===7&&u.max===93)))
 const card=await b.locator('#hand .card').nth(1).boundingBox(),canvas=await b.locator('#arena canvas').boundingBox()
 await b.mouse.move(card.x+card.width/2,card.y+card.height/2);await b.mouse.down();await b.mouse.move(canvas.x+canvas.width/2,canvas.y+canvas.height*.6,{steps:10});await b.mouse.up()
 await a.waitForFunction(()=>units.some(u=>u.id===1&&u.side===1))
 await a.waitForFunction(()=>units.some(u=>u.side===0&&u.x>264))
 await a.locator('.ffLiveSpellBar button').nth(1).tap()
 // Use a free lane so combat cannot destroy the wall before the second observation.
 const lane=await a.evaluate(()=>[2,1,0].find(l=>!units.some(u=>u.l===l)))
 assert.ok(Number.isInteger(lane))
 await a.locator('.route').nth(lane).tap()
 await Promise.all([a,b].map(async(p,side)=>{
  try{
   await p.waitForFunction(({side,lane})=>window.ffOnlinePresentation.inspect().towers.some(t=>t.kind==='wall'&&t.side===side&&t.l===lane),{side,lane},{polling:100})
  }catch(e){
   console.error('Missing wall',side,lane,await p.evaluate(()=>({hidden:document.hidden,bg:window.ffBackground,hint:document.querySelector('#hint').textContent,towers:window.ffOnlinePresentation.inspect().towers})))
   throw e
  }
 }))
 // Freeze mock simulation time only during delivery of the two-second bubble.
 // On busy WebKit runners a polling round trip can exceed its entire lifetime.
 heldTime=Date.now()
 await a.evaluate(()=>{
  const p=window.ffOnlinePresentation,original=p.state
  p.state=function(snapshot){
   original.call(this,snapshot)
   if(this.inspect().bubbles.some(b=>b.text==='GG'&&b.side===1))window.receivedGG=true
  }
 })
 await b.locator('#ffEmotes button').filter({hasText:'GG'}).tap()
 await a.waitForFunction(()=>window.receivedGG===true,null,{polling:100})
 offset=heldTime-realNow();heldTime=undefined
 await a.waitForFunction(()=>window.ffOnlinePresentation.inspect().towers.some(t=>t.h<t.max))

 mkdirSync('screen-proofs',{recursive:true})
 if(engine==='chromium')await a.screenshot({path:'screen-proofs/live-arena-390.png'})
 if(engine==='chromium')await b.screenshot({path:'screen-proofs/live-arena-320.png'})
 assert.equal(await a.evaluate(()=>JSON.stringify(profile)),before)
 dropNext=true
 await a.waitForFunction(()=>document.querySelector('#hint').textContent.includes('opnieuw verbinden')||!window.ffLivePlaying,null,{timeout:3500}).catch(()=>{})
 assert.ok(dropped)
 await Promise.all([a,b].map(p=>p.evaluate(()=>{ffSetBackground(true);ffSetBackground(false)})))
 await Promise.all([a,b].map(p=>p.waitForFunction(()=>!document.querySelector('#hint').textContent.includes('opnieuw verbinden'))))
 await b.locator('#ffLiveExit').tap()
 await b.getByRole('button',{name:'Ja, opgeven'}).tap()
 await a.locator('#ffLiveResult button').first().waitFor()
 assert.equal(await a.locator('dialog[open] .win span').count(),3)
 if(engine==='chromium')await a.screenshot({path:'screen-proofs/live-result.png'})
 await a.locator('#ffLiveResult button').first().tap()
 assert.equal(await a.locator('main.ffLive').count(),0)
 assert.equal(await b.locator('main.ffLive').count(),0)
 // Advance only the mock server clock to verify the full timer, overtime and draw.
 await a.locator('#ffCloud select').selectOption('equal')
 await tap(a,'Privéduel maken')
 const second=(await a.locator('#ffCloud p').filter({hasText:'Kamercode'}).first().textContent()).match(/[A-F0-9]{10}/)[0]
 await b.locator('#ffCloud input').fill(second);await tap(b,'Kamer in')
 await Promise.all([a,b].map(p=>p.locator('main.ffLive').waitFor()))
 assert.equal(await a.locator('#hand .card sup').first().textContent(),'Lv 1')
 offset+=94000
 await Promise.all([a,b].map(p=>p.waitForFunction(()=>matchDuration===120)))
 offset+=31000
 await Promise.all([a,b].map(p=>p.locator('#ffLiveResult button').last().waitFor()))
 for(const p of [a,b]){
  assert.equal(await p.locator('dialog[open] h2').first().textContent(),'Gelijkspel')
  await p.locator('#ffLiveResult button').last().tap()
  assert.equal(await p.evaluate(()=>window.ffLivePlaying),false)
 }
 assert.equal(await a.evaluate(()=>JSON.stringify(profile)),before)
 // Offline game still opens from its original launch path after visiting online.
 await a.evaluate(()=>{dlg.close();launch('normal')})
 assert.equal(await a.locator('#hand .card').count(),4)
 assert.equal(await a.evaluate(()=>over),false)
 await a.locator('.route').first().tap()
 await a.waitForFunction(()=>active===true)
 await a.waitForTimeout(2400)
 if(engine==='chromium')await a.screenshot({path:'screen-proofs/offline-arena-390.png'})
 assert.deepEqual(errors,[])
 console.log('OK: real illustrated arena at 390×844 and 320×568, both opponents, tap and drag, synchronized movement, surrender, offline unchanged')
}finally{Date.now=realNow;await browser.close()}
