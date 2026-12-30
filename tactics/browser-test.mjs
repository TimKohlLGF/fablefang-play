import { chromium, webkit } from 'playwright'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {bundle} from './build.mjs'
const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><body><script>'+bundle()+'\nffTactics()</script>'
const server=createServer((req,res)=>{res.setHeader('content-type','text/html');res.end(req.url==='/embedded'?readFileSync(new URL('../index.html',import.meta.url)):html)})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
const type=process.argv[2]==='webkit'?webkit:chromium
const browser=await type.launch(process.env.FF_CHROMIUM&&type===chromium?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}:{});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true})
 const failures=[];page.on('pageerror',e=>failures.push(e.message))
 page.on('dialog',d=>d.accept());await page.goto(url);await page.getByRole('button',{name:'Training',exact:true}).click();await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 const board=page.locator('.board canvas');await board.waitFor()
 const offline=await board.evaluate(c=>c.toDataURL())
 const bounds=await board.boundingBox();assert(bounds.width>200&&bounds.height>300)
 // Language persists in the same game, and does not change board state.
 await page.getByRole('combobox').selectOption('1');await page.getByText('Runde 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('2');await page.getByText('Manche 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('3');await page.getByText('回合 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('0')
 assert.equal(await board.evaluate(c=>c.toDataURL()),offline)
 await page.getByRole('button',{name:'Pass',exact:true}).click();await page.getByText('Round 2',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Exit',exact:true}).click()
 await page.getByRole('button',{name:'World map',exact:true}).click()
 assert.equal(await page.locator('.map button').count(),48)
 assert.equal(await page.locator('.map button:enabled').count(),1)
 await page.locator('.map button:enabled').first().click();await page.getByRole('heading',{name:'The broken seal'}).waitFor();await page.getByRole('combobox').selectOption('1');await page.getByRole('heading',{name:'Das gebrochene Siegel'}).waitFor();await page.getByRole('combobox').selectOption('2');await page.getByRole('heading',{name:'Le sceau brisé'}).waitFor();await page.getByRole('combobox').selectOption('3');await page.getByRole('heading',{name:'破碎封印'}).waitFor();await page.getByRole('combobox').selectOption('0');await page.getByRole('button',{name:'Back',exact:true}).first().click();await page.getByRole('button',{name:'Back',exact:true}).first().click()
 await page.getByRole('button',{name:'Build deck',exact:true}).click()
 assert.equal(await page.locator('.rack button').count(),67)
 await page.getByRole('button',{name:'Back',exact:true}).first().click()
 await page.getByRole('button',{name:'Back',exact:true}).click()
 await page.evaluate(()=>{
  const g=Tactics.make(Tactics.decks[0],Tactics.decks[1],0,123)
  const v={...Tactics.view(g,0),liveVersion:4,live:true,match:'test',until:Date.now()+60000}
  ffTactics({request:async()=>v},v)
 })
 await board.waitFor();assert.equal(await board.evaluate(c=>c.toDataURL()),offline)
 await page.screenshot({path:'tactics-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 // Integrated game must boot and expose the same new route.
 if(!process.env.FF_STANDALONE_ONLY){
 await page.goto(url+'/embedded',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>typeof window.ffTacticsMenu==='function',{timeout:20000})
 await page.evaluate(()=>window.ffTacticsMenu())
 await page.getByRole('button',{name:'Training',exact:true}).click();await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await board.waitFor()
 assert.equal(await board.evaluate(c=>c.toDataURL()),offline)
 }
 console.log('PASS: offline/online'+(process.env.FF_STANDALONE_ONLY?'':'/embedded')+' identical battle canvas, four languages, 67 cards, 48 map levels, localized chapter story and round progression')
}finally{await browser.close();await new Promise(r=>server.close(r))}
