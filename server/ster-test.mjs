import {Ster as S} from './ster.mjs'
import {call} from './harness.mjs'
import assert from 'node:assert/strict'
const D=S.decks.map(d=>d.order),make=()=>S.make(D[0],D[1])
const cast=(g,id,x=3,y=12)=>S.place(g,0,{match:g.match,id,x,y,seq:g.players[0].seq+1})
for(const d of D)assert(S.valid(d))
let g=make()
S.advance(g,22600);assert.equal(g.players[0].loss,112)
assert(cast(g,1,1,16));assert.equal(g.players[0].seq,0)
for(const [k,id] of [1,5,13,2,16].entries()){
 S.advance(g,22600+4000*k);assert(!cast(g,id,2+k,10))
}
assert.equal(g.players[0].deck[0],1)
for(const time of [27000,27250]){
 g=make();S.advance(g,3000+time)
 assert(!S.place(g,0,{id:5,match:g.match,seq:1,x:9,y:10,leaf:true}))
 S.advance(g,35500)
 const r=g.units.find(u=>u.id===5);assert.equal(r.path,time===27000?3:15)
}
g=make();g.hp[1]=1000;assert(!S.advance(g,183000));assert(g.extra);assert(S.advance(g,243000))
g=make();g.crowns=[1,0];assert(S.advance(g,183000))
for(let id=1;id<=25;id++){
 const deck=[id,...[1,2,3,4,5,6,7,8].filter(n=>n!==id).slice(0,7)]
 g=S.make(deck,D[1]);S.advance(g,17000)
 assert(!cast(g,id,3,13));S.advance(g,41000)
 assert(g.units.every(u=>Number.isFinite(u.x+u.y+u.h)))
 if(id===23)assert.equal(g.crowns[0],1)
}
const orig=Date.now;let time=orig()
try{
 Date.now=()=>time
 const [a,b]=await Promise.all([0,1].map(async()=> (await call('POST','v1/players',null,null,201)).token))
 const join=(p,d,status)=>call('POST','v1/queue',p,{live:true,liveVersion:3,deck:D[0],arena:0,...d},status)
 await join(a,{deck:Array(8).fill(1)},400)
 const lobby=await join(a,{create:true})
 let r=await join(b,{room:lobby.room})
 assert.equal(r.side,1);assert(!r.players[0].deck);assert(!r.loadouts);assert(!r.ids)
 time+=3000
 const data={seq:1,id:1,x:3,y:12,match:r.match}
 const post=(d,code)=>call('POST','v1/move',a,d,code)
 await post({...data,y:16},400)
 const first=await post(data)
 assert.deepEqual(await post(data),first)
 assert.equal(first.players[0].m,168)
 time+=4500
 r=await call('GET','v1/duel',b)
 const local=S.make(D[0],D[0]);S.advance(local,3000);cast(local,1);S.advance(local,7500)
 assert.deepEqual(r.units,JSON.parse(JSON.stringify(local.units)))
 await call('DELETE','v1/queue',a)
 assert.deepEqual((await call('GET','v1/duel',b)).crowns,[0,3])
}finally{Date.now=orig}
console.log('Sterfang: 25 cards, tide switch, cycle, overflow, draw, siege, mirrored local/server state, surrender OK')
// Fixed fixtures for exact boundary cases, independent of frame rate.
const fresh=id=>{
 const r=S.make([id,...[1,2,3,4,5,6,7,8].filter(n=>n!==id).slice(0,7)],D[1])
 S.advance(r,17000);return r
}
g=fresh(23)
assert(cast(g,23,3,14))
assert(!cast(g,23,4,13));S.advance(g,41000)
assert.equal(g.units.find(u=>u.s===1&&u.x===3).h,1200)
g=fresh(19);assert(!cast(g,19,9,27));S.advance(g,18200)
assert.equal(g.hp[1],2108);assert(g.units.find(u=>u.s===1&&u.core).awake)
g=fresh(17);cast(g,17,9,27);S.advance(g,18000);assert(!g.units.find(u=>u.s===1&&u.core).awake)
g=fresh(3);cast(g,3,3,12)
g.casts=[{s:1,id:16,t:g.tick+1,x:3,y:12,left:1},{s:1,id:19,t:g.tick+1,x:3,y:12,left:1}]
S.advance(g,17050);assert.equal(g.units.at(-1).h,970)
g=make();S.advance(g,183000);g.casts=[]
for(const u of g.units.filter(u=>u.core)){
 u.h=20;g.hp[u.s]=20;g.casts.push({s:1-u.s,id:16,t:g.tick+1,x:u.x,y:u.y,left:1})
}
assert(S.advance(g,183050));assert.deepEqual(g.crowns,[3,3])
const networkGame=make();S.advance(networkGame,3000)
for(const [s,id] of [[0,5],[1,11]])S.place(networkGame,s,{id,x:9,y:s?17:13,leaf:true,seq:1,match:'local'})
const replicas=[0,1].map(s=>structuredClone(S.view(networkGame,s)))
for(let ms=3050;ms<=33000;ms+=50){
 S.advance(networkGame,ms)
 for(const r of replicas){
  S.advance(r,ms)
  if(ms%1000===0)for(const k of ['units','fx','hp','crowns','casts'])assert.deepEqual(r[k],networkGame[k])
 }
}
console.log('Sterfang: 600 identical ticks for each player, range boundary, shield, Heart activation, double knockout OK')
assert.equal(S.boards.length,51)
for(const b of S.boards.slice(3)){
 assert(S.valid(b.order))
 const r=S.make(D[0],b.order,b.index+3)
 S.advance(r,3000)
 assert.equal(S.tide(r),b.reverse?15:3)
 assert(!S.place(r,0,{id:5,x:9,y:13,leaf:true,seq:1,match:'local'}))
 S.advance(r,6300)
 const u=r.units.find(u=>u.id===5)
 assert.equal(u.path,b.reverse?15:3)
 if(b.world===5)assert.equal(u.shield,100)
 S.advance(r,3000+b.period*50)
 assert.equal(S.tide(r),b.reverse?3:15)
}
console.log('Sterfang: all 36 chapters and 12 vaults have valid teams, crossing and reversal')
