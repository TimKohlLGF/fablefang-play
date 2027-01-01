import assert from 'node:assert/strict'
import {Tactics as T} from './engine.mjs'
const create=()=>{const g=T.make(T.decks[0],T.decks[1],0,123);T.openRush(g);g.players[0].mana=10;return g}
const g=create(),id=T.hand(g,0).find(id=>T.roster[id].type==='troop')
const p={x:2.3721,y:3.6189}
assert(T.placement(g,0,p))
assert.deepEqual(T.assistPlacement(g,0,p),{point:p,adjusted:false,reason:null})
assert.equal(T.castNow(g,{round:g.round,cards:[{id,...p}]}),null)
const u=g.units.find(v=>v.id===id&&v.x===p.x)
assert(u);assert.equal(u.y,p.y)
assert(!T.placement(g,0,p))
const near={x:p.x+.35,y:p.y},assisted=T.assistPlacement(g,0,near)
assert(assisted.adjusted&&T.placement(g,0,assisted.point))
assert(Math.hypot(assisted.point.x-near.x,assisted.point.y-near.y)<=.401)
const water=T.assistPlacement(g,0,{x:2.37,y:5})
assert.equal(water.reason,'territory');assert.equal(water.adjusted,false)
assert.equal(T.assistPlacement(g,0,{x:2.37,y:8}).reason,'territory')

assert(!T.placement(g,0,{x:2.371,y:5}))
assert(!T.placement(g,0,{x:2.371,y:8}))
assert(!T.placement(g,0,{x:Infinity,y:3}))
assert(!T.placement(g,0,{x:NaN,y:3}))
assert(T.placement(g,1,{x:2.37,y:6.77}))
let moves=0,crosses=0,attacks=0,diagonals=0
for(let r=0;r<6;r++){
 const game=T.make(T.decks[r],T.decks[(r+1)%6],r,801+r);T.openRush(game)
 // Place on intentionally off-grid ground and remove initial forward opponent.
 game.units=game.units.filter(u=>u.type==='tower')
 game.players[0].mana=10
 const id=T.hand(game,0).find(id=>T.roster[id].type==='troop')
 if(id)assert.equal(T.castNow(game,{round:1,cards:[{id,x:3.327,y:4.19}]}),null)
 const copy=JSON.parse(JSON.stringify(game))
 const checkVisibility=()=>{
  const expected=game.units.filter(u=>u.hp>0&&u.type==='troop').map(u=>u.uid).sort((a,b)=>a-b)
  for(const side of [0,1])assert.deepEqual(T.view(game,side).units.filter(u=>u.hp>0&&u.type==='troop').map(u=>u.uid).sort((a,b)=>a-b),expected)
 }
 checkVisibility()
 for(let i=0;i<720&&game.state==='playing';i++){
  T.pulse(game);T.pulse(copy)
  if(i%20===0)checkVisibility()
  assert.deepEqual(game.events,copy.events)
  for(const e of game.events){
   if(e.type==='attack')attacks++
   if(e.type!=='move')continue
   const u=game.units.find(v=>v.uid===e.uid)
   if(!u)continue
   moves++;if(e.from.x!==e.to.x&&e.from.y!==e.to.y)diagonals++
   assert(Math.hypot(e.from.x-e.to.x,e.from.y-e.to.y)<=.301)
   if(!u.air&&!u.cross)for(let k=0;k<=10;k++){
    const f=k/10,x=e.from.x+(e.to.x-e.from.x)*f,y=e.from.y+(e.to.y-e.from.y)*f
    if(y>4.50&&y<5.50){crosses++;assert(Math.min(Math.abs(x-1),Math.abs(x-5))<.39,JSON.stringify(e))}
   }
  }
  assert(game.units.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)))
 }
 assert.equal(game.state,'finished');assert.deepEqual(game,copy)
}
assert(moves>100&&crosses>0&&attacks>0&&diagonals>0)
console.log('PASS: precise deployment, free routes, physical crossings, combat and deterministic replays', {moves,crosses,attacks,diagonals})

// The engine is the sole source of truth for the visuals and touch assistance.
const geometry=T.rushGeometry
assert.equal(geometry.ownMaxY,4.46);assert.equal(geometry.advanceMinY,5.54)
for(const side of [0,1]){
 const g=create(),p={x:3,y:side?10:0},a=T.assistPlacement(g,side,p)
 assert(a.adjusted&&!a.reason&&T.placement(g,side,a.point))
 assert(Math.hypot(p.x-a.point.x,p.y-a.point.y)<=geometry.towerAssist+.00001)
 assert((p.y>5)===(a.point.y>5))
 const edge={x:0,y:side?5.55:4.45};assert(T.freeTerritory(g,side,edge))
 const water={x:0,y:5};assert.equal(T.assistPlacement(g,side,water).reason,'territory')
 g.units=g.units.filter(u=>!(u.type==='tower'&&u.side!==side&&!u.king&&u.lane==='left'))
 assert(T.freeTerritory(g,side,{x:6,y:side?4.1:5.9}))
 assert(!T.freeTerritory(g,side,{x:6,y:side?3:7}))
 for(const c of T.roster.filter(c=>c?.type==='spell')){
  const shape=geometry.shapes[c.shape];assert(shape)
  const base={x:3,y:5},dir=side?-1:1
  assert(T.area(c,base,base,side,true))
  if(shape.kind==='line'){
   assert(T.area(c,base,{x:3,y:5+(shape.front-.01)*dir},side,true))
   assert(!T.area(c,base,{x:3,y:5+(shape.front+.01)*dir},side,true))
   assert(!T.area(c,base,{x:3,y:5-(shape.back+.01)*dir},side,true))
  }else{
   assert(T.area(c,base,{x:3+shape.r-.01,y:5},side,true))
   assert(!T.area(c,base,{x:3+shape.r+.01,y:5},side,true))
  }
 }
}
assert.equal(T.roster.filter(Boolean).length,67)
let completed=0,used=new Set()
for(let n=0;n<48;n++){
 const region=Math.floor(n/8),j=n%8,deck=T.chapterDeck(j<6?region*6+j:36+2*region+j-6)
 assert(T.validDeck(deck));deck.forEach(c=>used.add(c))
 const game=T.make(T.decks[region],deck,region,13007+n*8191);T.openRush(game)
 for(let tick=0;tick<720&&game.state==='playing';tick++){
  if(tick%20===0){const plan=T.bot(game,0);if(plan.cards.length){const one={round:game.round,cards:plan.cards.slice(0,1)};if(!T.validate(game,0,one))assert.equal(T.castNow(game,one),null)}}
  T.pulse(game)
  assert(game.units.every(u=>Number.isFinite(u.x)&&Number.isFinite(u.y)&&u.hp>0))
  assert(game.players.every(p=>p.mana>=0&&p.mana<=10&&T.validDeck(p.deck)))
 }
 assert.equal(game.state,'finished');completed++
}
assert.equal(completed,48)
console.log('PASS: shared spell geometry, mirrored banks, tower touch assist and all 48 River Rush levels', {completed,opponentCardCoverage:used.size})
