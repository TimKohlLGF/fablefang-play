import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {roster} from './cards.mjs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const {Signature,BattleRig,BattleMotion}=new Function(read('motion.js')+read('models.js')+read('signatures.js')+';return {Signature,BattleRig,BattleMotion}')()
const sounds=new Set()
for(let id=0;id<70;id++){
 const sample=Signature.synth(id,'attack')
 assert(sample.every(Number.isFinite)&&sample.some(v=>Math.abs(v)>.04))
 sounds.add(Buffer.from(sample.buffer).toString('base64'))
 assert(Signature.style(id).release<.73)
 if(roster[id]?.type==='troop')assert(BattleRig.styles[id])
}
assert.equal(sounds.size,70)
console.log('70 distinct audio buffers, all attack profiles and troop rigs present')

const poses=new Set()
for(const w of Object.keys(BattleMotion.profiles)){
 const a=BattleMotion.pose(w,.4,.5),b=BattleMotion.pose(w,.76,.5),c=BattleMotion.pose(w,1,.5)
 assert(Math.abs(c.force)<1e-8&&Math.abs(c.forward)<1e-8);poses.add(JSON.stringify([a,b]))
}
assert.equal(poses.size,15);console.log('15 separate attack choreography profiles')
