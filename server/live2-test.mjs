import assert from 'node:assert/strict'
import {call,room,map} from './harness.mjs'
import {ROSTER} from './roster.mjs'
import {startLive2,placeLive2,advanceLive2,liveView2,validateLoadout} from './live2.mjs'
import {specialAttack} from './live-abilities.mjs'
const realNow=Date.now;let now=realNow()
Date.now=()=>now
try{
 assert.equal(ROSTER.length,47);assert.equal(validateLoadout([0,0,1,2,3,4,5,6]),null)
 const [a,b,c,d,legacy]=await Promise.all(Array.from({length:5},async()=> (await call('POST','v1/players',null,null,201)).token))
 const deck=[46,1,2,3,4,5,6,7],join=(t,extra={},code=200)=>call('POST','v1/queue',t,{live:true,liveVersion:2,deck,...extra},code),status=t=>call('GET','v1/duel',t)
 const move=(t,g,data,code=200)=>call('POST','v1/move',t,{match:g.match,seq:g.seq+1,...data},code)
 await join(a,{deck:[0,0,1,2,3,4,5,6]},400);await join(a,{arena:6},400)
 const lobby=await join(a,{create:true,size:4,arena:5})
 await call('POST','v1/queue',legacy,{live:true,room:lobby.room},409)
 await join(b,{room:lobby.room});await join(c,{room:lobby.room});await join(d,{room:lobby.room})
 let states=await Promise.all([a,b,c,d].map(status))
 assert.deepEqual(states.map(g=>g.team),[1,2,1,2]);assert.ok(states.every(g=>g.arena===5&&g.liveVersion===2&&g.towers.length===6))
 assert.deepEqual(states[0].hand,deck.slice(0,4))
 await move(a,states[0],{hero:0,lane:0},400)
 let blue=await move(a,states[0],{hero:46,lane:0,damage:999999,max:999999})
 assert.equal(blue.units[0].max,ROSTER[46].hp);assert.equal(blue.units[0].x,264)
 await move(a,states[0],{hero:46,lane:0},409)
 await move(b,states[1],{hero:46,lane:0})
 assert.equal((await status(b)).units.find(u=>u.side===1).x,1272)
 await move(c,states[2],{kind:'spell',spell:1,lane:2})
 assert.ok((await status(a)).towers.some(t=>t.kind==='wall'&&t.side===0))
 await move(d,states[3],{kind:'emote',emote:'GG'})
 assert.equal((await status(a)).bubbles[0].text,'GG')
 now+=10000;blue=await status(a)
 assert.ok(blue.charge>=99&&blue.units.some(u=>u.risen));assert.ok(blue.units.every(u=>u.h<=u.max))
 if(blue.units.some(u=>u.side===1&&u.l===0)){
  blue=await move(a,blue,{kind:'rune',hero:blue.hand[0],lane:0});assert.equal(blue.charge,0);assert.ok(blue.casts.length)
 }
 if(blue.canCall){blue=await move(a,blue,{kind:'call'});assert.equal(blue.canCall,false)}
 await call('DELETE','v1/queue',a);assert.equal((await status(b)).state,'finished');assert.equal((await status(d)).enemy,0)
 const game={state:'playing',match:'check',ids:['a','b'],size:2,arena:3};startLive2(game,now)
 assert.equal(advanceLive2(game,now+90000),false);assert.equal(game.extra,true);assert.equal(advanceLive2(game,now+120000),true)
 // Every offline hero can be placed, fight, and serialize in a full server match at level 1.
 for(let id=0;id<ROSTER.length;id++){
  const g={state:'playing',match:'roster',ids:['a','b'],size:2,loadouts:[[id,...Array.from({length:8},(_,i)=>i).filter(i=>i!==id)].slice(0,8),[0,1,2,3,4,5,6,7]]}
  startLive2(g,now)
  assert.equal(placeLive2(g,0,{match:'roster',hero:id,lane:1,seq:1}),null)
  assert.equal(placeLive2(g,1,{match:'roster',hero:2,lane:1,seq:1}),null)
  advanceLive2(g,now+25000)
  const snapshot=liveView2(g,0)
  assert.ok(snapshot.units.every(u=>Number.isFinite(u.h)&&u.h<=u.max&&Number.isFinite(u.x)))
  assert.ok(snapshot.towers.every(t=>Number.isFinite(t.h)&&t.h>=0))
  assert.ok(!JSON.stringify(snapshot).includes('"owner"'))
  // Exercise all three special-attack cycles in a controlled multi-unit fight.
  const u={id,owner:0,side:0,l:1,x:730,h:40,max:100,cd:0,uid:1},v={id:2,owner:1,side:1,l:1,x:800,h:85,max:100,cd:0,uid:2},friend={id:0,side:0,l:1,x:715,h:50,max:100,cd:1,uid:3},foe={id:3,side:1,l:1,x:820,h:70,max:100,cd:1,uid:4}
  g.units=[u,v,friend,foe]
  const ctx={roster:ROSTER,harm:(a,n)=>a.h-=n,heal:(a,n)=>{if(a)a.h=Math.min(a.max,a.h+n)},player:i=>g.players[i]}
  for(let n=0;n<4;n++)assert.ok(Number.isFinite(specialAttack(g,u,v,[v,foe],20,ctx)))
 }
 console.log('OK: v2 47 heroes and abilities, six arenas, server-validated loadout, spells, emotes, 2v2, mirrored state, overtime and private outcomes')
}finally{Date.now=realNow}

// Private equipment, synchronized opening, safe public play and duplicate results.
{
 let clock=Date.now();const previous=Date.now;Date.now=()=>clock
 try{
  const [a,b]=await Promise.all([0,1].map(async()=> (await call('POST','v1/players',null,null,201)).token))
  const options={live:true,liveVersion:2,intro:true,custom:true,levels:[5,1,1,1,1,1,1,1],gear:[7,1,1,1,1,1,1,1]}
  const join=(t,d={},status=200)=>call('POST','v1/queue',t,{...options,...d},status)
  await join(a,{create:true,levels:Array(8).fill(16)},400)
  const lobby=await join(a,{create:true}),match=await join(b,{room:lobby.room})
  assert.equal(match.custom,true);assert.equal(match.started-clock,3000)
  const place=(status=200)=>call('POST','v1/move',a,{match:match.match,seq:1,hero:0,lane:1},status)
  await place(409);clock+=3000
  const view=await place();assert.equal(view.units[0].max,Math.round(ROSTER[0].hp*1.24));assert.equal(view.units[0].gear,7)
  const mirrored=await call('GET','v1/duel',b);assert.equal(mirrored.units[0].lv,5)
  await call('DELETE','v1/queue',b)
  assert.equal((await call('GET','v1/me',a)).games,0)
  await join(a);const pub=await join(b);assert.equal(pub.custom,false);assert.equal(pub.handLevels[0],1)
  await call('DELETE','v1/queue',b);assert.equal((await call('GET','v1/me',a)).games,1)
  console.log('OK: shared countdown, private upgraded stats & equipment, competitive isolation')
 }finally{Date.now=previous}
}
