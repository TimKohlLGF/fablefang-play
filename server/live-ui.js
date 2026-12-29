// The online mode shares the actual offline canvas, portrait renderer, map and hero art.
// Only server snapshots drive positions, HP, deck, crystals and towers; no local AI or rewards.
function ffLiveArena(client,initial,onExit){
 const root=document.querySelector('main'),home=$('#home'),routes=[...document.querySelectorAll('.route')]
 if(root.classList.contains('ffLive'))return
 if(!art||!bg)throw Error('De arena wordt nog geladen.')
 const offlineControls=[...$('#arena').children].filter(e=>e.id!=='routes'&&e.querySelector('button'))
 const previous={canvas:cv.onpointerdown,routes:routes.map(r=>r.onclick),goHome}
 let state=initial,chosen=0,locked=false,stopped=false,pollId,animation,requestId=0
 let sampleTime=performance.now(),message='',drag=null,ghost=$('#ghost'),deckKey=''
 const css=document.createElement('style')
 css.textContent=`
 main.ffLive header>*:not(#clock):not(#ffLiveBadge):not(#ffLiveExit){display:none!important}
 main.ffLive header{display:flex!important;align-items:center!important;justify-content:space-between!important;padding-inline:8px!important;gap:6px!important}
 main.ffLive #clock{position:relative!important;left:auto!important;top:auto!important;transform:none!important;margin:0!important;min-width:76px;text-align:center}
 main.ffLive #ffLiveBadge{color:#ffe7a4;font:800 clamp(10px,2.7vw,15px)/1.15 system-ui;max-width:31%;white-space:normal;text-align:center}
 main.ffLive #ffLiveExit{min-width:64px;min-height:36px;font-size:clamp(11px,3vw,16px)!important;margin:0!important}
 main.ffLive #routes,main.ffLive #routes .route{display:block!important;visibility:visible!important}
 main.ffLive #routes .route{opacity:.9!important;min-width:33px;min-height:33px}
 main.ffLive #routes .route:disabled{opacity:.4!important}
 body:not(.ffDrill) main.ffLive:has(#home[hidden]) #arena #ffEmotes,main.ffLive #arena .ffLiveHidden,main.ffLive .talk,main.ffLive #power,main.ffLive #freeze,main.ffLive #ffGuide,main.ffLive #ffCall,main.ffLive #ffSkip,main.ffLive #ffSpellBar{display:none!important}
 main.ffLive #hand .card{touch-action:none!important}
 main.ffLive #hint{visibility:visible!important;min-height:2em;line-height:1.2!important}
 main.ffLive #hand .card[aria-pressed="true"]{outline:2px solid #ffe08a;outline-offset:-2px}
 main.ffLive #ffLiveResult,main.ffLive #ffLiveConfirm{position:absolute;inset:auto 10% 42%;z-index:8;padding:14px;background:#081729f2;border:2px solid #f3c76e;border-radius:16px;text-align:center;color:#fff4d3;font:700 19px/1.35 system-ui;box-shadow:0 12px 35px #000b}
 main.ffLive #ffLiveResult button,main.ffLive #ffLiveConfirm button{display:block;width:100%;margin:12px auto 0;min-height:42px}
 `
 document.head.append(css)
 const badge=document.createElement('span');badge.id='ffLiveBadge'
 const exit=document.createElement('button');exit.id='ffLiveExit';exit.textContent='Opgeven'
 $('header').prepend(badge);$('header').append(exit)
 const oldHomeHandler=goHome
 function clearDragOnline(){
  drag=null;highlight=-1
  if(ghost)ghost.hidden=true
 }
 function finish(next,returnToLobby=true){
  if(stopped)return
  stopped=true;offlineControls.forEach(e=>e.classList.remove('ffLiveHidden'));clearTimeout(pollId);cancelAnimationFrame(animation);requestId++
  clearDragOnline();root.classList.remove('ffLive');css.remove();badge.remove();exit.remove();$('#ffLiveResult')?.remove();$('#ffLiveConfirm')?.remove()
  cv.onpointerdown=previous.canvas;routes.forEach((r,i)=>{r.onclick=previous.routes[i];r.disabled=false})
  goHome=oldHomeHandler
  active=false;over=false;frozen=false;sandbox=false;drafting=false;sprint=false
  window.ffLivePlaying=false
  oldHomeHandler()
  if(returnToLobby)onExit(next)
 }
 goHome=()=>{if(!stopped)void surrender();else oldHomeHandler()}
 async function surrender(confirmed=false){
  if(locked)return
  if(state.state==='finished'||state.state==='idle'){finish(state);return}
  if(confirmed!==true){
   if($('#ffLiveConfirm'))return
   const confirm=document.createElement('div');confirm.id='ffLiveConfirm';confirm.setAttribute('role','dialog');confirm.textContent='Opgeven? Je team verliest het duel.'
   const yes=document.createElement('button');yes.textContent='Ja, opgeven';yes.onclick=()=>{confirm.remove();void surrender(true)}
   const no=document.createElement('button');no.textContent='Verder spelen';no.onclick=()=>confirm.remove()
   confirm.append(yes,no);$('#arena').append(confirm);return
  }
  locked=true;redraw()
  try{const next=await client.request('queue','DELETE');finish(next)}
  catch(e){message=e.message;locked=false;redraw();schedule()}
 }
 exit.onclick=()=>surrender()
 function laneAtX(x){const r=cv.getBoundingClientRect();return Math.max(0,Math.min(2,Math.floor((x-r.left)/r.width*3)))}
 function inside(x,y){const r=cv.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
 function choose(i){if(locked||state.state!=='playing'||!Number.isInteger(state.hand?.[i]))return;chosen=i;selected=i;message='';redraw()}
 function renderHand(){
  const key=state.hand.join(',')
  if(deckKey===key)return
  deckKey=key;$('#hand').replaceChildren();chosen=Math.min(chosen,state.hand.length-1)
  state.hand.forEach((id,i)=>{
   const [name,cost,,,,,role,color]=stats[id],b=document.createElement('button')
   b.className='card';b.type='button';b.dataset.hero=id;b.dataset.rarity=String(cardRarity(id));b.style.setProperty('--t',color)
   b.setAttribute('aria-label',name+', '+cost+' mana')
   const img=document.createElement('img');img.src=heroArt(id).src;img.alt=''
   const shine=document.createElement('i');shine.className='shine'
   const lv=document.createElement('sup');lv.textContent='Lv 1'
   const label=document.createElement('span');label.textContent=name
   const price=document.createElement('b');price.textContent=cost
   b.append(img,shine,lv,label,price)
   let dragged=false
   b.onclick=()=>{if(dragged){dragged=false;return}choose(i)}
   b.onpointerdown=e=>{
    if(locked||state.state!=='playing'||e.button!==0||!e.isPrimary)return
    choose(i);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};dragged=false
    b.setPointerCapture?.(e.pointerId)
   }
   b.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
    dragged=drag.moved=true
    highlight=inside(e.clientX,e.clientY)?laneAtX(e.clientX):-1
    if(ghost){ghost.src=heroArt(id).src;ghost.hidden=false;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
   }
   b.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const drop=drag.moved&&inside(e.clientX,e.clientY),lane=laneAtX(e.clientX);clearDragOnline()
    if(drop)void deploy(lane)
   }
   b.onpointercancel=b.onlostpointercapture=clearDragOnline
   $('#hand').append(b)
  })
  $('#reserve').src=heroArt(state.next).src
 }
 function redraw(){
  if(stopped)return
  const playing=state.state==='playing',remaining=playing?Math.max(0,Math.ceil((state.until-state.serverTime-(performance.now()-sampleTime))/1000)):0
  $('#time').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
  $('#points').textContent=state.owners.filter(o=>o===0).length+'/3 kristallen'
  $('#pool').textContent=Math.floor(state.mana)
  ;[...$('#meter').children].forEach((e,i)=>{e.style.background=i<Math.floor(state.mana)?'linear-gradient(#ec99ff,#ac29ef)':'';e.style.opacity='1'})
  ;[...$('#marks').children].forEach((e,i)=>e.style.background=colors[state.owners[i]])
  renderHand()
  const available=playing&&!locked&&remaining>0
  ;[...$('#hand').children].forEach((b,i)=>{
   b.classList.toggle('on',i===chosen);b.classList.toggle('dim',stats[state.hand[i]][1]>state.mana)
   b.setAttribute('aria-pressed',String(i===chosen));b.disabled=!available
  })
  routes.forEach(r=>r.disabled=!available)
  badge.textContent=state.size===4?'ONLINE · 2 tegen 2':'ONLINE · 1 tegen 1'
  exit.textContent=playing?'Opgeven':'Terug'
  $('#hint').textContent=message||(playing?(locked?'Zet versturen…':remaining===0?'Uitslag ophalen…':stats[state.hand[chosen]][0]+' · kies of sleep naar een pad'):'De server heeft het duel afgesloten.')
  if(!playing&&!$('#ffLiveResult')){
   $('#ffLiveConfirm')?.remove()
   const outcome=state.hp===0||state.enemy===0?Math.sign(state.hp-state.enemy):Math.sign(state.crowns[0]-state.crowns[1])||Math.sign(state.hp-state.enemy)
   const result=document.createElement('div');result.id='ffLiveResult';result.setAttribute('role','status')
   result.textContent=(outcome>0?'Gewonnen!':outcome<0?'Verloren':'Gelijkspel')+' · '+state.hp+' – '+state.enemy
   const b=document.createElement('button');b.textContent='Terug naar online duel';b.onclick=()=>finish(state);result.append(b);$('#arena').append(result)
  }
 }
 function accept(next){
  if(stopped)return
  if(next.state==='idle'){finish(next);return}
  if(!next.live||!Array.isArray(next.units)||!Array.isArray(next.hand)||!next.owners||next.match!==state.match){finish(next);return}
  sampleTime=performance.now();state=next;message=''
  // Map server snapshot to the exact offline canvas's rendering model.
  deck=[...state.hand,state.next];selected=chosen
  hp=[state.hp,state.enemy];mana=[state.mana,0];owners=state.owners.slice();crowns=state.crowns.slice()
  towers=state.towers.map(t=>({...t,kind:'tower'}))
  const old=new Map(units.map(u=>[u.uid,u]))
  units=state.units.map(u=>({...u,prev:old.get(u.uid)?.x??u.x,serverX:u.x,serverAge:u.age,power:1,hits:0}))
  fx=state.effects.map(f=>({...f,y:ys[f.l],col:colors[f.side],t:.42}))
  redraw()
 }
 let nextRedraw=0
 function animate(now){
  if(stopped)return
  const t=Math.max(0,(now-sampleTime)/1000),playing=state.state==='playing'
  for(const u of units){
   // Smooth the confirmed position, then extrapolate walking only until the next snapshot.
   // Stop at confirmed targets; never predict HP, crystals or kills.
   const fraction=Math.min(1,t/.35),base=u.prev+(u.serverX-u.prev)*fraction,dir=u.side?-1:1
   const barriers=state.units.filter(v=>v.uid!==u.uid&&v.l===u.l&&dir*(v.x-u.serverX)>0).map(v=>Math.max(0,Math.abs(v.x-u.serverX)-(v.side===u.side?72:stats[u.id][5])))
   const tower=state.towers.find(v=>v.side!==u.side&&v.l===u.l&&v.h>0&&dir*(v.x-u.serverX)>0)
   if(tower)barriers.push(Math.max(0,Math.abs(tower.x-u.serverX)-Math.max(70,Math.min(stats[u.id][5],150))))
   const distance=Math.min(Math.abs(u.vx)*Math.min(3.6,Math.max(0,t-.35)),...barriers,Math.max(0,dir*((u.side?210:1326)-u.serverX)-Math.min(stats[u.id][5],155)))
   u.x=base+(playing&&u.walk?dir*distance:0)
   u.age=u.serverAge+(playing&&u.walk?Math.min(t,4.5):Math.min(t,1))
  }
  fx.forEach(f=>f.t=Math.max(0,.42-t));fx=fx.filter(f=>f.t>0)
  mix=1
  if(now-nextRedraw>=250){nextRedraw=now;redraw()}
  animation=requestAnimationFrame(animate)
 }
 function schedule(delay=4000){
  clearTimeout(pollId)
  if(stopped||state.state!=='playing')return
  pollId=setTimeout(async()=>{
   if(stopped)return
   if(locked||document.hidden){schedule();return}
   const id=++requestId
   try{const next=await client.request('duel');if(!stopped&&id===requestId)accept(next)}
   catch(e){if(!stopped&&id===requestId){message=e.message+' · opnieuw verbinden…';redraw()}}
   finally{if(!stopped&&id===requestId)schedule()}
  },delay)
 }
 async function deploy(lane){
  if(stopped||locked||state.state!=='playing')return
  const hero=state.hand[chosen]
  if(stats[hero][1]>state.mana){message='Nog niet genoeg mana.';redraw();return}
  locked=true;requestId++;clearTimeout(pollId);message='';redraw()
  try{accept(await client.request('move','POST',{match:state.match,hero,lane,seq:state.seq+1}))}
  catch(e){message=e.message;try{const next=await client.request('duel');accept(next);message=e.message}catch{}}
  finally{locked=false;redraw();schedule()}
 }
 cv.onpointerdown=e=>{if(e.isPrimary!==false)void deploy(laneAtX(e.clientX))}
 routes.forEach((r,l)=>r.onclick=()=>deploy(l))
 // Never call reset/launch/spawn/update: those functions run AI, campaign, rewards and local saves.
 active=false;over=true;frozen=false;sandbox=true;drafting=false;sprint=false;stage=-1;drill=null;festivalMode=-1
 level=0;elapsed=0;matchDuration=90;highlight=-1;units=[];fx=[];casts=[];sparks=[];fallen=[];impacts=[];bubbles=[];towers=[];crowns=[0,0]
 $('#ffCall').hidden=true
 offlineControls.forEach(e=>e.classList.add('ffLiveHidden'));root.classList.add('ffLive');home.hidden=true;window.ffLivePlaying=true
 if(dlg.open)dlg.close()
 accept(initial)
 animation=requestAnimationFrame(animate);schedule()
}
