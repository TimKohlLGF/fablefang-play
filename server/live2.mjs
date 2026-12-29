// Authoritative version 2: original roster and level-1 rules; both teams are equal.
// Fixed monotonic server ticks. All placements, powers and match outcomes are validated here.
import {ROSTER} from './roster.mjs'
import {specialAttack} from './live-abilities.mjs'
export const LIVE_VERSION=2
const STEP=50,dt=STEP/1000,MAIN=90000,EXTRA=30000,side=i=>i%2
const DEFAULT=[0,1,2,3,4,5,6,7],SPELL_COST=[3,3,4],EMOTES=['👍','😂','😡','◆','✦','GG']
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const error=(status,error)=>({status,error})
export function validateLoadout(deck){
 if(deck===undefined)return DEFAULT.slice()
 return Array.isArray(deck)&&deck.length===8&&new Set(deck).size===8&&deck.every(i=>Number.isInteger(i)&&i>=0&&i<ROSTER.length)?deck.slice():null
}
// Optional private friendlies use bounded offline levels, never counted in account results.
export function equipment(levels,gear){
 const valid=(a,max)=>a===undefined||Array.isArray(a)&&a.length===8&&a.every(n=>Number.isInteger(n)&&n>=1&&n<=max)
 if(!valid(levels,15)||!valid(gear,10))return null
 return {levels:levels||Array(8).fill(1),gear:gear||Array(8).fill(1)}
}
const multiplier=n=>n<=5?1+.06*(n-1):1.24+.01*(n-5)
export function startLive2(g,now){
 g.live=true;g.liveVersion=2;g.started=now+(g.intro?3000:0);g.sim=now;g.until=g.started+MAIN;g.hp=[300,300]
 g.owners=[2,2,2];g.units=[];g.nextUnit=1;g.nextEvent=1;g.effects=[];g.events=[];g.casts=[];g.bubbles=[]
 g.players=g.ids.map((_,i)=>({mana:7,charge:70,deck:validateLoadout(g.loadouts?.[i])||DEFAULT.slice(),seq:0,deployed:ROSTER.map(()=>0),combo:[],cool:[0,0,0],emoteAt:0}))
 g.towers=[0,1].flatMap(s=>[0,1,2].map(l=>({side:s,l,x:s?1106:430,h:110,max:110,cd:0,kind:'tower'})))
 g.crowns=[0,0];g.extra=false;g.arena=clamp(Number.isInteger(g.arena)?g.arena:0,0,5)
 for(const [i,p] of g.players.entries()){
  const eq=g.custom?g.equipment[i]:equipment()
  p.kit=Object.fromEntries(p.deck.map((id,j)=>[id,{lv:eq.levels[j],gear:eq.gear[j]}]))
 }
 delete g.equipment
 delete g.loadouts
}
function event(g,type,data={}){
 g.events.push({eid:g.nextEvent++,at:g.sim,type,...data})
 if(g.events.length>80)g.events.splice(0,g.events.length-80)
}
function effect(g,data){
 g.effects.push({eid:g.nextEvent++,at:g.sim,...data})
 if(g.effects.length>96)g.effects.splice(0,g.effects.length-96)
}
function hit(g,v,d,u){
 if(!v||v.h<=0||d<=0)return
 v.h=Math.max(0,v.h-d);v.hit=.19
 effect(g,{id:u?.id??null,lv:u?.lv||1,gear:u?.gear||1,x:u?.x??v.x,to:v.x,l:v.l,side:u?.side??1-v.side,dmg:d,color:u?.id!=null?ROSTER[u.id].color:undefined})
}
function heal(g,v,d){
 if(!v||v.h<=0)return
 const h=Math.min(v.max-v.h,d)
 if(h>0){v.h+=h;effect(g,{id:null,x:v.x,to:v.x,l:v.l,side:v.side,dmg:Math.ceil(h),heal:true,color:'#54ffae'})}
}
function opponents(g,u){return g.units.filter(v=>v.h>0&&v.side!==u.side&&v.l===u.l).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x)||a.uid-b.uid)}
function towerHit(g,t,u,d){
 if(t.h<=0)return
 hit(g,t,d,u)
 if(t.h===0&&t.kind==='tower'){g.crowns[u.side]++;g.players[u.owner].charge=Math.min(100,g.players[u.owner].charge+35);event(g,'crown',{side:u.side,l:t.l,x:t.x})}
}
function tick(g){
 if(g.sim<=g.started)return
 const elapsed=(g.sim-g.started)/1000
 g.events=g.events.filter(e=>g.sim-e.at<=3200);g.effects=g.effects.filter(e=>g.sim-e.at<=3000)
 g.bubbles=g.bubbles.filter(b=>g.sim-b.at<2000)
 for(const [i,p] of g.players.entries()){
  const rate=.79*(elapsed>=60?2:1)*(elapsed>=70&&g.hp[side(i)]<g.hp[1-side(i)]?1.45:1)
  p.mana=Math.min(10,p.mana+rate*dt);p.charge=Math.min(100,p.charge+3.4*dt)
 }
 for(const m of g.casts){
  m.t+=dt
  if(m.t>=.69&&!m.hit){
   m.hit=true
   for(const [j,uid] of m.targets.entries()){
    const u=g.units.find(v=>v.uid===uid)
    if(u?.h>0){hit(g,u,[Math.max(40,110-20*j),75,38][m.type],{x:u.x,side:m.side});if(m.type===2)u.ice=Math.max(u.ice,3.5)}
   }
  }
 }
 g.casts=g.casts.filter(m=>m.t<1.85)
 for(const u of g.units){
  if(u.h<=0)continue
  const s=ROSTER[u.id],dir=u.side?-1:1,enemy=1-u.side
  u.age+=dt;u.cd-=dt;u.hit=Math.max(0,u.hit-dt);u.walk=false;u.vx=0
  u.root=Math.max(0,(u.root||0)-dt);u.slow=Math.max(0,(u.slow||0)-dt)
  if(u.ticks?.length)u.ticks=u.ticks.filter(o=>{o.t-=dt;if(o.t<=0){hit(g,u,o.d,{x:u.x,side:enemy});return false}return true})
  if(u.h<=0)continue
  u.ice=Math.max(0,u.ice-dt)
  if(!u.risen&&u.age>=9){u.risen=u.star=true;u.power*=1.25;const extra=Math.round(u.max*.3);u.max+=extra;u.h+=extra;event(g,'rise',{side:u.side,id:u.id,l:u.l,x:u.x})}
  if(u.ice>0)continue
  const foes=opponents(g,u),foe=foes[0]&&Math.abs(foes[0].x-u.x)<=s.range?foes[0]:null
  const blocking=g.towers.filter(t=>t.h>0&&t.side===enemy&&t.l===u.l&&t.kind!=='well'&&dir*(t.x-u.x)>=-5)
   .sort((a,b)=>dir*(a.x-b.x))[0]
  const tower=blocking&&Math.abs(blocking.x-u.x)<=Math.max(70,Math.min(s.range,150))+1?blocking:null
  const end=u.side?210:1326,atCastle=dir*(end-u.x)<=Math.min(s.range,155)+1
  if(foe||tower||atCastle){
   if(u.cd<=0){
    u.cd=1;u.struck=u.age;u.hits++
    let d=Math.round(s.attack*u.power)
    if(foe){
     if((s.role+1)%3===ROSTER[foe.id].role)d=Math.round(d*1.65)
     d=specialAttack(g,u,foe,foes,d,{harm:(a,k,b)=>hit(g,a,k,b),heal:(a,k)=>heal(g,a,k),player:i=>g.players[i],roster:ROSTER})
     hit(g,foe,d,u)
    }else if(tower){towerHit(g,tower,u,d);if(tower.kind==='wall')hit(g,u,6,{x:tower.x,side:enemy})}
    else if(g.owners.every(o=>o===u.side)){
     if(u.id===8&&u.hits%3===0)d*=2
     d=Math.round(d*.7);g.hp[enemy]=Math.max(0,g.hp[enemy]-d)
     effect(g,{id:u.id,x:u.x,to:end,l:u.l,side:u.side,dmg:d})
    }
   }
  }else if(!u.root){
   const gap=Math.min(999,...g.units.filter(v=>v!==u&&v.h>0&&v.side===u.side&&v.l===u.l&&(dir*(v.x-u.x)>0||v.x===u.x&&v.uid<u.uid)).map(v=>Math.abs(v.x-u.x)))
   const tg=blocking?Math.max(0,Math.abs(blocking.x-u.x)-Math.max(70,Math.min(s.range,150))):999
   const step=Math.min(s.speed*(u.slow?.6:1)*dt,Math.max(0,gap-72),tg,Math.max(0,dir*(end-u.x)-Math.min(s.range,155)))
   u.x+=dir*step;u.vx=dir*step/dt;u.walk=step>0
  }
 }
 for(const t of g.towers){
  if(t.h<=0)continue
  if(t.kind!=='tower'){
   t.life-=dt;if(t.life<=0){t.h=0;continue}
   if(t.kind==='well')for(const [i,p] of g.players.entries())if(side(i)===t.side)p.mana=Math.min(10,p.mana+dt*.35)
   continue
  }
  if((t.cd-=dt)>0)continue
  const target=g.units.find(u=>u.h>0&&u.side!==t.side&&u.l===t.l&&Math.abs(u.x-t.x)<230)
  if(target){t.cd=1.3;hit(g,target,9,{x:t.x,side:t.side})}
 }
 g.towers=g.towers.filter(t=>t.kind==='tower'||t.h>0)
 for(const u of g.units)if(u.h<=0&&u.id===11&&!u.reborn){u.reborn=true;u.h=u.max/2;u.ice=0;event(g,'reborn',{side:u.side,id:u.id,l:u.l,x:u.x})}
 for(const u of g.units)if(u.h<=0)event(g,'fall',{side:u.side,id:u.id,l:u.l,x:u.x})
 g.units=g.units.filter(u=>u.h>0)
 for(let l=0;l<3;l++){
  const nearby=g.units.filter(u=>u.l===l&&Math.abs(u.x-768)<78)
  if(nearby.length&&nearby.every(u=>u.side===nearby[0].side)&&g.owners[l]!==nearby[0].side){
   g.owners[l]=nearby[0].side
   for(const [i,p] of g.players.entries())if(side(i)===g.owners[l])p.mana=Math.min(10,p.mana+2)
   event(g,'crystal',{side:g.owners[l],l,x:768})
  }
 }
}
export function advanceLive2(g,now){
 const end=Math.max(g.sim,now)
 while(g.sim+STEP<=Math.min(g.until,end)&&!g.hp.includes(0)){g.sim+=STEP;tick(g)}
 if(g.hp.includes(0))return true
 if(now>=g.until&&!g.extra&&g.crowns[0]===g.crowns[1]&&g.hp[0]===g.hp[1]){
  g.extra=true;g.until+=EXTRA;event(g,'extra')
  while(g.sim+STEP<=Math.min(g.until,end)&&!g.hp.includes(0)){g.sim+=STEP;tick(g)}
 }
 return g.hp.includes(0)||now>=g.until
}
export function placeLive2(g,i,data){
 if(g.sim<g.started)return error(409,'Het duel begint zo.')
 const p=g.players[i],{hero,lane,seq,match}=data,kind=data.kind??'deploy',s=side(i)
 if(match!==g.match||!Number.isSafeInteger(seq)||seq!==p.seq+1)return error(409,'Zet verlopen of al gespeeld.')
 if(!['deploy','rune','spell','call','emote'].includes(kind))return error(400,'Onbekende spelactie.')
 if(['deploy','rune','spell'].includes(kind)&&![0,1,2].includes(lane))return error(400,'Kies een geldig pad.')
 if(kind==='deploy'||kind==='rune'){
  if(!Number.isInteger(hero)||!p.deck.slice(0,4).includes(hero))return error(400,'Kies een held uit je hand.')
 }
 if(kind==='deploy'){
  const h=ROSTER[hero]
  if(p.mana+1e-8<h.cost)return error(400,'Nog niet genoeg mana.')
  if(g.units.filter(u=>u.side===s&&u.l===lane).length>=10)return error(400,'Pad vol.')
  p.mana=Math.max(0,p.mana-h.cost);p.deck.push(p.deck.splice(p.deck.indexOf(hero),1)[0])
  const kit=p.kit?.[hero]||{lv:1,gear:1},power=multiplier(kit.lv)
  const star=p.deployed[hero]%2===1,max=Math.round(Math.round(h.hp*power)*(star?1.35:1)),x=s?1272:264
  p.deployed[hero]++
  g.units.push({uid:g.nextUnit++,id:hero,owner:i,l:lane,side:s,x,h:max,max,age:0,cd:.25,hit:0,ice:0,walk:true,vx:0,struck:-100,star,...kit,power,hits:0})
  event(g,'deploy',{side:s,id:hero,l:lane,x,owner:i})
  p.combo.push(h.role);p.combo=p.combo.slice(-3)
  if(new Set(p.combo).size===3){p.mana=Math.min(10,p.mana+2);p.charge=Math.min(100,p.charge+25);p.combo=[];event(g,'trio',{side:s,owner:i})}
 }else if(kind==='rune'){
  if(p.charge<100)return error(400,'Je kracht is nog niet opgeladen.')
  const targets=g.units.filter(u=>u.h>0&&u.side!==s&&u.l===lane).map(u=>u.uid)
  if(!targets.length)return error(400,'Kies een pad met vijanden.')
  const type=ROSTER[hero].role
  p.charge=0;g.casts.push({type,l:lane,side:s,t:0,targets,hit:false});event(g,'rune',{side:s,runeType:type,id:hero,l:lane,owner:i})
 }else if(kind==='spell'){
  const spell=data.spell
  if(!Number.isInteger(spell)||!SPELL_COST[spell])return error(400,'Ongeldige toverkaart.')
  if(p.cool[spell]>g.sim||p.mana+1e-8<SPELL_COST[spell])return error(400,'Toverkaart nog niet klaar.')
  if(spell===0&&!g.units.some(u=>u.side===s&&u.l===lane&&u.h<u.max&&u.h>0))return error(400,'Kies een pad met gewonde bondgenoten.')
  p.mana=Math.max(0,p.mana-SPELL_COST[spell]);p.cool[spell]=g.sim+14000
  if(spell===0)for(const u of g.units){if(u.side===s&&u.l===lane)heal(g,u,60)}
  else {
   const kind=spell===1?'wall':'well',x=kind==='wall'?(s?916:620):(s?1190:346),h=kind==='wall'?180:70
   g.towers=g.towers.filter(t=>!(t.side===s&&t.l===lane&&t.kind===kind))
   g.towers.push({side:s,l:lane,x,h,max:h,cd:0,kind,life:20})
  }
  event(g,'spell',{side:s,spell,l:lane,owner:i})
 }else if(kind==='call'){
  const list=g.units.filter(u=>u.side===s&&u.risen&&!u.called&&u.h>0)
  if(!list.length)return error(400,'Nog geen opgestegen helden.')
  for(const u of list){u.called=true;heal(g,u,u.max*.4);u.power*=1.2}
  event(g,'call',{side:s,owner:i})
 }else{
  if(!EMOTES.includes(data.emote)||p.emoteAt>g.sim)return error(400,'Wacht even met een volgende reactie.')
  p.emoteAt=g.sim+2200;g.bubbles=g.bubbles.filter(b=>b.side!==s);g.bubbles.push({side:s,text:data.emote,at:g.sim});event(g,'emote',{side:s,owner:i})
 }
 p.seq=seq;return null
}
export function liveView2(g,i){
 const s=side(i),p=g.players[i],flip=x=>s?1536-x:x,team=x=>x===2?2:x^s
 const transform=e=>{const out={...e};if(Number.isFinite(out.x))out.x=flip(out.x);if(Number.isFinite(out.to))out.to=flip(out.to);if(out.side!==undefined)out.side=team(out.side);if(out.owner!==undefined){out.mine=out.owner===i;delete out.owner}return out}
 return {live:true,liveVersion:2,state:g.state,match:g.match,until:g.until,started:g.started,serverTime:g.sim,arena:g.arena,extra:g.extra,custom:!!g.custom,handLevels:p.deck.slice(0,4).map(n=>p.kit?.[n]?.lv||1),
  hp:g.hp[s],enemy:g.hp[1-s],team:s+1,size:g.size||2,mana:p.mana,charge:p.charge,hand:p.deck.slice(0,4),next:p.deck[4],seq:p.seq,
  enhanced:p.deck.slice(0,4).map(n=>p.deployed[n]%2===1),cool:p.cool.map(t=>Math.max(0,t-g.sim)),canCall:g.units.some(u=>u.side===s&&u.risen&&!u.called&&u.h>0),
  owners:g.owners.map(team),crowns:[g.crowns[s],g.crowns[1-s]],
  units:g.units.map(u=>{const {owner,ticks,...v}=u;return {...transform(v),mine:owner===i,vx:s?-u.vx:u.vx}}),
  towers:g.towers.map(transform),effects:g.effects.map(transform),events:g.events.map(transform),
  casts:g.casts.map(m=>({type:m.type,l:m.l,t:m.t,side:team(m.side)})),bubbles:g.bubbles.map(transform)}
}
