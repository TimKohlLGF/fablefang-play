import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
export function bundle(){
 const cards=read('cards.mjs').replace(/^export /gm,'')
 const engine=read('engine.mjs').replace(/^import .*\n/gm,'').replace(/^export \{.*\}\n/gm,'').replace(/^export /gm,'')
 return ['const Tactics=(()=>{',cards,engine,'return Tactics})()',read('ui.js')].join('\n')
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const target=process.argv[2]||'tactics-preview.html'
 writeFileSync(target,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Fablefang: Realm Tactics</title><body style="margin:0;background:#0b1420"><script>'+bundle()+'\nffTactics();</script></body></html>')
}
