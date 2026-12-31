// Classic offline arena: continuous world coordinates. l is only a crystal-zone key
// for campaign objectives, old tutorial and the legacy Cloudflare match protocol.
(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),enabled=()=>!drill&&!window.ffLivePlaying&&!window.ffLan
 const y=u=>enabled()&&Number.isFinite(u.y)?u.y:ys[u.l]??482
 const distance=(a,b)=>Math.hypot(a.x-b.x,y(a)-y(b))
 const zone=wy=>ys.reduce((best,n,i)=>Math.abs(n-wy)<Math.abs(ys[best]-wy)?i:best,0)
 const renderY=u=>enabled()?(u.prevY??y(u))*(1-mix)+y(u)*mix:y(u)
 const bounds={minX:205,maxX:1330,minY:145,maxY:820}
 const deployLimits={minX:235,maxX:725,minY:155,maxY:809}
 let pending=null,mark=null,lastInput=null,dialogue=null
 const point=e=>{const r=cv.getBoundingClientRect();return {x:1440-(e.clientY-r.top)*1290/r.height,y:482+((e.clientX-r.left)*900/r.width-450)/K}}
 const valid=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=deployLimits.minX&&p.x<=deployLimits.maxX&&p.y>=deployLimits.minY&&p.y<=deployLimits.maxY
 const center=l=>({x:768,y:ys[l],l})
 const keep=side=>({x:side===1?1330:262,y:482,l:1,keep:true,side})
 function push(a,source,amount){const dx=a.x-source.x,dy=y(a)-y(source),d=Math.hypot(dx,dy)||1;a.x=clamp(a.x+dx/d*amount,bounds.minX,bounds.maxX);a.y=clamp(y(a)+dy/d*amount,bounds.minY,bounds.maxY)}
 function stepUnit(u,dt){
  u.y=y(u);u.prevY=u.y;u.ice-=dt
  if(u.ice>0){u.walk=false;u.vx=u.vy=0;return}
  u.cd-=dt;u.hit-=dt
  const s=stats[u.id],enemy=1-u.side,range=Math.max(67,s[5]),reach=range+140
  const foes=units.filter(v=>v.h>0&&v.side===enemy).sort((a,b)=>distance(u,a)-distance(u,b))
  const structures=towers.filter(t=>t.h>0&&t.side===enemy).sort((a,b)=>distance(u,a)-distance(u,b))
  const crystals=ys.map((_,l)=>center(l)).filter(o=>owners[o.l]!==u.side).sort((a,b)=>distance(u,a)-distance(u,b))
  let target=foes[0],structure=structures[0],objective
  // Boss stages retain their original win condition rather than attacking an invulnerable keep.
  if(!u.side&&stage>=0&&stage%3===2&&bossUnit?.h>0)objective=bossUnit
  else if(towerOpen(u.side))objective=keep(enemy)
  else objective=crystals[0]||keep(enemy)
  let kind='point'
  if(target&&distance(u,target)<=reach){objective=target;kind='unit'}
  else if(structure&&distance(u,structure)<=Math.max(reach,195)){objective=structure;kind='structure'}
  else if(objective===bossUnit)kind='unit'
  else if(objective.keep)kind='keep'
  let dx=objective.x-u.x,dy=y(objective)-u.y,dist=Math.hypot(dx,dy),stop=kind==='point'?38:kind==='keep'?Math.max(range,105):range
  if(Math.abs(dy)>12)u.face=dy<0?-1:1
  else if(u.face===undefined)u.face=u.side?-1:1
  const moving=dist>stop+3&&!u.root
  let vx=0,vy=0
  if(moving){
   const speed=s[4]*(festivalMode===1&&!u.side?1.25:1)*(u.slow?.6:1),brake=clamp((dist-stop)/25,.22,1)
   vx=dx/Math.max(1,dist)*speed*brake;vy=dy/Math.max(1,dist)*speed*brake
   // Soft crowd separation, with no lane snapping. Allies flow around one another.
   for(const a of units){if(a===u||a.h<=0||a===objective)continue;const ax=u.x-a.x,ay=u.y-y(a),d=Math.hypot(ax,ay);if(d<68){const k=(68-d)/68*speed*.8;vx+=d>1?ax/d*k:0;vy+=d>1?ay/d*k:(u.id%2?1:-1)*k}}
  }
  const f=1-Math.exp(-dt*9);u.vx=(u.vx||0)+(vx-(u.vx||0))*f;u.vy=(u.vy||0)+(vy-(u.vy||0))*f
  if(!moving&&Math.hypot(u.vx,u.vy)<8)u.vx=u.vy=0
  u.walk=moving&&Math.hypot(u.vx,u.vy)>3
  u.x=clamp(u.x+u.vx*dt,bounds.minX,bounds.maxX);u.y=clamp(u.y+u.vy*dt,bounds.minY,bounds.maxY);u.l=zone(u.y)
  if(kind==='point'||dist>stop+10||u.cd>0)return
  u.cd=1;u.hits++;u.struck=u.age
  let dmg=Math.round(s[3]*u.power)
  if(kind==='unit'){
   const near=foes.filter(v=>distance(v,objective)<240)
   dmg=specialHit(u,objective,[objective,...near.filter(v=>v!==objective)],Math.round(dmg*(beats(u.id,objective.id)?1.65:1)))
   objective.h-=dmg;objective.hit=.19
  }else if(kind==='structure'){
   objective.h-=dmg
   if(objective.kind==='wall'){u.h-=6;u.hit=.2}
   if(objective.h<=0){burst(objective.x,y(objective),colors[u.side]);noise(.6,300,.8)
    if(objective.kind==='tower'){crowns[u.side]++;sfx.crown();if(!u.side)charge=Math.min(100,charge+35);announce((u.side?'Rood':'Blauw')+' verovert een kroon')}
   }
  }else if(towerOpen(u.side)){
   if(u.id===8&&u.hits%3===0)dmg*=2;lastSiege[enemy]=elapsed;dmg=Math.round(dmg*(mode==='siege'?1.4:.7));hp[enemy]=Math.max(0,hp[enemy]-dmg)
  }else return
  if(dmg>0){fx.push({attacker:u,id:u.id,x:u.x,y:u.y,to:objective.x,toY:y(objective),dmg,t:.42,col:s[7]});if(motion)window.ffShake=Math.min(1,(window.ffShake||0)+Math.min(10,dmg)/24)}
 }
 const originalSpawn=spawn
 spawn=function(side,id,l){
  originalSpawn(side,id,l)
  const u=units.at(-1);if(!u||!enabled())return
  const p=!side&&pending?pending:null
  u.y=p?p.y:clamp(ys[l]+(side&&!u.boss?(randomBattle()-.5)*140:0),bounds.minY,bounds.maxY)
  if(p)u.x=p.x
  u.l=zone(u.y);u.prev=u.x;u.prevY=u.y;u.face=side?-1:1
 }
 function reject(message){notice=message;expiry=elapsed+1.6;hud()}
 function deploy(p){
  if(over||dlg.open||!art){lastInput.reason=over?'battle-over':dlg.open?'dialog-open':'art-not-ready';return false}
  if(aim){
   if(p.y<bounds.minY||p.y>bounds.maxY||p.x<bounds.minX||p.x>bounds.maxX)return false
   const targets=units.filter(u=>u.side&&u.h>0&&distance(u,p)<=195).sort((a,b)=>distance(a,p)-distance(b,p))
   if(!targets.length){reject('Kies een gebied met vijanden');return false}
   const type=stats[deck[selected]][6];duelLog[1]++;if(!sandbox&&window.MetaPlus){const s=MetaPlus.ensurePlus().stats;s.spells=(s.spells|0)+1}
   casts.push({type,l:zone(p.y),point:p,t:0,targets,seed:Math.random()*10});charge=sandbox?100:0;aim=false;notice='';sfx.spell(type);hud();return true
  }
  if(!valid(p)){lastInput.reason='territory';reject('Plaats op een vrije plek op jouw helft');return false}
  const l=zone(p.y)
  if(pick!==null){
   const cost=SPELLS[pick][1];if(cool[pick]>0||mana[0]<cost){reject('Nog niet klaar');return false}
   mana[0]-=cost;cool[pick]=14;active=true
   if(pick===0){for(const u of units)if(!u.side&&distance(u,p)<190){u.h=Math.min(u.max,u.h+60);burst(u.x,y(u),'#7dffb0')}seq([659,784,988,1319],.09,.4,'sine',.3)}
   else{build(0,l,pick===1?'wall':'well');const t=towers.at(-1);t.x=p.x;t.y=p.y}
   pick=null;bar2();hud();return true
  }
  const id=deck[selected];if(!stats[id])return false
  if(mana[0]<stats[id][1]){lastInput.reason='mana';reject('Nog even wachten op mana');return false}
  if(units.filter(u=>!u.side).length>=30){reject('Je leger is vol');return false}
  active=true;notice='';pending=p
  try{spawn(0,id,l)}finally{pending=null}
  comboCard(id);buzz('tap');burst(p.x,p.y,colors[0]);flyCard($('#hand').children[selected]);deck.push(deck.splice(selected,1)[0]);selected=0;hand();hud();return true
 }
 const oldPointer=cv.onpointerdown
 cv.onpointerdown=e=>{
  if(!enabled())return oldPointer(e)
  if(e.isPrimary===false||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return
  mark=null;const p=point(e);lastInput={point:p,target:e.target?.id||e.target?.tagName||'card-drag',reason:'unhandled',selected:deck[selected],mana:mana[0]}
  const ok=deploy(p);if(ok)lastInput.reason='placed';return ok
 }
 // Decorative arena overlays must not intercept taps. Capture at the arena,
 // while leaving menus, emotes and the legacy/online input path untouched.
 const arena=$('#arena')
 arena.addEventListener('pointerdown',e=>{
  if(!enabled()||!$('#home').hidden||e.target.closest?.('button,input,select,a,dialog'))return
  const r=cv.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
  e.stopImmediatePropagation();cv.onpointerdown(e)
 },true)
 const oldTrack=trackCard
 trackCard=function(b,i,id){
  oldTrack(b,i,id);const move=b.onpointermove,up=b.onpointerup,cancel=b.onpointercancel
  b.onpointermove=e=>{move(e);if(enabled()&&pointer?.drag){mark=point(e);$('#ghost').style.opacity='.0'}}
  b.onpointerup=e=>{up(e);mark=null;$('#ghost').style.opacity=''}
  b.onpointercancel=b.onlostpointercapture=()=>{cancel();mark=null;$('#ghost').style.opacity=''}
 }
 const CSS=document.createElement('style');CSS.textContent='body.ffClassicFree .route{display:none!important}body.ffClassicFree #ghost{opacity:0!important}body.ffClassicFree #hint{max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}body.ffClassicFree #arena canvas{pointer-events:auto!important;touch-action:none!important}body.ffClassicFree .vs,body.ffClassicFree .vs *,body.ffClassicFree .talk,body.ffClassicFree .talk *{pointer-events:none!important}';document.head.append(CSS)
 // A classic match only needs one cached background. Repeated atlas
 // resampling in every frame is especially expensive on mobile WebKit.
 let fieldBackground=null,fieldKey='',fieldReady=false
 function background(q,n,w,h,t){
  document.body.classList.add('ffClassicFree')
  const key=[n,w,h].join(':')
  if(!fieldBackground||fieldKey!==key||!fieldReady){
   if(!fieldBackground)fieldBackground=document.createElement('canvas')
   const scale=Math.min(1,720/w),ww=Math.round(w*scale),hh=Math.round(h*scale)
   if(fieldBackground.width!==ww||fieldBackground.height!==hh){fieldBackground.width=ww;fieldBackground.height=hh}
   const ctx=fieldBackground.getContext('2d');ctx.clearRect(0,0,ww,hh)
   fieldReady=!!window.ffClassicTerrain?.(ctx,n,0,0,ww,hh)
   if(!fieldReady){const g=ctx.createLinearGradient(0,0,ww,hh);g.addColorStop(0,['#616e32','#c8dce2','#804734','#285948','#bc9858','#423575'][n]);g.addColorStop(1,['#324b26','#7495a5','#422820','#153b38','#927137','#282751'][n]);ctx.fillStyle=g;ctx.fillRect(0,0,ww,hh)}
   const g=ctx.createLinearGradient(0,0,0,hh);g.addColorStop(0,'#60202819');g.addColorStop(.5,'#0000');g.addColorStop(1,'#153e691e');ctx.fillStyle=g;ctx.fillRect(0,0,ww,hh)
   fieldKey=key
  }
  q.drawImage(fieldBackground,0,0,w,h)
 }
 function preview(q){
  if(!mark||!pointer?.drag)return
  const good=valid(mark)&&mana[0]>=stats[deck[selected]][1],xx=X(mark.y),yy=Y(mark.x)
  q.save();q.fillStyle=good?'#35d9ff14':'#ff343426';q.fillRect(0,Y(deployLimits.maxX),900,H-Y(deployLimits.maxX));q.strokeStyle=good?'#8ce9ff':'#ff6458';q.lineWidth=4
  q.beginPath();q.ellipse(xx,yy+22,48,18,0,0,Math.PI*2);q.stroke()
  q.globalAlpha=good?.75:.40;const id=deck[selected];pose(q,id,1,xx-70,yy-105,140);q.restore()
 }
 function spellEffect(q,m){const p=m.point,xx=X(p.y),yy=Y(p.x),r=195*K,alpha=Math.max(0,1-m.t/1.85),col=['#cda2ff','#ff7321','#47e8ff'][m.type];q.save();q.globalAlpha=alpha*.3;q.fillStyle=col;q.beginPath();q.ellipse(xx,yy,r,r*.75,0,0,Math.PI*2);q.fill();q.globalAlpha=alpha;q.strokeStyle=col;q.lineWidth=5;q.stroke();q.restore()}
 // Keep classic battle dialogue in the existing hint strip, never on top
 // of either army. Other menus/tutorials and online presentation stay unchanged.
 const oldTalk=talk
 talk=function(enemy,text){
  if(!enabled()||!$('#home').hidden)return oldTalk(enemy,text)
  dialogue={text:String(text),until:performance.now()+3200};tone(enemy?150:520,.14,'square',.2,0,enemy?90:780);hint()
 }
 function hint(){
  const el=$('#hint')
  if(dialogue&&performance.now()<dialogue.until&&!aim&&(!notice||elapsed>=expiry)){el.textContent=dialogue.text;el.title=dialogue.text;return}
  el.title=''
  if(aim)el.textContent=notice&&elapsed<expiry?notice:'Kies het gebied voor je spreuk'
  else if(!notice||elapsed>=expiry)el.textContent=stage>=0?el.textContent.replace(/op (?:het middelste pad|pad [123])/gi,'op het veld'):'Tik of sleep een kaart naar je eigen helft'
 }
 // Preserve the original boss illustration if it is transparent; otherwise use its own animated hero sprite.
 const alphaBoss=new Map()
 function boss(q,n,u,size,walk){
  const img=art[25+n]
  if(!alphaBoss.has(n)&&img?.naturalWidth){const v=document.createElement('canvas');v.width=v.height=48;const g=v.getContext('2d');g.drawImage(img,0,0,48,48);const a=g.getImageData(0,0,48,48).data;alphaBoss.set(n,[3,47*4+3,47*48*4+3,a.length-1].every(i=>a[i]<32))}
  if(alphaBoss.get(n))q.drawImage(img,-size/2,-size,size,size);else act(u,size,walk)
 }
 const prevDraw=draw
 draw=function(t){const battle=enabled()&&$('#home').hidden;document.body.classList.toggle('ffClassicFree',battle);if(!battle)dialogue=null;prevDraw(t)}
 window.ffClassicField={active:enabled,y,renderY,distance,push,step:stepUnit,background,preview,spellEffect,hint,boss}
 // Read-only diagnostics verify actual in-game objects and all 47 rendered poses.
 window.ffClassicField.inspect=()=>({units:units.map(u=>({id:u.id,x:u.x,y:y(u),l:u.l,side:u.side,walk:u.walk,h:u.h,hits:u.hits,age:u.age})),mana:mana.slice(),owners:owners.slice(),active,enabled:enabled(),lastInput,selected:deck[selected],cost:stats[deck[selected]]?.[1],over,dialog:dlg.open,artReady:!!art})
 window.ffClassicField.spriteCheck=()=>{const v=document.createElement('canvas');v.width=v.height=96;const q=v.getContext('2d',{willReadFrequently:true}),out=[];for(let id=0;id<stats.length;id++)for(const frame of [-1,0,1,2,3]){q.clearRect(0,0,96,96);pose(q,id,frame,0,0,96);const a=q.getImageData(0,0,96,96).data;let transparent=0,opaque=0;for(let i=3;i<a.length;i+=4){if(a[i]<16)transparent++;if(a[i]>180)opaque++}out.push({id,frame,transparent,opaque,corners:[a[3],a[383],a[(95*96)*4+3],a.at(-1)]})}v.width=v.height=0;return out}
})()

