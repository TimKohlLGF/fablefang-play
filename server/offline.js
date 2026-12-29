// Cache only public, versioned game data. Never proxy players, saves, moves or contact pages.
const prefix='ff-play-'
const cacheName=prefix+'FF_REVISION'
const assets=['/spel/','/manifest.json','/icon-180.png','/spel/voices/manifest.json']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(path=>new Request(path,{cache:'reload',credentials:'omit',redirect:'error'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==self.location.origin||u.search||req.headers.has('authorization')||!assets.includes(u.pathname))return
 event.respondWith((async()=>{
  if(u.pathname==='/spel/'){
   // Prefer the latest deployed game. Use the complete cached game on connection failures.
   try{const response=await fetch(req);if(response.ok&&response.headers.get('content-type')?.includes('text/html'))return response}catch{}
  }
  const cached=await caches.match(req,{cacheName})
  return cached||fetch(req)
 })())
})
