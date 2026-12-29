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
   if(url.endsWith('/move'))await new Promise(resolve=>setTimeout(resolve,300))
   const result=await api.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()}),env)
   return r.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:await result.text()})
  }
  return r.fulfill({status:404})
 })
 await p.addInitScript(()=>localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)})))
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
 await a.screenshot({path:'screen-proofs/ster-menu.png'})
 await a.locator('#ffCloud button').filter({hasText:'Team kiezen'}).click()
 assert.equal(await a.locator('[data-star]').count(),25)
 await a.screenshot({path:'screen-proofs/ster-cards.png'})
 await tap(a,'Team bewaren')
 await tap(a,'Offline oefenen')
 const hand=p=>p.locator('#sterHost #hand button')
 await hand(a).first().waitFor()
 await a.waitForFunction(()=>document.querySelector("#sterHost").shadowRoot.querySelector("#clock").textContent.startsWith("2:"))
 await a.screenshot({path:'screen-proofs/ster-offline.png'})
 await tap(a,'Links')
 await a.locator('#sterHost button[data-id="16"]').waitFor()
 await tap(a,'Pauze')
 await tap(a,'Vorige zet oefenen')
 await a.locator('#sterHost button[data-id="1"]').waitFor()
 await tap(a,'Pauze');await tap(a,'Oefening stoppen')
 const b=await player(320,568)
 for(const p of [a,b])await tap(p,'Online 1 tegen 1')
 await tap(a,'Maak Sterfang-kamer')
 const code=(await a.locator('#ffCloud p').filter({hasText:'Kamercode'}).first().textContent()).match(/[A-F0-9]{10}/)[0]
 await b.locator('#ffCloud input').fill(code);await tap(b,'Sluit aan')
 for(const p of [a,b])await hand(p).first().waitFor()
 await a.waitForTimeout(3400)
 await tap(a,'Recht')
 await tap(a,'Midden')
 await a.locator('#sterHost button[data-id="16"]').waitFor()
 const card=await hand(b).nth(1).boundingBox(),canvas=await b.locator('#sterHost canvas').boundingBox()
 await b.mouse.move(card.x+card.width/2,card.y+card.height/2);await b.mouse.down();await b.mouse.move(canvas.x+canvas.width*.8,canvas.y+canvas.height*.63,{steps:10});await b.mouse.up()
 await b.locator('#sterHost button[data-id="16"]').waitFor()
 await a.waitForTimeout(2900)
 await a.screenshot({path:'screen-proofs/ster-online.png'})
 await b.screenshot({path:'screen-proofs/ster-small.png'})
 await tap(b,'Opgeven');await tap(b,'Ja, opgeven')
 await a.getByText('Gewonnen',{exact:true}).waitFor()
 await tap(a,'Oefen deze situatie offline')
 await tap(a,'Pauze');await tap(a,'Oefening stoppen')
 assert.deepEqual(errors,[])
 console.log('Sterfang UI OK')
}finally{await browser.close()}
