// Original action curves for the Fablefang miniature rigs. Each weapon has
// separate anticipation, contact, recovery and weight-transfer parameters.
const BattleMotion=(()=>{
 const profiles={
  cleave:[.54,.8,1.05,.80,.24,.68],stab:[.34,.38,1.40,.17,.12,.42],
  jab:[.25,.25,1.18,.16,.08,.28],pounce:[.75,.13,1.13,.20,.88,.26],
  dive:[.40,.42,1.35,.27,.92,.44],ram:[.52,.18,1.58,.10,.04,.62],
  slam:[.89,.63,.88,.75,.30,.87],hammer:[1,.85,1.14,1.1,.42,.90],
  arrow:[.66,.08,.14,.12,.03,.35],spear:[.46,.21,.76,.26,.08,.50],
  bolt:[.45,.21,.12,.22,.02,.50],orb:[.92,.31,.16,.47,.12,.65],
  shard:[.62,.26,.19,.32,.16,.50],fire:[.46,.44,.28,.40,.22,.44],
  stone:[.88,.12,.15,.65,.07,.63]
 }
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 function pose(weapon,t,release=.55,charge=false){
  const [wind,twist,thrust,roll,air,weight]=profiles[weapon]||profiles.jab
  const start=Math.min(.09,release*.42),contact=.78
  const gather=smooth((t-start)/Math.max(.02,release-start))
  const strike=smooth((t-release)/Math.max(.02,contact-release))
  const recover=smooth((t-contact)/(1-contact))
  const force=-gather*wind+strike*(wind+1)-recover
  const push=-gather*weight*.25+strike*(thrust+weight*.25)-recover*thrust
  const twistAmount=(-gather*.68+strike*1.68-recover)*twist
  const lift=air*Math.sin(Math.PI*clamp((t-release*.55)/Math.max(.1,contact-release*.55)))*(1-recover)
  return {force,forward:push*(charge?1.22:1),twist:twistAmount,roll:roll*force,air:lift,load:gather*(1-strike),recover,weight:weight*push,active:t>0&&t<1}
 }
 // A bounded Hermite segment follows the engine's exact destination.
 // Carry the previous velocity along the new heading rather than restarting
 // acceleration at every 100-ms simulation pulse. Never overshoot a bank,
 // bridge or collision boundary.
 function sample(track,now){
  const t=clamp((now-track.start)/track.ms),t2=t*t,t3=t2*t
  const f=(t3-2*t2+t)*track.enter+(-2*t3+3*t2)+(t3-t2)*track.exit
  const df=(3*t2-4*t+1)*track.enter+(-6*t2+6*t)+(3*t2-2*t)*track.exit
  const progress=clamp(f),dx=track.to.x-track.from.x,dy=track.to.y-track.from.y
  return {x:track.from.x+dx*progress,y:track.from.y+dy*progress,vx:dx*df/track.ms,vy:dy*df/track.ms}
 }
 function segment(from,to,now,ms=100,previous=null,stop=false){
  const duration=Math.max(16,ms),last=previous?sample(previous,now):null
  const start=last&&Math.hypot(last.x-from.x,last.y-from.y)<.72?{x:last.x,y:last.y}:{x:from.x,y:from.y}
  const dx=to.x-start.x,dy=to.y-start.y,len=dx*dx+dy*dy
  const enter=last&&len>1e-8?Math.max(0,Math.min(1.65,(last.vx*dx+last.vy*dy)*duration/len)):stop?0:.64
  // Monotonicity: these nonnegative endpoint slopes sum to less than 3.
  return {from:start,to:{x:to.x,y:to.y},start:now,ms:duration,end:now+duration,enter,exit:stop?0:1}
 }
 function turn(current,target,dt,speed=14){
  if(!Number.isFinite(current))return target
  const d=target-current
  return current+Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-Math.max(0,dt)*speed))
 }
 // Weapon anticipation follows the actual release and impact notifications,
 // even if a slow device has to catch up a few simulation steps.
 function attackFrame(shot,now){
  if(!shot)return {phase:1,strength:0}
  const e=shot.event,release=Math.max(.035,Math.min(.74,e.releasePhase??.55))
  if(shot.canceledAt!==undefined){
   const strength=1-smooth((now-shot.canceledAt)/155)
   return {phase:strength>0?shot.cancelPhase:1,strength}
  }
  if(shot.impactStamp!==undefined){
   const recovery=Math.max(120,(e.visualMs||660)*.22)
   const phase=.78+.22*clamp((now-shot.impactStamp)/recovery)
   return {phase,strength:phase<1?1:0}
  }
  if(shot.releaseStamp!==undefined){
   const flight=Math.max(100,(e.impactAt-e.releaseAt)*100||100)
   return {phase:release+(.78-release)*clamp((now-shot.releaseStamp)/flight),strength:1}
  }
  return {phase:Math.min(release,clamp((now-shot.start)/Math.max(1,e.visualMs||660))),strength:1}
 }
 function easedOffset(value,target,dt,rate=17){
  return value+(target-value)*(1-Math.exp(-Math.max(0,dt)*rate))
 }
 function body(weapon,choreo,walk,stride,air,t,hit=0){
  const gait=Math.sin(stride),plant=Math.cos(stride)**2
  const load=choreo?.load||0,force=choreo?.force||0,twist=choreo?.twist||0,weight=choreo?.weight||0
  // Visual-only body mechanics: planted feet, weight transfer, recoil,
  // anticipation compression and elastic recovery. Continuous at any FPS.
  return {lift:air?7+Math.sin(t*3)*4+Math.sin(t*5)*1.1:walk*(1-plant)*5,
   lean:gait*walk*.034+twist*.115+force*.105-hit*.09,
   squash:1+walk*.018*plant+load*.065-force*.038+hit*.027,
   stretch:1-walk*.023*plant-load*.085+force*.055-hit*.035,
   sway:gait*walk*.022+weight*.055,
   shear:twist*.07+gait*walk*.028,wing:air?Math.sin(t*5.2)*.048:0}
 }
 return {pose,profiles,segment,sample,turn,attackFrame,easedOffset,body}
})()
