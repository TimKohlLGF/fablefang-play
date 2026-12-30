// Create a self-contained installable PWA from the tested shared game.
// Do not publish repository internals, test data, or credentials.
import {mkdirSync,readFileSync,writeFileSync,readdirSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
const root=new URL('../',import.meta.url),out=resolve(process.argv[2]||'web-release')
mkdirSync(join(out,'voices'),{recursive:true})
const game=readFileSync(new URL('index.html',root),'utf8')
if(!game.includes('const TacticsArt=')||!game.includes('const Campaign='))throw Error('Generate and verify the current game before making a web release')
let html=game.replace(/(<link[^>]+rel="manifest"[^>]+href=")[^"]+(")/i,'$1./manifest.json$2').replace(/(<link[^>]+rel="apple-touch-icon"[^>]+href=")\/[^"]+(")/i,'$1./icon-180.png$2');
if(!html.includes('./manifest.json'))html=html.replace('</head>','<link rel="manifest" href="./manifest.json"></head>')
const registration='<script>if("serviceWorker" in navigator && window.isSecureContext){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}</script>';
html=html.includes('</body>')?html.replace('</body>',registration+'</body>'):html+registration
writeFileSync(join(out,'index.html'),html)
for(const mode of ['rush','heroes','cloud'])writeFileSync(join(out,mode+'.html'),'<meta charset="utf-8"><script>location.replace("./#'+mode+'")</script>')
const icon=game.match(/<link rel="apple-touch-icon" href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/)
if(!icon)throw Error('Missing app icon')
writeFileSync(join(out,'icon-180.png'),Buffer.from(icon[1],'base64'))
const iconDir=process.argv[3]
if(iconDir)for(const n of [192,512])copyFileSync(join(iconDir,'icon-'+n+'.png'),join(out,'icon-'+n+'.png'))
const icons=[180,...(iconDir?[192,512]:[])].map(n=>({src:'./icon-'+n+'.png',type:'image/png',sizes:n+'x'+n,purpose:'any'}))
writeFileSync(join(out,'manifest.json'),JSON.stringify({name:'Fablefang',short_name:'Fablefang',lang:'en',id:'./',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#071528',theme_color:'#071528',icons}))
const names=readdirSync(new URL('voices/',root)).filter(n=>n==='manifest.json'||n.endsWith('.mp3')).sort()
for(const n of names)copyFileSync(new URL('voices/'+n,root),join(out,'voices',n))
const files=['./','./index.html','./rush.html','./heroes.html','./cloud.html','./manifest.json',...icons.map(i=>i.src),'./voices/manifest.json',...names.filter(n=>n.endsWith('.mp3')).map(n=>'./voices/'+n)]
const rev=createHash('sha256').update(html).update(JSON.stringify(files)).digest('hex').slice(0,20)
writeFileSync(join(out,'sw.js'),`const base=new URL('./',self.location.href).href;
const cacheName='ff-tactics-'+base+'-${rev}';
const files=${JSON.stringify(files)}.map(x=>new URL(x,base).href);
const known=new Set(files);
self.addEventListener('install', e=>e.waitUntil((async()=>{const cache=await caches.open(cacheName);for(let i=0;i<files.length;i+=8)await cache.addAll(files.slice(i,i+8));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('ff-tactics-'+base+'-')&&n!==cacheName)await caches.delete(n);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!known.has(r.url)||r.headers.has('authorization'))return;e.respondWith((async()=>{const c=await caches.open(cacheName);if(r.mode==='navigate'){try{const fresh=await fetch(r,{cache:'no-cache'});if(fresh.ok)return fresh}catch{}}return (await c.match(r.url))||fetch(r)})())});
`)
console.log('Installable PWA with '+names.filter(n=>n.endsWith('.mp3')).length+' recorded Classic voice clips and shared embedded Realm Tactics artwork.')
