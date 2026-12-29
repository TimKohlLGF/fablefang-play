// Draft visuals from actual gameplay in a browser. Final store captures require the native release.
import {createRequire} from 'node:module'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await createRequire(import.meta.url)('playwright').chromium.launch()
const source=readFileSync(new URL('../index.html',import.meta.url))
const errors=[]
try{
 for(const [name,width,height,scale] of [['iPhone',440,956,3],['iPad',1032,1376,2]]){
  const dir='screen-proofs/'+name
  mkdirSync(dir,{recursive:true})
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  await p.route('**/*',r=>r.request().url()==='https://local.test/'?r.fulfill({contentType:'text/html',body:source}):r.fulfill({status:404}))
  const capture=async label=>{
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   assert.ok(!await p.locator('#ffCloud').count())
   const img=await p.screenshot({path:dir+'/'+label+'.png',scale:'device'})
   assert.equal(img.readUInt32BE(16),width*scale)
   assert.equal(img.readUInt32BE(20),height*scale)
   console.log(name,label,width*scale,height*scale)
  }
  await p.goto('https://local.test/')
  await p.locator('#ffChestBox').click()
  await p.locator('#ffToHeroes').click()
  await p.locator('#ffChoose').waitFor()
  await capture('02-heldenkeuze')
  await p.locator('#ffChoose').click()
  for(const path of [1,0,2]){
   await p.locator('#hand .ffAim').first().click()
   await p.locator('.route').nth(path).click()
  }
  await p.waitForFunction(()=>drill?.step===3)
  await capture('01-oefenwedstrijd')
  await p.waitForFunction(()=>profile.meta?.welcomeDone,null,{timeout:45000})
  await p.locator('dialog .close').click()
  await p.waitForFunction(()=>ffMenuFits())
  assert.ok(!await p.locator('#ffEmotes').isVisible())
  await capture('03-avontuur')
  await p.getByText('Wereldkaart',{exact:true}).filter({visible:true}).first().click()
  await p.locator('#ffMapLive').waitFor()
  await p.locator('#ffMapScroll>img').evaluate(img=>img.decode())
  await capture('04-wereldkaart')
  await p.locator('#ffMapClose').click()
  await p.evaluate(()=>cardSheet(0))
  await p.locator('.ffSignature').first().waitFor()
  await capture('05-voss')
  await p.close()
 }
 assert.deepEqual(errors,[])
} finally{await browser.close()}
