;(function(){
 const origin='https://fablefang-test.tim-kohl.workers.dev'
 const client=ffClient(origin),heroes=['Voss','Quill','Granite','Luma','Raja','Boreas','Cinder','Fern']
 const lanes=['Links','Midden','Rechts'],cost=[2,3,4,4,3,4,5,2],power=[20,18,19,25,22,24,26,15]
 const style=document.createElement('style')
 style.textContent=`
 dialog:has(#ffCloud){box-sizing:border-box!important;width:min(94vw,460px)!important;max-height:calc(94dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;overflow:auto!important;padding:14px!important;touch-action:pan-y}
 dialog:has(#ffCloud) .dlgBar{display:flex!important;position:static!important;justify-content:end;height:auto!important;margin:0!important}
 dialog:has(#ffCloud) .close{position:static!important;width:44px!important;height:44px!important;margin:0!important}
 #ffCloud{display:flex;flex-direction:column;gap:12px;padding:4px 2px 14px;min-width:0}
 #ffCloud>*{margin:0!important;position:static!important;flex:none;box-sizing:border-box!important;width:100%!important;min-width:0!important;height:auto!important;line-height:1.4!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:normal;transform:none!important}
 #ffCloud h2{font:700 22px/1.3 Georgia,serif!important;color:#ffe29b!important}
 #ffCloud p{font:500 16px/1.45 system-ui!important;text-align:left;color:#eef6ff!important}
 #ffCloud button,#ffCloud input,#ffCloud textarea{min-height:48px!important;padding:11px!important;font:650 16px/1.35 system-ui!important;touch-action:manipulation}
 #ffCloud input,#ffCloud textarea{background:#06152a;color:#fff4d3;border:1px solid #7295c2;border-radius:12px;user-select:text!important;-webkit-user-select:text!important}
 #ffCloud textarea{font:15px/1.45 monospace!important;resize:vertical;min-height:140px!important;white-space:pre-wrap!important}
 #ffCloud a{display:block;color:#ffdd91;text-decoration:underline;text-underline-offset:3px;text-align:center;font:650 16px system-ui;min-height:44px;padding:12px 0}
 #ffCloud .playerId{user-select:text!important;-webkit-user-select:text!important}
 #ffCloud .ffTeamGrid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
 #ffCloud .ffTeamGrid button{min-width:0!important;padding:4px!important;display:flex;flex-direction:column;align-items:center;font-size:10px!important;line-height:1.15!important;overflow-wrap:anywhere;white-space:normal!important}
 #ffCloud .ffTeamGrid img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain}
 #ffCloud .ffTeamGrid button[aria-pressed=true]{border:2px solid #ffdc72!important;background:#54402a!important}
 #ffCloud select{padding:10px;background:#102842;color:#fff4d3;border:1px solid #d5b057;border-radius:10px;min-height:44px;font:16px system-ui}
 #ffCloud .ffArenaPreview{display:flex;align-items:end;justify-content:center;position:relative!important;isolation:isolate;border-radius:15px;overflow:hidden;border:2px solid #e6b762;box-shadow:0 4px 0 #071129;background:#122947;min-height:120px;padding:8px 4px}
 #ffCloud .ffArenaPreview canvas{position:absolute!important;inset:0;width:100%!important;height:100%!important;z-index:-2}
 #ffCloud .ffArenaPreview:before{content:'';position:absolute;inset:0;background:linear-gradient(transparent 25%,#041330ee);z-index:-1}
 #ffCloud .ffArenaPreview img{width:12%;height:auto;object-fit:contain;filter:drop-shadow(0 3px 2px #000b)}
 #ffCloud .ffArenaPreview strong{position:absolute;top:7px;left:8px;color:#ffe7a4;padding:4px 9px;border-radius:10px;background:#041329e6;font:bold 16px Georgia}
 #ffCloud .ffTeamGrid button{border:2px solid var(--rarity,#7198d4)!important;background:radial-gradient(#347ac4,#0d2746)!important;border-radius:10px!important;position:relative;min-height:76px!important;color:white}
 #ffCloud .ffTeamGrid button[aria-pressed=true]{background:radial-gradient(#47a6c4,#183674)!important;box-shadow:inset 0 0 8px #fbc75d,0 2px 0 #020b1a!important}
 #ffCloud .ffTeamGrid b,#ffCloud .ffTeamGrid i{position:absolute;top:2px;border-radius:100%;width:18px;height:18px;line-height:18px;font-size:12px;font-style:normal;text-align:center;border:1px solid #ffdc72}
 #ffCloud .ffTeamGrid b{left:2px;color:white;background:#9921d8}
 #ffCloud .ffTeamGrid i{right:2px;color:#14203b;background:#ffdc72}
 #ffCloud .ffTeamGrid img{max-height:76px;object-fit:contain}
 #ffCloud progress{display:block;height:14px!important;accent-color:#ffc94a}
 #ffCloud button.danger{background:#7d2138!important;border:2px solid #ff9a9f!important;color:white!important}
 `
 document.head.append(style)
 let code='',busy=false,revision=0,poll,seq=0,status='uit',restoring=false
 const rpc=new Map()
 window.ffReply=(id,ok,value)=>rpc.get(id)?.(ok,value)
 function device(type,value){
  return new Promise((resolve,reject)=>{
   const id=++seq,timer=setTimeout(()=>finish(false),45000)
   function finish(ok,response){
    clearTimeout(timer);rpc.delete(id)
    if(ok)resolve(response)
    else reject(Error('Je apparaat kon dit niet bevestigen. Probeer opnieuw.'))
   }
   rpc.set(id,finish);send(type,{id,value})
  })
 }
 const sync=ffSync(client,s=>{
  status=s.state==='conflict'?'gepauzeerd · nieuwere cloudkopie':s.state==='gestopt'?'gestopt · controleer je kopie':s.state
  const label=document.getElementById('ffSyncStatus')
  if(label)label.textContent='Automatisch opslaan · '+status
  if(s.state==='conflict'&&typeof luxuryToast==='function')luxuryToast('Nieuwere cloudkopie. Vergelijk je spelstanden.')
 })
 const snap=()=>{
  const data=JSON.parse(JSON.stringify(profile))
  if(data.meta)for(const k of ['clanId','clanName','clanRole','raidDay','clanPid','clanBook'])delete data.meta[k]
  check(data)
  return data
 }
 window.ffSaved=()=>{
  if(!restoring&&sync.enabled)try{sync.enqueue(snap())}catch{sync.stop();status='gestopt · controleer je spelstand'}
 }
 window.addEventListener('online',sync.flush)
 window.addEventListener('ffbackground',sync.flush)
 document.addEventListener('visibilitychange',()=>{sync.flush();if(document.hidden&&document.getElementById('ffSecret'))dlg.close()})
 function check(p){
  const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  const order=a=>Array.isArray(a)&&a.length>=8&&a.length<=stats.length&&new Set(a).size===a.length&&a.every(i=>int(i,stats.length-1))&&a.filter(i=>p.lv[i]).length>=8
  function safe(x,depth=0){
   if(depth>14)return false
   if(typeof x==='string')return x.length<=2000&&!/[<>"'\u0000-\u001f]/.test(x)
   if(typeof x==='number')return Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER
   if(x&&typeof x==='object')return Object.entries(x).every(([k,v])=>!['__proto__','prototype','constructor'].includes(k)&&/^[\w.:-]{1,80}$/.test(k)&&safe(v,depth+1))
   return true
  }
  const r=p?.realm,m=p?.meta
  if(!validProgress(p)||!safe(p)||!order(p.order)||!r||!Array.isArray(r.stars)||r.stars.length!==36||!r.stars.every(x=>int(x,3))||
     !Array.isArray(r.sets)||r.sets.length!==3||!r.sets.every(order)||!int(r.preset,2)||!int(r.gems,Number.MAX_SAFE_INTEGER)||
     (m&&(!Number.isInteger(m.v)||!Array.isArray(m.slots)||m.slots.length!==4||!Array.isArray(m.shards)||!Array.isArray(m.seasonClaimed)||!Array.isArray(m.shopDeals)||!Array.isArray(m.shopBought)))||
     (r.pass&&!Array.isArray(r.pass.claimed))||(r.up&&typeof r.up!=='object'))throw Error('Onbekende spelstand. Je huidige spel blijft behouden.')
 }
 const box=()=>dlg.querySelector('#ffCloud')
 const showing=t=>t===revision&&view==='cloud'&&dlg.open&&box()
 function el(tag,label){
  const node=document.createElement(tag);node.textContent=label||'';box().append(node);return node
 }
 const note=text=>el('p',text)
 function screen(title,info){
  revision++;clearTimeout(poll)
  panel('cloud','<div id="ffCloud"></div>')
  el('h2',title)
  if(info)note(info)
  dlg.scrollTop=0
 }
 dlg.addEventListener('close',()=>{if(!dlg.open){revision++;clearTimeout(poll);box()?.replaceChildren()}})
 function failure(e){
  screen('Controleer je verbinding of keuze',e.message||'Actie niet bevestigd.')
  add('Terug',openCloud)
 }
 function add(label,fn,cls=''){
  const b=el('button',label);b.type='button';b.className=cls
  b.onclick=async()=>{
   if(busy||restoring)return
   busy=b.disabled=true
   try{await fn()}catch(e){if(dlg.open&&view==='cloud')failure(e)}
   finally{busy=b.disabled=false}
  }
 }
 function field(label,secret=false){
  const f=el('input');f.autocomplete='off';f.spellcheck=false;f.placeholder=label
  f.setAttribute('aria-label',label);f.type=secret?'password':'text'
  f.autocapitalize='off';f.maxLength=secret?130:10
  return f
 }
 function destination(label,key,url){
  if(native){add(label,()=>send('publicInfo',key));return}
  const link=el('a',label)
  link.href=url
  if(url.startsWith('https://')){link.target='_blank';link.rel='noopener noreferrer'}
 }
 function pages(page,back=()=>pages()){
  if(page){
   const [title,...lines]=ffInfo[page];screen(title)
   destination('Open de webpagina',page,origin+'/'+page)
   const privacy=page==='privacy'
   destination(privacy?'Mail over privacy':'Mail de helpdesk',privacy?'privacyMail':'supportMail',privacy?'mailto:privacy@timsapp.nl':'mailto:support@timsapp.nl')
   lines.forEach(note)
   add('Terug',back);return
  }
  screen('Hulp en privacy','Fablefang van Timsapp · Je kunt zonder account op dit apparaat spelen.')
  for(const [k,v] of Object.entries(ffInfo))add(v[0],()=>pages(k))
  if(!native&&location.pathname==='/spel/')add('Op je iPhone en offline spelen',offlineHelp)
  add('Speler en cloud',openCloud)
 }
 async function offlineHelp(){
  screen('Fablefang op je iPhone','Open dit spel in Safari. Tik op Deel en daarna op Zet op beginscherm. Schakel Open als webapp in als je die keuze ziet en tik op Voeg toe.')
  note('Open het nieuwe symbool één keer met internet. Wacht tot de installatie klaar is. Controleer hieronder of de offline versie beschikbaar is.')
  const state=note('Offline versie controleren…')
  note('Zonder internet kun je de verhalen met de menumuziek spelen. Voor online duels, cloudopslag, clans en sommige stemmen is internet nodig.')
  note('De webapp en Safari kunnen aparte spelstanden hebben. Bewaar eerst je herstelcode en maak een cloudkopie als je wilt overstappen. Bij het wissen van websitegegevens of ruimtegebrek kan de offline versie verdwijnen.')
  add('Opnieuw controleren',offlineHelp)
  add('Terug',()=>pages())
  let ready=false
  try{
   const url=new URL('/spel/',location.origin).href
   const reg=await navigator.serviceWorker?.getRegistration(url)
   ready=!!reg?.active&&!!(await caches.match(url))
  }catch{}
  state.textContent=ready?'De offline versie staat op dit apparaat.':'Nog geen offline versie gevonden. Blijf even online en controleer opnieuw.'
 }
 function showCode(){
  screen('Je herstelcode','Bewaar deze code nu in je wachtwoordmanager. Wie de code heeft, kan je profiel openen én verwijderen. Bij verlies is herstel onmogelijk.')
  const output=el('textarea');output.readOnly=true;output.value=code;output.id='ffSecret'
  output.setAttribute('aria-label','Persoonlijke herstelcode');output.onclick=()=>output.select()
  if(window.ffVault)add('Bewaren in iOS-sleutelhanger',async()=>{await device('remember',code);openCloud()})
  add('Ik heb mijn code bewaard',openCloud,'gold')
 }
 async function login(value){
  const session=value.trim(),saved=await client.login(session)
  code=session
  if(saved.profile)await compare(saved)
  else openCloud()
 }
 /* ster-menu */
 const tacticsClient={
  request:client.request,health:client.health,capabilities:client.capabilities,
  classic:{
   roster:()=>stats.map(([name,cost,hp,attack],id)=>({id,name,cost,hp,attack,ability:typeof arsenal!=='undefined'?arsenal[id]?.name:'',art:heroArt(id).src})),
   team:()=>onlineDeck.slice(),
   save:(ids,arena)=>{if(ids.length!==8||new Set(ids).size!==8||!ids.every(i=>Number.isInteger(i)&&stats[i]))throw Error('deck')
    onlineDeck=ids.slice();onlineArena=arena
    localStorage.setItem('ff.online.loadout.v2',JSON.stringify({deck:onlineDeck,arena:onlineArena}))},
   star:()=>starMenu(),duel:()=>enter(duel),clan:()=>enter(clan),cloud:()=>openCloud()
  },ready:()=>!!code,
  login:async value=>{await sync.stop();await client.login(value);code=value.trim();status='uit'},
  create:async()=>{await sync.stop();code=await client.create();status='uit';return code}
 }
 window.ffOpenMode=mode=>{
  if(dlg.open)dlg.close()
  ffTactics(tacticsClient,null,()=>window.ffRefreshLanding?.(),openCloud,mode)
 }
 window.ffTacticsMenu=()=>window.ffLandingFight?.()
 window.ffSter=starMenu
 window.addEventListener('load',()=>{
  const mode=location.hash.slice(1)
  if(['rush','heroes','cloud'].includes(mode)){
   history.replaceState(null,'',location.pathname+location.search)
   window.ffOpenMode(mode==='rush'?'play':mode)
  }
 },{once:true})
 function openCloud(){
  screen('Speler en cloud','Testserver · lokaal spelen kan zonder account.')
  if(code&&pendingLevel!==null)add('Verder met Sterfang · '+(pendingLevel+1),()=>{const i=pendingLevel;pendingLevel=null;return starOnline(i+3)},'gold')
  add('Hoofdmenu',()=>{dlg.close();window.ffLandingHome?.()},'gold')
  add('Slag om de Sterfang',starMenu)
  if(code){
   note('Automatisch opslaan · '+status).id='ffSyncStatus'
   add('Spelstand beheren',()=>compare(),'gold')
   add('Mijn account',account)
   add('Online duel',()=>duel())
   add('Clan en dagbaas',()=>clan())
   add('Afmelden',()=>logout(false))
  }else if(window.crypto?.subtle){
   note('Meld je aan met je eigen herstelcode. Een nieuwe speler krijgt een aparte code.')
   const f=field('Plak je herstelcode',true)
   add('Aanmelden',()=>login(f.value))
   if(window.ffVault){
    add('Code uit iOS-sleutelhanger',async()=>login(await device('recall')))
    add('Bewaarde code beheren',()=>{
     screen('Code van dit apparaat wissen?','Bewaar eerst je herstelcode op een veilige plek. Zonder die code kun je niet opnieuw aanmelden. Je online profiel en de spelstand blijven bestaan.')
     add('Annuleren',openCloud)
     add('Lokale code wissen',async()=>{
      await device('clearSaved')
      screen('Lokale code gewist','Op dit apparaat is geen herstelcode meer bewaard.')
      add('Terug',openCloud)
     },'danger')
    })
   }
   add('Nieuwe speler',function signup(){
    screen('Online profiel maken','Je online uitslagen en clanactiviteit worden opgeslagen. Je bepaalt zelf of je ook een versleutelde kopie van je spel bewaart. Gebruik alleen testgegevens.')
    add('Privacy in Fablefang',()=>pages('privacy',signup))
    add('Spelregels en gebruik',()=>pages('terms',signup))
    add('Profiel aanmaken',async()=>{code=await client.create();showCode()},'gold')
    add('Annuleren',openCloud)
   })
  }else note('Online spelen vereist een beveiligde verbinding met ondersteuning voor versleuteling.')
  if(native?window.ffHasUndo:hasUndo())add('Vorige lokale stand',undo)
  add('Hulp en privacy',()=>pages())
 }
 function hasUndo(){try{return !!localStorage.getItem(key+'.undo')}catch{return false}}
 async function logout(deleted){
  const oldCode=code
  await sync.stop();code='';client.clear();status='uit'
  if(window.ffVault)try{await device('forget',oldCode)}catch{
   screen(deleted?'Account verwijderd':'Afgemeld','Het wissen van de lokale code is niet bevestigd. Controleer die via Bewaarde code beheren. Je lokale spelstand is behouden.')
   add('Terug',openCloud);return
  }
  if(deleted){screen('Account verwijderd','De server heeft het online profiel verwijderd. Je lokale spelstand is behouden.');add('Terug',openCloud)}
  else openCloud()
 }
 async function account(){
  const rev=revision,p=await client.request('me')
  if(!showing(rev))return
  screen('Mijn account',p.wins+' gewonnen van '+p.games+' duels. '+(p.version?'Kopie '+p.version+' · '+new Date(p.updated).toLocaleString('nl-NL'):'Nog geen kopie.'))
  note('Spelersnummer · '+p.id).className='playerId'
  add('Herstelcode bekijken',showCode)
  add('Account verwijderen',()=>{
   screen('Definitief verwijderen?','Je verwijdert je online profiel, uitslagen, clanlidmaatschap, dagbijdrage en cloudkopie. Je herstelcode vervalt. Je lokale spel blijft behouden.')
   add('Annuleren',openCloud)
   add('Ja, definitief verwijderen',async()=>{
    await sync.stop();status='uit'
    const result=await client.request('me','DELETE')
    if(result.deleted)await logout(true)
   },'danger')
  })
  add('Terug',openCloud)
 }
 const summary=p=>p.xp+' XP · '+p.coins+' goud · '+p.realm.stars.filter(Boolean).length+' hoofdstukken'
 async function compare(existing){
  if(sync.enabled){
   screen('Automatische kopie','Tijdens deze sessie worden wijzigingen automatisch versleuteld opgeslagen.')
   note('Automatisch opslaan · '+status).id='ffSyncStatus'
   add('Pauzeren en vergelijken',async()=>{await sync.stop();status='uit';await compare()})
   add('Terug',openCloud);return
  }
  const rev=revision,saved=existing||await client.read()
  if(!showing(rev))return
  if(saved.profile)check(saved.profile)
  screen('Spelstanden vergelijken','Dit apparaat · '+summary(profile))
  note(saved.profile?'Cloud · '+summary(saved.profile)+' · '+new Date(saved.updated).toLocaleString('nl-NL'):'Je hebt nog geen cloudkopie.')
  if(saved.profile)add('Cloudkopie terugzetten',()=>confirmRestore(saved.profile,saved.version))
  add('Lokale stand naar cloud',()=>{
   screen('Lokale stand bewaren?',(saved.profile?'Dit vervangt je bestaande cloudkopie. ':'')+'Bij automatisch opslaan worden wijzigingen tot het afmelden of sluiten van de app verstuurd.')
   async function upload(auto){
    const data=snap(),v=await client.upload(saved.version,data)
    if(auto){sync.start(v.version,data);window.ffSaved()}
    status=auto?'bijgewerkt':'handmatig bewaard';openCloud()
   }
   add('Eenmalig opslaan',()=>upload(false))
   add('Automatisch opslaan',()=>upload(true),'gold')
   add('Annuleren',openCloud)
  })
  add('Terug',openCloud)
 }
 async function undo(){
  const raw=native?await device('previous'):localStorage.getItem(key+'.undo')
  confirmRestore(JSON.parse(raw),null)
 }
 function confirmRestore(data,version){
  check(data)
  screen('Spelstand vervangen?',summary(data)+'. Je huidige stand blijft als vorige versie op dit apparaat. Het spel start opnieuw. Bewaar eerst je herstelcode.')
  add('Annuleren',openCloud)
  add('Terugzetten en herstarten',async()=>{
   const rev=revision
   await sync.stop();status='uit'
   if(version!==null&&(await client.read()).version!==version)throw Error('De kopie is gewijzigd. Vergelijk opnieuw.')
   if(!showing(rev))return
   const old=JSON.stringify(snap()),raw=JSON.stringify(data)
   restoring=window.ffRestoring=true
   try{
    if(native){await device('replace',{old,raw});return}
    localStorage.setItem(key+'.undo',old)
    localStorage.setItem(key,raw)
    try{localStorage.setItem(key+'.backup',raw)}catch{}
    location.reload()
   }catch(e){restoring=window.ffRestoring=false;throw e}
  },'gold')
 }
 function share(label,value){
  if(native||navigator.share)add('Uitnodiging delen',async()=>{
   const message='Fablefang · '+label+' '+value
   if(native)send('share',message)
   else await navigator.share({text:message}).catch(()=>{})
  })
 }
 async function clan(state){
  const rev=revision,s=state||await client.request('event')
  if(!showing(rev))return
  const won=s.total>=s.target
  screen(s.boss+' · '+(won?'verslagen':'dagbaas'),(s.clan?'Clan '+s.clan+' · '+s.members+' van '+s.capacity+' spelers':'Je speelt solo. Maak een clan of sluit je aan om samen te vechten.')+' Iedere dag om 00.00 UTC wisselt de baas.')
  const bar=el('progress');bar.max=s.target;bar.value=Math.min(s.total,s.target);bar.setAttribute('aria-label','Schade aan de dagbaas')
  note(s.total+' / '+s.target+' schade · Jij '+s.damage+' · '+s.attempts+' van '+s.limit+' aanvallen')
  if(s.locked)note('Je aanvallen tellen vandaag al voor een andere groep. Morgen kun je hier meedoen.')
  else if(!won&&s.attempts<s.limit)add('Aanvallen',()=>{
   screen('Vind de zwakke plek',heroes[s.hero]+' krijgt 16 extra kracht. Op het pad '+lanes[s.path].toLowerCase()+' richt je 12 extra schade aan.')
   heroes.forEach((name,hero)=>add(name+' · '+power[hero]+' kracht',()=>{
    screen(name,'Kies je pad. Een aanval telt direct.')
    lanes.forEach((label,path)=>add(label,async()=>clan(await client.request('strike','POST',{turn:s.attempts,day:s.day,clan:s.clan,hero,path}))))
    add('Annuleren',()=>clan())
   }))
   add('Terug',()=>clan())
  },'gold')
  add('Stand vernieuwen',()=>clan())
  if(s.clan){
   share('Clancode',s.clan)
   add('Clan verlaten',()=>{
    screen('Clan verlaten?','Je aanvallen blijven vandaag bij deze clan. Als de laatste speler vertrekt, vervalt de code.')
    add('Annuleren',()=>clan())
    add('Verlaten',async()=>clan(await client.request('clan','DELETE')))
   })
  }else{
   add('Clan maken',async()=>clan(await client.request('clan','POST',{create:true})))
   const f=field('Clancode')
   add('Aansluiten',async()=>clan(await client.request('clan','POST',{code:f.value.trim().toUpperCase()})))
  }
  add('Terug',openCloud)
 }
 function refresh(g){
  const rev=revision
  poll=setTimeout(async()=>{
   if(!showing(rev))return
   if(busy||document.hidden){refresh(g);return}
   try{
    const next=await client.request('duel')
    if(!showing(rev)||busy)return
    if(JSON.stringify(next)!==JSON.stringify(g))return duel(next)
    clock(g);refresh(g)
   }catch(e){if(showing(rev))failure(e)}
  },g.liveVersion>=2?1200:4000)
 }
 function duelOutcome(g){return g.crowns&&g.hp>0&&g.enemy>0?Math.sign(g.crowns[0]-g.crowns[1])||Math.sign(g.hp-g.enemy):Math.sign(g.hp-g.enemy)}
 function clock(g){const n=document.getElementById('ffClock');if(n)n.textContent='Nog '+Math.max(0,Math.ceil((g.until-Date.now())/1000))+' seconden'}
 const arenaNames=['Zonnewoud','IJsrug','Vuurketel','Maantempel','Woestijnspiegel','Sterrenhemel']
 function localTeam(){return [...new Set([...profile.order.filter(i=>profile.lv[i]),...Array.from({length:8},(_,i)=>i)])].filter(i=>Number.isInteger(i)&&i>=0&&i<stats.length).slice(0,8)}
 let onlineDeck=localTeam(),onlineArena=Math.max(0,Math.min(5,worldAt(current())))
 try{const saved=JSON.parse(localStorage.getItem('ff.online.loadout.v2')||'null');if(saved?.deck?.length===8&&new Set(saved.deck).size===8&&saved.deck.every(i=>Number.isInteger(i)&&i>=0&&i<stats.length))onlineDeck=saved.deck;if(Number.isInteger(saved?.arena)&&saved.arena>=0&&saved.arena<6)onlineArena=saved.arena}catch{}
 function arenaPreview(arena,ids){
  const scene=el('div');scene.className='ffArenaPreview'
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=240
  const label=document.createElement('strong')
  function paint(index,team){
   const ctx=canvas.getContext('2d')
   ctx.drawImage(bg[index],0,240,1536,512,0,0,720,240)
   label.textContent=arenaNames[index];scene.replaceChildren(canvas,label)
   for(const i of team){const img=document.createElement('img');img.src=heroArt(i).src;img.alt=stats[i][0];scene.append(img)}
  }
  paint(arena,ids);return paint
 }
 function teamPicker(){
  screen('Online team','Kies acht helden en een arena. Openbare duels spelen op level 1. In een privékamer kun je je eigen niveaus gebruiken.')
  let draft=onlineDeck.slice()
  const paint=arenaPreview(onlineArena,draft)
  const label=note(''),select=el('select');select.setAttribute('aria-label','Arena')
  arenaNames.forEach((name,i)=>{const o=document.createElement('option');o.value=i;o.textContent=name;select.append(o)});select.value=onlineArena;select.onchange=()=>paint(Number(select.value),draft)
  const grid=el('div');grid.className='ffTeamGrid'
  function render(){
   label.textContent=draft.length+'/8 helden · Tik om te kiezen of te wisselen'
   paint(Number(select.value),draft)
   for(const b of grid.children){
    const order=draft.indexOf(Number(b.dataset.hero))
    b.setAttribute('aria-pressed',String(order>=0));const marker=b.querySelector('i');marker.hidden=order<0;marker.textContent=order+1
   }
   save.disabled=draft.length!==8
  }
  stats.forEach(([name,cost],i)=>{
   const b=document.createElement('button');b.type='button';b.dataset.hero=i;b.setAttribute('aria-label',name+', '+cost+' mana')
   b.style.setProperty('--rarity',stats[i][7])
   const img=document.createElement('img');img.src=heroArt(i).src;img.alt=''
   const price=document.createElement('b');price.textContent=cost
   b.append(img,document.createTextNode(name),price,document.createElement('i'))
   b.onclick=()=>{
    if(draft.includes(i))draft=draft.filter(x=>x!==i)
    else if(draft.length<8)draft.push(i)
    else {label.textContent='Kies eerst een van de acht helden om te vervangen.';return}
    render()
   };grid.append(b)
  })
  add('Gebruik offline team',()=>{draft=localTeam();render()})
  add('Team opslaan',()=>{if(draft.length!==8)return;onlineDeck=draft;onlineArena=Number(select.value);try{localStorage.setItem('ff.online.loadout.v2',JSON.stringify({deck:onlineDeck,arena:onlineArena}))}catch{};return duel()},'gold')
  const save=box().lastElementChild
  add('Annuleren',()=>duel());render()
 }
 async function duel(state){
  const rev=revision,g=state||await client.request('duel')
  if(!showing(rev))return
  const join=async data=>{
   const kit=data.room||data.custom?{levels:onlineDeck.map(i=>Math.min(15,profile.lv[i]||1)),gear:onlineDeck.map(i=>Math.min(10,realm.up?.lv?.[i]||1))}:{}
   return duel(await client.request('queue','POST',{...data,...kit,live:true,liveVersion:2,intro:true,deck:onlineDeck,arena:onlineArena}))
  }
  if(g.liveVersion===4&&(g.state==='playing'||g.state==='finished'||g.state==='waiting')){revision++;clearTimeout(poll);ffTactics(tacticsClient,g,openCloud,openCloud);return}
  if(g.live&&(g.state==='playing'||g.state==='finished')){
   revision++;clearTimeout(poll)
   if(g.liveVersion===3){sterPlay(client,g,g.arena>=3?()=>showRoute(g.arena-3):starMenu);return}
   ffLiveArena(client,g,next=>{screen('Online duel');duel(next?.state==='finished'?{...next,live:false}:next).catch(failure)})
   return
  }
  if(g.state==='idle'||g.state==='finished'){
   screen('Online duel',g.state==='finished'?(duelOutcome(g)===0?'Gelijkspel':duelOutcome(g)>0?'Gewonnen':'Verloren')+' · '+g.hp+' tegen '+g.enemy:'')
   add('Sterfang · 1 tegen 1',starMenu)
   arenaPreview(onlineArena,onlineDeck)
   add('Team en arena · '+arenaNames[onlineArena],teamPicker)
   add('Zoek tegenstander',()=>join({}),'gold')
   const rules=el('select');rules.setAttribute('aria-label','Niveaus privékamer')
   rules.add(new Option('Privé · eigen niveaus (oefenduel)','own'))
   rules.add(new Option('Privé · iedereen level 1','equal'))
   add('Privéduel maken',()=>join({create:true,size:2,custom:rules.value==='own'}))
   add('2 tegen 2 maken',()=>join({create:true,size:4,custom:rules.value==='own'}))
   const f=field('Kamercode')
   add('Kamer in',()=>join({room:f.value.trim().toUpperCase()||'!'}))
   add('Terug',openCloud);return
  }
  const waiting=g.state==='waiting',mana=Math.min(5,g.turn+1)
  screen(waiting?'Spelers zoeken':'Beurt '+g.turn+' · '+g.hp+' tegen '+g.enemy,waiting?(g.room?'Kamercode '+g.room+' · '+g.joined+' / '+g.size:'Even wachten op je tegenstander.'):(g.submitted?'Zet verstuurd. Wacht op de andere spelers.':'Kies een held · '+mana+' mana.'))
  if(waiting&&g.liveVersion===3)starPreview(g.arena)
  if(waiting&&g.liveVersion===2)arenaPreview(g.arena,onlineDeck)
  note('').id='ffClock';clock(g)
  if(g.custom)note('Oefenduel met eigen niveaus · telt niet mee voor je statistieken.')
  if(g.size===4)note('Je speelt in team '+g.team+'. Spelers 1 en 3 tegen spelers 2 en 4.')
  if(g.room)share('Kamercode',g.room)
  if(!waiting&&!g.submitted)heroes.forEach((name,hero)=>{
   if(cost[hero]<=mana)add(name+' · '+power[hero]+' kracht',()=>{
    screen(name,'Kies je pad.')
    lanes.forEach((label,lane)=>add(label,async()=>duel(await client.request('move','POST',{match:g.match,turn:g.turn,hero,lane}))))
    add('Terug',()=>duel())
   })
  })
  add(waiting?'Zoeken stoppen':'Opgeven',async()=>{const r=await client.request('queue','DELETE');return g.liveVersion===3?starMenu():duel(r)})
  refresh(g)
 }
 function enter(target){
  if(!code||!target)return openCloud()
  screen('Online','Even geduld…')
  target().catch(e=>{if(view==='cloud'&&dlg.open)failure(e)})
 }
 window.ffTestServer=openCloud
 window.ffHelp=()=>pages()
 window.ffDuel=()=>enter(duel)
 window.ffClan=()=>enter(clan)
 window.onlineHub=window.showP2PLobby=window.ffDuel
})()
