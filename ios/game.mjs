import {bundle} from '../tactics/build.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const root=new URL('Sources/RiverRush/Resources/',import.meta.url)
mkdirSync(root,{recursive:true})
let js=bundle()
function patch(from,to){
 if(js.split(from).length!==2)throw Error('Check iOS integration: '+from)
 js=js.replace(from,()=>to)
}
const start="btn('begin',startRush,section,'gold')"
patch(start,start+".id='rrStart';const info=el('button','Timsapp · Privacy & support',section);info.onclick=()=>window.webkit.messageHandlers.support.postMessage('info')")
patch('function onVisibility(){if(document.hidden','function onVisibility(){if((document.hidden||window.rrInactive)')
js+="\nffTactics(null,null,()=>location.reload(),()=>{},'rush');"
new Function(js)
writeFileSync(new URL('game.html',root),`<!doctype html><html lang="nl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:">
<title>River Rush</title><body style="margin:0;background:#090e18"><script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`)
