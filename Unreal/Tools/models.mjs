import {roster} from '../../tactics/cards.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let n=0,v=0,t=0
for(const c of roster.filter(c=>c?.type==='troop')){
 const b=readFileSync('Content/Rush/'+c.id+'.rrm')
 const count=b.readUInt32LE(0),idx=b.readUInt32LE(4),indexed=b.readUInt32LE(8),span=b.readFloatLE(12)
 assert.equal(b.length,16+44*count+indexed*idx*2)
 assert.equal(idx%3,0)
 let moving=0,attack=0
 for(let j=0;j<count;j++){
  const p=16+44*j
  for(let k=0;k<3;k++)assert(Number.isFinite(b.readFloatLE(p+k*4)))
  for(let k=0;k<12;k++){
   const delta=b.readInt16LE(p+20+2*k)*span/32767
   assert(Number.isFinite(delta))
   if(Math.abs(delta)>.05){if(k<6)moving++;else attack++}
  }
 }
 assert(moving>20&&attack>20)
 if(indexed)for(let j=0;j<idx;j++)assert(b.readUInt16LE(16+44*count+2*j)<count)
 else assert.equal(idx,count)
 n++;v+=count;t+=idx/3
}
assert.equal(n,43);console.log({models:n,vertices:v,triangles:t})
