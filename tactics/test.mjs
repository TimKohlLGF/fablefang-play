import assert from 'node:assert/strict'
import {Tactics as T} from './engine.mjs'
const pass=g=>({round:g.round,cards:[]})
const ordered=(a,b,seed=1)=>{const g=T.make(a,b,0,seed);g.players[0].deck=a.slice();g.players[1].deck=b.slice();return g}
const order=(g,...cards)=>({round:g.round,cards})
const find=(g,id,s)=>g.units.find(u=>u.id===id&&u.side===s)
const place=(id,x,y)=>({id,x,y})
const A=[2,3,41,53,1,16,54,8],B=[2,3,41,53,5,16,54,8]
assert.equal(T.roster.length,68)
for(const [i,c] of T.roster.entries())if(i){assert.equal(c.id,i);assert(c.names.length===4&&c.names.every(Boolean));assert(c.cost>=1&&c.cost<=7)}
for(const d of T.decks)assert(T.validDeck(d))
assert(!T.validDeck([1,5,2,3,4,6,8,9]))
let g=ordered(A,B)
assert.equal(g.players[0].mana,5)
assert.equal(T.validate(g,0,order(g,place(2,2,5))),'placement')
assert.equal(T.validate(g,0,order(g,place(2,1,2))),'placement')
assert.equal(T.validate(g,0,order(g,place(2,1,4),place(3,2,4),place(41,3,4))),'order')
assert.equal(T.validate(g,0,order(g,place(3,2,4),place(41,3,4)) ),null)
assert.equal(T.validate(g,0,order(g,place(2,1,4),place(2,2,4))),'card')
T.resolve(g,[order(g,place(2,1,4)),order(g,place(2,1,6))])
assert.equal(g.round,2);assert.equal(g.players[0].mana,5)
assert.equal(find(g,2,0).y,4);assert.equal(find(g,2,1).y,6)
assert.equal(T.next(g,0),16);assert.equal(T.hand(g,0).includes(2),false)
const v=T.view(g,0,[true,false]);assert.equal(v.players[1].deck,undefined);assert.equal(v.players[1].hand,undefined);assert.equal(v.seed,undefined);assert.equal(v.submitted[0],true)
T.resolve(g,[pass(g),pass(g)])
assert.equal(find(g,2,1).y,5);assert.equal(find(g,2,0).hp,3);assert.equal(find(g,2,1).hp,1)
g=ordered([53,54,56,57,1,2,3,4],[53,54,56,57,5,2,3,4])
const k=g.units.find(u=>u.king&&u.side===1);assert(!k.awake)
T.resolve(g,[order(g,place(53,3,9)),pass(g)])
assert(k.awake);assert.equal(k.hp,27)
g=ordered(A,B);const u=g.units.find(u=>u.side===1&&u.lane==='left');g.units=g.units.filter(v=>v!==u)
assert(T.placement(g,0,{x:1,y:6}));assert(!T.placement(g,0,{x:5,y:6}))
T.resolve(g,[order(g,place(2,1,6)),order(g,place(3,1,6))])
assert.equal(find(g,2,0).x,1);assert.equal(find(g,2,0).y,6);assert(find(g,3,1));assert.notDeepEqual([find(g,3,1).x,find(g,3,1).y],[1,6])
g=ordered([56,53,3,4,1,2,7,8].map((x,i)=>i===6?9:x),[56,53,3,4,5,2,9,8])
g.players.forEach(p=>p.mana=10);g.units.filter(u=>u.king).forEach(u=>u.hp=5)
T.resolve(g,[order(g,place(56,3,10)),order(g,place(56,3,0))])
assert.equal(g.state,'finished');assert.equal(g.winner,null)
g=ordered(A,B);while(g.state==='playing')T.resolve(g,[pass(g),pass(g)])
assert.equal(g.round,15);assert.equal(g.reason,'hp');assert.equal(g.winner,null)
g=T.make(A,B,0,3,true);while(g.state==='playing')T.resolve(g,[pass(g),pass(g)]);assert.equal(g.round,8)
const results=[]
for(let i=0;i<60;i++){
 const a=T.decks[i%6],b=T.decks[(i%6+1+Math.floor(i/6)%5)%6]
 g=T.make(a,b,i%6,i+100)
 let rounds=0
 while(g.state==='playing'){
  const orders=[T.bot(g,0),T.bot(g,1)]
  const before=JSON.stringify(g)
  const copy=JSON.parse(before)
  T.resolve(g,orders);T.resolve(copy,orders);assert.deepEqual(g,copy)
  assert(g.units.every(u=>u.hp>0&&u.hp<=u.max))
  for(const p of g.players)assert(p.mana>=0&&p.mana<=10&&T.validDeck(p.deck))
  for(const u of g.units){assert(u.x>=0&&u.x<7&&u.y>=0&&u.y<11);assert(!g.units.some(v=>v.uid!==u.uid&&u.x===v.x&&u.y===v.y&&!!u.air===!!v.air))}
  assert(++rounds<=15)
 }
 results.push({winner:g.winner,reason:g.reason,rounds,crowns:g.crowns})
}
const counts={side0:results.filter(x=>x.winner===0).length,side1:results.filter(x=>x.winner===1).length,draws:results.filter(x=>x.winner===null).length,king:results.filter(x=>x.reason==='king').length,averageRounds:results.reduce((n,x)=>n+x.rounds,0)/results.length}
console.log('PASS: catalogue, hidden hand, placements, cycling, movement, damage, tie, beginner and 60 deterministic bot matches',counts)
for(let seed=1;seed<=12;seed++){
 const rush=T.make(T.decks[0],T.decks[1],0,seed);rush.rush=true
 let deployed=0
 while(rush.state==='playing'){
  assert(rush.round<=36)
  const id=T.hand(rush,0).find(id=>T.roster[id].cost<=rush.players[0].mana)
  if(id){
   const order={round:rush.round,cards:[{id,x:1,y:4}]}
   const mana=rush.players[0].mana,r=rush.round
   if(!T.validate(rush,0,order)){
    assert.equal(T.castNow(rush,order),null);assert.equal(rush.round,r)
    assert.equal(rush.players[0].mana,mana-T.roster[id].cost);deployed++
   }
  }
  if(rush.state==='playing')T.resolve(rush,[{round:rush.round,cards:[]},T.bot(rush,1)])
 }
 assert(deployed>0)
}
console.log('PASS: 12 River Rush matches, instant orders, costs and match completion')

