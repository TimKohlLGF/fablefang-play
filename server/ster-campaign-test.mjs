import {Ster as S} from './ster.mjs'
import assert from 'node:assert/strict'
// Player-side decision timings differ from the campaign AI. Try different deck orders and timings.
const bts=S.boards.slice(3)
let won=0,total=0
for(const b of bts){
 const winning=[]
 for(let seed=0;seed<8&&!winning.length;seed++){
  for(const [i,d] of S.decks.entries()){
   const g=S.make(d.order,b.order,b.index+3)
   g.players[0].consider=seed*9
   for(let ms=0;ms<=243000;ms+=50){
    if(S.advance(g,ms))break
    S.bot(g,1)
    // Only the decision cadence changes. Simulation uses the original arena.
    const rule=g.arena
    g.arena=0
    S.bot(g,0)
    g.arena=rule
   }
   total++
   assert(g.tick<=4800)
   if(g.crowns[0]>g.crowns[1])winning.push([i,seed])
  }
 }
 if(winning.length)won++
 console.log(b.index+1,b.title,JSON.stringify(winning))
}
assert.equal(won,48)
console.log({won,total})
