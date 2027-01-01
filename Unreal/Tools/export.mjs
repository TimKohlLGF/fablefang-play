import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {roster} from '../../tactics/cards.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=n=>fs.readFileSync('../tactics/'+n,'utf8'),out='Content/Rush/'
fs.mkdirSync(out,{recursive:true})
const src=['(()=>{',read('cards.mjs').replace(/^export /gm,''),read('engine.mjs').replace(/^import .*|^export \{.*$/gm,'').replace(/^export /gm,''),fs.readFileSync('Tools/bridge.js','utf8'), '})()'].join('\n')
fs.writeFileSync(out+'rules.txt',src)
const rig=new Function('Tactics',['motion.js','hero-sculpt.js','models.js','rig3d.js'].map(read).join('\n')+';return RealmRig3D')({roster})
for(const c of roster.filter(c=>c?.type==='troop')){
 const m=rig.model(c.id),{raw,span}=rig.pack(m)
 const header=Buffer.alloc(16)
 header.writeUInt32LE(m.vertices);header.writeUInt32LE(m.count,4);header.writeUInt32LE(m.indices?1:0,8);header.writeFloatLE(span,12)
 fs.writeFileSync(out+c.id+'.rrm',Buffer.concat([header,Buffer.from(raw),m.indices?Buffer.from(m.indices.buffer):Buffer.alloc(0)]))
}
console.log('Exported',roster.filter(c=>c?.type==='troop').length,'3D models and River Rush rules')
import {exportArchitecture} from './architecture.mjs'
exportArchitecture(out)
