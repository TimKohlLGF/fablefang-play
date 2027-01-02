import {portraits} from './portraits.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
export function bundle(){
 const cards=read('cards.mjs').replace(/^export /gm,'')
 const engine=read('engine.mjs').replace(/^import .*\n/gm,'').replace(/^export \{.*\}\n/gm,'').replace(/^export /gm,'')
 const sources=['realms','troops','remaining','terrain','units-a','units-b','units-c','structures','premium-realms','sunwood-vista'].map(n=>'data:image/webp;base64,'+readFileSync(new URL('art/'+n+'.webp',import.meta.url)).toString('base64'))
 const live=Object.assign({},...['0-0','0-3','1-0','1-14','1-28','1-42'].map(n=>JSON.parse(read('art/live'+n+'.json'))))
 return ['const LIVE_DATA='+JSON.stringify(live)+';',read('live.js'),'const Tactics=(()=>{',cards,engine,'return Tactics})()',read('campaign.js'),read('strings-extra.js'),'const STUDIO_DATA='+JSON.stringify(portraits())+';','const ART_DATA='+JSON.stringify(sources)+';',read('art.js'),read('lighting.js'),read('motion.js'),read('hero-sculpt.js'),read('models.js'),read('rig3d.js'),read('signatures.js'),read('battle-fx.js'),read('forts.js'),read('arena-rift.js'),read('structures.js'),read('turrets.js'),read('battle-presentation.js'),read('ui.js')].join('\n')
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const target=process.argv[2]||'tactics-preview.html'
 writeFileSync(target,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Fablefang: Realm Tactics</title><body style="margin:0;background:#0b1420"><script>'+bundle()+'\nffTactics();</script></body></html>')
}

