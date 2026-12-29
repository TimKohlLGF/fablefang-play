import {call,sql,map,env,api} from './harness.mjs'
import assert from 'node:assert/strict'
// Runs solely against the in-memory Worker adapter, including a serialized Arena.
const timings=[]
async function round(...args){
  const start=performance.now()
  const value=await call(...args)
  timings.push(performance.now()-start)
  return value
}
for(let batch=0;batch<10;batch++){
  const group=await Promise.all(Array.from({length:20},()=>round('POST','v1/players',null,null,201)))
  const all=fn=>Promise.all(group.map(({token},i)=>fn(token,i)))
  await all(t=>round('POST','v1/queue',t))
  const games=await all(t=>round('GET','v1/duel',t))
  assert.equal(new Set(games.map(s=>s.match)).size,10)
  for(let turn=1;turn<=5;turn++)await all((t,i)=>round('POST','v1/move',t,{turn,match:games[i].match,lane:games[i].team-1,hero:0}))
  await all(t=>round('GET','v1/event',t))
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM results').get().n,20)
  await all(t=>round('DELETE','v1/me',t))
  assert.equal(map.size,0)
}
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM players').get().n,0)
const res=await api.fetch(new Request('https://test/v1/players',{method:'POST'}),{...env,LIMIT:{limit:()=>({success:false})}})
assert.equal(res.status,429)
timings.sort((a,b)=>a-b)
console.log('Local simulation only. Requests:',timings.length,'players: 200, matches: 100, concurrent: 20, p95 ms:',timings[Math.floor(timings.length*.95)].toFixed(1))