for(let r=0;r<6;r++){
 const g=T.make(T.decks[0],T.decks[1],r,125)
 g.rush=true
 const id=g.players[0].deck.slice(0,4).find(id=>T.roster[id].type==='troop')
 if(id)assert.equal(T.castNow(g,{round:1,cards:[{id,x:1,y:3}]}),null)
 let moved=false,hits=0
 for(let i=0;i<720&&g.state==='playing';i++){
  T.pulse(g)
  if(i<19&&g.events.some(e=>e.type==='move'))moved=true
  hits+=g.events.filter(e=>e.type==='attack').length
 }
 assert(!id||moved);assert(hits>0);assert.equal(g.state,'finished')
}

{
 const g=T.make(T.decks[0],T.decks[1],0,123)
 T.openRush(g);assert.equal(g.units.length,8)
 let hits=0,moves=0
 for(let i=0;i<19;i++){T.pulse(g);hits+=g.events.filter(e=>e.melee).length;moves+=g.events.filter(e=>e.type==='move').length}
 assert(moves>=2&&hits>=1);assert.equal(g.round,1)
}

// Rush paths may bend diagonally, but may never clip the river bank.
{
 let diagonals=0
 for(let r=0;r<6;r++){
  const g=T.make(T.decks[r],T.decks[(r+1)%6],r,801+r)
  T.openRush(g)
  const replay=JSON.parse(JSON.stringify(g))
  for(let n=0;n<720&&g.state==='playing';n++){
   T.pulse(g);T.pulse(replay)
   assert.deepEqual(g.events,replay.events)
   for(const e of g.events.filter(e=>e.type==='move')){
    const u=g.units.find(v=>v.uid===e.uid)
    if(!u||u.air||u.cross)continue
    if(e.from.x!==e.to.x&&e.from.y!==e.to.y){
     diagonals++
     assert(e.from.y!==5&&e.to.y!==5)
    }
    if(e.to.y===5)assert([1,5].includes(e.to.x))
   }
  }
  assert.equal(g.state,'finished');assert.deepEqual(g,replay)
 }
 assert(diagonals>0)
 console.log('PASS: diagonal Rush movement, bridge restrictions and six deterministic replays',diagonals)
}
{
 const g=T.make(T.decks[1],T.decks[0],0,123)
 T.openRush(g);g.pulse=19;g.players[0].deck=T.decks[1].slice()
 const i=g.players[0].deck.indexOf(59)
 ;[g.players[0].deck[i],g.players[0].deck[0]]=[g.players[0].deck[0],59]
 const foe=g.units.find(u=>u.id===2&&u.side===1)
 assert.equal(T.castNow(g,order(g,place(59,foe.x,foe.y))),null)
 g.units=g.units.filter(u=>u.side===1||u.type==='tower')
 for(let j=0;j<19;j++){T.pulse(g);assert.equal(foe.freeze,1)}
 T.pulse(g);assert.equal(foe.freeze,0)
 console.log('PASS: full freeze across the Rush regeneration boundary')
}
