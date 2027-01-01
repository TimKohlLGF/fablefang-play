import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {roster} from './cards.mjs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const {Signature,BattleRig,BattleMotion}=new Function(read('motion.js')+read('hero-sculpt.js')+read('models.js')+read('signatures.js')+';return {Signature,BattleRig,BattleMotion}')()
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

// The interpolator must hit the simulation coordinates exactly and never
// cross outside the segment, even when a new movement arrives mid-frame.
const first=BattleMotion.segment({x:1,y:3},{x:1.24,y:3.18},100,100)
const mid=BattleMotion.sample(first,164),next=BattleMotion.segment({x:1.24,y:3.18},{x:1.41,y:3.39},164,100,first)
assert(Math.hypot(next.from.x-mid.x,next.from.y-mid.y)<1e-10)
for(const segment of [first,next,BattleMotion.segment({x:5,y:2},{x:4.7,y:2.1},300,130,null,true)]){
 const start=BattleMotion.sample(segment,segment.start),end=BattleMotion.sample(segment,segment.end)
 assert.deepEqual([start.x,start.y],[segment.from.x,segment.from.y])
 assert(Math.hypot(end.x-segment.to.x,end.y-segment.to.y)<1e-9)
 let last=-1
 for(let t=0;t<=100;t++){
  const p=BattleMotion.sample(segment,segment.start+segment.ms*t/100)
  const dx=segment.to.x-segment.from.x,dy=segment.to.y-segment.from.y,f=((p.x-segment.from.x)*dx+(p.y-segment.from.y)*dy)/(dx*dx+dy*dy)
  assert(f>=-1e-8&&f<=1+1e-8&&f+1e-8>=last);last=f
 }
}
assert(Math.abs(BattleMotion.turn(3.12,-3.12,.016)-3.12)<.02,'Turns take the shortest angle across ±π')
const strike={start:100,event:{releasePhase:.4,visualMs:650,releaseAt:3,impactAt:5}}
assert.equal(BattleMotion.attackFrame(strike,1000).phase,.4,'Windup waits for confirmed release')
strike.releaseStamp=420
assert.equal(BattleMotion.attackFrame(strike,420).phase,.4)
assert.equal(BattleMotion.attackFrame(strike,620).phase,.78)
strike.impactStamp=715
assert.equal(BattleMotion.attackFrame(strike,715).phase,.78)
assert.equal(BattleMotion.attackFrame(strike,900).phase,1)
strike.canceledAt=900;strike.cancelPhase=.5
assert.equal(BattleMotion.attackFrame(strike,900).strength,1)
assert.equal(BattleMotion.attackFrame(strike,1055).strength,0)
const crouch=BattleMotion.body('hammer',BattleMotion.pose('hammer',.36,.5),1,.8,false,1)
const swing=BattleMotion.body('hammer',BattleMotion.pose('hammer',.78,.5),1,.8,false,1)
assert(crouch.stretch<swing.stretch&&crouch.lean!==swing.lean)
console.log('PASS: continuous bounded movement, shortest-angle turns, confirmed release/contact and canceled strike recovery')


const {BattleBudget,BattleHUD,BattleVisibility}=new Function(read('battle-presentation.js')+';return {BattleBudget,BattleHUD,BattleVisibility}')()
const easing=BattleVisibility.place(280,440,90,[],4,{dx:30,dy:0},.016)
assert(easing.x>280&&easing.x<310&&easing.y===440,'Crowd offsets ease back without teleporting the model')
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

// The production 3D renderer uses matching, closed spatial meshes for each
// troop. Test all vertex buffers, movement morphs and different depth axes.
const RealRig=new Function('Tactics',read('motion.js')+read('hero-sculpt.js')+read('models.js')+read('rig3d.js')+';return RealmRig3D')({roster})
const silhouettes=new Set()
for(const c of roster.filter(c=>c?.type==='troop')){
 const mesh=RealRig.model(c.id),d=mesh.data
 assert(mesh.count>200&&d.length===mesh.vertices*22&&d.every(Number.isFinite),'Valid triangulated mesh '+c.id)
 const {raw,span}=RealRig.pack(mesh),packed=new Int16Array(raw)
 assert.equal(raw.byteLength,d.byteLength/2)
 for(let v=0;v<mesh.vertices;v++)for(let k=10;k<22;k++){
  assert(Math.abs(d[v*22+k]-packed[v*22+k]*span/32767)<.01,'Mobile morph precision '+c.id)
 }
 let lo=Infinity,hi=-Infinity,moving=0,striking=0
 for(let i=0;i<d.length;i+=22){lo=Math.min(lo,d[i+2]);hi=Math.max(hi,d[i+2]);if(Math.abs(d[i+10])+Math.abs(d[i+11])+Math.abs(d[i+12])>.05)moving++;if(Math.abs(d[i+19])+Math.abs(d[i+20])+Math.abs(d[i+21])>.05)striking++}
 assert(hi-lo>10&&moving>20&&striking>20,'Genuine spatial gait & strike morph '+c.id)
 if([1,2,5,7,65,66,67].includes(c.id)){assert(mesh.indices&&mesh.indices.length===mesh.count&&mesh.indices.every(i=>i<mesh.vertices));assert(mesh.vertices<mesh.count*.62,'Indexed hero uses substantially less vertex memory '+c.id)}
 silhouettes.add(createHash('sha256').update(Buffer.from(d.buffer)).digest('hex'))
}
assert.equal(silhouettes.size,43)
assert(RealRig.status().cache<=18)
console.log('PASS: 43 distinct volumetric troop meshes, stable topology, gait and weapon morphs')
