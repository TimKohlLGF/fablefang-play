import {createRequire} from 'node:module'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,env} from './harness.mjs'
const {chromium,webkit}=createRequire(import.meta.url)('playwright')
const engine=process.argv[2]||'chromium'
const launch=()=> (engine==='webkit'?webkit:chromium).launch(process.env.FF_CHROMIUM&&engine==='chromium'?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}: {})
const browser=await launch()
let rival
const source=readFileSync(new URL('../index.html',import.meta.url)),errors=[]
const shot=async(p,path)=>{if(engine==='chromium')await p.screenshot({path:'screen-proofs/'+path})}
const tap=(p,t)=>p.getByText(t,{exact:true}).filter({visible:true}).first().click()
async function player(w,h,device=browser){
 const p=await device.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(url==='https://local.test/')return r.fulfill({contentType:'text/html',body:source})
  if(url.startsWith('https://fablefang-test.tim-kohl.workers.dev/v1/')){
   if(url.endsWith('/move'))await new Promise(resolve=>setTimeout(resolve,300))
   const result=await api.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()}),env)
   return r.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:await result.text()})
  }
  return r.fulfill({status:404})
 })
 await p.addInitScript(()=>localStorage.getItem('emberlane.1')||localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)})))
 await p.goto('https://local.test/')
 await p.waitForFunction(()=>window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&!document.querySelector('#loading:not([hidden])'))
 await tap(p,'Strijd');await tap(p,'Sterfang')
 await p.locator('#ffCloud h2').filter({hasText:'Slag om de Sterfang'}).waitFor()
 await tap(p,'Online 1 tegen 1')
 await tap(p,'Nieuwe speler');await tap(p,'Profiel aanmaken');await tap(p,'Ik heb mijn code bewaard')
 await tap(p,'Slag om de Sterfang')
 return p
}
try{
 mkdirSync('screen-proofs',{recursive:true})
 const a=await player(390,844)
 await shot(a,'ster-menu.png')
 await a.locator('#ffCloud button').filter({hasText:'Wereldkaart'}).click()
 await a.locator('.ffStarRoute .ffNode').first().waitFor()
 assert.equal(await a.locator('.ffStarRoute .ffNode').count(),18)
 await shot(a,'ster-map.png')
 await a.locator('.ffStarRoute [data-level="0"]').click()
 await shot(a,'ster-level.png')
 await tap(a,'Speel dit level')
 await tap(a,'Pauze');await tap(a,'Oefening stoppen')
 await tap(a,'Sluiten')
 await tap(a,'Sterfang')
 await a.locator('#ffCloud button').filter({hasText:'Team kiezen'}).click()
 assert.equal(await a.locator('[data-star]').count(),25)
 await shot(a,'ster-cards.png')
 await tap(a,'Team bewaren')
 await a.bringToFront();await tap(a,'Offline oefenen')
 const hand=p=>p.locator('#sterHost #hand button')
 await hand(a).first().waitFor()
 try{
  // WebKit can pause on foreground transitions; resume only if the actual pause dialog is visible.
  await a.bringToFront()
  const resume=a.getByText('Verder spelen',{exact:true})
  if(await resume.isVisible())await resume.click()
  await a.waitForFunction(()=>document.querySelector('#sterHost')?.shadowRoot.querySelector('#clock').textContent.startsWith('2:'),null,{polling:100,timeout:24000})
 }catch(e){
  console.log('Offline clock diagnostics',await a.evaluate(()=>[document.hidden,document.visibilityState,window.ffBackground,document.querySelector('#sterHost')?.shadowRoot.querySelector('section').innerText]))
  throw e
 }
 await shot(a,'ster-offline.png')
 await tap(a,'Links')
 await a.locator('#sterHost button[data-id="16"]').waitFor()
 await tap(a,'Pauze')
 await tap(a,'Vorige zet oefenen')
 await a.locator('#sterHost button[data-id="1"]').waitFor()
 await tap(a,'Pauze');await tap(a,'Oefening stoppen')
 // WebKit's headless foreground switching is reliable within one browser, as in live-mobile.
 rival=engine==='webkit'?null:await launch()
 const b=await player(320,568,rival||browser)
 for(const p of [a,b])await tap(p,'Online 1 tegen 1')
 await tap(a,'Maak Sterfang-kamer')
 const code=(await a.locator('#ffCloud p').filter({hasText:'Kamercode'}).first().textContent()).match(/[A-F0-9]{10}/)[0]
 await b.locator('#ffCloud input').fill(code);await tap(b,'Sluit aan')
 await a.bringToFront()
 for(const p of [a,b])await hand(p).first().waitFor()
 try{
  await a.waitForFunction(()=>document.querySelector('#sterHost')?.shadowRoot.querySelector('#clock').textContent.startsWith('2:'),null,{polling:100,timeout:24000})
  await a.locator('#sterHost #leaf').tap()
 }catch(e){
  console.log('Sterfang UI state',await a.evaluate(()=>[document.hidden,window.ffBackground,document.querySelector('#sterHost')?.shadowRoot.querySelector('section').innerText,document.querySelector('dialog[open] h2')?.textContent]))
  throw e
 }
 await tap(a,'Midden')
 await a.locator('#sterHost button[data-id="16"]').waitFor()
 await b.bringToFront()
 const geometry=await b.evaluate(()=>{
  const root=document.querySelector('#sterHost')?.shadowRoot
  const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}
  return {hidden:document.hidden,background:window.ffBackground,hand:root?.querySelectorAll('#hand button').length,card:box(root?.querySelectorAll('#hand button')[1]),canvas:box(root?.querySelector('canvas')),clock:root?.querySelector('#clock').textContent}
 })
 console.log('Second mobile player',geometry)
 assert.equal(geometry.hand,4)
 const {card,canvas}=geometry
 assert(card?.width>0&&card.height>0&&canvas?.width>0&&canvas.height>0)
 await b.mouse.move(card.x+card.width/2,card.y+card.height/2);await b.mouse.down();await b.mouse.move(canvas.x+canvas.width*.8,canvas.y+canvas.height*.63,{steps:10});await b.mouse.up()
 await b.locator('#sterHost button[data-id="16"]').waitFor()
 await a.waitForTimeout(2900)
 await shot(a,'ster-online.png')
 await shot(b,'ster-small.png')
 await tap(b,'Opgeven');await tap(b,'Ja, opgeven')
 await a.bringToFront()
 await a.getByText('Gewonnen',{exact:true}).waitFor()
 await tap(a,'Oefen deze situatie offline')
 await tap(a,'Pauze');await tap(a,'Oefening stoppen')
 const old=await a.evaluate(()=>realm.stars.slice())
 await a.evaluate(()=>{
  for(let i=0;i<18;i++){
   const g=Ster.make(Ster.decks[0].order,Ster.decks[1].order,3+i)
   g.hp[1]=0;g.crowns=[3,0];g.players[0].damage=[1200,2200,1200]
   window.ffStarRoute.settle(g,0,false)
  }
 })
 await a.reload()
 await a.waitForFunction(()=>window.ffStarRoute&&window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&!document.querySelector('#loading:not([hidden])'))
 assert.deepEqual(await a.evaluate(()=>realm.stars),old)
 assert.equal(await a.evaluate(()=>window.ffStarRoute.current()),18)
 assert(await a.evaluate(()=>window.ffStarRoute.secret(0)))
 await tap(a,'Wereldkaart');await a.locator('#ffStarToggle').click()
 await a.locator('.ffStarRoute[data-book="2"] [data-level="18"]').click()
 await a.getByText('Speel dit level',{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('Sterfang UI OK')
}finally{await Promise.all([browser.close(),rival?.close()])}
