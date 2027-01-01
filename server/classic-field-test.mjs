import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const engine=process.argv[2]==='webkit'?webkit:chromium
const browser=await engine.launch(process.env.FF_CHROMIUM&&engine===chromium?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}:{})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'no-preference',locale:'nl-NL'})
 const failures=[];page.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
 await page.route('**/*',r=>r.request().url()==='https://local.test/'?r.fulfill({contentType:'text/html',body:readFileSync(new URL('../index.html',import.meta.url))}):r.fulfill({status:404}))
 await page.addInitScript(()=>localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i),meta:{welcomeDone:true}})))
 await page.goto('https://local.test/',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.ffClassicField&&window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&document.querySelector('#loading').hidden,null,{timeout:30000})
 await page.evaluate(()=>TacticsArt.ready)
 const atlas=await page.evaluate(()=>ffClassicField.spriteCheck())
 assert.equal(atlas.length,235)
 assert(atlas.every(a=>a.transparent>1000&&a.opaque>500&&a.corners.every(c=>c<40)),JSON.stringify(atlas.filter(a=>a.transparent<=1000||a.opaque<=500||a.corners.some(c=>c>=40))))
 console.log('All 47 classic heroes × 5 poses: transparent backgrounds')
 const home=page.locator('#home').locator('main')
 await home.getByText('River Rush',{exact:true}).waitFor()
 assert.equal(await home.getByText('Kasteelduel',{exact:true}).count(),0)
 // Exercise the original engine from the restored battle menu.
 await home.getByText('Strijd',{exact:true}).click()
 await home.getByText('Kasteelduel',{exact:true}).click()
 await page.waitForFunction(()=>document.querySelector('#home').hidden&&document.body.classList.contains('ffClassicFree'),null,{timeout:12000})
 const cv=page.locator('#arena canvas').first(),r=await cv.boundingBox()
 assert(r.width>200&&r.height>300)
 const state=()=>page.evaluate(()=>ffClassicField.inspect())
 const initial=await state()
 const touch=async(x,y)=>{
  await page.waitForFunction(([x,y])=>{const c=document.querySelector('#arena canvas'),r=c.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width*x,r.y+r.height*y);return at&&c.parentElement.contains(at)&&!at.closest('button')},[x,y],{timeout:8000})
  const b=await cv.boundingBox();await page.touchscreen.tap(b.x+b.width*x,b.y+b.height*y)
  console.log('Field tap',x,y,JSON.stringify(await state()))
 }
 // Same former lane but two separate arbitrary two-dimensional coordinates.
 await touch(.36,.66);await page.waitForTimeout(100)
 const first=(await state()).units.find(u=>u.side===0)
 assert(first,'A tap on the field must deploy a hero: '+JSON.stringify(await state()))
 const expected=(x,y)=>({x:1440-y*1290,y:482+(x*900-450)/1.15})
 function approx(u,p){assert(Math.abs(u.x-p.x)<30&&Math.abs(u.y-p.y)<30,JSON.stringify({u,p}))}
 approx(first,expected(.36,.66))
 await touch(.45,.82);await page.waitForTimeout(100)
 const after=await state()
 assert(after.units.filter(u=>u.side===0).length===2,'Another tap in the same former lane must deploy another unit')
 const second=after.units.filter(u=>u.side===0).at(-1);approx(second,expected(.45,.82))
 assert(Math.abs(first.y-second.y)>40&&Math.abs(first.x-second.x)>100)
 assert(after.mana[0]<initial.mana[0])
 const n=after.units.filter(u=>u.side===0).length
 await touch(.6,.30);await page.waitForTimeout(80)
 assert.equal((await state()).units.filter(u=>u.side===0).length,n,'Enemy territory rejects deployment')
 assert.equal(await page.locator('.route:visible').count(),0,'No lane controls in the open arena')
 // Slow WebKit runners can advance less than 2.5 seconds of simulated play.
 await page.waitForFunction(first=>{
  const u=ffClassicField.inspect().units.find(u=>u.side===0)
  return u&&Math.abs(u.x-first.x)>20&&Math.abs(u.y-first.y)>8
 },first,{timeout:10000})
 const moved=await state(),u=moved.units.find(u=>u.side===0)
 assert(u&&Math.abs(u.x-first.x)>20&&Math.abs(u.y-first.y)>8,'Hero moves on both axes: '+JSON.stringify({first,u}))
 await page.screenshot({path:'tactics-classic-free-'+process.argv[2]+'.png'})
 // Real combat must continue, with the original hero attack events.
 try{await page.waitForFunction(()=>ffClassicField.inspect().units.some(u=>u.hits>0),null,{timeout:45000,polling:150})}
 catch(e){console.error('Combat state at timeout',JSON.stringify(await state().catch(()=>({closed:true}))));throw e}
 await page.screenshot({path:'tactics-classic-combat-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 console.log('Classic engine: exact placement, territory, free movement and combat verified')
}finally{await browser.close()}

