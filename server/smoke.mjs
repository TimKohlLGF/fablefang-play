import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const origin='https://fablefang-test.tim-kohl.workers.dev'
const make=runInNewContext(readFileSync(new URL('./client.js',import.meta.url),'utf8')+';ffClient',
  {fetch,crypto,btoa,atob,TextEncoder,TextDecoder,AbortController,setTimeout,clearTimeout})
const http=await fetch(origin+'/health',{redirect:'error',signal:AbortSignal.timeout(10000)})
const health=await http.json()
assert.ok(http.ok&&health.service==='fablefang-test'&&health.version===2&&health.database==='ok')
const created=[]
try{
  const a=make(origin),b=make(origin),device=make(origin)
  const code=await a.create()
  created.push(a)
  await b.create()
  created.push(b)
  await a.upload(0,{xp:17})
  assert.equal((await device.login(code)).profile.xp,17)
  await assert.rejects(device.upload(0,{xp:999}),e=>e.status===409)
  assert.equal((await b.read()).version,0)
  const clan=await a.request('clan','POST',{create:true})
  const joined=await b.request('clan','POST',{code:clan.clan})
  assert.equal(joined.members,2)
  const shot={turn:0,hero:0,path:0,clan:clan.clan,day:clan.day}
  const hit=await a.request('strike','POST',shot)
  assert.ok(hit.total>0)
  await assert.rejects(a.request('strike','POST',shot),e=>e.status===409)
  assert.equal((await b.request('event')).total,hit.total)
  const invite=await a.request('queue','POST',{create:true})
  const game=await b.request('queue','POST',{room:invite.room})
  assert.equal(game.state,'playing')
  const move={match:game.match,turn:1,hero:0,lane:1}
  await a.request('move','POST',move)
  await assert.rejects(a.request('move','POST',move),e=>e.status===409)
  assert.equal((await b.request('move','POST',{...move,lane:2})).hp,80)
  console.log('Staging DB, encrypted backup, conflicts, clan, daily strike and private duel OK.')
}finally{
  const statuses=await Promise.allSettled(created.map(async c=>{
    assert.equal((await c.request('me','DELETE')).deleted,true)
    await assert.rejects(c.request('me'),e=>e.status===401)
  }))
  if(statuses.some(s=>s.status==='rejected'))throw Error('Staging cleanup was not confirmed')
  console.log('Removed staging profiles and confirmed invalid credentials:',statuses.length)
}
