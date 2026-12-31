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

const {BattleBudget,BattleHUD}=new Function(read('battle-presentation.js')+';return {BattleBudget,BattleHUD}')()
const budget=BattleBudget.create(),actors=new Map(Array.from({length:20},(_,i)=>[i,{pose:{},tijd:1,poseTime:.95,actie:'lopen'}]))
for(let i=1;i<=80;i++){budget.begin(i*38,actors,20);budget.finish(i*38+28)}
assert.equal(budget.level(),0);assert(budget.allow(0,actors.get(0)))
for(let i=1;i<=230;i++){budget.begin(80*38+i*16.7,actors,20);budget.finish(80*38+i*16.7+6)}
assert.equal(budget.level(),2)
const crowded=Array.from({length:20},(_,i)=>({uid:i,x:280+(i%3)*3,y:400+(i%4)*4,size:80,tower:i===0,king:i===0,hero:i===1,priority:i===0?6:i===1?4:0}))
const laid=BattleHUD.layout(crowded);assert(laid.some(a=>a.uid===0)&&laid.some(a=>a.uid===1))
assert(laid.every(a=>a.y>=14&&a.y<=856&&a.x>0&&a.x<560))
for(let i=0;i<laid.length;i++)for(let j=i+1;j<laid.length;j++){const a=laid[i],b=laid[j];assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2+4||Math.abs(a.y-b.y)>=(a.h+b.h)/2+3)}
console.log('PASS: visual quality adapts and recovers; crowded health indicators remain separate')
