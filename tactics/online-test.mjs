import assert from 'node:assert/strict'
import {Arena} from '../server/arena.mjs'
import {Tactics as T} from './engine.mjs'
const map=new Map(),results=[]
const storage={get:async k=>structuredClone(map.get(k)),put:async v=>{for(const [k,x] of Object.entries(v))map.set(k,structuredClone(x))},delete:async k=>map.delete(k),getAlarm:async()=>null,setAlarm:async()=>{},list:async()=>map}
const db={prepare:q=>({bind(...args){return {first:async()=>({id:args[0]}),run:async()=>({}),args}}}),batch:async a=>results.push(...a.map(v=>v.args))}
const arena=new Arena({storage,blockConcurrencyWhile:f=>f()},{DB:db})
async function request(id,op,data={},status=200){const res=await arena.fetch(new Request('https://arena/'+op,{method:'POST',body:JSON.stringify({id,data})}));assert.equal(res.status,status,await res.clone().text());return res.json()}
const a=await request('a','join',{live:true,liveVersion:4,arena:0,deck:T.decks[0],create:true})
assert(a.room&&a.liveVersion===4)
const b=await request('b','join',{live:true,liveVersion:4,arena:0,deck:T.decks[1],room:a.room})
const av=await request('a','status')
assert.equal(av.state,'playing');assert.equal(b.state,'playing')
assert.equal(av.match,b.match);assert.equal(av.side,0);assert.equal(b.side,1)
assert.deepEqual(av.units,b.units);assert.equal(av.players[1].hand,undefined);assert.equal(b.players[0].hand,undefined)
assert.equal(av.seed,undefined);assert.equal(b.moves,undefined)
const bad=await request('a','move',{match:av.match,round:99,cards:[]},400);assert.equal(bad.error,'order')
const card=av.players[0].hand.map(i=>T.roster[i]).find(c=>c.type!=='spell'&&c.cost<=5)
const action={match:av.match,round:1,cards:card?[{id:card.id,x:1,y:4}]:[]}
const pending=await request('a','move',action);assert.equal(pending.submitted[0],true)
const unseen=await request('b','status');assert.deepEqual(unseen.units,av.units);assert.equal(unseen.players[0].hand,undefined);assert.equal(unseen.submitted[0],true)
await request('a','move',action,409)
const next=await request('b','move',{match:b.match,round:1,cards:[]})
const nextA=await request('a','status')
assert.equal(next.round,2);assert.deepEqual(next.units,nextA.units);assert.equal(next.submitted[0],false)
const stored=await storage.get('p:a');stored.until=0;await storage.put({'p:a':stored,'p:b':stored})
const timeout=await request('a','status');assert.equal(timeout.round,3)
await request('a','leave')
const finish=await request('b','status');assert.equal(finish.state,'finished');assert.equal(finish.winner,1);assert.equal(results.length,2)
assert.equal(finish.players[0].hand,undefined)
console.log('PASS: online room v4, separate player views, hidden plans, stale/duplicate validation, timeout, resign and result')
