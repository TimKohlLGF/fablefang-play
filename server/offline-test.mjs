import http from 'node:http'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const browser=await createRequire(import.meta.url)('playwright').chromium.launch()
const assets=new Map([
 ['/spel/',['spel/index.html','text/html; charset=utf-8']],
 ['/spel/sw.js',['spel/sw.js','text/javascript; charset=utf-8']],
 ['/spel/voices/manifest.json',['spel/voices/manifest.json','application/json']],
 ['/manifest.json',['manifest.json','application/manifest+json']],
 ['/icon-180.png',['icon-180.png','image/png']]
])
const serve=http.createServer((req,res)=>{
 if(req.url==='/v1/me')return res.writeHead(401,{'Cache-Control':'no-store'}).end('{}')
 const pair=assets.get(req.url)
 if(!pair)return res.writeHead(404).end()
 const [file,type]=pair
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
 res.end(readFileSync(new URL('./stage-assets/'+file,import.meta.url)))
})
try{
 serve.listen(0,'127.0.0.1')
 await once(serve,'listening')
 const site='http://127.0.0.1:'+serve.address().port
 const context=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,locale:'nl-NL'})
 const p=await context.newPage()
 p.setDefaultTimeout(18000)
 p.on('pageerror',err=>console.error(err.message))
 await p.goto(site+'/spel/')
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 const paths=await p.evaluate(async()=>{
  const r=await fetch('/v1/me')
  if(r.status!==401)throw Error('Profile responses must bypass the service worker')
  const keys=(await caches.keys()).filter(k=>k.startsWith('ff-play-'))
  if(keys.length!==1)throw Error('Expected one game version')
  const files=(await (await caches.open(keys[0])).keys()).map(q=>new URL(q.url).pathname)
  localStorage.setItem('emberlane.1',JSON.stringify({xp:150,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)}))
  return files.sort()
 })
 assert.deepEqual(paths,['/icon-180.png','/manifest.json','/spel/','/spel/voices/manifest.json'])
 await context.setOffline(true)
 await p.reload({waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.ffMenuFits&&ffMenuFits())
 assert.equal(await p.evaluate(()=>profile.xp),150)
 assert.equal(await p.evaluate(()=>fetch('/v1/me').then(()=>false,()=>true)),true)
 await p.evaluate(()=>ffHelp())
 await p.getByText('Op je iPhone en offline spelen',{exact:true}).click()
 await p.getByText('De offline versie staat op dit apparaat.',{exact:true}).waitFor()
 const box=await p.locator('#ffCloud').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth}))
 assert.ok(box.width>=box.scroll-1)
 console.log('Offline restart, local progress, help and public-only cache OK.')
}finally{
 await browser.close()
 serve.closeAllConnections()
 serve.close()
}
