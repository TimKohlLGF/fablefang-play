// The authoritative roster is generated from the same existing offline data.
// Run after changes to the original hero stats/rarities.
import {readFileSync,writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
function part(a,b){const x=html.indexOf(a),y=html.indexOf(b,x+a.length);if(x<0||y<0)throw Error('Offline roster source changed: '+a);return html.slice(x,y)}
const titles=html.match(/const titleList=(\[[^\n]*\])/)[0]
const base=part('const stats=[','let levels=[]')
const rarity=part('const RAR=[','const WEAPON=')
const rare=part('const BASE=stats.length,INFO=[]','const info=i=>')
const arsenal=part('const arsenal=\x60','const voices=')
const list=runInNewContext([titles,base,rarity,rare,arsenal,'stats.map((s,i)=>({name:s[0],cost:s[1],hp:s[2],attack:s[3],speed:s[4],range:s[5],role:s[6],color:s[7],rarity:i<BASE?0:INFO[i-BASE].T,ability:arsenal[i].name}))'].join('\n'),{}, {timeout:1000})
const result='// Generated from the offline hero roster; do not hand-edit.\nexport const ROSTER='+JSON.stringify(list,null,1)+'\n'
const dest=new URL('./roster.mjs',import.meta.url)
if(process.argv.includes('--check')){if(readFileSync(dest,'utf8')!==result)throw Error('Offline/online hero roster differs; run node server/roster-source.mjs')}
else writeFileSync(dest,result)
console.log('Offline/online roster:',list.length,'heroes')
