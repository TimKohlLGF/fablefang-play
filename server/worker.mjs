import {infoPage} from './info.mjs'
import {setup,quests} from './quests.mjs'
import {Arena} from './arena.mjs'
export {Arena}
const json=(data,status=200)=>Response.json(data,{status})
const error=(status,message)=>json({error:message},status)
const digest=async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('')
const databases=new WeakMap()
async function init(db){
  if(!databases.has(db)) databases.set(db, db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, credential TEXT NOT NULL UNIQUE, version INTEGER NOT NULL DEFAULT 0, backup TEXT, updated INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS results (player TEXT REFERENCES players(id) ON DELETE CASCADE, match TEXT, outcome INTEGER CHECK(outcome IN (-1,0,1)), PRIMARY KEY(player,match))'),
    ...setup.map(sql=>db.prepare(sql))
  ]).catch(e=>{databases.delete(db);throw e}))
  await databases.get(db)
}
async function body(req){
  if(!req.body) return null
  const reader=req.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true})
  let bytes=0, raw=''
  while(true){
    const {value,done}=await reader.read()
    if(done) break
    if((bytes+=value.length)>131072){await reader.cancel();return null}
    raw+=decoder.decode(value,{stream:true})
  }
  return JSON.parse(raw+decoder.decode())
}
async function route(req,env){
  const path=new URL(req.url).pathname, db=env.DB
  const action=req.method+' '+path
  if(req.method==='OPTIONS') return new Response(null,{status:204})
  const ip=req.headers.get('CF-Connecting-IP')||'test'
  const gameRequest=['GET /v1/duel','POST /v1/move','POST /v1/queue','DELETE /v1/queue'].includes(action)
  if(!gameRequest&&!(await env.LIMIT.limit({key:ip})).success) return error(429,'Probeer het over een minuut opnieuw.')
  if(req.method==='GET'&&['/privacy','/terms','/support'].includes(path))return infoPage(path.slice(1))
  await init(db)
  if(action==='GET /health'||action==='GET /'){
    await db.prepare('SELECT id FROM players LIMIT 1').first()
    return json({service:'fablefang-test',version:2,database:'ok',features:['duels','live-arena','live-arena-v2','private-levels','clans','daily','backup','realm-tactics-v4']})
  }
  if(action==='POST /v1/players'){
    const token=crypto.randomUUID()+crypto.randomUUID(),id=crypto.randomUUID()
    await db.prepare('INSERT INTO players(id,credential) VALUES (?,?)').bind(id,await digest(token)).run()
    return json({id,token},201)
  }
  const token=req.headers.get('authorization')?.match(/^Bearer ([0-9a-f-]{72})$/)?.[1]
  const p=token&&await db.prepare('SELECT id,version,updated FROM players WHERE credential=?').bind(await digest(token)).first()
  if(gameRequest&&!(await env.LIMIT.limit({key:p?'arena:'+p.id:ip})).success)return error(429,'Probeer het over een minuut opnieuw.')
  if(!p) return error(401,'Onbekende spelerssleutel.')
  if(action==='GET /v1/me'){
    const record=await db.prepare('SELECT count(*) games, count(CASE WHEN outcome=1 THEN 1 END) wins FROM results WHERE player=?').bind(p.id).first()
    return json({...p,...record})
  }
  const arena=async(op,data={})=>env.ARENA.get(env.ARENA.idFromName('duels-v1')).fetch('https://arena/'+op,{method:'POST',body:JSON.stringify({id:p.id,data})})
  if(action==='DELETE /v1/me'){
    return arena('erase')
  }
  if(['GET /v1/event','POST /v1/clan','DELETE /v1/clan','POST /v1/strike'].includes(action)){
    const data=req.method==='POST'?await body(req).catch(()=>null):{}
    if(!data || Array.isArray(data) || typeof data!=='object')return error(400,'Ongeldige invoer.')
    return quests(db,p.id,action,data)
  }
  if(action==='GET /v1/save') return json(await db.prepare('SELECT version,backup,updated FROM players WHERE id=?').bind(p.id).first())
  if(action==='GET /v1/duel') return arena('status')
  if(action==='POST /v1/queue') {
    const data=req.body ? await body(req).catch(()=>null) : {}
    if(!data||typeof data!=='object'||Array.isArray(data))return error(400,'Ongeldige kamer.')
    return arena('join',data)
  }
  if(action==='DELETE /v1/queue') return arena('leave')
  if(action==='PUT /v1/save'||action==='POST /v1/move'){
    const data=await body(req).catch(()=>null)
    if(!data||typeof data!=='object') return error(400,'Ongeldige invoer.')
    if(path==='/v1/move') return arena('move',data)
    if(!Number.isSafeInteger(data.version)||typeof data.backup!=='string'||!/^v1\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]{24,120000}={0,2}$/.test(data.backup)) return error(400,'Ongeldige reservekopie.')
    const result=await db.prepare('UPDATE players SET version=version+1,backup=?,updated=? WHERE id=? AND version=?').bind(data.backup,Date.now(),p.id,data.version).run()
    if(!result.meta.changes) return error(409,'Er is een nieuwere versie. Controleer die eerst.')
    return json({version:data.version+1})
  }
  return error(404,'Onbekende actie.')
}
export default {async fetch(req,env){
  let res
  try{res=await route(req,env)}catch{res=error(503,'Server tijdelijk niet bereikbaar.')}
  const headers=new Headers(res.headers)
  // Cookie-free API. Only a bearer token grants access, including for native WebViews.
  headers.set('Access-Control-Allow-Origin','*')
  headers.set('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS')
  headers.set('Access-Control-Allow-Headers','Authorization,Content-Type')
  headers.set('Cache-Control','no-store')
  headers.set('X-Content-Type-Options','nosniff')
  return new Response(res.body,{status:res.status,headers})
}}
