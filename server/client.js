// The recovery code is never sent as a whole. Only its first half authenticates.
function ffClient(origin){
 const encode=bytes=>btoa(Array.from(new Uint8Array(bytes),x=>String.fromCharCode(x)).join(''))
 const decode=str=>Uint8Array.from(atob(str),x=>x.charCodeAt(0))
 let token='',key
 async function request(path,method='GET',data){
  const headers={}
  if(token)headers.Authorization='Bearer '+token
  if(data)headers['Content-Type']='application/json'
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
  try{
   const res=await fetch(origin+'/v1/'+path,{method,headers,body:JSON.stringify(data),signal:ctrl.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'})
   const result=await res.json()
   if(!res.ok)throw Object.assign(Error(result.error||'Server niet bereikbaar.'),{status:res.status})
   return result
  }catch(e){
   if(e.status)throw e
   throw Error('Verbinding onderbroken. Je lokale spelstand blijft bewaard.')
  }finally{clearTimeout(timer)}
 }
 function clear(){token='';key=null}
 async function login(code){
  clear()
  const [t,k,extra]=code.trim().split(':')
  if(!/^[a-f0-9-]{72}$/.test(t)||!k||extra!==undefined||!/^[a-zA-Z0-9+/]{43}=$/.test(k)||encode(decode(k))!==k)throw Error('Controleer je herstelcode.')
  const secret=await crypto.subtle.importKey('raw',decode(k),'AES-GCM',false,['encrypt','decrypt'])
  token=t;key=secret
  try{return await read()}catch(e){clear();throw e}
 }
 async function create(){
  const k=encode(crypto.getRandomValues(new Uint8Array(32)))
  const secret=await crypto.subtle.importKey('raw',decode(k),'AES-GCM',false,['encrypt','decrypt'])
  const result=await request('players','POST')
  key=secret;token=result.token
  return token+':'+k
 }
 async function upload(version,profile){
  const iv=crypto.getRandomValues(new Uint8Array(12)),session=key
  const bytes=new TextEncoder().encode(JSON.stringify(profile))
  if(bytes.length>89984)throw Object.assign(Error('Deze spelstand is te groot voor de cloud.'),{status:400})
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},session,bytes)
  if(session!==key)throw Error('Sessie gewijzigd.')
  return request('save','PUT',{version,backup:'v1.'+encode(iv)+'.'+encode(cipher)})
 }
 async function read(){
  const {backup,version,updated}=await request('save')
  if(!backup)return {version}
  try{
   const [,iv,data]=backup.split('.')
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},key,decode(data))
   return {version,updated,profile:JSON.parse(new TextDecoder().decode(plain))}
  }catch{throw Object.assign(Error('Deze code opent de kopie niet. Controleer je herstelcode.'),{status:400})}
 }
 async function capabilities(){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
  try{const response=await fetch(origin+'/health',{signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error'});if(!response.ok)return false;const result=await response.json();return result.database==='ok'&&Array.isArray(result.features)?result.features:false}catch{return false}finally{clearTimeout(timer)}
 }
 return {request,login,create,upload,read,clear,capabilities,health:async()=>!!(await capabilities()||[]).includes('realm-tactics-v4')}
}

// Preserve the last acknowledged version across reconnects. A conflict always
// requires a fresh preview and an explicit choice by the player.
function ffSync(client,notify,delay=1800){
 let version=0,enabled=false,pending=null,timer,flight=null,epoch=0,last=''
 const changed=(state)=>notify({version,enabled,state})
 const stop=()=>{
  epoch++;clearTimeout(timer);enabled=false;pending=null;last=''
  return flight||Promise.resolve()
 }
 const schedule=ms=>{clearTimeout(timer);timer=setTimeout(flush,ms)}
 async function flush(){
  if(flight)return flight
  if(!enabled||!pending)return
  clearTimeout(timer)
  const data=pending,started=epoch
  pending=null
  flight=(async()=>{
   try{
    const reply=await client.upload(version,JSON.parse(data))
    if(started!==epoch)return
    version=reply.version;last=data
    if(pending===last)pending=null
    changed(pending?'wacht':'bijgewerkt')
    if(pending)schedule(delay)
   }catch(e){
    if(started!==epoch)return
    if(e.status&&e.status<500&&e.status!==429){
     enabled=false;pending=null
     changed(e.status===409?'conflict':'gestopt')
    }else{
     pending=pending||data;changed('offline');schedule(e.status===429?65000:20000)
    }
   }finally{flight=null}
  })()
  return flight
 }
 function enqueue(p){
  if(!enabled)return
  const data=JSON.stringify(p)
  if(!flight&&data===last){pending=null;return}
  pending=data;changed('wacht');schedule(delay)
 }
 function start(v,p){
  version=v;last=JSON.stringify(p);enabled=true;changed('bijgewerkt')
 }
 return {stop,start,enqueue,flush,get enabled(){return enabled}}
}
