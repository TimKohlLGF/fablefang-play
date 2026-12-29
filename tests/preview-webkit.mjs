// Exercise the simulator's actual game scripts in WebKit between macOS runs.
// This covers the public WebView side. It cannot verify the native iOS shell.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const swift=readFileSync(new URL('./WebKitSmoke.swift',import.meta.url),'utf8')
const scripts=Array.from(swift.matchAll(/"""([\s\S]*?)"""/g),m=>m[1].replaceAll('\\\\n','\\n'))
assert.equal(scripts.length,2)
const browser=await createRequire(import.meta.url)('playwright').webkit.launch()
const errors=[]
try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:766},locale:'nl-NL'})
 p.on('pageerror',e=>errors.push(e.message))
 // Reproduce only the host's public message interface and fixed synthetic profile.
 await p.addInitScript({content:
   "window.testPost=value=>{if(value==='ready')window.testReady=true};\n"+scripts[0].replaceAll('window.webkit.messageHandlers.test.postMessage','window.testPost')})
 await p.goto(new URL('../index.html',import.meta.url).href)
 await p.waitForFunction(()=>window.testReady===true,null,{timeout:15000})
 await p.waitForFunction(()=>window.ffMenuFits&&ffMenuFits())
 let status=await p.evaluate(scripts[1])
 for(let i=0;i<60&&!String(status).startsWith('failed')&&status!=='OK';i++){
  await new Promise(resolve=>setTimeout(resolve,250))
  status=await p.evaluate(scripts[1])
 }
 assert.equal(status,'OK')
 assert.deepEqual(errors,[])
 assert.equal(await p.evaluate(()=>window.ffCheckedLink),'privacyMail')
 console.log('WebKit local file with host stub: privacy links, 3 stereo tracks and staging health OK.')
}finally{await browser.close()}
