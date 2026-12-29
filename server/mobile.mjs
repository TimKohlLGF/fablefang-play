import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,env} from './harness.mjs'
const engine=process.argv[2]||'webkit'
const browser=await createRequire(import.meta.url)('playwright')[engine].launch(process.env.FF_CHROMIUM&&engine==='chromium'?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}: {})
const source=readFileSync(new URL('../index.html',import.meta.url))
const errors=[]
async function game(width,height,seed=true){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(engine,e.message,e.stack?.slice(0,200))})
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(url==='https://local.test/')return r.fulfill({contentType:'text/html',body:source})
  if(url.startsWith('https://fablefang-test.tim-kohl.workers.dev/v1/')){
   const result=await api.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()}),env)
   return r.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:await result.text()})
  }
  assert.equal(new URL(url).hostname,'local.test')
  return r.fulfill({status:404})
 })
 if(seed)await p.addInitScript(()=>{
  if(!localStorage.getItem('emberlane.1'))localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)}))
 })
 const start=Date.now()
 await p.goto('https://local.test/')
 await p.waitForFunction(()=>window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&!document.querySelector('#loading:not([hidden])'))
 console.log(engine,width,'menu ready ms',Date.now()-start)
 return p
}
async function fits(p){
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const issue=await p.evaluate(()=>{
  if(!ffMenuFits())return 'menu collision'
  if(document.querySelector('#ffEmotes')?.offsetWidth)return 'battle controls on main menu'
  const box=document.querySelector('#ffCloud')
  if(!box)return ''
  if(box.scrollWidth>box.clientWidth+1||dlg.scrollWidth>dlg.clientWidth+1)return 'horizontal overflow'
  let bottom=0
  for(const node of box.children){
   const b=node.getBoundingClientRect()
   if(b.top<bottom-1||node.scrollHeight>node.clientHeight+2||node.scrollWidth>node.clientWidth+1)return 'overlap '+node.tagName
   bottom=b.bottom
  }
  return ''
 })
 assert.equal(issue,'')
}
const tap=(p,t)=>p.getByText(t,{exact:true}).filter({visible:true}).first().click()
async function cloud(p){
 await tap(p,'Meer');await fits(p)
 await tap(p,'Speler en cloud')
 await p.locator('#ffCloud').waitFor()
 await fits(p)
}
try{
 const p=await game(320,568)
 for(const [w,h] of [[320,568],[375,667],[390,844],[402,874],[430,932],[440,956],[768,1024],[1032,1376]]){
  await p.setViewportSize({width:w,height:h})
  await fits(p)
  await tap(p,'Wereldkaart')
  await p.locator('#ffNodeLayer .ffNode').first().waitFor()
  await p.locator('#ffMapLive').waitFor()
  const map=await p.evaluate(()=>{
   const frame=document.querySelector('#ffMapScroll')
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const pic=rect('#ffMapScroll>img'),layer=rect('#ffNodeLayer')
   const marks=Array.from(document.querySelectorAll('#ffNodeLayer .ffNode,#ffNodeLayer .ffSecret'),n=>n.getBoundingClientRect())
   const outside=marks.some(b=>b.left<pic.left-1 || b.right>pic.right+1 || b.top<pic.top-1 || b.bottom>pic.bottom+1)
   const buttons=rect('#ffMapClose')
   return {count:marks.length,outside,layersFit:Math.abs(pic.height-layer.height)<2,
    noHorizontalScroll:frame.scrollWidth<=frame.clientWidth+1,
    footer:rect('.ffMagicLeg').bottom<=buttons.top+1&&buttons.bottom<=innerHeight+1}
  })
  assert.deepEqual(map,{count:24,outside:false,layersFit:true,noHorizontalScroll:true,footer:true},'Map controls at '+w+': '+JSON.stringify(map))
  await p.locator('#ffMapClose').click()
  await tap(p,'Strijd');await fits(p);await tap(p,'‹ Hoofdmenu')
  await cloud(p)
  await tap(p,'Hulp en privacy');await tap(p,'Privacy in Fablefang');await fits(p)
  assert.equal(await p.locator('#ffCloud a').first().getAttribute('href'),'https://fablefang-test.tim-kohl.workers.dev/privacy')
  assert.equal(await p.locator('#ffCloud a').last().getAttribute('href'),'mailto:privacy@timsapp.nl')
  await tap(p,'Terug');await tap(p,'Hulp bij Fablefang');await fits(p)
  assert.equal(await p.locator('#ffCloud a').last().getAttribute('href'),'mailto:support@timsapp.nl')
  await p.locator('dialog .close').click()
  await tap(p,'‹ Hoofdmenu')
  console.log('Layout OK',w,h)
 }
 await p.setViewportSize({width:375,height:667})
 await cloud(p)
 await tap(p,'Nieuwe speler');await tap(p,'Privacy in Fablefang');await tap(p,'Terug')
 await tap(p,'Spelregels en gebruik');await tap(p,'Terug');await tap(p,'Profiel aanmaken')
 await p.locator('#ffSecret').waitFor()
 const secret=await p.locator('#ffSecret').inputValue()
 await tap(p,'Ik heb mijn code bewaard')
 await tap(p,'Spelstand beheren');await tap(p,'Lokale stand naar cloud');await tap(p,'Automatisch opslaan')
 await p.locator('#ffSyncStatus').filter({hasText:'bijgewerkt'}).waitFor()
 await p.evaluate(()=>{profile.xp=333;save()})
 await p.locator('#ffSyncStatus').filter({hasText:'bijgewerkt'}).waitFor()
 const q=await game(390,844)
 await cloud(q)
 await q.locator('#ffCloud input').fill(secret)
 await tap(q,'Aanmelden')
 await q.locator('#ffCloud p').filter({hasText:'333 XP'}).waitFor()
 await tap(q,'Cloudkopie terugzetten')
 await Promise.all([q.waitForEvent('load'),tap(q,'Terugzetten en herstarten')])
 await q.waitForFunction(()=>window.ffMenuFits&&ffMenuFits())
 assert.equal(await q.evaluate(()=>profile.xp),333)
 await cloud(q);await tap(q,'Vorige lokale stand')
 await Promise.all([q.waitForEvent('load'),tap(q,'Terugzetten en herstarten')])
 assert.equal(await q.evaluate(()=>profile.xp),100)
 await tap(p,'Clan en dagbaas');await tap(p,'Clan maken');await tap(p,'Aanvallen')
 await tap(p,'Voss · 20 kracht');await tap(p,'Links')
 await p.locator('#ffCloud p').filter({hasText:'1 van 3'}).waitFor()
 await fits(p);await tap(p,'Terug')
 await tap(p,'Mijn account');await p.locator('#ffCloud .playerId').waitFor();await fits(p)
 assert.match(await p.locator('#ffCloud .playerId').innerText(),/^Spelersnummer · [0-9a-f-]{36}$/)
 await tap(p,'Account verwijderen');await tap(p,'Ja, definitief verwijderen')
 await p.locator('#ffCloud h2').filter({hasText:'Account verwijderd'}).waitFor()
 assert.equal(await p.evaluate(()=>profile.xp),333)
 assert.ok(!await p.evaluate(s=>JSON.stringify(localStorage).includes(s),secret))
 console.log('Sync, restore, undo, clan and deletion through UI OK')
 const fresh=await game(375,667,false)
 await fresh.locator('#ffChestBox').click()
 await fresh.locator('#ffToHeroes').click()
 await fresh.locator('#ffChoose').click()
 await fresh.locator('#ffGuide').waitFor()
 for(const [w,h] of [[320,568],[375,667],[390,844],[440,956],[768,1024],[1032,1376]]){
  await fresh.setViewportSize({width:w,height:h})
  await fresh.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  assert.ok(await fresh.evaluate(()=>{
   const line=document.querySelector('#ffGuide').getBoundingClientRect()
   return [...document.querySelectorAll('#hand .card')].every(c=>{
    const rect=c.getBoundingClientRect()
    return rect.top>=line.bottom && rect.bottom<=innerHeight+1 && rect.right<=innerWidth
   }) && !document.querySelector('#ffEmotes')?.offsetWidth
  }),'training overlap at '+w)
 }
 await fresh.setViewportSize({width:375,height:667})
 for(const path of [1,0,2]){
  await fresh.locator('#hand .ffAim').first().click()
  await fresh.locator('.route').nth(path).click()
 }
 await fresh.waitForFunction(()=>drill?.step===3||profile.meta?.welcomeDone)
 await fresh.waitForFunction(()=>profile.meta?.welcomeDone,null,{timeout:35000})
 await fresh.locator('dialog .close').click()
 await fresh.waitForFunction(()=>ffMenuFits())
 await fits(fresh)
 console.log('Interactive training completed, no card overlaps or battle controls on home screen')
 assert.deepEqual(errors,[])
} finally {await browser.close()}

console.log(engine, 'Testing live duel and mirrored spell placement')
// Exercise both modes even if an earlier test fails.
const failures=[]
for(const test of ['./ster-mobile.mjs','./live-mobile.mjs']){
 try{await import(test)}catch(e){console.error(test,e);failures.push(e)}
}
if(failures.length)throw new AggregateError(failures,'Mobile duel tests failed')
