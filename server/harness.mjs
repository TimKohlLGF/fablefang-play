import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import api,{Arena} from './worker.mjs'
const sql=new DatabaseSync(':memory:')
sql.exec('PRAGMA foreign_keys=ON')
const DB={
  prepare(q){let params=[]
    return {bind(...args){params=args;return this},first(){return sql.prepare(q).get(...params)},run(){return {meta:sql.prepare(q).run(...params)}}}},
  batch(items){return Promise.resolve(items.map(x=>x.run()))}
}
let alarm
const map=new Map(),storage={
  get:k=>structuredClone(map.get(k)), put:(k,v)=>{for(const [a,b] of Object.entries(typeof k==='string'?{[k]:v}:k))map.set(a,structuredClone(b))},
  delete:k=>map.delete(k),list:()=>new Map([...map].filter(([k])=>k.startsWith('p:'))),
  getAlarm:()=>alarm,setAlarm:x=>alarm=x
}
let pending=Promise.resolve()
function serialize(f){
  const job=pending.then(f)
  pending=job.catch(()=>{})
  return job
}
const room=new Arena({storage,blockConcurrencyWhile:serialize},{DB})
const env={DB,LIMIT:{limit:()=>({success:true})},ARENA:{idFromName:x=>x,get:()=>({fetch:(url,opt)=>room.fetch(new Request(url,opt))})}}
async function call(method,path,token,data,expected=200){
  const res=await api.fetch(new Request('https://test/'+path,{method,headers:{authorization:'Bearer '+token},body:data==null?undefined:JSON.stringify(data)}),env)
  const out=await res.json()
  assert.equal(res.status,expected,JSON.stringify(out))
  return out
}
export {api,env,sql,map,room,call}
