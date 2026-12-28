// Fablefang test client. No credentials in URLs or local storage.
function ffClient(origin){
 const encode=bytes=>btoa(Array.from(new Uint8Array(bytes),x=>String.fromCharCode(x)).join(''))
 const decode=str=>Uint8Array.from(atob(str),x=>x.charCodeAt(0))
 let token='',key
 async function request(path,method='GET',data){
  const headers={}
  if(token)headers.Authorization='Bearer '+token
  if(data)headers['Content-Type']='application/json'
  const res=await fetch(origin+'/v1/'+path,{method,headers,body:JSON.stringify(data),redirect:'error',cache:'no-store'})
  const result=await res.json()
  if(!res.ok)throw Error(result.error||'Server niet bereikbaar.')
  return result
 }
 async function login(code){
  const [t,k]=code.trim().split(':')
  if(!/^[a-f0-9-]{72}$/.test(t)||!k)throw Error('Controleer je herstelcode.')
  const secret=await crypto.subtle.importKey('raw',decode(k),'AES-GCM',false,['encrypt','decrypt'])
  token=t;key=secret
 }
 async function create(){
  const k=encode(crypto.getRandomValues(new Uint8Array(32)))
  const result=await request('players','POST')
  const code=result.token+':'+k
  await login(code)
  return code
 }
 async function upload(version,profile){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const bytes=new TextEncoder().encode(JSON.stringify(profile))
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes)
  return request('save','PUT',{version,backup:'v1.'+encode(iv)+'.'+encode(cipher)})
 }
 async function read(){
  const {backup,version}=await request('save')
  if(!backup)return {version}
  const [,iv,data]=backup.split('.')
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},key,decode(data))
  return {version,profile:JSON.parse(new TextDecoder().decode(plain))}
 }
 return {request,login,create,upload,read,clear(){token='';key=null}}
}
