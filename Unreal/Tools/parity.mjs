import {Tactics as T} from '../../tactics/engine.mjs'
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import assert from 'node:assert/strict'
runInThisContext(readFileSync('Content/Rush/rules.txt','utf8'))
for(let i=0;i<48;i++){
 const r=i>>3,j=i%8,g=T.make(T.decks[i%6],T.chapterDeck(j<6?r*6+j:36+2*r+j-6),r,13007+i*8191)
 T.openRush(g)
 const compare=s=>{
  const a=JSON.parse(s)
  assert.deepEqual(a.hand.map(c=>c.id),T.hand(g,0))
  assert.equal(a.mana,g.players[0].mana)
  assert.deepEqual(a.score,g.crowns)
  assert.deepEqual(a.units.map(u=>[u.uid,u.id,u.x,u.y,u.hp]),g.units.filter(u=>u.hp>0).map(u=>[u.uid,u.id,u.x,u.y,u.hp]))
 }
 compare(Rush.start(i,i%6))
 const id=T.hand(g,0).find(id=>T.roster[id].cost<=5)
 if(id){const p={id,x:1,y:3.8};T.castNow(g,{round:1,cards:[p]});compare(Rush.cast(id,p.x,p.y))}
 for(let k=0;k<40;k++){T.pulse(g);compare(Rush.tick())}
}
console.log('PASS 48 openings, casts and 1920 simulation steps')
const library=JSON.parse(Rush.collection())
assert.equal(library.cards.length,67)
assert.deepEqual(library.decks,T.decks)
let checked=0
for(const preset of T.decks)for(let slot=0;slot<8;slot++)for(const card of library.cards){
 const d=preset.slice();d[slot]=card.id
 assert.equal(Rush.valid(d),T.validDeck(d));checked++
}
const special=[65,2,3,41,44,52,54,55]
for(let i=0;i<48;i++){
 const a=JSON.parse(Rush.start(i,0,special))
 assert(a.hand.every(c=>special.includes(c.id)))
 assert.equal(a.stars,0)
}
assert.throws(()=>Rush.start(0,0,[1,1,1,1,1,1,1,1]))
assert.throws(()=>Rush.start(0,0,[1,2,3,4,5,6,7,8]))
console.log('PASS',checked,'deck edits, custom starts and invalid decks')
const stats={release:0,impact:0,cancelStrike:0,miss:0}
for(let n=0;n<6;n++){
 let state=JSON.parse(Rush.start(n*8,n))
 const flying=new Set()
 for(let step=0;step<730&&!state.done;step++){
  if(step%20===0){
   const card=state.hand.find(c=>c.cost<=state.mana)
   if(card)Rush.cast(card.id,step%40?1:5,3.8)
  }
  state=JSON.parse(Rush.tick())
  for(const e of state.events){
   if(Object.hasOwn(stats,e.type))stats[e.type]++
   if(e.type==='release'&&!e.melee)flying.add(e.key)
   if(['impact','cancelStrike','miss'].includes(e.type))flying.delete(e.key)
  }
  assert.deepEqual(new Set(state.flights.map(f=>f.key)),flying)
  for(const f of state.flights)assert(f.until>state.pulse&&Number.isFinite(f.x+f.y))
 }
 assert(state.done)
}
assert(stats.release>0&&stats.impact>0&&stats.cancelStrike>0)
console.log('PASS confirmed flights',stats)
