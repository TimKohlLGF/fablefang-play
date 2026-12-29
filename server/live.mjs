// Fixed-step authoritative arena. The browser only renders snapshots and sends placements.
export const HEROES=[
 [2,75,20,99,76,0],[3,62,18,70,260,1],[4,189,19,49,82,2],[4,74,25,57,206,1],
 [3,106,22,92,95,0],[4,168,24,55,80,2],[5,128,26,63,160,1],[2,61,15,104,75,0]
]
export const DURATION=90000
const STEP=100,dt=STEP/1000,MAX=10,side=i=>i%2
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function startLive(g,now){
 g.live=true;g.started=now;g.sim=now;g.until=now+DURATION;g.hp=[300,300]
 g.owners=[2,2,2];g.units=[];g.nextUnit=1
 g.players=g.ids.map(()=>({mana:7,deck:[0,1,2,3,4,5,6,7],seq:0}))
 g.towers=[0,1].flatMap(s=>[0,1,2].map(l=>({side:s,l,x:s?1106:430,h:110,max:110,cd:0})))
 g.crowns=[0,0];g.effects=[]
}
function damage(g,u,v,amount){
 v.h=Math.max(0,v.h-amount);v.hit=.2
 g.effects.push({id:u.id,x:u.x,to:v.x,l:u.l,side:u.side,dmg:amount})
}
function tick(g){
 const elapsed=(g.sim-g.started)/1000
 for(const [i,p] of g.players.entries()){
  const rate=0.79*(elapsed>=60?2:1)*(elapsed>=70&&g.hp[side(i)]<g.hp[1-side(i)]?1.45:1)
  p.mana=Math.min(10,p.mana+rate*dt)
 }
 g.effects=[]
 for(const u of g.units){
  if(u.h<=0)continue
  const [, , attack,speed,range,role]=HEROES[u.id],dir=u.side?-1:1,enemy=1-u.side
  u.age+=dt;u.cd-=dt;u.hit=Math.max(0,u.hit-dt);u.walk=false;u.vx=0
  if(!u.risen&&u.age>=9){u.risen=true;u.star=true;const extra=Math.round(u.max*.3);u.max+=extra;u.h+=extra}
  // First enemy in range, then lane tower, then castle; friendlies cannot overlap.
  const foe=g.units.filter(v=>v.h>0&&v.side===enemy&&v.l===u.l&&Math.abs(v.x-u.x)<=range)
    .sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x)||a.uid-b.uid)[0]
  const tower=g.towers.find(v=>v.h>0&&v.side===enemy&&v.l===u.l&&Math.abs(v.x-u.x)<=Math.max(70,Math.min(range,150)))
  const end=u.side?210:1326,atCastle=dir*(end-u.x)<=Math.min(range,155)
  const target=foe||tower
  if(target||atCastle){
   if(u.cd<=0){
    u.cd=1;u.struck=u.age
    let amount=Math.round(attack*(u.risen?1.25:1))
    if(foe){if((role+1)%3===HEROES[foe.id][5])amount=Math.round(amount*1.65);damage(g,u,foe,amount)}
    else if(tower){damage(g,u,tower,amount);if(tower.h===0)g.crowns[u.side]++}
    else if(g.owners.every(o=>o===u.side)){
     amount=Math.round(amount*.7);g.hp[enemy]=Math.max(0,g.hp[enemy]-amount)
     g.effects.push({id:u.id,x:u.x,to:end,l:u.l,side:u.side,dmg:amount})
    }
   }
  }else{
   const gap=Math.min(999,...g.units.filter(v=>v!==u&&v.h>0&&v.side===u.side&&v.l===u.l&&dir*(v.x-u.x)>0)
    .map(v=>Math.abs(v.x-u.x)))
   const stoppingTower=g.towers.find(v=>v.h>0&&v.side===enemy&&v.l===u.l&&dir*(v.x-u.x)>0)
   const towerGap=stoppingTower?Math.max(0,Math.abs(stoppingTower.x-u.x)-Math.max(70,Math.min(range,150))):999
   const step=Math.min(speed*dt,Math.max(0,gap-72),towerGap,Math.max(0,dir*(end-u.x)-Math.min(range,155)))
   u.x+=dir*step;u.vx=dir*step/dt;u.walk=step>0
  }
 }
 for(const t of g.towers){
  if(t.h<=0||(t.cd-=dt)>0)continue
  const target=g.units.find(u=>u.h>0&&u.side!==t.side&&u.l===t.l&&Math.abs(u.x-t.x)<230)
  if(target){t.cd=1.3;damage(g,{id:null,x:t.x,side:t.side,l:t.l},target,9)}
 }
 g.units=g.units.filter(u=>u.h>0)
 for(let l=0;l<3;l++){
  const nearby=g.units.filter(u=>u.l===l&&Math.abs(u.x-768)<78)
  if(nearby.length&&nearby.every(u=>u.side===nearby[0].side)){
   if(g.owners[l]!==nearby[0].side)for(const [i,p] of g.players.entries())if(side(i)===nearby[0].side)p.mana=Math.min(MAX,p.mana+2)
   g.owners[l]=nearby[0].side
  }
 }
}
// A bounded, deterministic advancement; no trust in browser clocks or requested damage.
export function advanceLive(g,now){
 const target=Math.min(g.until,Math.max(g.sim,now))
 while(g.sim+STEP<=target&&!g.hp.includes(0)){g.sim+=STEP;tick(g)}
 return g.hp.includes(0)||now>=g.until
}
export function placeLive(g,i,data){
 const p=g.players[i],{hero,lane,seq,match}=data
 if(match!==g.match||!Number.isSafeInteger(seq)||seq!==p.seq+1)return {status:409,error:'Zet verlopen of al gespeeld.'}
 if(!Number.isInteger(hero)||!p.deck.slice(0,4).includes(hero)||![0,1,2].includes(lane))return {status:400,error:'Kies een held uit je hand en een pad.'}
 const [cost,max]=HEROES[hero]
 if(p.mana<cost)return {status:400,error:'Nog niet genoeg mana.'}
 const s=side(i)
 if(g.units.filter(u=>u.side===s&&u.l===lane).length>=8)return {status:400,error:'Pad vol.'}
 const x=s?1272:264
 if(g.units.some(u=>u.side===s&&u.l===lane&&Math.abs(u.x-x)<50))return {status:409,error:'Wacht tot de vorige held verder is.'}
 p.seq=seq;p.mana-=cost;p.deck.push(p.deck.splice(p.deck.indexOf(hero),1)[0])
 g.units.push({uid:g.nextUnit++,id:hero,l:lane,side:s,x,h:max,max,age:0,cd:.25,hit:0,ice:0,walk:true,vx:0,struck:-100,star:false})
 return null
}
// Every player sees their own castle at the bottom, with no account identifiers.
export function liveView(g,i){
 const s=side(i),p=g.players[i],flip=x=>s?1536-x:x,team=x=>x===2?2:x^s
 return {live:true,state:g.state,match:g.match,until:g.until,started:g.started,serverTime:g.sim,
  hp:g.hp[s],enemy:g.hp[1-s],team:s+1,size:g.size||2,mana:p.mana,hand:p.deck.slice(0,4),next:p.deck[4],seq:p.seq,
  owners:g.owners.map(team),crowns:[g.crowns[s],g.crowns[1-s]],
  units:g.units.map(u=>({...u,side:team(u.side),x:flip(u.x),vx:s?-u.vx:u.vx})),
  towers:g.towers.map(t=>({...t,side:team(t.side),x:flip(t.x)})),
  effects:g.effects.map(f=>({...f,x:flip(f.x),to:flip(f.to),side:team(f.side)}))}
}
