import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {roster} from './cards.mjs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const {Signature,BattleRig}=new Function(read('models.js')+read('signatures.js')+';return {Signature,BattleRig}')()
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
