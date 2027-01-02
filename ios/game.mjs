import {bundle} from '../tactics/build.mjs'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
const root=new URL('Sources/RiverRush/Resources/',import.meta.url)
mkdirSync(root,{recursive:true})
const pages=['privacy','support'].map(name=>{
 const doc=readFileSync(new URL('Web/'+name+'.html',import.meta.url),'utf8')
 return doc.split('<main>')[1].split('</main>')[0].replace(/<a [^>]+>(.*?)<\/a>/g,'$1')
})
let js='const rrPages='+JSON.stringify(pages)+';\n'+readFileSync(new URL('privacy.js',import.meta.url),'utf8')+'\n'+bundle()
patch("btn('online',client?.classic?hub:openOnline,m)","Object.assign(btn('privacy',rrPrivacy,m),{textContent:'Privacy & support'})")
patch('const voices=api.getVoices();','const voices=api.getVoices().filter(v=>v.localService);')
patch('if(v)u.voice=v;else if(voices.length)','if(v)u.voice=v;else ')
patch('function menu(){if(client?.classic)',`window.rrBack=()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}if(screen==='rushIntro')return false;if(screen==='battle'&&game?.rush&&!paused){pauseRush();return true}if(screen==='menu'){rushIntro();return true}section.querySelector('header button:last-child')?.click();return true}
 function menu(){if(client?.classic)`)
function patch(from,to){
 if(js.split(from).length!==2)throw Error('Check iOS integration: '+from)
 js=js.replace(from,()=>to)
}
const start="btn('begin',startRush,section,'gold')"
patch(start,start+".id='rrStart';const info=el('button','Timsapp · Privacy & support',section);info.id='rrInfo';info.onclick=rrPrivacy")
patch('function onVisibility(){if(document.hidden','function onVisibility(){if((document.hidden||window.rrInactive)')
js+="\nffTactics(null,null,()=>location.reload(),()=>{},'rush');"
new Function(js)
writeFileSync(new URL('game.html',root),`<!doctype html><html lang="nl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:">
<title>River Rush</title><body style="margin:0;background:#090e18"><script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`)
