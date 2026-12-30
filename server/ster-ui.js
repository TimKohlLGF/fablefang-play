const sterHero=id=>id<=12?id-1:id===15?46:-1
const sterImages=new Map()
function sterIcon(id){
 if(sterHero(id)>=0)return heroArt(sterHero(id)).src
 if(!sterImages.has(id)){
  const motif={
   13:'<ellipse rx="25" ry="17" fill="#cfa77e"/><circle cx="-13" cy="-14" r="13" fill="#f3b49b"/><circle cx="13" cy="-14" r="13" fill="#f3b49b"/><path d="M-19 -5Q0 -30 19 -5L0 22Z" fill="#eed5ae"/><path d="M0 -16Q-24 -35 5 -34L17 -27Z" fill="#85db55"/>',
   14:'<path d="M0 -5Q-40 -46 -32 -6L-19 2Q-34 34 -4 17L0 4Q17 40 27 16L19 2Q44 -36 21 -26Z" fill="#b68afe"/><ellipse rx="8" ry="21" fill="#5be0ff"/>',
   16:'<path d="M-30 20L-12 -21L-9 13ZM-4 32L17 -29L19 12ZM19 19L34 -11L33 13Z" fill="#ffb448"/>',
   17:'<circle r="26" fill="#389eee" stroke="#90faff" stroke-width="8"/><path d="M0 -24V24M-21 -12L21 12M-21 12L21 -12" stroke="white" stroke-width="6"/>',
   18:'<path d="M0 -33Q-47 20 0 28Q47 20 0 -33" fill="#60ffab"/><path d="M-15 6H15M0 -9V21" stroke="#fff" stroke-width="8"/>',
   19:'<path d="M-29 -17L1 -14L13 -33L15 -11L33 -1L8 4L-24 30L-10 5Z" fill="#ffca54"/>',
   20:'<path d="M-32 -9H10C27 -9 18 -33 4 -21M-25 3H20Q36 5 25 15M-12 15H4Q22 23 0 29" fill="none" stroke="#89ffff" stroke-width="7"/>',
   21:'<path d="M-29 26L-25 -22L-11 0L0 -32L12 0L23 -22L30 26Z" fill="#77c441"/><path d="M-32 10L32 3L30 17L-28 25Z" fill="#e69a54"/>',
   22:'<path d="M-27 21L-15 -28L0 -11L15 -28L27 21Z" fill="#7fa8ed"/><circle r="12" fill="#96ffff"/>',
   23:'<path d="M-24 21L22 -22M-23 -20Q19 -21 20 24L-23 -20M3 -24L26 -28L23 -4" fill="none" stroke="#ffc747" stroke-width="7"/>',
   24:'<circle cy="-11" r="17" fill="#acfc6f"/><path d="M-32 -9L32 -3L19 22L-20 25Z" fill="#d28647"/><path d="M-32 11L31 4" stroke="#ffca6c" stroke-width="9"/>',
   25:'<ellipse cy="15" rx="33" ry="12" fill="#6ba6ba"/><path d="M-28 0Q-5 -19 0 18Q5 -19 28 0M0 14V-30" fill="none" stroke="#52f3ff" stroke-width="9"/>'
  }[id]
  const im=new Image()
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="-50 -50 100 100"><g stroke="#14203b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+motif+(id<15?'<path d="M-6 0H-5M6 0H5" stroke-width="6"/>':'')+'</g></svg>')
  sterImages.set(id,im)
 }
 return sterImages.get(id).src
}
function sterPlay(client,initial,exit){
 if(document.getElementById('sterHost'))return
 const S=Ster,board=S.boards[initial.arena],C=S.cards,online=!!client,s=initial.side||0,clone=v=>JSON.parse(JSON.stringify(v))
 const host=document.createElement('div')
 host.id='sterHost';host.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#061126;display:flex;justify-content:center;touch-action:none'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 *{box-sizing:border-box;font-family:system-ui;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
 section{background:linear-gradient(180deg,#24476b,#101f39 34%,#0b1930);width:min(100%,60dvh,620px);height:100%;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);display:flex;flex-direction:column;color:white;text-align:center;position:relative}
 header,nav,#hand,#energy{display:flex;align-items:center;gap:4px;padding:3px 5px}
 button{background:linear-gradient(#335c83,#142944);border:1.5px solid #7998b9;color:white;font-size:clamp(10px,2.9vw,15px);border-radius:11px;font-weight:800;min-height:44px;padding:0 6px;box-shadow:inset 0 -3px #0004,0 2px #030e20}
 button:active,button.on{color:#281c04;background:linear-gradient(#ffeb87,#ffb929);border-color:#fff6a5}
 header{justify-content:space-between;font-size:12px;font-weight:800}
 #audio{min-width:44px}#clock{font:bold 20px Georgia;color:#ffdd85}#score{font-size:15px;white-space:nowrap}#mode{font-size:10px;letter-spacing:1px}
 #field{width:100%;min-height:0;flex:1;position:relative}
 canvas{width:100%;height:100%;display:block}
 #msg{height:22px;line-height:20px;font-size:clamp(10px,2.6vw,14px);background:#071529;color:#ffecbc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 nav button{flex:1;padding:1px;min-width:0}nav{background:#122745}
 #hand{height:clamp(79px,13dvh,142px);padding:4px 7px;gap:5px}
 #hand button{flex:1;position:relative;min-width:0;height:100%;padding:0 0 4px;display:flex;flex-direction:column;align-items:center;justify-content:end;background:radial-gradient(#328fcc,#113765 70%);font-size:clamp(8px,2.15vw,13px);border:2px solid #70bdec;overflow:hidden}
 #hand button.on{border-color:#ffe47c;box-shadow:0 0 9px #ffcf52;transform:translateY(-3px);color:#fff1b1}
 #hand img{width:96%;height:72%;object-fit:contain;pointer-events:none}
 #hand b{position:absolute;background:linear-gradient(#d37afa,#6711bb);border:1.5px solid white;color:white;width:21px;height:21px;border-radius:50%;line-height:18px;top:2px;left:2px;font-size:12px}
 #hand small{position:absolute;top:1px;right:3px;color:#ffe8b1}
 #hand button.dim img{opacity:.55}aside{width:14%;font-size:9px;color:#c3d6e8}aside img{height:auto!important}
 #energy{padding:4px 10px 7px;font-size:12px}#mana{flex:1;background:#050919;border-radius:7px;overflow:hidden;border:1px solid #a48ad4}
 #bar{height:12px;background:linear-gradient(#f797ff,#9d24fa);transform-origin:left}
 #modal{position:absolute;inset:0;background:#021126aa;display:flex;align-items:center;justify-content:center;z-index:3}
 #modal[hidden]{display:none}article{width:88%;padding:20px 14px;background:linear-gradient(#254971,#0b2039);border:3px solid #ffd36d;border-radius:22px;box-shadow:0 10px 40px #0009}
 article h2{color:#ffdc81;font:700 24px Georgia;margin:6px}article p{font-size:14px;line-height:1.5;white-space:pre-line}article button{width:94%;margin:5px}
 </style><section>
 <header><span id="mode"></span><span id="score"></span><span id="clock"></span><button id="audio" aria-label="Geluid">♫</button><button id="quit"></button></header>
 <div id="field"><canvas width="720" height="1200" aria-label="Sterfang arena"></canvas></div>
 <div id="msg" role="status"></div>
 <nav><button id="leaf">Recht</button><button id="depth">Voor</button><button>Links</button><button>Midden</button><button>Rechts</button></nav>
 <div id="hand"></div><div id="energy"><b id="num"></b><div id="mana"><div id="bar"></div></div><b id="flow"></b></div>
 <div id="modal" hidden><article></article></div></section>`
 dlg.close();document.body.append(host);window.ffLivePlaying=true;window.ffSterActive=true
 const $s=q=>root.querySelector(q),cv=$s('canvas'),ctx=cv.getContext('2d'),modal=$s('#modal')
 let g=initial,chosen=0,leaf=false,depth=0,hover=null,drag=null,stopped=false,paused=false,done=false,busy=false,frame,poll,key='',message='',msgEnd=0,last=performance.now(),sample=last,base=g.sim,preview,checkpoint,elapsed=g.sim,fxNumber=0,moving=false,request=0,finishing=false,predictedEnd=false
 const me=()=>g.players[s],card=()=>C[me().deck[chosen]],now=()=>performance.now()
 const x=v=>v*40,y=v=>(30-S.rel(s,v))*40
 const colors=['#46ceff','#ff685d'],color=i=>colors[i===s?0:1]
 function say(t){message=t;msgEnd=now()+2300}
 function popup(title,body,items){
  modal.hidden=false
  const a=$s('article');a.replaceChildren()
  for(const [tag,text] of [['h2',title],['p',body]]){const el=document.createElement(tag);el.textContent=text;a.append(el)}
  items.forEach(([text,fn],i)=>{const b=document.createElement('button');b.textContent=text;if(!i)b.className='on';b.onclick=fn;a.append(b)})
 }
 function close(){
  stopped=true;clearTimeout(poll);cancelAnimationFrame(frame);host.remove();window.ffLivePlaying=false;window.ffSterActive=false
  window.removeEventListener('ffbackground',wake);document.removeEventListener('visibilitychange',wake);window.removeEventListener('ffforeground',wake)
  exit()
 }
 function result(){
  if(done)return
  done=true;clearTimeout(poll);paint()
  if(!g.practice&&g.tick>=1200&&!g.custom){
   try{
    const tally=JSON.parse(localStorage.getItem('ster.mastery')||'{}')
    const tag=online?g.match:String(Date.now())
    if(tally.last!==tag){
     for(const id of me().deck)tally[id]=(tally[id]||0)+1
     tally.last=tag;localStorage.setItem('ster.mastery',JSON.stringify(tally))
    }
   }catch{}
  }
  const a=g.crowns[s],b=g.crowns[1-s],p=me(),total=p.damage
  const level=board.index!==undefined
  const report=level?window.ffStarRoute.settle(g,s,online):''
  const buttons=[[level?'Terug naar wereldkaart':'Terug naar Sterfang',close]]
  if(level&&a>b&&!online&&!g.practice&&board.index<35)buttons.unshift(['Volgend hoofdstuk',()=>{close();window.ffStarRoute.open(board.index+1)}])
  if(online&&checkpoint)buttons.push(['Oefen deze situatie offline',()=>{
   const saved=clone(checkpoint)
   const opponent=S.make(S.decks[1].order,S.decks[1].order).players[0]
   saved.players[1-s]=opponent;saved.practice=true;saved.state='playing'
   close();sterPlay(null,saved,exit)
  }])
  if(!online&&checkpoint)buttons.push(['Laatste zet oefenen',undo])
  popup(a===b?'Gelijkspel':a>b?'Gewonnen':'Verloren',report+a+' – '+b+' zegels\nSchade links / Hart / rechts\n'+total.join('  ·  ')+'\nVerloren mana: '+(p.loss/56).toFixed(1),buttons)
 }
 function undo(){
  g=clone(checkpoint);g.practice=true;done=false;paused=false;modal.hidden=true;key='';last=now();elapsed=g.sim;checkpoint=null;cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)
 }
 function pause(){
  if(done)return
  paused=!online
  const items=[['Verder spelen',()=>{last=now();paused=false;modal.hidden=true}]]
  if(!online&&checkpoint)items.push(['Vorige zet oefenen',undo])
  items.push([online?'Ja, opgeven':'Oefening stoppen',async()=>{
   if(online){if(finishing)return;finishing=true;request++;clearTimeout(poll);try{await client.request('queue','DELETE')}catch(e){finishing=moving=busy=false;modal.hidden=true;say(e.message);sync();return}}
   close()
  }])
  popup(online?'Duel opgeven?':'Gepauzeerd',online?'Het duel loopt door. Opgeven telt als verlies.':card().name+' · '+card().effect,items)
 }
 $s('#mode').textContent=board.index===undefined?(online?'ONLINE':'OEFENEN'):(online?'DUEL ':'')+(board.vault?'GEHEIM '+(board.region+1):'HFD '+(board.index+1))
 $s('#quit').textContent=online?'Opgeven':'Pauze';$s('#quit').onclick=pause
 $s('#audio').onclick=()=>{window.ffOnlinePresentation.controls().audio.click();$s('#audio').textContent=window.ffMuted?.()?'×':'♫'}
 function wake(){
  if(stopped||done)return
  if(!online&&(window.ffBackground||document.hidden)&&!paused)pause()
  if(online&&!window.ffBackground&&!document.hidden&&!busy)sync()
 }
 window.addEventListener('ffbackground',wake);document.addEventListener('visibilitychange',wake);window.addEventListener('ffforeground',wake)
 async function sync(move){
  if(stopped||done||finishing||moving||busy&&!move||document.hidden||window.ffBackground)return
  const serial=++request,sent=now()
  moving=!!move;busy=true;clearTimeout(poll);let retry=1500
  try{
   const next=await client.request(move?'move':'duel',move?'POST':'GET',move)
   if(stopped||serial!==request)return
   if(next.match!==g.match||next.liveVersion!==3){close();return}
   g=next;predictedEnd=false;base=g.sim;sample=now()-Math.min(300,(now()-sent)/2)
   if(g.state==='finished')result()
  }catch(e){if(serial===request){say(e.message+(move?'':' · Herverbinden…'));if(e.status===429)retry=5000}}
  finally{
   if(serial!==request)return
   moving=false;busy=false;preview=null
   if(!done&&!stopped)poll=setTimeout(()=>sync(),retry)
  }
 }
 function send(v){
  if(!v||paused||done||!modal.hidden)return
  if(g.tick<0)return say('Wacht op de start')
  if(online&&predictedEnd)return say('Uitslag ophalen…')
  if(busy&&moving)return say('Zet onderweg…')
  const d={...v,match:g.match,id:card().id,seq:me().seq+1,leaf}
  const before=clone(g)
  const err=S.place(online?before:g,s,d)
  if(err)return say(err.error)
  if(online){checkpoint=clone(g);preview=d;sync(d)}
  else checkpoint=before
  msgEnd=0
 }
 const point=e=>{
  const r=cv.getBoundingClientRect(),a=18*(e.clientX-r.left)/r.width,b=30*(r.bottom-e.clientY)/r.height
  if(a<0||a>18||b<0||b>30)return null
  return {x:Math.min(17,Math.max(1,Math.round(a))),y:S.rel(s,Math.round(b)),path:S.lane(a)}
 }
 function down(e,i){
  if(!e.isPrimary||drag)return
  chosen=i;msgEnd=0;drag=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);hover=point(e)
 }
 function wire(b,i){
  b.onpointerdown=e=>down(e,i??chosen)
  b.onpointermove=e=>{if(drag===e.pointerId)hover=point(e)}
  b.onpointerup=e=>{if(drag===e.pointerId){const v=point(e);drag=null;hover=null;if(v)send(v)}}
  b.onpointercancel=b.onlostpointercapture=()=>{drag=null;hover=null}
 }
 wire(cv)
 $s('#depth').onclick=()=>{depth=(depth+1)%3;$s('#depth').textContent=['Voor','Middenin','Achter'][depth]}
 $s('#leaf').onclick=()=>{leaf=!leaf;$s('#leaf').textContent=leaf?'Blad':'Recht';$s('#leaf').classList.toggle('on',leaf);say(leaf?'Grondtroepen nemen het blad in het midden':'Rechte oversteek')}
 root.querySelectorAll('nav button').forEach((b,i)=>{if(i>1)b.onclick=()=>send({x:3+(i-2)*6,y:S.rel(s,[13,9,4][depth])})})
 function hud(){
  const p=me(),k=p.deck.join(',')
  if(k!==key){
   key=k;const strip=$s('#hand');strip.replaceChildren()
   p.deck.slice(0,5).forEach((id,i)=>{
    const b=document.createElement(i===4?'aside':'button'),im=new Image()
    im.src=sterIcon(id);im.alt='';b.append(im)
    if(i===4)b.append('Volgende')
    else{
     const cost=document.createElement('b');cost.textContent=C[id].cost;b.append(cost,C[id].name.replace('Vonkenregen','Vonken'));b.dataset.id=id
     const cap=document.createElement('small');cap.textContent=({G:'◆',L:'↟',B:'▦',S:'✦'})[C[id].type];b.append(cap)
     b.setAttribute('aria-label',C[id].name+' · '+C[id].cost+' mana');wire(b,i)
    }
    strip.append(b)
   })
  }
  root.querySelectorAll('#hand button').forEach((b,i)=>{b.classList.toggle('on',i===chosen);b.classList.toggle('dim',p.m<C[p.deck[i]].cost*56)})
  const seconds=Math.max(0,Math.ceil(((g.extra?4800:3600)-Math.max(0,g.tick))/20)),period=board.period
  const label=(q,v)=>{const el=$s(q);if(el.textContent!==v)el.textContent=v}
  label('#clock',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
  label('#score','◆ '+g.crowns[s]+' – '+g.crowns[1-s]+' ●')
  label('#num',Math.floor(p.m/56)+' / 10');$s('#bar').style.transform='scaleX('+p.m/560+')'
  label('#flow',(g.extra?'×2  ':'')+(S.tide(g)===3?'◀ ':'▶ ')+Math.ceil((period-Math.max(0,g.tick)%period)/20)+'s')
  label('#msg',now()<msgEnd?message:card().name+' · '+card().role+' · '+(card().type==='S'?'Richt op een vak':'Tik of sleep'))
 }
 const terrain=document.createElement('canvas');terrain.width=720;terrain.height=1200
 const land=terrain.getContext('2d')
 land.save();land.translate(0,1200);land.rotate(-Math.PI/2);land.drawImage(bg[board.skin],0,0,1200,720);land.restore()
 function line(c,x1,y1,x2,y2,stroke,w){
  c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 function box(c,a,b,w,h,r,fill,edge){
  c.fillStyle=fill;c.beginPath();c.roundRect(a,b,w,h,r);c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=3;c.stroke()}
 }
 const river=land.createLinearGradient(0,557,0,643)
 river.addColorStop(0,'#83ede0');river.addColorStop(.32,'#138cc6');river.addColorStop(.6,'#1468b0');river.addColorStop(1,'#6be1d8')
 for(const v of [3,9,15]){
  const a=x(v)
  line(land,a,120,a,1080,'#633b2188',87)
  line(land,a,120,a,1080,'#dfa258',79)
  for(let k=0;k<40;k++)for(let j=0;j<2;j++)box(land,a-37+j*38,120+k*24,36,22,4,['#ffdb91','#f8ca77','#ffd88a'][(k+j)%3])
 }
 for(const v of [440,760]){line(land,120,v,600,v,'#a9744199',28);line(land,120,v,600,v,'#f7cf80',22)}
 if(board.skin===1){land.fillStyle='#c1edff4f';land.fillRect(0,0,720,1200)}
 if(board.skin===3||board.night){land.fillStyle='#200d5880';land.fillRect(0,0,720,1200)}
 land.fillStyle=river;land.fillRect(0,555,720,90)
 for(const v of [3,9,15]){
  const a=x(v)
  box(land,a-49,540,98,120,7,'#672f24','#412621')
  for(let i=0;i<8;i++)box(land,a-44,542+15*i,88,12,3,i%2?'#e09545':'#f1b556')
  for(const z of [-48,38])box(land,a+z,535,10,130,4,'#ffce78','#8a4523')
 }
 function text(v,a,b,size,fill='#fff'){
  ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.strokeStyle='#08152d';ctx.lineWidth=Math.max(3,size/5);ctx.lineJoin='round';ctx.strokeText(v,a,b);ctx.fillStyle=fill;ctx.fillText(v,a,b)
 }
 function circle(a,b,r,fill,stroke){
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=4;ctx.stroke()}
 }
 function sprite(id,a,b,w,poseId=0,flip=false){
  ctx.save();ctx.translate(a,b);if(flip)ctx.scale(-1,1)
  if(sterHero(id)>=0)pose(ctx,sterHero(id),poseId,-w/2,-w/2,w)
  else{
   sterIcon(id);const im=sterImages.get(id)
   if(im.complete&&im.naturalWidth)ctx.drawImage(im,-w/2,-w/2,w,w)
  }
  ctx.restore()
 }
 function paint(){
  hud()
  const t=g.tick,T=motion?t:0
  ctx.drawImage(terrain,0,0)
  for(let k=0;k<26;k++){
   const a=(k*137+T*1.6+720)%720,b=565+(k*31)%68
   if(Math.abs(a%240-120)>69)line(ctx,a,b,a+14,b,'#ceffff8a',3)
  }
  const left=S.tide(g)===3,period=board.period
  const arrow=left?'◀':'▶',soon=period-t%period<=100
  for(let i=0;i<3;i++)text(arrow,360+(left?-1:1)*(67+i*29),600,30,soon&&T%10<5?'#ff8b67':'#ffed87')
  const hue=['#65ba35','#529ad3','#c63b19','#935ad2','#c48733','#3652c2'][board.world]||'#206339'
  circle(360,600,34,hue,'#fff6b8');text(['❧','❄','✹','☾','≈','✦'][board.world]||'❧',360,599,44,'#fff9c6')
  if(board.boss||board.vault)text('♛',360,179,38,'#ffe075')
  if(hover){
   const a=x(hover.x),b=y(hover.y),c=card()
   if(c.type==='S')circle(a,b,c.r*40,'#ffce5344','#fff4ba')
   else{
    ctx.fillStyle='#ff25383d';ctx.fillRect(0,0,720,660)
    for(let i=1;i<=17;i++)for(let j=1;j<=13;j++)ctx.fillRect(i*40-2,1200-j*40-2,5,5)
    const p=x(hover.path)
    const predicted=S.tide({...g,tick:g.tick+12+Math.ceil(Math.hypot(hover.x-hover.path,14-S.rel(s,hover.y))*20/(c.speed||1))})
    ctx.setLineDash([12,10]);line(ctx,a,b,p,640,'#ffffff',5);line(ctx,p,640,leaf&&p===360&&c.type==='G'?x(predicted):p,560,'#fff9b2',6);ctx.setLineDash([])
    const ok=S.rel(s,hover.y)>=1&&S.rel(s,hover.y)<=13&&S.spots(g,c,hover.x,hover.y)
    circle(a,b,42,ok?'#2dff8866':'#ff332277',ok?'#adff92':'#ff6464')
   }
  }
  if(hover)for(const u of g.units)if(u.s!==s&&u.h&&u.r&&u.awake)circle(x(u.x),y(u.y),u.r*40,'#ff453010','#ffddd080')
  for(const a of g.casts)circle(x(a.x),y(a.y),C[a.id].r*40,'#ffffff33',color(a.s))
  for(const u of g.units){
   const a=x(u.x),b=y(u.y),own=u.s===s,col=color(u.s),fixed=u.type==='T'
   if(!u.h){text('✦',a,b,44,'#98734e');continue}
   ctx.save()
   if(u.hidden>t)ctx.globalAlpha=.4
   if(u.raft)circle(a,b,40,'#518905','#cafe68')
   ctx.fillStyle='#21152960';ctx.beginPath();ctx.ellipse(a,b+10,fixed?46:28,12,0,0,7);ctx.fill()
   if(fixed){
    const w=u.core?158:105
    if(!u.core){
     box(ctx,a-36,b-12,72,37,8,own?'#216199':'#992f2d','#ffe991')
     box(ctx,a-44,b-41,88,36,7,own?'#54acf6':'#f27757','#492b28')
     ctx.drawImage(art[own?19:20],a-43,b-63,86,86)
    }else ctx.drawImage(art[own?16:17],a-w/2,b-w*.64,w,w)
    if(u.core)text(u.awake?'✦':'z',a,b-12,32,u.awake?'#fff08c':'#d6ecff')
   }else{
    const w=u.id===13||u.id===14?51:u.type==='B'?100:u.max>800?102:81
    if(t<u.ready)ctx.globalAlpha=.54
    circle(a,b+4,w*.29,own?'#247fff33':'#ff325133',col)
    if(u.shield||u.freeze>t||u.rage>t)circle(a,b-14,w*.49,'#b1fdff44',u.freeze>t?'#c2fffe':u.shield?'#fff7b2':'#ff9023')
    const frame=u.freeze>t||!motion?0:u.aim&&u.aim-t<5?3:Math.floor(T/4)%3
    sprite(u.id,a,b-w*.25-(u.type==='L'?24:0)+Math.sin(T*.36+u.uid)*2,w,frame,!own)
   }
   const width=fixed?118:56,yy=b-(fixed?(u.core?104:76):u.type==='L'?85:64)
   box(ctx,a-width/2,yy,width,fixed?22:9,4,'#281d27','#10152e')
   box(ctx,a-width/2,yy,width*u.h/u.max,fixed?22:9,3,col)
   if(fixed)text((own?'◆ ':'● ')+u.h,a,yy+11,24)
   ctx.restore()
  }
  for(const f of g.fx){
   const age=t-f.t;if(age>15||age<0)continue
   ctx.save();ctx.globalAlpha=1-age/16
   if(f.kind==='shot'&&age<6)line(ctx,x(f.x),y(f.y),x(f.x2),y(f.y2),color(f.s),5)
   if(f.kind==='hit')text(f.value>0?'−'+f.value:'+'+(-f.value),x(f.x),y(f.y)-25-age*3,26,f.value>0?'#ffe486':'#79ff9e')
   if(f.kind==='cross')text(['+80','IJs','Vonk','Mist','Wind','Schild'][f.value],x(f.x),y(f.y)-age*3,27,'#f9ef81')
   if(f.kind==='spell'||f.kind==='shield')circle(x(f.x),y(f.y),f.kind==='shield'?44:C[f.value].r*40,'#ffe99266','#fff3ad')
   if(f.n>fxNumber&&age<4){
    if(f.kind==='shot')window.ffOnlinePresentation.effect({})
    if(f.kind==='spell')window.ffOnlinePresentation.event({type:'spell',spell:f.value===18?0:1})
   }
   fxNumber=Math.max(f.n,fxNumber);ctx.restore()
  }
  const ghost=hover||preview
  if(ghost){ctx.globalAlpha=.8;sprite(ghost.id||card().id,x(ghost.x),y(ghost.y)-27,95);ctx.globalAlpha=1}
  if(t<0||t<16||t>=3600&&t<3640){
   box(ctx,163,528,394,137,28,'#081a39df','#ffd576')
   text(t<0?Math.ceil(-t/20):t<16?'Vecht!':'Extra tijd · ×2',360,593,t<16?70:43,'#ffe48a')
  }
 }
 function loop(ts){
  if(stopped||done)return
  if(!paused&&!window.ffBackground&&!document.hidden){
   if(online&&!predictedEnd)predictedEnd=S.advance(g,base+Math.min(2800,ts-sample))
   else if(!online){
    elapsed+=Math.max(0,Math.min(250,ts-last))
    while(g.sim+50<=elapsed){
     if(S.advance(g,g.sim+50)){result();return}
     S.bot(g,1-s)
    }
   }
   paint()
  }
  last=ts;frame=requestAnimationFrame(loop)
 }
 if(g.state==='finished')result()
 else{frame=requestAnimationFrame(loop);if(online)poll=setTimeout(()=>sync(),1250)}
}
