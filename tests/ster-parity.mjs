import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium,webkit}=createRequire(import.meta.url)('playwright')
const engine=process.argv[2]||'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch(process.env.FF_CHROMIUM&&engine==='chromium'?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}: {})
const source=readFileSync(new URL('../index.html',import.meta.url)),errors=[]
async function player(w,h){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'nl-NL',serviceWorkers:'block'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(url==='https://local.test/')return r.fulfill({contentType:'text/html',body:source})
  return r.fulfill({status:404})
 })
 await p.addInitScript(()=>localStorage.setItem('emberlane.1',JSON.stringify({xp:100,coins:20,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)})))
 await p.goto('https://local.test/')
 await p.waitForFunction(()=>window.ffMenuFits&&document.querySelector('#home').shadowRoot.querySelector('nav')&&!document.querySelector('#loading:not([hidden])'))

 return p
}
try{
 const p=await player(390,844)
 const out=await p.evaluate(async()=>{
  async function render(connected){
   const g=Ster.make(Ster.decks[0].order,Ster.decks[1].order)
   Ster.advance(g,3000)
   Ster.place(g,0,{id:5,seq:1,match:g.match,x:9,y:13,leaf:true})
   Ster.place(g,1,{id:11,seq:1,match:g.match,x:15,y:17})
   Ster.advance(g,4850)
   const prev=window.requestAnimationFrame
   let run
   window.requestAnimationFrame=fn=>{run=fn;return -1}
   sterPlay(connected?{request:async()=>({})}:null,connected?Ster.view(g,0):g,()=>{})
   const root=document.querySelector('#sterHost').shadowRoot
   run(0)
   const canvas=root.querySelector('canvas'),pixels=canvas.getContext('2d').getImageData(0,0,720,1200).data
   const info=['#hand','#clock','#energy','#score','#msg'].map(k=>root.querySelector(k).textContent)
   window.requestAnimationFrame=prev
   root.querySelector('#quit').click()
   const buttons=root.querySelectorAll('article button')
   buttons[buttons.length-1].click()
   return {pixels,info}
  }
  const a=await render(false),b=await render(true)
  return [a.pixels.every((x,i)=>x===b.pixels[i]),JSON.stringify(a.info)===JSON.stringify(b.info)]
 })
 assert.deepEqual(errors,[]);assert.deepEqual(out,[true,true]);console.log('Identical arena pixels and controls',out)
}finally{await browser.close()}
