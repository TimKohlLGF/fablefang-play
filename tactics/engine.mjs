import {roster,decks,regions,chapterDeck} from './cards.mjs'
export {roster,decks,regions,chapterDeck}
export const VERSION=4
export const W=7,H=11
const clone=x=>JSON.parse(JSON.stringify(x))
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H
const bound=(v,a,b)=>Math.max(a,Math.min(b,v))
const exact=v=>Math.round(v*1000000)/1000000
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
// The simulator and its visual guides share exact world geometry.
const rushGeometry=Object.freeze({minX:-.28,maxX:6.28,minY:-.28,maxY:10.28,ownMaxY:4.46,advanceMinY:5.54,advanceMaxY:6.6,assist:.40,towerAssist:1,
 shapes:Object.freeze({single:Object.freeze({kind:'circle',r:.55}),square2:Object.freeze({kind:'square',r:.95}),square3:Object.freeze({kind:'square',r:1.5}),plus:Object.freeze({kind:'diamond',r:1.6}),line4:Object.freeze({kind:'line',halfWidth:.5,back:.5,front:3.5})})})
const freeInside=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=rushGeometry.minX&&x<=rushGeometry.maxX&&y>=rushGeometry.minY&&y<=rushGeometry.maxY
const coordinates=(g,x,y)=>g.free?freeInside(x,y):inside(x,y)
const metric=(g,a,b)=>g.free?distance(a,b):d(a,b)
const d=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
const cell=(x,y)=>({x,y})
const neighbors=p=>[[0,-1],[-1,0],[1,0],[0,1]].map(([x,y])=>cell(p.x+x,p.y+y)).filter(p=>inside(p.x,p.y))
const opposite=s=>1-s
const active=g=>g.units.filter(u=>u.hp>0)
const king=u=>u.type==='tower'&&u.king
const ground=u=>!u.air
const troop=u=>u.type==='troop'
const structure=u=>!troop(u)
const allies=(g,s)=>active(g).filter(u=>u.side===s)
const enemies=(g,s)=>active(g).filter(u=>u.side!==s)
const at=(g,p)=>active(g).filter(u=>(g.free?distance(u,p)<.48:u.x===p.x&&u.y===p.y))
const bank=(s,y)=>s===0?y<5:y>5
const river=p=>p.y===5&&p.x!==1&&p.x!==5
const sortPos=(a,b)=>a.y-b.y||a.x-b.x||a.uid-b.uid
const bySide=(s,a,b)=>s===0?sortPos(a,b):sortPos(b,a)
function rand(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
function shuffle(g,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function validDeck(a){return Array.isArray(a)&&a.length===8&&new Set(a).size===8&&a.every(i=>Number.isInteger(i)&&roster[i])&&a.filter(i=>roster[i].hero).length<=1}
function spawn(g,c,s,p,extra={}){
 const u={uid:++g.uid,id:c.id,side:s,x:p.x,y:p.y,type:c.type,air:!!c.air,king:!!c.king,awake:c.awake??true,hp:c.hp,max:c.hp,dmg:c.dmg,range:c.range,speed:c.speed,target:c.target,splash:!!c.splash,cross:!!c.cross,life:c.life??null,born:g.round,root:0,freeze:0,silence:0,boost:0,speedBoost:0,...extra}
 if(g.free&&wards[c.id]&&!('guard' in extra)){u.guard=wards[c.id];u.guardMax=u.guard}
 g.units.push(u);return u
}
export function make(a,b,region=0,seed=1,beginner=false){
 if(!validDeck(a)||!validDeck(b)||!Number.isInteger(region)||!regions[region])throw Error('deck')
 const g={version:VERSION,state:'playing',round:1,region,seed:seed>>>0,uid:0,units:[],crowns:[0,0],winner:null,reason:null,beginner:!!beginner,events:[],players:[]}
 for(const s of [0,1]){
  const y=s===0?0:10,wy=s===0?2:8
  for(const [x,py,k] of [[3,y,true],[1,wy,false],[5,wy,false]])spawn(g,{id:0,type:'tower',king:k,awake:!k,hp:k?28:16,dmg:k?3:2,range:k?4:3,speed:0,target:'A'},s,cell(x,py),{lane:k?null:x<3?'left':'right',born:0})
  g.players.push({deck:shuffle(g,s===0?a:b),mana:5,heroUsed:false})
 }
 return g
}
export function hand(g,s){return g.players[s].deck.slice(0,4)}
export function next(g,s){return g.players[s].deck[4]}
const initiative=g=>g.round%2===1?0:1
// The bridges are physical crossings, not movement lanes. Positions are
// measured continuously in world units, with the bank at y=4.5 / 5.5.
const water=p=>p.y>4.49&&p.y<5.51&&Math.abs(p.x-1)>.38&&Math.abs(p.x-5)>.38
const squads={16:3,17:2,22:2,30:2}
const wards={19:2,24:3,36:2}
const siegeArcs={27:.55,45:.72,50:.76}
const emberIds=new Set([10,25,48])
const heavyImpact=new Set([1,4,7,9,14,18,21,24,29,33,39,65])
function radius(u){return u.type==='tower'?(u.king?.48:.40):u.type==='building'?.35:u.squad?.15:u.air?.19:u.max>=19?.31:u.max>=13?.27:.22}
function squadSize(id){return squads[id]||1}
function wardSize(id){return wards[id]||0}
function formation(g,s,id,p){
 if(!placement(g,s,p))return []
 const n=g.free?squadSize(id):1,points=[cell(p.x,p.y)]
 if(n===1)return points
 // Anchor exactly at the pointer position. Other members find open space
 // around it, behind the leader first, and never enter forbidden terrain.
 const back=s===0?-1:1,angles=[Math.PI*.78,Math.PI*.22,Math.PI,0,Math.PI*1.22,Math.PI*1.78,Math.PI*1.5,Math.PI*.5]
 for(const r of [.54,.85,1.10]){
  for(const a of angles){
   if(points.length>=n)return points
   const q=cell(exact(p.x+Math.cos(a)*r*(s===0?1:-1)),exact(p.y+Math.sin(a)*r*back))
   if(placement(g,s,q)&&points.every(v=>distance(v,q)>=.43))points.push(q)
  }
 }
 return points
}
function freeClear(g,u,p){
 if(!freeInside(p.x,p.y)||(!u.air&&!u.cross&&water(p)))return false
 return !active(g).some(v=>v.uid!==u.uid&&!!v.air===!!u.air&&distance(v,p)<radius(v)+radius(u)-.015)
}
function freePath(g,u,a,b){
 const n=Math.max(1,Math.ceil(distance(a,b)/.09))
 for(let i=1;i<=n;i++)if(!freeClear(g,u,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false
 return true
}
function freeTerritory(g,s,p){
 const y=s===0?p.y:10-p.y
 if(y<=rushGeometry.ownMaxY)return true
 if(y<rushGeometry.advanceMinY||y>rushGeometry.advanceMaxY||g.beginner)return false
 return enemies(g,s).filter(u=>u.type==='tower'&&!u.king).length<2
}
export function placement(g,s,p){
 if(g.free)return freeInside(p.x,p.y)&&freeTerritory(g,s,p)&&!active(g).some(v=>distance(v,p)<radius(v)+.27)

 if(!inside(p.x,p.y)||p.y===5||at(g,p).length)return false
 if(bank(s,p.y))return true
 if(g.beginner)return false
 const lane=p.x<=2?'left':p.x>=4?'right':null
 if(!lane||!(s===0?[6,7]:[3,4]).includes(p.y))return false
 return !enemies(g,s).some(u=>u.type==='tower'&&u.lane===lane)
}
// Pointer assistance is only a local input helper. Exact valid coordinates
// are never changed, and illegal river/enemy territory is never snapped across.
function placementReason(g,s,p){
 if(!g.free)return placement(g,s,p)?null:'occupied'
 if(!freeInside(p.x,p.y))return 'bounds'
 if(!freeTerritory(g,s,p))return 'territory'
 if(!placement(g,s,p))return 'occupied'
 return null
}
function assistPlacement(g,s,p){
 if(!placementReason(g,s,p))return {point:cell(p.x,p.y),adjusted:false,reason:null}
 const reason=placementReason(g,s,p)
 if(!g.free||reason!=='occupied')return {point:cell(p.x,p.y),adjusted:false,reason}
 // Preserve the established mobile exception for wide tower footprints.
 const tower=active(g).some(v=>v.type==='tower'&&distance(v,p)<radius(v)+.27)
 const limit=tower?rushGeometry.towerAssist:rushGeometry.assist
 for(let step=1;step<=Math.round(limit*10);step++){
  const r=step/10
  const spots=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return cell(exact(p.x+r*Math.cos(a)*(s===0?1:-1)),exact(p.y+r*Math.sin(a)*(s===0?1:-1)))})
  const point=spots.find(v=>(v.y>5)===(p.y>5)&&placement(g,s,v))
  if(point)return {point,adjusted:true,reason:null}
 }
 return {point:cell(p.x,p.y),adjusted:false,reason}
}
function traversable(g,u,p){
 if(g.free)return freeClear(g,u,p)
 if(!inside(p.x,p.y)||(!u.air&&!u.cross&&river(p)))return false
 return !at(g,p).some(v=>v.uid!==u.uid&&(u.air?v.air:ground(v)))
}
function relocate(g,u,p){if(!traversable(g,u,p))return false;if(g.rush){delete u.travelFrom;delete u.stepAt}u.x=p.x;u.y=p.y;return true}
const targets=(g,u)=>enemies(g,u.side).filter(v=>u.target==='T'?structure(v):u.target==='L'?v.air:u.target==='A'||!v.air)
function ordered(g,u,a,priority){return a.slice().sort((v,w)=>metric(g,u,v)-metric(g,u,w)||(v.uid===priority?-1:w.uid===priority?1:bySide(u.side,v,w)))}
export function validate(g,s,o){
 if(g.state!=='playing'||![0,1].includes(s)||!o||o.round!==g.round||!Array.isArray(o.cards)||o.cards.length>(g.beginner?1:2))return 'order'
 const used=new Set(),spots=new Set();let cost=0
 for(const a of o.cards){
  if(!a||typeof a!=='object'||Array.isArray(a))return 'card';
  const c=roster[a.id],p=a
  if(!c||!hand(g,s).includes(a.id)||used.has(a.id)||!coordinates(g,p.x,p.y))return 'card'
  used.add(a.id);cost+=c.cost
  if(c.type!=='spell'){
   const k=p.x+','+p.y
   if(!placement(g,s,p)||spots.has(k))return 'placement'
   spots.add(k)
   if(c.hero&&allies(g,s).some(u=>u.id===c.id))return 'hero'
  }else if(c.effect==='copy'&&!at(g,p).some(u=>u.side===s&&troop(u)&&!roster[u.id].hero))return 'target'
  if(a.fallback!==undefined&&(!a.fallback||!inside(a.fallback.x,a.fallback.y)||d(a,a.fallback)!==1))return 'placement'
 }
 if(cost>g.players[s].mana)return 'mana'
 if(o.power){
  const u=allies(g,s).find(u=>u.uid===o.power.uid&&roster[u.id]?.hero)
  if(g.beginner||!u||g.players[s].heroUsed||u.freeze||u.silence)return 'power'
  const h=roster[u.id].hero
  if(h==='blink'&&(!coordinates(g,o.power.x,o.power.y)||metric(g,u,o.power)>4||!traversable(g,u,o.power)))return 'power'
  if(h==='palisade'&&(!coordinates(g,o.power.x,o.power.y)||(g.free?(metric(g,u,o.power)>.99||metric(g,u,o.power)<.56):d(u,o.power)!==1)||!placement(g,s,o.power)))return 'power'
 }
 if(o.priority!==undefined&&(!o.priority||typeof o.priority!=='object'||Array.isArray(o.priority)||Object.keys(o.priority).length>100||Object.entries(o.priority).some(([k,v])=>!Number.isSafeInteger(+k)||!Number.isSafeInteger(v)||!allies(g,s).some(u=>u.uid===+k)||!enemies(g,s).some(u=>u.uid===v))))return 'target'
 return null
}
function area(c,a,p,s,free=false){
 if(free){
  const dx=p.x-a.x,dy=p.y-a.y,dir=s===0?1:-1
  const shape=rushGeometry.shapes[c.shape]
  if(!shape)return false
  switch(shape.kind){
   case 'circle':return Math.hypot(dx,dy)<=shape.r
   case 'square':return Math.abs(dx)<=shape.r&&Math.abs(dy)<=shape.r
   case 'diamond':return Math.abs(dx)+Math.abs(dy)<=shape.r
   case 'line':return Math.abs(dx)<=shape.halfWidth&&dy*dir>=-shape.back&&dy*dir<=shape.front
   default:return false
  }
 }

 const dx=p.x-a.x,dy=p.y-a.y
 switch(c.shape){
 case 'single':return dx===0&&dy===0
 case 'square2':return s===0?dx>=0&&dx<=1&&dy>=0&&dy<=1:dx<=0&&dx>=-1&&dy<=0&&dy>=-1
 case 'square3':return Math.abs(dx)<=1&&Math.abs(dy)<=1
 case 'plus':return Math.abs(dx)+Math.abs(dy)<=1
 case 'line4':return dx===0&&(s===0?dy>=0&&dy<=3:dy<=0&&dy>=-3)
 default:return false
 }
}
export {area}
function event(g,type,details={}){g.events.push({type,...details})}
function damages(g,damage,heal=new Map()){
 for(const u of active(g)){
  let hit=damage.get(u.uid)||0
  if(g.free&&hit>0&&u.guard>0){
   const blocked=Math.min(hit,u.guard);u.guard-=blocked;hit-=blocked
   event(g,'guard',{uid:u.uid,id:u.id,side:u.side,x:u.x,y:u.y,blocked,left:u.guard})
  }
  if(hit>0&&king(u))u.awake=true
  u.hp=Math.min(u.max,u.hp-hit+(heal.get(u.uid)||0))
 }
 cleanup(g)
}
function cleanup(g){
 const down=g.units.filter(u=>u.hp<=0)
 for(const u of down){if(u.type==='tower'&&!u.king){
  g.crowns[opposite(u.side)]++
  const k=g.units.find(v=>v.side===u.side&&king(v));if(k)k.awake=true
 }event(g,'destroy',{uid:u.uid,side:u.side,id:u.id,tower:u.type==='tower',king:u.king,x:u.x,y:u.y})}
 g.units=g.units.filter(u=>u.hp>0)
}
function finish(g,winner,reason){g.state='finished';g.winner=winner;g.reason=reason;event(g,'finish',{winner,reason})}
function kings(g){const alive=[0,1].map(s=>allies(g,s).some(king));if(!alive[0]||!alive[1]){finish(g,alive[0]===alive[1]?null:alive[0]?0:1,'king');return true}return false}
function push(g,u,origin,n){
 if(g.free){
  let angle=Math.atan2(u.y-origin.y,u.x-origin.x)
  if(distance(u,origin)<.01)angle=u.side===0?-Math.PI/2:Math.PI/2
  for(let i=0;i<n*10;i++){
   const p={x:exact(u.x+Math.cos(angle)*.1),y:exact(u.y+Math.sin(angle)*.1)}
   if(!freeClear(g,u,p))break
   relocate(g,u,p)
  }
  return
 }

 for(let i=0;i<n;i++){
  const ps=neighbors(u).filter(p=>d(p,origin)>d(u,origin)&&traversable(g,u,p)).sort((a,b)=>d(b,origin)-d(a,origin)||bySide(u.side,a,b))
  if(!ps.length)break;relocate(g,u,ps[0])
 }
}
function cycle(g,s,id){const p=g.players[s],i=p.deck.indexOf(id);p.mana-=roster[id].cost;p.deck.push(p.deck.splice(i,1)[0])}
function applyStatus(g,u,key,value){
 u[key]=Math.max(u[key],value)
 if(g.rush){
  const ttl=key==='root'||key==='freeze'?20*value:20
  u.untilPulse??={}
  u.untilPulse[key]=Math.max(u.untilPulse[key]||0,(g.pulse||0)+ttl)
 }
}
function powers(g,orders){
 // Powers use the pre-spell board; status effects from either power apply to the following phases.
 const actions=orders.map((o,s)=>({s,a:o.power})).filter(v=>v.a)
 const snapshot=active(g).map(clone),pending=[]
 for(const {s,a} of actions){
  const u=snapshot.find(u=>u.uid===a.uid),h=roster[u.id].hero
  g.players[s].heroUsed=true
  event(g,'power',{side:s,id:u.id,x:u.x,y:u.y,...(g.free?{uid:u.uid}:{})})
  if(h==='rally')for(const v of snapshot.filter(v=>v.side===s&&troop(v)&&v.uid!==u.uid&&(g.free?distance(u,v)<=1.25:d(u,v)===1)))pending.push([v.uid,'boost',2])
  if(h==='silence')for(const v of snapshot.filter(v=>v.side!==s&&troop(v)&&Math.abs(v.x-u.x)<=1&&Math.abs(v.y-u.y)<=1))pending.push([v.uid,'silence',1])
 }
 for(const [uid,k,v] of pending){const u=g.units.find(u=>u.uid===uid);if(u)applyStatus(g,u,k,v)}
 for(const {s,a} of actions.sort((a,b)=>a.s===initiative(g)?-1:1)){
  const u=g.units.find(v=>v.uid===a.uid),h=roster[u.id].hero
  if(h==='blink')relocate(g,u,a)
  if(h==='repel')for(const v of enemies(g,s).filter(v=>troop(v)&&(g.free?distance(v,u)<=1.25:d(v,u)===1)).sort((a,b)=>bySide(s,a,b)))push(g,v,u,2)
  if(h==='palisade'&&placement(g,s,a))spawn(g,roster[41],s,a)
  if(h==='wander'){
   const ps=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=cell(x,y);if(!at(g,p).length&&!river(p)&&!active(g).some(v=>v.type==='tower'&&d(p,v)<=1))ps.push(p)}
   if(ps.length){relocate(g,u,ps[Math.floor(rand(g)*ps.length)]);applyStatus(g,u,'silence',1);applyStatus(g,u,'root',1)}
  }
  if(g.free){
   const ev=g.events.find(e=>e.type==='power'&&e.uid===u.uid)
   if(ev){ev.to=h==='palisade'?cell(a.x,a.y):cell(u.x,u.y);ev.power=h}
  }
 }
}
function spells(g,orders){
 const snap=active(g).map(clone),damage=new Map(),heal=new Map(),effects=[],pushes=[],copies=[]
 const add=(m,u,v)=>m.set(u.uid,(m.get(u.uid)||0)+v)
 for(const s of [0,1])for(const a of orders[s].cards){
  const c=roster[a.id];if(c.type!=='spell')continue
  cycle(g,s,c.id);event(g,'spell',{side:s,id:c.id,x:a.x,y:a.y})
  let hit=snap.filter(u=>area(c,a,u,s,g.free))
  if(c.id===56)hit=hit.filter(u=>u.side!==s).sort((a,b)=>b.hp-a.hp||bySide(s,a,b)).slice(0,1)
  if(c.effect==='copy'){const src=hit.find(u=>u.side===s&&troop(u)&&!roster[u.id].hero);if(src)copies.push({s,src});continue}
  for(const u of hit){
   const friendly=u.side===s
   if(c.effect==='damage'&&!friendly&&(!c.ground||!u.air)){
    let n=c.value;if(u.type==='tower')n=Math.ceil(n/2)
    if(u.id===66)n=Math.ceil(n/2)
    add(damage,u,n)
   }
   if(c.effect==='heal'&&friendly&&troop(u))add(heal,u,c.value)
   if(c.effect==='buff'&&friendly&&troop(u)){effects.push([u.uid,'boost',c.value],[u.uid,'speedBoost',1])}
   if(!friendly&&troop(u)){
    if(c.effect==='freeze'||c.effect==='root')effects.push([u.uid,c.effect,c.value])
    if(c.effect==='push')pushes.push({u:u.uid,a,s,n:c.value})
   }
  }
 }
 damages(g,damage,heal)
 for(const [uid,k,n] of effects){const u=g.units.find(v=>v.uid===uid);if(u)applyStatus(g,u,k,n)}
 for(const p of pushes.sort((a,b)=>a.s===b.s?a.u-b.u:a.s===initiative(g)?-1:1)){const u=g.units.find(v=>v.uid===p.u);if(u)push(g,u,p.a,p.n)}
 for(const {s,src} of copies.sort((a,b)=>a.s===initiative(g)?-1:1)){
  const p=(g.free?around(src,.60):neighbors(src)).filter(p=>g.free?freeClear(g,{...src,uid:-1},p):!at(g,p).length&&!river(p)).sort((a,b)=>bySide(s,a,b))[0]
  if(p)spawn(g,roster[src.id],s,p,{hp:1,max:1,...(g.free?{guard:0,guardMax:0}:{})})
 }
}
function deploy(g,orders){
 const a=orders.flatMap((o,s)=>o.cards.filter(v=>roster[v.id].type!=='spell').map(v=>({...v,s})))
 a.sort((a,b)=>roster[a.id].cost-roster[b.id].cost||(a.s!==b.s?(a.s===initiative(g)?-1:1):0))
 for(const v of a){
  let p=v
  if(!placement(g,v.s,p)){
   const alternatives=g.free?[]:[...(v.fallback?[v.fallback]:[]),...neighbors(v)]
   p=alternatives.find(p=>placement(g,v.s,p))
  }
  if(!p){event(g,'blocked',{side:v.s,id:v.id});continue}
  const c=roster[v.id],spots=g.free?formation(g,v.s,c.id,p):[p]
  if(!spots.length)continue
  cycle(g,v.s,v.id)
  for(const [i,spot] of spots.entries()){
   const n=spots.length,hp=Math.floor(c.hp/n)+(i<c.hp%n?1:0)
   const extra=n>1?{squad:n,squadIndex:i,hp,max:hp,dmg:Math.max(1,Math.floor(c.dmg/n)+(i<c.dmg%n?1:0)),squadCadence:c.dmg<n?1.50:1,cohort:g.uid-i+1}:{}
   spawn(g,c,v.s,spot,extra)
  }
  event(g,'deploy',{side:v.s,id:v.id,x:p.x,y:p.y,count:spots.length})
 }
}
// Rush reserves the destination for pathfinding but resolves weapon reach
// against the interpolated position, including while crossing a bridge.
function rushPosition(u,now){
 if(!u.travelFrom||now>=u.stepAt)return u
 const t=Math.max(0,(now-u.departed)/(u.stepAt-u.departed))
 return {x:u.travelFrom.x+(u.x-u.travelFrom.x)*t,y:u.travelFrom.y+(u.y-u.travelFrom.y)*t}
}
function rushRadius(range){return range+(range===1?.42:.12)}
function rushReach(a,b,range){
 return Math.hypot(a.x-b.x,a.y-b.y)<=rushRadius(range)
}
function rushSteps(g,u,p){
 const steps=neighbors(p)
 for(const dx of [-1,1])for(const dy of [-1,1]){
  if(traversable(g,u,cell(p.x+dx,p.y))&&traversable(g,u,cell(p.x,p.y+dy)))
   steps.push(cell(p.x+dx,p.y+dy))
 }
 return steps
}
function around(p,dist){
 return Array.from({length:16},(_,i)=>({x:exact(p.x+dist*Math.cos(i*Math.PI/8)),y:exact(p.y+dist*Math.sin(i*Math.PI/8))}))
}
// Individual combat disciplines. Wind-up, flight speed, attack cadence,
// acceleration, tracking distance and movement style are independent of damage.
const combatRows=[
 ['royal',4,4.2,18,.75,0], // keep
 ['vanguard',4,0,15,.70,0],['duelist',2,0,12,1,0],['marksman',3,5.6,15,.81,.82],
 ['bulwark',5,0,19,.48,0],['assassin',2,0,12,1.12,0],['caster',4,3.8,17,.64,1.04],
 ['juggernaut',6,0,21,.40,0],['charger',3,0,15,.92,0],['bulwark',4,0,18,.52,0],
 ['flame',3,4.2,16,.72,.68],['skirmisher',2,6.3,12,.94,.57],['caster',3,9.5,14,.85,.66],
 ['assassin',3,0,13,1.06,0],['juggernaut',6,0,21,.36,0],['duelist',2,0,11,1.08,0],
 ['hopper',3,0,14,.82,0],['diver',2,0,12,1.14,0],['hunter',4,0,16,.70,0],
 ['guardian',4,0,16,.68,0],['sniper',4,7.2,17,.60,.92],['charger',4,0,17,.70,0],
 ['hopper',2,0,11,1.17,0],['diver',3,0,13,1.10,0],['vanguard',4,0,16,.77,0],
 ['flame',4,3.1,19,.66,.58],['duelist',2,0,14,.87,0],['artillery',5,4.7,18,.54,1.05],
 ['spearman',3,7.0,15,.69,.46],['juggernaut',5,0,20,.50,0],['skirmisher',2,8.0,12,1.01,.71],
 ['hunter',3,6.0,15,.79,.43],['marksman',2,6.5,13,.83,.68],['juggernaut',6,0,22,.39,0],
 ['caster',4,4.9,17,.74,.90],['duelist',3,0,13,1.04,0],['guardian',5,0,18,.55,0],
 ['hunter',3,0,14,.88,0],['caster',5,8.2,19,.58,1.11],['charger',3,0,16,.84,0],
 ['diver',5,4.0,20,.67,.40],
 ['barrier',0,0,0,0,0],['barrier',0,0,0,0,0],['marksman',3,6.4,15,0,0],['trap',2,4.8,14,0,0],
 ['artillery',5,3.4,22,0,0],['guardian',4,0,18,0,0],['caster',3,10,16,0,0],['flame',4,3.7,17,0,0],
 ['sniper',3,7.8,16,0,0],['artillery',6,3.1,23,0,0],['shelter',0,0,0,0,0],['caster',4,5.2,16,0,0],
 ...Array.from({length:12},()=>null),
 ['vanguard',4,0,17,.72,0],['assassin',2,0,13,1.03,0],['skirmisher',3,5.1,16,.89,.53],
 ['marksman',3,6.8,16,0,0],['caster',4,5.7,17,0,0]
]
function combatId(u){return u.id||(u.lane==='left'?68:u.lane==='right'?69:0)}
function combatProfile(id){const row=combatRows[id];return row?{stance:row[0],wind:row[1],speed:row[2],cadence:row[3],agility:row[4],retreat:row[5]}:null}
function attackDistance(u,v){return u.range===1?Math.max(.75,radius(u)+radius(v)+.23):rushRadius(u.range)}
function freeReach(u,v){return distance(u,v)<=attackDistance(u,v)}
function targetScore(g,u,v,profile){
 const a=distance(u,v)
 let s=a
 if(u.target==='T')return a
 if(['assassin','hunter'].includes(profile.stance))s-=Math.min(.5,(1-v.hp/v.max)*.6)
 if(profile.stance==='guardian'){
  const forts=allies(g,u.side).filter(w=>w.type==='tower')
  if(forts.some(w=>distance(w,v)<2.1))s-=.58
 }
 if(profile.stance==='sniper'&&v.air)s-=.27
 if(profile.stance==='diver'&&v.air)s-=.21
 if(v.uid===u.focus)s-=.20
 return s
}
function freeTargets(g,u){
 const p=combatProfile(combatId(u))
 return targets(g,u).sort((a,b)=>targetScore(g,u,a,p)-targetScore(g,u,b,p)||bySide(u.side,a,b))
}
function freeCombat(g,now){
 g.strikes??=[]
 const hits=new Map(),remaining=[],knockbacks=[]
 // Ember damage is delayed, cannot stack, and is extinguished by freeze.
 for(const u of active(g)){
  if(u.freeze&&u.emberAt){delete u.emberAt;event(g,'quench',{uid:u.uid,x:u.x,y:u.y,side:u.side})}
  else if(u.emberAt&&u.emberAt<=now){delete u.emberAt;hits.set(u.uid,(hits.get(u.uid)||0)+1);event(g,'ember',{uid:u.uid,id:48,side:u.side,x:u.x,y:u.y,damage:1})}
 }
 // Once the projectile leaves its weapon, the attacker may be destroyed
 // without removing the shot. An interrupted wind-up never deals damage.
 for(const a of g.strikes){
  const u=g.units.find(v=>v.uid===a.uid),v=g.units.find(v=>v.uid===a.target)
  if(!a.released&&now>=a.releaseAt){
   if(!u||!v||u.freeze||u.silence||distance(u,v)>attackDistance(u,v)+.48){
    event(g,'cancelStrike',{key:a.key,uid:a.uid});continue
   }
   a.released=true
   if(a.arc){a.aim=cell(v.x,v.y)}
   event(g,'release',{uid:a.uid,side:a.side,id:a.id,key:a.key,melee:a.melee,x:u.x,y:u.y,aim:a.aim,arc:a.arc});u.holdUntil=Math.min(u.holdUntil??now,now+(a.melee?2:1))
  }
  if(now<a.impactAt){remaining.push(a);continue}
  if(!v&&!a.aim){event(g,'cancelStrike',{key:a.key,uid:a.uid});continue}
  if(a.melee&&(!u||distance(u,v)>attackDistance(u,v)+.62)){
   event(g,'cancelStrike',{key:a.key,uid:a.uid});continue
  }
  const foes=active(g).filter(w=>w.side!==a.side&&(a.targetType==='T'?structure(w):a.targetType==='L'?w.air:a.targetType==='A'||!w.air))
  const center=a.aim||v,affected=a.aim?foes.filter(w=>distance(w,center)<=a.arc+radius(w)).sort((a,b)=>distance(a,center)-distance(b,center)).slice(0,a.splash?8:1):[v,...(a.splash?foes.filter(w=>w.uid!==v.uid&&distance(v,w)<=1.05):[])]
  if(!affected.length){event(g,'miss',{uid:a.uid,key:a.key,id:a.id,styleId:a.id,x:center.x,y:center.y,side:a.side,arc:a.arc});continue}
  for(const w of affected){
   hits.set(w.uid,(hits.get(w.uid)||0)+a.damage)
   if(emberIds.has(a.id)&&troop(w)&&!w.freeze&&!w.emberAt){w.emberAt=now+9;event(g,'ignite',{uid:w.uid,id:a.id,side:w.side,x:w.x,y:w.y})}
   if(a.id===28&&troop(w)&&(w.runDistance||0)>.75){w.runDistance=0;w.velocity=0;w.holdUntil=Math.max(w.holdUntil||0,now+2);event(g,'brace',{uid:w.uid,side:w.side,x:w.x,y:w.y})}
   if([9,31,52].includes(a.id)&&troop(w))w.slowUntil=Math.max(w.slowUntil||0,now+7)
   if(w.id===42&&a.melee&&u)hits.set(u.uid,(hits.get(u.uid)||0)+1)
   if(troop(w)&&!w.air&&u&&heavyImpact.has(a.id)&&w.max<=12&&(a.charge||u.max>=14)){
    knockbacks.push({uid:w.uid,origin:cell(u.x,u.y),n:a.charge?.4:.2})
   }
  }
  if(a.id===12){
   const first=affected[0],secondary=foes.filter(w=>troop(w)&&!affected.includes(w)&&distance(w,first)<=1.18).sort((a,b)=>distance(first,a)-distance(first,b)||bySide(a.side,a,b))[0]
   if(secondary){hits.set(secondary.uid,(hits.get(secondary.uid)||0)+1);event(g,'chain',{uid:a.uid,id:12,side:a.side,target:secondary.uid,from:cell(first.x,first.y),to:cell(secondary.x,secondary.y),x:secondary.x,y:secondary.y,damage:1})}
  }
  event(g,'impact',{uid:a.uid,target:affected[0].uid,side:a.side,id:a.id,styleId:a.id,key:a.key,x:center.x,y:center.y,damage:a.damage,charge:a.charge,splash:a.splash,arc:a.arc,targets:affected.map(w=>w.uid)})
 }
 g.strikes=remaining
 damages(g,hits)
 for(const k of knockbacks){
  const u=g.units.find(v=>v.uid===k.uid);if(!u)continue
  const from=cell(u.x,u.y);push(g,u,k.origin,k.n)
  if(distance(u,from)>.01){
   u.holdUntil=Math.max(u.holdUntil||0,now+2);u.velocity=0;u.runDistance=0
   event(g,'recoil',{uid:u.uid,from,to:cell(u.x,u.y),x:u.x,y:u.y})
  }
 }
 for(const shelter of active(g).filter(u=>u.id===51&&((u.healAt||0)<=now))){
  const patient=allies(g,shelter.side).filter(v=>troop(v)&&v.hp<v.max&&distance(v,shelter)<1.40).sort((a,b)=>a.hp/a.max-b.hp/b.max||a.uid-b.uid)[0]
  if(patient){patient.hp=Math.min(patient.max,patient.hp+1);shelter.healAt=now+20;event(g,'restore',{uid:shelter.uid,target:patient.uid,id:51,side:shelter.side,x:patient.x,y:patient.y,amount:1})}
 }
 for(const u of active(g)){
  if((u.hitAt||0)>now||!u.dmg||!u.awake||u.freeze||u.silence)continue
  const p=combatProfile(combatId(u)),v=freeTargets(g,u).find(v=>freeReach(u,v))
  if(!v)continue
  const melee=u.range===1,charge=p.stance==='charger'&&(u.runDistance||0)>=1.1
  const arc=siegeArcs[u.id]||0,flight=melee?1:Math.max(1,Math.min(arc?8:5,Math.round(distance(u,v)*10/p.speed)))
  const releaseAt=now+p.wind,impactAt=releaseAt+flight,key=u.uid+'-'+now
  u.focus=v.uid;u.holdUntil=releaseAt+1;u.hitAt=now+Math.max(Math.ceil(p.cadence*(u.squadCadence||1)),p.wind+flight+2);u.runDistance=0
  const a={key,uid:u.uid,target:v.uid,side:u.side,id:combatId(u),releaseAt,impactAt,damage:u.dmg+u.boost+(charge?1:0),targetType:u.target,melee,splash:!!u.splash,arc,charge,released:false}
  g.strikes.push(a)
  event(g,'attack',{...a,from:cell(u.x,u.y),to:cell(v.x,v.y),visualMs:Math.round((impactAt-now)*100/.78),releasePhase:p.wind/(p.wind+flight)*.78})
 }
}
function freeMovement(g,orders,now){
 const init=initiative(g),units=active(g).filter(u=>troop(u)&&!u.freeze&&!u.root&&!((u.holdUntil||0)>now))
 units.sort((a,b)=>a.side===b.side?bySide(a.side,a,b):a.side===init?-1:1)
 for(const u of units){
  const profile=combatProfile(combatId(u)),ts=freeTargets(g,u)
  if(!ts.length)continue
  const inRange=ts.find(v=>freeReach(u,v)),t=inRange||ts[0]
  const gap=distance(u,t),retreat=!!(inRange&&profile.retreat&&gap<profile.retreat&&troop(t)&&!t.air===!u.air)
  const strafe=!!(inRange&&!retreat&&profile.stance==='skirmisher'&&troop(t)&&gap>profile.retreat+.19&&gap<u.range-.06&&(u.hitAt||0)>now+1&&(u.y<4.22||u.y>5.78))
  if(inRange&&!retreat&&!strafe){u.velocity=0;continue}
  const from=cell(u.x,u.y),maxSpeed=Math.min(.30,(u.speed+u.speedBoost)/16*((u.slowUntil||0)>now?.65:1)*(profile.stance==='hunter'&&t.hp/t.max<.4?1.18:1)),step=Math.min(maxSpeed,Math.max(maxSpeed*.34,(u.velocity||0)+maxSpeed*profile.agility*.48))
  let goal=retreat?{x:u.x+(u.x-t.x)*2,y:u.y+(u.y-t.y)*2}:t,bridge=false
  if(strafe){const nx=(t.x-u.x)/gap,ny=(t.y-u.y)/gap,dir=u.uid%2?1:-1;goal={x:u.x+ny*dir,y:u.y-nx*dir}}
  if(retreat&&(u.y>4.24&&u.y<5.76)){u.velocity=0;continue}
  if(!retreat&&!strafe&&!u.air&&!u.cross){
   const onBank=u.y<4.49?-1:u.y>5.51?1:0,targetBank=t.y<4.49?-1:t.y>5.51?1:0
   if(onBank!==targetBank||!onBank){
    bridge=true
    const toSide=targetBank|| (t.y>=u.y?1:-1)
    if(onBank&&onBank===toSide)delete u.crossing
    if(u.crossing===undefined){
     const score=x=>Math.hypot(u.x-x,u.y-5)+Math.hypot(t.x-x,t.y-5)+active(g).filter(v=>v.uid!==u.uid&&!v.air&&Math.abs(v.x-x)<.6&&Math.abs(v.y-5)<1.1).length*.18
     const left=score(1),right=score(5)
     u.crossing=left===right?(u.side===0?1:5):left<right?1:5
    }
    const bx=u.crossing
    if(onBank&&Math.abs(u.x-bx)>.12)goal={x:bx,y:onBank<0?4.26:5.74}
    else goal={x:bx,y:toSide<0?4.20:5.80}
   }else delete u.crossing
  }
  const angle=Math.atan2(goal.y-u.y,goal.x-u.x)
  const agility=profile.agility||1
  const offsets=[0,.22,-.22,.44,-.44,.68,-.68,1,-1,1.35,-1.35,1.65,-1.65,2.1,-2.1,Math.PI]
  let best=null,score=-Infinity
  for(const a of offsets){
   const theta=angle+a,p={x:exact(bound(u.x+Math.cos(theta)*step,-.28,6.28)),y:exact(bound(u.y+Math.sin(theta)*step,-.28,10.28))}
   if(distance(p,u)<.002||!freePath(g,u,u,p))continue
   const dir=u.heading??angle,turn=Math.abs(Math.atan2(Math.sin(theta-dir),Math.cos(theta-dir)))
   const separation=active(g).filter(v=>v.uid!==u.uid&&v.side===u.side&&!!v.air===!!u.air&&troop(v)).reduce((cost,v)=>cost+Math.max(0,.68-distance(p,v)),0)
   const value=(distance(u,goal)-distance(p,goal))*5-turn*.075/agility-separation*.14+(bridge&&Math.abs(p.x-u.crossing)<.12?.035:0)
   if(value>score){best={...p,theta};score=value}
  }
  if(best){
   u.x=best.x;u.y=best.y;u.heading=best.theta;u.velocity=step
   u.runDistance=Math.min(2.2,(u.runDistance||0)+distance(from,u))
   event(g,'move',{uid:u.uid,from,to:cell(u.x,u.y),stance:profile.stance,retreat,strafe})
  }else{u.velocity=0;u.runDistance=0
  }
 }
}
function movement(g,orders,now=null){
 if(g.free&&now!==null)return freeMovement(g,orders,now)

 const init=initiative(g)
 function step(u){
  const ts=ordered(g,u,targets(g,u),orders[u.side].priority?.[u.uid])
  if(!ts.length)return false
  const inRange=(p,t)=>now===null?d(p,t)<=u.range:rushReach(p,t,u.range)
  if(ts.some(t=>inRange(u,t)||now!==null&&inRange(u,rushPosition(t,now))))return false
  // Breadth-first search to a legal attack tile. Nearest reachable attack tile wins;
  // tie: preferred target, target Manhattan distance, mirrored coordinates.
  const queue=[{x:u.x,y:u.y,first:null,depth:0}],seen=new Set([u.x+','+u.y]);let best=null
  for(let i=0;i<queue.length;i++){
   const p=queue[i];if(best&&p.depth>best.depth)break
   const target=ts.find(t=>inRange(p,t))
   if(p.first&&target){const rank=ts.indexOf(target);if(!best||rank<best.rank)best={...p,rank};continue}
   const steps=now===null?neighbors(p):rushSteps(g,u,p)
   for(const v of steps.sort((a,b)=>{
    if(now!==null&&ts[0]){
     const score=v=>Math.hypot(v.x-ts[0].x,v.y-ts[0].y)+.45*Math.hypot(v.x-p.x,v.y-p.y)
     const delta=score(a)-score(b)
     if(delta)return delta
    }
    return bySide(u.side,a,b)
   })){
    const k=v.x+','+v.y
    if(!seen.has(k)&&traversable(g,u,v)){seen.add(k);queue.push({...v,first:p.first||v,depth:p.depth+1})}
   }
  }
  if(!best)return false
  return relocate(g,u,best.first)
 }
 const lists=[0,1].map(s=>allies(g,s).filter(u=>troop(u)&&(now===null?u.born<g.round:(u.stepAt||0)<=now)&&!u.root&&!u.freeze).sort((a,b)=>bySide(s,a,b)))
 for(let i=0;i<Math.max(lists[0].length,lists[1].length);i++)for(const s of [init,1-init]){
  const u=lists[s][i];if(!u)continue
  for(let k=0;k<(now===null?u.speed+u.speedBoost:1);k++){const from=cell(u.x,u.y);if(!step(u))break;if(now!==null){
   u.travelFrom=from;u.departed=now
   u.stepAt=now+Math.round(16*Math.hypot(u.x-from.x,u.y-from.y)/Math.max(1,u.speed+u.speedBoost))
  }event(g,'move',{uid:u.uid,from,to:cell(u.x,u.y)})}
 }
}
function attack(g,orders,now=null){
 const hits=new Map()
 for(const u of active(g)){
  if(now!==null&&Math.max(u.hitAt||0,u.stepAt||0)>now)continue
  if(!u.dmg||!u.awake||u.freeze||u.silence)continue
  const v=ordered(g,u,targets(g,u).filter(v=>now===null?d(u,v)<=u.range:rushReach(u,rushPosition(v,now),u.range)),orders[u.side].priority?.[u.uid])[0]
  if(!v)continue
  if(now!==null){u.hitAt=now+(structure(u)?16:u.speed>=3?13:u.speed===2?15:18);if(g.free)u.holdUntil=now+5}
  const n=u.dmg+u.boost
  const affected=u.splash?[v,...targets(g,u).filter(w=>w.uid!==v.uid&&(g.free?distance(v,w)<=1.25:d(v,w)===1))]:[v]
  for(const t of affected)hits.set(t.uid,(hits.get(t.uid)||0)+n)
  event(g,'attack',{...(g.rush?{melee:u.range===1,side:u.side}:{}),uid:u.uid,target:v.uid,from:cell(u.x,u.y),to:cell(v.x,v.y)})
 }
 damages(g,hits)
}
function towerMin(g,s){return Math.min(...allies(g,s).filter(u=>u.type==='tower').map(u=>u.hp))}
function settle(g,before){
 const regulation=g.rush?30:12
 if(kings(g))return
 if(g.round>regulation&&g.crowns.some((v,i)=>v>before[i])){
  if(g.crowns[0]-before[0]!==g.crowns[1]-before[1])return finish(g,g.crowns[0]-before[0]>g.crowns[1]-before[1]?0:1,'sudden')
 }
 const last=g.beginner?8:regulation
 if(g.round===last&&g.crowns[0]!==g.crowns[1])return finish(g,g.crowns[0]>g.crowns[1]?0:1,'crowns')
 if(g.round===(g.beginner?8:regulation+(g.rush?6:3))){
  if(g.crowns[0]!==g.crowns[1])return finish(g,g.crowns[0]>g.crowns[1]?0:1,'crowns')
  const a=towerMin(g,0),b=towerMin(g,1)
  return finish(g,a===b?null:a>b?0:1,'hp')
 }
}
export function resolve(g,orders){
 for(const s of [0,1]){const e=validate(g,s,orders?.[s]);if(e)throw Error(e)}
 const before=g.crowns.slice();g.events=[]
 powers(g,orders);spells(g,orders)
 if(kings(g))return g
 deploy(g,orders);movement(g,orders);attack(g,orders);settle(g,before)
 return advance(g)
}
function advance(g){
 for(const u of active(g)){
  if(!g.rush||!g.pulse){u.root=Math.max(0,u.root-1);u.freeze=Math.max(0,u.freeze-1);u.silence=Math.max(0,u.silence-1);u.boost=0;u.speedBoost=0}
  if(u.type==='building'&&!allies(g,u.side).some(v=>v.id===65&&(g.free?distance(u,v)<=1.25:d(u,v)===1))&&--u.life<=0){u.hp=0;event(g,'expire',{uid:u.uid})}
 }
 cleanup(g)
 if(g.state==='playing'){g.round++;for(const p of g.players)p.mana=Math.min(10,p.mana+(g.rush?(g.flux||g.round>=21?2:1):(g.round>=10?3:2)))}
 return g
}
export function view(g,s,submitted=[false,false]){
 const v=clone(g);delete v.seed;delete v.strikes
 v.side=s;v.submitted=submitted.map(Boolean)
 v.players=v.players.map((p,i)=>i===s?{mana:p.mana,heroUsed:p.heroUsed,hand:p.deck.slice(0,4),next:p.deck[4]}:{mana:p.mana,heroUsed:p.heroUsed})
 return v
}
export function bot(g,s){
 const o={round:g.round,cards:[]}
 let budget=g.players[s].mana
 const own=allies(g,s),foes=enemies(g,s)
 const hero=own.find(u=>roster[u.id]?.hero&&!u.freeze&&!u.silence)
 if(hero&&!g.beginner&&!g.players[s].heroUsed){
  const h=roster[hero.id].hero
  let pow=null
  if(h==='rally'&&own.some(v=>troop(v)&&v.uid!==hero.uid&&(g.free?distance(hero,v)<=1.25:d(hero,v)===1)&&foes.some(f=>d(v,f)<=v.range)))pow={uid:hero.uid}
  if(h==='repel'&&foes.some(v=>troop(v)&&(g.free?distance(v,hero)<=1.25:d(v,hero)===1)))pow={uid:hero.uid}
  if(h==='silence'&&foes.some(v=>troop(v)&&Math.abs(v.x-hero.x)<=1&&Math.abs(v.y-hero.y)<=1))pow={uid:hero.uid}
  if(h==='palisade'){
   const tile=(g.free?around(hero,.85):neighbors(hero)).filter(p=>placement(g,s,p)).sort((a,b)=>d(a,{x:hero.x,y:s?5:6})-d(b,{x:hero.x,y:s?5:6}))[0]
   if(tile&&foes.some(v=>d(hero,v)<=4))pow={uid:hero.uid,...tile}
  }
  if(h==='blink'){
   const goal=foes.filter(v=>v.type==='tower').sort((a,b)=>a.hp-b.hp||d(hero,a)-d(hero,b))[0]
   if(goal&&d(hero,goal)>2){const ps=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=cell(x,y);if(metric(g,hero,q)<=4&&traversable(g,hero,q))ps.push(q)}
    ps.sort((a,b)=>d(a,goal)-d(b,goal)||bySide(s,a,b));if(ps[0]&&d(ps[0],goal)<d(hero,goal))pow={uid:hero.uid,...ps[0]}}
  }
  if(h==='wander'&&g.round>=4&&bank(s,hero.y)&&foes.some(v=>v.type==='tower'))pow={uid:hero.uid}
  if(pow&&!validate(g,s,{...o,power:pow}))o.power=pow
 }
 const candidates=hand(g,s).map(i=>roster[i]).sort((a,b)=>b.cost-a.cost)
 // Save resources for a heavy card instead of cycling every available cheap card.
 const heavy=candidates.find(c=>c.cost>=6&&c.cost>budget)
 const urgent=foes.some(v=>troop(v)&&own.some(t=>t.type==='tower'&&d(t,v)<=2))
 if(heavy&&!urgent&&g.round<12)return o
 for(const c of candidates){
  if(o.cards.length>=(g.beginner?1:2)||c.cost>budget)continue
  let chosen=null,best=-Infinity
  const points=[]
  for(let y=0;y<H;y+=g.free?.5:1)for(let x=0;x<W;x+=g.free?.5:1)points.push(cell(x,y))
  if(g.free&&c.type==='spell')points.push(...active(g).map(u=>cell(u.x,u.y)))
  for(const p of points){
   const {x,y}=p
   if(c.type==='spell'){
    const xs=active(g).filter(u=>area(c,p,u,s,g.free))
    let score=0,threshold=1
    if(c.effect==='copy'){
     const src=xs.find(u=>u.side===s&&troop(u)&&!roster[u.id].hero)
     if(src&&neighbors(src).some(t=>!at(g,t).length&&!river(t)))score=src.dmg/2+src.range/4
     threshold=2
    }else if(c.effect==='damage'){
     const targets=xs.filter(u=>u.side!==s&&(!c.ground||!u.air))
     if(c.id===56)targets.sort((a,b)=>b.hp-a.hp).splice(1)
     score=targets.reduce((n,u)=>n+(u.type==='tower'?Math.min(u.hp,Math.ceil(c.value/2))*(u.hp<=Math.ceil(c.value/2)?1:0.25):Math.min(u.hp,c.value)*0.4),0)
     threshold=c.cost*0.42
    }else if(c.effect==='heal')score=xs.filter(u=>u.side===s&&troop(u)).reduce((n,u)=>n+Math.min(c.value,u.max-u.hp)*.4,0)
    else if(c.effect==='buff')score=xs.filter(u=>u.side===s&&troop(u)&&foes.some(v=>d(u,v)<=u.range+u.speed)).length
    else score=xs.filter(u=>u.side!==s&&troop(u)&&own.some(v=>v.type==='tower'&&d(u,v)<=4)).length
    if(score>best&&score>=threshold){best=score;chosen=p}
   }else if(placement(g,s,p)&&!o.cards.some(a=>d(a,p)===0)){
    const ts=enemies(g,s).filter(u=>c.target==='T'?structure(u):c.target==='L'?u.air:c.target==='A'||!u.air)
    const distance=Math.min(...ts.map(t=>metric(g,p,t))),bridge=g.free?0:Math.min(Math.abs(x-1),Math.abs(x-5))
    const congestion=own.filter(u=>troop(u)&&d(u,p)<=1).length;const score=-distance-bridge*0.4-congestion*.6+(c.type==='building'&&ts.some(t=>d(p,t)<=c.range)?4:0)
    if(score>best){best=score;chosen=p}
   }
  }
  if(chosen){const trial={...o,cards:[...o.cards,{id:c.id,...chosen}]};if(!validate(g,s,trial)){o.cards=trial.cards;budget-=c.cost}}
 }
 return o
}
// Instant local orders share validation, costs and combat rules with campaign play.
function castNow(g,order){
 if(!g.rush||order.cards.length>1)return 'order'
 const err=validate(g,0,order);if(err)return err
 const pair=[order,{round:g.round,cards:[]}],before=g.crowns.slice()
 g.events=[];powers(g,pair);spells(g,pair)
 if(!kings(g)){deploy(g,pair);if(g.round>30&&g.crowns[0]>before[0])finish(g,0,'sudden')}
 return null
}
function pulse(g){
 if(!g.rush||g.state!=='playing')return
 const now=g.pulse=(g.pulse||0)+1,before=g.crowns.slice(),boundary=now%20===0
 g.events=[]
 for(const u of g.units)if(u.untilPulse){
  for(const [key,end] of Object.entries(u.untilPulse))if(now>=end){
   u[key]=0;delete u.untilPulse[key];event(g,'statusEnd',{uid:u.uid,key})
  }
 }
 const orders=[{round:g.round,cards:[]},boundary?bot(g,1):{round:g.round,cards:[]}]
 if(boundary){powers(g,orders);spells(g,orders);if(kings(g))return;deploy(g,orders)}
 movement(g,orders,now);if(g.free)freeCombat(g,now);else attack(g,orders,now)
 if(boundary){settle(g,before);advance(g)}
 else if(!kings(g)&&g.round>30&&g.crowns.some((v,i)=>v!==before[i]))settle(g,before)
}
function openRush(g){
 if(g.rush||g.round!==1||g.units.length!==6)return
 g.rush=true;g.free=true
 for(const player of g.players){
  const i=player.deck.findIndex(id=>roster[id].hero)
  if(i>=4)[player.deck[3],player.deck[i]]=[player.deck[i],player.deck[3]]
 }
 for(const side of [0,1])spawn(g,roster[2],side,cell(5,side?7:3),{born:0})
}
export const Tactics={rushGeometry,assistPlacement,placementReason,squadSize,wardSize,formation,combatProfile,attackDistance,freeInside,freeTerritory,rushRadius,openRush,pulse,castNow,VERSION,roster,decks,regions,chapterDeck,make,validDeck,hand,next,placement,validate,resolve,view,bot,area}
