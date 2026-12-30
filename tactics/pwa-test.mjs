import {chromium} from 'playwright'
import {readFileSync,statSync} from 'node:fs'
import {createServer} from 'node:http'
import {resolve,extname,join,sep} from 'node:path'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'web-release')
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.png':'image/png','.mp3':'audio/mpeg'}
const server=createServer((req,res)=>{try{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=resolve(root,'.'+path);
 if(file!==root&&!file.startsWith(root+sep))throw Error('path');
 if(statSync(file).isDirectory())file=join(file,'index.html');
 res.setHeader('content-type',types[extname(file)]||'application/octet-stream');res.end(readFileSync(file))
 }catch{res.statusCode=404;res.end('Not found')}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch()
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const page=await context.newPage()
 const manifest=await (await page.request.get(url+'/manifest.json')).json()
 assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');assert(manifest.icons.some(i=>i.sizes==='512x512'))
 const home=page.locator('#home'),landing=label=>home.getByText(label,{exact:true})
 await page.goto(url);await landing('Strijd').waitFor()
 assert.equal(await page.locator('#ffTacticsHost').count(),0)
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000})
 const cache=await page.evaluate(async()=>{for(const n of await caches.keys())if(n.startsWith('ff-tactics-'))return (await (await caches.open(n)).keys()).length;return 0})
 assert(cache>=330)
 const health=await page.request.get('https://fablefang-test.tim-kohl.workers.dev/health',{timeout:10000,maxRedirects:0}).catch(()=>null)
 const state=await health?.json().catch(()=>null)
 console.log('Public Cloudflare check',health?.status(),state?.database,['live-arena-v2','clans','daily','backup','realm-tactics-v4'].filter(f=>state?.features?.includes(f)))
 await landing('Helden').click();await landing('Online team').click();await page.locator('.hero-grid button').first().waitFor()
 assert.equal(await page.locator('.hero-grid button').count(),47)
 assert.equal(await page.locator('.hero-grid button.on').count(),8)
 await page.locator('.hero-grid button.on').first().click()
 await page.locator('.hero-grid button:not(.on)').last().click()
 await page.getByRole('button',{name:'Save deck',exact:true}).click()
 await page.route('**/health',r=>r.fulfill({json:{database:'ok',features:['live-arena-v2','clans','daily','backup']}}))
 await page.goto(url+'/cloud.html');await landing('Strijd').click();await landing('Online spelen').click()
 await page.getByText(/Test server connected/).waitFor({timeout:12000})
 assert(await page.locator('.cloudrows button').first().isEnabled())
 assert(await page.locator('.cloudrows button').last().isDisabled())
 await page.locator('.cloudrows button').first().click()
 await page.locator('input[type=password]').waitFor({timeout:5000})
 await page.goto(url+'/heroes.html');await landing('Helden').click();await landing('Online team').click()
 await page.locator('.chosen button').first().waitFor({timeout:5000})
 assert.equal(await page.locator('.chosen button').count(),8)
 await page.getByRole('button',{name:'Back',exact:true}).click()
 await landing('‹ Hoofdmenu').click();await landing('Strijd').click();await landing('Sterfang').click()
 await page.getByText('Offline oefenen',{exact:true}).waitFor({timeout:5000})
 await context.setOffline(true);await page.reload();await landing('Strijd').click();await landing('Tactische campagne').click()
 await page.locator('.map button:enabled').first().click();await page.getByRole('heading',{name:'The broken seal'}).waitFor()
 await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.locator('.board canvas').waitFor()
 await page.goto(url+'/rush.html');await landing('Strijd').click();await landing('River Rush').click();await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.locator('.rush .board canvas').waitFor({timeout:15000})
 assert.equal(await page.getByRole('button',{name:'Pass',exact:true}).count(),0)
 const snapshot=()=>page.locator('.rush .board canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(410,430,60,190).data).filter((_,i)=>i%80===0))
 const first=await snapshot();await page.waitForTimeout(650);assert.notDeepEqual(first,await snapshot())
 await page.getByRole('button',{name:'Pause',exact:true}).click()
 await page.locator('.rest button').waitFor()
 await context.close()
 console.log('PASS: installable manifest, '+cache+' cached public files, offline reload, localized story and battle')
}finally{await browser.close();await new Promise(r=>server.close(r))}
