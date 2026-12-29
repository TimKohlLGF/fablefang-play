// Seeded mirrored fixtures. Vary first decision time, keeping deck order intact.
import {Ster as S} from './ster.mjs'
import assert from 'node:assert/strict'
const count=Number(process.argv[2]||100),decks=S.decks
const totals=decks.map(d=>({name:d.name,games:0,wins:0,draws:0}))
let matches=0,draws=0,blue=0
for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
 const wins=[0,0]
 for(let k=0;k<count;k++)for(const order of [[i,j],[j,i]]){
  const g=S.make(...order.map(n=>decks[n].order))
  g.players.forEach((p,s)=>p.consider=12+(k*37+order[s]*13)%100)
  for(let t=0;t<=243000;t+=50){
   if(S.advance(g,t))break
   S.bot(g,0);S.bot(g,1)
  }
  assert(g.units.every(u=>Number.isFinite(u.x+u.y+u.h)))
  assert(g.players.every(p=>p.m>=0&&p.m<=560))
  const diff=g.crowns[0]-g.crowns[1]
  matches++
  for(const n of order)totals[n].games++
  if(!diff){draws++;for(const n of order)totals[n].draws++}
  else{
   if(diff>0)blue++
   const winner=order[diff>0?0:1]
   totals[winner].wins++;wins[Number(winner===j)]++
  }
 }
 console.log(i,j,wins)
}
console.log({matches,draws,blue,totals})
