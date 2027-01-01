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
