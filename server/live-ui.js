// Original offline rendering and controls, driven only by authoritative online snapshots.
function ffLiveArena(client,initial,onExit){
 const root=document.querySelector('main'),home=$('#home'),routes=[...document.querySelectorAll('.route')]
 if(root.classList.contains('ffLive'))return
 if(!art||!bg||!window.ffOnlinePresentation)throw Error('De arena wordt nog geladen.')
 const presentation=window.ffOnlinePresentation,modern=initial.liveVersion===2,controls=presentation.controls()
 const power=$('#power'),queue=$('#queue'),oldPower=power.onclick,oldQueue=queue.style.display
 const previous={canvas:cv.onpointerdown,routes:routes.map(r=>r.onclick),goHome}
 const oldDisabled=power.disabled,oldClock=$('#clock').className
 const oldBar=controls.bar.style.display,replaced=[],added=[]
 let state=initial,chosen=0,locked=false,stopped=false,pollId,animation,requestId=0
 let sampleTime=performance.now(),message='',drag=null,ghost=$('#ghost'),deckKey='',action='deploy',spell=0,lastEvent=0,lastEffect=0,lastFrame=performance.now()
 const css=document.createElement('style')
 css.textContent=`
 main.ffLive header>*:not(#clock):not(#ffLiveBadge):not(#ffLiveExit):not(.ffLiveAudio){display:none!important}
 main.ffLive header{display:flex!important;align-items:center!important;justify-content:space-between!important;padding-inline:8px!important;gap:6px!important}
 main.ffLive #ffLiveBadge{margin-right:auto}
 main.ffLive #ffLiveBadge{color:#ffe7a4;font:800 clamp(10px,2.7vw,15px)/1.15 system-ui;max-width:31%;white-space:normal;text-align:center}
 main.ffLive #ffLiveExit{min-width:59px;min-height:36px;font-size:clamp(11px,3vw,16px)!important;margin:0!important}
 main.ffLive #routes,main.ffLive #routes .route{display:block!important;visibility:visible!important}
 main.ffLive #routes .route{opacity:.9!important;min-width:33px;min-height:33px}
 main.ffLive #routes .route:disabled{opacity:.4!important}
 main.ffLive:not(.ffLiveModern) #power,main.ffLive:not(.ffLiveModern) #ffEmotes,main.ffLive #freeze,main.ffLive #ffGuide,main.ffLive #ffSkip{display:none!important}
 main.ffLive #hand .card{touch-action:none!important}
 main.ffLive footer:has(#ffCall:not([hidden])) #hint{visibility:hidden!important}
 main.ffLive #hint{min-height:2em;line-height:1.2!important}
 main.ffLive #hand .card[aria-pressed="true"]{outline:2px solid #ffe08a;outline-offset:-2px}
 main.ffLive .ffLiveSpellBar{display:flex!important;flex-wrap:nowrap;max-width:97%;gap:3px!important;z-index:7!important}
 main.ffLive .ffLiveSpellBar .ffLiveExtraReaction{display:none!important}
 main.ffLive #ffEmotes{max-height:70%;gap:3px!important}
 main.ffLive #ffEmotes button{min-height:28px!important;display:grid;place-items:center;padding:0!important;font-size:clamp(12px,3.8vw,16px)!important}
 main.ffLive .ffLiveSpellBar button{min-height:28px;touch-action:manipulation;font-size:clamp(9px,2.65vw,14px)!important}
 main.ffLive #ffLiveConfirm{position:absolute;inset:auto 10% 42%;z-index:10;padding:14px;background:#081729f2;border:2px solid #f3c76e;border-radius:16px;text-align:center;color:#fff4d3;font:700 19px/1.35 system-ui;box-shadow:0 12px 35px #000b}
 main.ffLive #ffLiveConfirm button{display:block;width:100%;margin:12px auto 0;min-height:42px}
 `
 document.head.append(css)
 const badge=document.createElement('span');badge.id='ffLiveBadge'
 const exit=document.createElement('button');exit.id='ffLiveExit';exit.textContent='Opgeven'
 $('header').prepend(badge);$('header').append(exit);controls.audio.classList.add('ffLiveAudio')
 function swap(old,fn){const b=old.cloneNode(true);old.replaceWith(b);b.onclick=fn;replaced.push([old,b]);return b}
 const spells=modern?controls.spells.map((b,i)=>swap(b,()=>{if(locked||state.state!=='playing')return;action=action==='spell'&&spell===i?'deploy':'spell';spell=i;message='';redraw()})):[]
 const call=modern?swap(controls.call,()=>sendMove({kind:'call'})):null
 const reactions=modern?[...controls.emotes,...document.querySelectorAll('#ffEmotes button')].map(b=>swap(b,()=>sendMove({kind:'emote',emote:b.textContent.trim()}))):[]
 if(modern){
  reactions.slice(0,controls.emotes.length).forEach(b=>b.classList.add('ffLiveExtraReaction'))
  const strip=$('#ffEmotes')
  if(strip)for(const e of ['😂','😡']){const b=document.createElement('button');b.textContent=e;b.onclick=()=>sendMove({kind:'emote',emote:e});strip.append(b);added.push(b);reactions.push(b)}
 }
 if(modern){controls.bar.classList.add('ffLiveSpellBar');controls.bar.style.display='flex'}else controls.bar.style.display='none'
 power.onclick=()=>{if(modern&&charge>=100&&!locked){action=action==='rune'?'deploy':'rune';message='';redraw()}}
 function clearDragOnline(){drag=null;highlight=-1;if(ghost)ghost.hidden=true}
 function finish(next,returnToLobby=true){
  if(stopped)return
  stopped=true;clearTimeout(pollId);cancelAnimationFrame(animation);requestId++
  document.removeEventListener('visibilitychange',wake);window.removeEventListener('ffforeground',wake);window.removeEventListener('online',wake)
  clearDragOnline();root.classList.remove('ffLive','ffLiveModern');css.remove();badge.remove();exit.remove();$('#ffLiveResult')?.remove();$('#ffLiveConfirm')?.remove()
  replaced.forEach(([old,b])=>b.replaceWith(old));added.forEach(b=>b.remove());controls.bar.classList.remove('ffLiveSpellBar');controls.audio.classList.remove('ffLiveAudio')
  power.onclick=oldPower;power.disabled=oldDisabled;$('#clock').className=oldClock;queue.style.display=oldQueue
  cv.onpointerdown=previous.canvas;routes.forEach((r,i)=>{r.onclick=previous.routes[i];r.disabled=false})
  goHome=previous.goHome;active=false;over=false;frozen=false;sandbox=false;drafting=false;sprint=false;aim=false
  window.ffLivePlaying=false;presentation.end();controls.bar.style.display=oldBar
  previous.goHome();if(returnToLobby)onExit(next)
 }
 goHome=()=>{if(!stopped)void surrender();else previous.goHome()}
 async function surrender(confirmed=false){
  if(locked)return
  if(state.state==='finished'||state.state==='idle'){finish(state);return}
  if(!confirmed){
   if($('#ffLiveConfirm'))return
   const c=document.createElement('div');c.id='ffLiveConfirm';c.setAttribute('role','dialog');c.textContent='Opgeven? Je team verliest het duel.'
   const yes=document.createElement('button');yes.textContent='Ja, opgeven';yes.onclick=()=>{c.remove();void surrender(true)}
   const no=document.createElement('button');no.textContent='Verder spelen';no.onclick=()=>c.remove()
   c.append(yes,no);$('#arena').append(c);return
  }
  locked=true;requestId++;clearTimeout(pollId);redraw()
  try{finish(await client.request('queue','DELETE'))}
  catch(e){message=e.message;locked=false;redraw();schedule()}
 }
 exit.onclick=()=>surrender()
 function laneAtX(x){const r=cv.getBoundingClientRect();return Math.max(0,Math.min(2,Math.floor((x-r.left)/r.width*3)))}
 function inside(x,y){const r=cv.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
 function choose(i){if(locked||state.state!=='playing'||!Number.isInteger(state.hand?.[i]))return;chosen=i;selected=i;action='deploy';message='';redraw()}
 function renderHand(){
  const key=state.hand.join(',')
  if(deckKey===key)return
  deckKey=key;chosen=Math.min(chosen,state.hand.length-1)
  hand()
  ;[...$('#hand').children].forEach((b,i)=>{
   const id=state.hand[i];b.dataset.hero=id;b.setAttribute('aria-label',stats[id][0]+', '+stats[id][1]+' mana')
   let dragged=false
   b.onclick=()=>{if(dragged){dragged=false;return}choose(i)}
   b.onpointerdown=e=>{
    if(locked||state.state!=='playing'||e.button!==0||!e.isPrimary)return
    choose(i);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};dragged=false;b.setPointerCapture?.(e.pointerId)
   }
   b.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
    dragged=drag.moved=true;highlight=inside(e.clientX,e.clientY)?laneAtX(e.clientX):-1
    if(ghost){ghost.src=heroArt(id).src;ghost.hidden=false;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
   }
   b.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const drop=drag.moved&&inside(e.clientX,e.clientY),lane=laneAtX(e.clientX);clearDragOnline();if(drop)void deploy(lane)
   }
   b.onpointercancel=b.onlostpointercapture=clearDragOnline
  })
 }
 function since(){return Math.max(0,(performance.now()-sampleTime)/1000)}
 function tip(){
  if(action==='rune')return 'Kies een vijandelijk pad'
  if(action==='spell')return 'Kies een pad voor je toverkaart'
  if(owners.every(o=>o===0))return 'Alle kristallen van jou · breek de toren'
  if(owners.every(o=>o===1))return 'Rood heeft alle kristallen · je toren is open'
  const h=stats[state.hand[chosen]]
  return h[0]+(state.enhanced?.[chosen]?' ★ +35% leven':'')+' · '+['Sterk tegen schutters','Sterk tegen wachters','Sterk tegen snelle helden'][h[6]]+' · Kies een pad'
 }
 function redraw(){
  if(stopped)return
  const playing=state.state==='playing',remaining=playing?Math.max(0,Math.ceil((state.until-state.serverTime)/1000-since())):0
  const countdown=Math.max(0,Math.ceil((state.started-state.serverTime)/1000-since()))
  $('#time').textContent=countdown?'Start '+countdown:Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
  $('#clock').className=modern&&elapsed>=60?'boost':''
  $('#points').textContent=elapsed>=60?'2× mana':''
  $('#pool').textContent=Math.floor(mana[0])
  ;[...$('#meter').children].forEach((e,i)=>{e.style.background=i<mana[0]?'linear-gradient(#ec99ff,#ac29ef)':'';e.style.opacity=i>=Math.floor(mana[0])&&i<mana[0]?'.45':'1'})
  ;[...$('#marks').children].forEach((e,i)=>e.style.background=colors[state.owners[i]])
  renderHand();queue.style.display=''
  const available=playing&&!locked&&remaining>0&&!countdown
  ;[...$('#hand').children].forEach((b,i)=>{
   b.classList.toggle('on',i===chosen&&action==='deploy');b.classList.toggle('enhanced',!!state.enhanced?.[i]);b.classList.toggle('dim',stats[state.hand[i]][1]>mana[0]);b.setAttribute('aria-pressed',String(i===chosen&&action==='deploy'));b.disabled=!available&&!pending
   const lv=b.querySelector('sup');if(lv)lv.textContent='Lv '+(state.handLevels?.[i]||1)
  })
  routes.forEach(r=>r.disabled=!available)
  if(modern){
   power.style.setProperty('--fill',charge+'%');power.className=charge>=100?'ready':'';power.textContent=action==='rune'?'Annuleer':charge<100?'Kracht '+Math.floor(charge)+'%':['Bliksem','Meteoor','IJsgolf'][stats[state.hand[chosen]][6]];power.disabled=!available||charge<100
   spells.forEach((b,i)=>{const wait=Math.max(0,state.cool[i]-since()*1000);b.textContent=['💚 Regen','🌿 Doornwal','⛲ Bron'][i]+' '+(wait>0?Math.ceil(wait/1000)+'s':[3,3,4][i]);b.style.opacity=wait>0||mana[0]<[3,3,4][i]?.5:1;b.style.outline=action==='spell'&&spell===i?'3px solid #ffdf89':'';b.disabled=!available||wait>0})
   call.hidden=!state.canCall;call.disabled=!available;reactions.forEach(b=>b.disabled=!available)
  }
  badge.textContent=(state.size===4?'ONLINE · 2 tegen 2':'ONLINE · 1 tegen 1')+(state.extra?' · extra':'')
  exit.textContent=playing?'Opgeven':'Terug'
  if(!playing||message||action!=='deploy'||elapsed>=callUntil)$('#ffCall').hidden=true
  $('#hint').textContent=message||(countdown?'Bereid je voor…':locked&&pending===null?'Zet versturen…':!playing?'Duel afgelopen':remaining===0?'Uitslag ophalen…':tip())
  if(!playing&&!$('#ffLiveResult')){
   $('#ffLiveConfirm')?.remove()
   const outcome=state.hp===0||state.enemy===0?Math.sign(state.hp-state.enemy):Math.sign(state.crowns[0]-state.crowns[1])||Math.sign(state.hp-state.enemy)
   presentation.result(outcome,state,()=>finish(state),()=>finish(state,false))
  }
 }
 let opening=true,started=false,pending=null
 // Placement preview is purely visual. A rejected request never consumes mana or rotates cards.
 function preview(data){
  if(data.kind||!modern)return
  const i=state.hand.indexOf(data.hero),h=stats[data.hero],lv=state.handLevels?.[i]||1
  const max=Math.round(Math.round(h[2]*heroMul(lv))*(state.enhanced?.[i]?1.35:1))
  pending={uid:-1,id:data.hero,l:data.lane,side:0,mine:true,lv,gear:state.custom?realm.up?.lv?.[data.hero]||1:1,
   x:264,prev:264,h:max,max,age:0,walk:true,ice:0,hit:0,cd:.25,struck:-100,star:!!state.enhanced?.[i],hits:0,power:1}
  units.push(pending)
 }
 function discard(){if(pending){units=units.filter(u=>u!==pending);pending=null}}
 function reconcile(u,old){
  const confirmed=old.get(u.uid)
  const prior=confirmed||(pending&&u.mine&&u.id===pending.id&&u.l===pending.l?pending:null)
  const x=prior?.x??u.x,age=Math.max(u.age,prior?.age||0)
  return {...u,age,prev:x,x,serverX:u.x,serverAge:u.age,serverWalk:u.walk,
   struck:confirmed&&confirmed.hits===u.hits?confirmed.struck:u.hits?age:u.struck,
   power:u.power||1,hits:u.hits||0}
 }
 function walkFrame(t,dt,playing){
  const horizon=Math.min(t,modern?2.3:3.6)
  for(const u of units){
   u.hit=Math.max(0,u.hit-dt);u.ice=Math.max(0,u.ice-dt)
   if(!playing)continue
   if(u===pending){
    u.age+=dt;continue
   }
   u.age=Math.max(u.age+dt,u.serverAge+horizon)
   const dir=u.side?-1:1,range=stats[u.id][5]
   const speed=u.serverWalk?(Math.abs(u.vx)||(u.serverAge===0?stats[u.id][4]:0)):0
   let target=dir*u.serverX+speed*horizon
   if(speed){
    target=Math.min(target,dir*(u.side?210:1326)-Math.min(range,155))
    for(const tower of state.towers){
     if(tower.side===u.side||tower.l!==u.l||tower.h<=0||tower.kind==='well'||dir*(tower.x-u.serverX)<0)continue
     target=Math.min(target,dir*tower.x-Math.max(70,Math.min(range,150)))
    }
    for(const v of units){
     if(v===pending||v===u||v.l!==u.l)continue
     const ahead=dir*(v.serverX-u.serverX)
     if(ahead<0||ahead===0&&v.uid>u.uid)continue
     target=Math.min(target,dir*v.x-(v.side===u.side?72:range))
    }
    target=Math.max(dir*u.serverX,target)
   }
   // Steer continuously to the authoritative path. No pause on each snapshot.
   const delta=target-dir*u.x,step=Math.min(Math.max(0,delta),speed*dt)
   const change=step+(delta-step)*(1-Math.exp(-dt*13))
   u.walk=!!speed&&change>.01
   u.x+=dir*change
  }
 }
 function accept(next){
  if(stopped)return
  if(next.state==='idle'||!next.live||!Array.isArray(next.units)||!Array.isArray(next.hand)||!next.owners||next.match!==state.match){finish(next);return}
  sampleTime=performance.now();state=next;message=''
  level=state.arena||0;matchDuration=state.extra?120:90;elapsed=Math.max(0,(state.serverTime-state.started)/1000)
  deck=[...state.hand,state.next];selected=chosen;hp=[state.hp,state.enemy];mana=[state.mana,0];owners=state.owners.slice();charge=state.charge||0
  if(opening&&state.state==='playing'&&state.started>state.serverTime&&motion)presentation.intro()
  opening=false
  if(!started&&state.serverTime>=state.started){
   started=true;$('#ffOnlineIntro')?.remove()
   if(state.state==='playing'&&elapsed<3)presentation.start()
  }
  presentation.state(state)
  const old=new Map(units.map(u=>[u.uid,u]))
  units=state.units.map(u=>reconcile(u,old));pending=null
  for(const f of state.effects.filter(f=>!f.eid||f.eid>lastEffect).slice(-12)){
   fx.push({...f,y:ys[f.l],col:f.color||colors[f.side],t:.42});presentation.effect(f)
  }
  lastEffect=Math.max(lastEffect,...state.effects.map(f=>f.eid||0));fx=fx.slice(-40)
  for(const e of (state.events||[]).filter(e=>e.eid>lastEvent))presentation.event(e)
  lastEvent=Math.max(lastEvent,...(state.events||[]).map(e=>e.eid));casts=(state.casts||[]).map(m=>({...m,targets:[],seed:0}))
  redraw()
 }
 let nextRedraw=0
 function animate(now){
  if(stopped)return
  const t=since(),dt=Math.max(0,Math.min(.1,(now-lastFrame)/1000)),playing=state.state==='playing';lastFrame=now
  walkFrame(t,dt,playing)
  fx=fx.filter(f=>(f.t-=dt)>0);casts=casts.filter(m=>(m.t+=dt)<1.85);sparks=sparks.filter(p=>(p.t+=dt)<.72);presentation.frame(dt)
  if(playing){elapsed=Math.max(0,Math.min(matchDuration,(state.serverTime-state.started)/1000+t));if(state.started<=state.serverTime+t*1000)$('#ffOnlineIntro')?.remove();if(modern&&state.serverTime>=state.started){mana[0]=Math.min(10,state.mana+(.79*(elapsed>=60?2:1)*(elapsed>=70&&state.hp<state.enemy?1.45:1)+.35*state.towers.filter(v=>!v.side&&v.kind==='well'&&v.h>0).length)*Math.min(t,2));charge=Math.min(100,state.charge+3.4*Math.min(t,2))}}
  mix=1
  if(now-nextRedraw>=200){nextRedraw=now;redraw()}
  animation=requestAnimationFrame(animate)
 }
 function schedule(delay=modern?1300:4000){
  clearTimeout(pollId)
  if(stopped||state.state!=='playing'||document.hidden||window.ffBackground)return
  pollId=setTimeout(async()=>{
   if(stopped)return
   if(locked||document.hidden||window.ffBackground){schedule();return}
   const id=++requestId;let retry
   try{const next=await client.request('duel');if(!stopped&&id===requestId)accept(next)}
   catch(e){if(!stopped&&id===requestId){message=e.message+' · opnieuw verbinden…';redraw();retry=4000}}
   finally{if(!stopped&&id===requestId)schedule(retry)}
  },delay)
 }
 function wake(){if(!locked)schedule(0)}
 document.addEventListener('visibilitychange',wake);window.addEventListener('ffforeground',wake);window.addEventListener('online',wake)
 async function sendMove(data){
  if(stopped||locked||state.state!=='playing'||state.started>state.serverTime+since()*1000)return
  locked=true;requestId++;clearTimeout(pollId);message='';preview(data);redraw();let retry
  try{accept(await client.request('move','POST',{match:state.match,seq:state.seq+1,...data}));action='deploy'}
  catch(e){discard();message=e.message;retry=e.status===429?5000:e.status===400?1300:350}
  finally{locked=false;redraw();schedule(retry)}
 }
 async function deploy(lane){
  if(stopped||locked||state.state!=='playing'||state.started>state.serverTime+since()*1000)return
  if(action==='spell')return sendMove({kind:'spell',spell,lane})
  const hero=state.hand[chosen]
  if(action==='rune')return sendMove({kind:'rune',hero,lane})
  if(stats[hero][1]>mana[0]){message='Nog niet genoeg mana.';redraw();return}
  return sendMove({hero,lane})
 }
 cv.onpointerdown=e=>{if(e.isPrimary!==false)void deploy(laneAtX(e.clientX))}
 routes.forEach((r,l)=>r.onclick=()=>deploy(l))
 // Never call local reset/launch/spawn/update (AI, campaign, rewards and local saves).
 active=false;over=true;frozen=false;sandbox=true;drafting=false;sprint=false;stage=-1;drill=null;festivalMode=-1
 level=0;elapsed=0;matchDuration=90;highlight=-1;units=[];fx=[];casts=[];sparks=[];presentation.begin()
 $('#ffCall').hidden=true
 root.classList.add('ffLive');if(modern)root.classList.add('ffLiveModern');home.hidden=true;window.ffLivePlaying=true
 if(dlg.open)dlg.close()
 accept(initial);animation=requestAnimationFrame(animate);schedule()
}
