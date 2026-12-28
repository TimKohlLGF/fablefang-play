import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import api,{Arena} from './worker.mjs'
const sql=new DatabaseSync(':memory:')
sql.exec('PRAGMA foreign_keys=ON')
const DB={
  prepare(q){const s=sql.prepare(q);let params=[]
    return {bind(...args){params=args;return this},first(){return s.get(...params)},run(){return {meta:s.run(...params)}}}},
  batch(items){return Promise.resolve(items.map(x=>x.run()))}
}
let alarm
const map=new Map(),storage={
  get:k=>structuredClone(map.get(k)), put:(k,v)=>{for(const [a,b] of Object.entries(typeof k==='string'?{[k]:v}:k))map.set(a,structuredClone(b))},
  delete:k=>map.delete(k),list:()=>new Map([...map].filter(([k])=>k.startsWith('p:'))),
  getAlarm:()=>alarm,setAlarm:x=>alarm=x
}
const room=new Arena({storage,blockConcurrencyWhile:f=>f()},{DB})
const env={DB,LIMIT:{limit:()=>({success:true})},ARENA:{idFromName:x=>x,get:()=>({fetch:(url,opt)=>room.fetch(new Request(url,opt))})}}
async function call(method,path,token,data,expected=200){
  const res=await api.fetch(new Request('https://test/'+path,{method,headers:{authorization:'Bearer '+token},body:data==null?undefined:JSON.stringify(data)}),env)
  const out=await res.json()
  assert.equal(res.status,expected,JSON.stringify(out))
  return out
}
await call('GET','health')
await call('GET','v1/me','bad',null,401)
const {token:a,id}=await call('POST','v1/players',null,null,201)
const {token:b}=await call('POST','v1/players',null,null,201)
assert.notEqual(sql.prepare('SELECT credential FROM players WHERE id=?').get(id).credential,a)
const save={version:0,backup:'v1.'+'a'.repeat(16)+'.'+'b'.repeat(32)}
const writes=await Promise.all([1,2].map(()=>api.fetch(new Request('https://test/v1/save',{method:'PUT',headers:{authorization:'Bearer '+a},body:JSON.stringify(save)}),env)))
assert.deepEqual(writes.map(r=>r.status).sort(),[200,409])
assert.equal((await call('GET','v1/save',a)).backup,save.backup)
assert.equal((await call('GET','v1/save',b)).backup,null)
await call('PUT','v1/save',b,{version:0,backup:'x'.repeat(150000)},400)
await call('POST','v1/finish',a,{wins:100},404)
const join=t=>call('POST','v1/queue',t),status=t=>call('GET','v1/duel',t)
assert.equal((await join(a)).state,'waiting')
assert.equal((await join(a)).state,'waiting')
const {match}=await join(b)
const play=(token,turn,hero,lane,code)=>call('POST','v1/move',token,{turn,match,hero,lane},code)
await play(a,1,6,0,400)
await play(a,1,0,4,400)
for(let turn=1;turn<=5;turn++){
  await play(a,turn,0,0)
  await play(a,turn,0,0,409)
  assert.equal((await status(b)).submitted,false)
  const result=await play(b,turn,7,1)
  assert.equal(result.hp,100-turn*20)
}
assert.equal((await status(a)).state,'finished')
assert.equal((await call('GET','v1/me',a)).wins,1)
await join(a)
const next=await join(b)
await play(a,1,0,1,409)
await call('POST','v1/move',b,{turn:1,match:next.match,hero:7,lane:1})
const now=Date.now
Date.now=()=>now()+61000
await room.alarm()
assert.equal((await call('GET','v1/me',b)).wins,1)
Date.now=now
await join(a);await join(b)
await call('DELETE','v1/me',a)
await call('GET','v1/save',a,null,401)
assert.equal(sql.prepare('SELECT count(*) n FROM results WHERE player=?').get(id).n,0)
assert.equal((await call('GET','v1/me',b)).games,3)
console.log('OK: profiles, save conflicts, isolation, duels, expiry, deletion')
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const make=runInNewContext(readFileSync(new URL('./client.js',import.meta.url),'utf8')+';ffClient',{fetch:(url,opt)=>api.fetch(new Request(url,opt),env),crypto,btoa,atob,TextEncoder,TextDecoder})
const first=make('https://test'),second=make('https://test')
const code=await first.create()
await first.upload(0,{xp:150,hero:'test-🐉'})
assert.ok(!(await first.request('save')).backup.includes('test-🐉'))
await second.login(code)
assert.equal((await second.read()).profile.hero,'test-🐉')
await second.login(code.split(':')[0]+':'+btoa('x'.repeat(32)))
await assert.rejects(second.read())
first.clear()
await assert.rejects(first.request('me'))
console.log('OK: encrypted copy, second device, incorrect key, logout')
