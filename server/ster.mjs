// Sterfang ruleset 3. Shared verbatim by the Worker, local bot and client prediction.
export const Ster=(()=>{
const cards=[null,
{"id": 1, "name": "Voss", "cost": 2, "type": "G", "rarity": 1, "count": 1, "hp": 320, "dmg": 96, "delay": 1.0, "r": 1.0, "speed": 2.0, "mask": "G", "role": "Verkenner", "effect": "Lintflits. Na 4 m lopen volgt een sprint van 1 m naar zijn doel. Een muur stopt hem.", "counter": "Granite"},
{"id": 2, "name": "Quill", "cost": 3, "type": "G", "rarity": 1, "count": 1, "hp": 340, "dmg": 84, "delay": 1.0, "r": 5.0, "speed": 1.3, "mask": "GL", "role": "Luchtafweer", "effect": "Windschot. Eerste pijl tegen een vlieger doet 60 extra schade, eenmaal per inzet.", "counter": "Voss"},
{"id": 3, "name": "Granite", "cost": 4, "type": "G", "rarity": 2, "count": 1, "hp": 1100, "dmg": 78, "delay": 1.5, "r": 1.0, "speed": 0.9, "mask": "G", "role": "Voorhoede", "effect": "Sluitsteen. Begint met 180 schild. Een brekende treffer draagt geen restschade over.", "counter": "Nachtmotten"},
{"id": 4, "name": "Luma", "cost": 4, "type": "G", "rarity": 3, "count": 1, "hp": 420, "dmg": 118, "delay": 1.6, "r": 4.0, "speed": 1.2, "mask": "GL", "role": "Zwermbreker", "effect": "Sterrenketel. Raakt alle geldige doelen binnen 1,4 m van het trefpunt.", "counter": "Nyx op korte afstand"},
{"id": 5, "name": "Raja", "cost": 3, "type": "G", "rarity": 2, "count": 1, "hp": 480, "dmg": 135, "delay": 1.3, "r": 1.0, "speed": 1.8, "mask": "B", "role": "Doorbraak", "effect": "Kroonsprong. Na 3 m aanloop geeft de eerste gebouwtreffer 90 extra schade.", "counter": "Doornwal"},
{"id": 6, "name": "Boreas", "cost": 4, "type": "G", "rarity": 3, "count": 1, "hp": 760, "dmg": 95, "delay": 1.4, "r": 1.5, "speed": 1.0, "mask": "G", "role": "Vertrager", "effect": "IJsgrens. Elke slag vertraagt de loopsnelheid van het doel 30% voor 1,5 s.", "counter": "Cinder"},
{"id": 7, "name": "Cinder", "cost": 5, "type": "L", "rarity": 4, "count": 1, "hp": 640, "dmg": 140, "delay": 1.6, "r": 3.0, "speed": 1.3, "mask": "GL", "role": "Luchtsteun", "effect": "Ovenadem. Een kegel van 60° tot 3 m raakt alle doelen voor hem.", "counter": "Nevelval"},
{"id": 8, "name": "Fern", "cost": 2, "type": "G", "rarity": 1, "count": 1, "hp": 255, "dmg": 42, "delay": 1.0, "r": 3.0, "speed": 1.4, "mask": "G", "role": "Ondersteuning", "effect": "Lentezwaai. Vervangt een schot door 60 herstel voor de meest gewonde andere bondgenoot in bereik.", "counter": "Vonkenregen"},
{"id": 9, "name": "Volt", "cost": 3, "type": "G", "rarity": 2, "count": 1, "hp": 365, "dmg": 110, "delay": 1.2, "r": 4.0, "speed": 1.5, "mask": "GL", "role": "Onderbreker", "effect": "Donderslag. Eerste treffer onderbreekt de aanloop van één troep en verdooft 0,4 s.", "counter": "Mosmuizen"},
{"id": 10, "name": "Nyx", "cost": 4, "type": "G", "rarity": 4, "count": 1, "hp": 475, "dmg": 165, "delay": 1.2, "r": 1.0, "speed": 1.9, "mask": "G", "role": "Flankaanval", "effect": "Blijft 2 s verborgen of tot de eerste aanvalsvoorbereiding. Gebiedsschade raakt haar wel.", "counter": "Luma"},
{"id": 11, "name": "Atlas", "cost": 5, "type": "G", "rarity": 3, "count": 1, "hp": 1550, "dmg": 155, "delay": 1.8, "r": 1.0, "speed": 0.8, "mask": "B", "role": "Belegeraar", "effect": "Eilandwacht. Bij sterven 120 schade binnen 2 m aan gronddoelen, 30 aan vaste torens.", "counter": "Mosmuizen"},
{"id": 12, "name": "Kitsu", "cost": 3, "type": "G", "rarity": 2, "count": 2, "hp": 190, "dmg": 65, "delay": 1.0, "r": 1.0, "speed": 1.7, "mask": "G", "role": "Dubbele druk", "effect": "Twee vossen. Op een grens tussen routes volgt elk een eigen oever.", "counter": "Luma"},
{"id": 13, "name": "Mosmuizen", "cost": 1, "type": "G", "rarity": 1, "count": 4, "hp": 60, "dmg": 26, "delay": 0.8, "r": 0.7, "speed": 1.9, "mask": "G", "role": "Afleiding", "effect": "Vier lichamen blokkeren een aanvaller. Kunnen geen luchteenheden raken.", "counter": "Vonkenregen"},
{"id": 14, "name": "Nachtmotten", "cost": 2, "type": "L", "rarity": 1, "count": 3, "hp": 100, "dmg": 40, "delay": 1.0, "r": 1.0, "speed": 1.8, "mask": "GL", "role": "Luchtzwerm", "effect": "Drie vliegers volgen samen de kortste rechte lijn naar hun doel.", "counter": "Quill"},
{"id": 15, "name": "Fablefang", "cost": 5, "type": "G", "rarity": 5, "count": 1, "hp": 930, "dmg": 145, "delay": 1.4, "r": 1.3, "speed": 1.2, "mask": "G", "role": "Tegenaanval", "effect": "Morgenlicht. Eenmaal onder 50% leven krijgen andere eigen troepen binnen 3 m 25% extra loopsnelheid gedurende 4 s.", "counter": "Boreas"},
{"id": 16, "name": "Vonkenregen", "cost": 2, "type": "S", "rarity": 1, "count": 0, "hp": 0, "dmg": 130, "delay": 0.0, "r": 2.0, "speed": 0.0, "mask": "GL", "role": "Zwerm wissen", "effect": "Na 0,6 s één inslag. Vaste torens krijgen 26 schade.", "counter": "Granite"},
{"id": 17, "name": "IJsring", "cost": 3, "type": "S", "rarity": 3, "count": 0, "hp": 0, "dmg": 0, "delay": 0.0, "r": 2.4, "speed": 0.0, "mask": "GL", "role": "Tijd winnen", "effect": "Na 0,5 s bevriezen troepen 1,5 s en tijdelijke gebouwen 0,75 s. Vaste torens blijven actief.", "counter": "Gespreid spelen"},
{"id": 18, "name": "Lenteregen", "cost": 3, "type": "S", "rarity": 2, "count": 0, "hp": 0, "dmg": 0, "delay": 0.0, "r": 2.5, "speed": 0.0, "mask": "GL", "role": "Herstel", "effect": "Na 0,5 s vier pulsen van 55 herstel op eigen troepen, telkens 1 s uit elkaar.", "counter": "Luma"},
{"id": 19, "name": "Sterrenval", "cost": 5, "type": "S", "rarity": 4, "count": 0, "hp": 0, "dmg": 460, "delay": 0.0, "r": 2.2, "speed": 0.0, "mask": "GL", "role": "Verdediging breken", "effect": "Na 1,2 s één inslag. Vaste torens krijgen 92 schade. Een slapende kern ontwaakt.", "counter": "Posities spreiden"},
{"id": 20, "name": "Wilde wind", "cost": 2, "type": "S", "rarity": 2, "count": 0, "hp": 0, "dmg": 55, "delay": 0.0, "r": 2.0, "speed": 0.0, "mask": "GL", "role": "Terugduwen", "effect": "Na 0,4 s schuiven troepen 1,5 m naar hun thuiszijde. Annuleert aanloop. Raakt geen gebouwen.", "counter": "Gespreide aanval"},
{"id": 21, "name": "Doornwal", "cost": 3, "type": "B", "rarity": 1, "count": 1, "hp": 880, "dmg": 40, "delay": 0.0, "r": 0.0, "speed": 0.0, "mask": "G", "role": "Omleiden", "effect": "Leeft 18 s. Elke ontvangen contactslag binnen 1,5 m kaatst 40 terug naar de aanvaller.", "counter": "Quill"},
{"id": 22, "name": "Nevelval", "cost": 2, "type": "B", "rarity": 2, "count": 1, "hp": 350, "dmg": 110, "delay": 1.0, "r": 4.5, "speed": 0.0, "mask": "L", "role": "Luchtdekking", "effect": "Leeft 14 s. Raakt alleen vliegers en vertraagt ze 25% gedurende 1 s.", "counter": "Raja"},
{"id": 23, "name": "Sterrenboog", "cost": 6, "type": "B", "rarity": 4, "count": 1, "hp": 820, "dmg": 90, "delay": 1.5, "r": 10.0, "speed": 0.0, "mask": "G", "role": "Afstandsdruk", "effect": "Leeft 22 s. Na 2 s laden schiet hij op het dichtste gronddoel, ook op een vaste toren. Geen minimumafstand.", "counter": "Mosmuizen"},
{"id": 24, "name": "Wortelnest", "cost": 4, "type": "B", "rarity": 3, "count": 1, "hp": 620, "dmg": 0, "delay": 0.0, "r": 0.0, "speed": 0.0, "mask": "G", "role": "Route bewaken", "effect": "Leeft 16 s. Laat na 1, 6 en 11 s twee Mosmuizen op de eigen route los.", "counter": "Sterrenval"},
{"id": 25, "name": "Bron", "cost": 4, "type": "B", "rarity": 2, "count": 1, "hp": 560, "dmg": 0, "delay": 0.0, "r": 3.0, "speed": 0.0, "mask": "GL", "role": "Verdedigingspost", "effect": "Leeft 15 s. Op seconde 2, 4, 6, 8, 10, 12 en 14 krijgen eigen troepen binnen bereik 55 herstel.", "counter": "Sterrenboog"},
]
const decks=[{"name": "Snelle oversteek", "order": [1, 5, 2, 13, 16, 21, 14, 20], "plan": "Lok een muur met Voss. Laat Raja langs de andere oever springen zodra de muur uit de hand is.", "risk": "Een zware groep dwingt Quill vaak twee taken tegelijk te doen."}, {"name": "Langzame opmars", "order": [11, 8, 2, 13, 16, 18, 22, 4], "plan": "Start Atlas achterin bij 9 mana. Fern loopt erachter. Houd de muizen voor de andere flank.", "risk": "Druk tegelijk op twee oevers voordat Atlas het water bereikt."}, {"name": "Verdedig en keer", "order": [6, 2, 21, 1, 19, 14, 5, 17], "plan": "Trek de spits naar de wal. Laat een overlevende Quill achter Raja de rivier overgaan.", "risk": "Een langeafstandswapen buiten bereik dwingt een voortijdige aanval."}, {"name": "Belegering", "order": [23, 3, 13, 9, 16, 22, 20, 1], "plan": "Zet Granite voor de boog. Gebruik de wind om een korte blokkade weg te duwen.", "risk": "Een tweede grondgroep kan de boog lang genoeg afleiden."}, {"name": "Spreuk uitlokken", "order": [12, 14, 13, 24, 5, 4, 17, 16], "plan": "Stuur de motten vooruit. Komt de regen van vonken, speel dan muizen naast Raja.", "risk": "Twee betaalbare bronnen van gebiedsschade doorbreken dit patroon."}, {"name": "Wisselstroom", "order": [15, 10, 7, 8, 25, 9, 20, 5], "plan": "Vang de eerste aanval rond de Bron op. Laat Nyx via het stroompad naar de vrije buitenroute lopen.", "risk": "Een vroege aanval straft de dure openingshand."}]
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rel=(s,y)=>s?30-y:y, lane=x=>x<6?3:x>12?15:9
const troop=u=>u.type==='G'||u.type==='L',fixed=u=>u.type==='T'
function valid(deck){
 if(!Array.isArray(deck)||deck.length!==8||new Set(deck).size!==8||!deck.every(i=>Number.isInteger(i)&&cards[i]))return false
 const a=deck.map(i=>cards[i])
 return a.filter(troop).length>=3&&a.filter(c=>c.type==='B').length<=2
}
function start(g,now){
 g.started=now+3000;g.sim=now;g.until=g.started+180000;g.extra=false;g.tick=-60
 g.hp=[2200,2200];g.crowns=[0,0];g.uid=0;g.units=[];g.fx=[];g.casts=[];g.serial=0
 g.players=g.loadouts.map((deck,i)=>({deck:deck.slice(),seq:0,m:280,loss:0,last:-100,damage:[0,0,0],levels:Object.fromEntries(deck.map((id,j)=>[id,g.custom?g.equipment[i].levels[j]:1]))}))
 for(const s of [0,1])for(const x of [3,9,15]){
  const core=x===9,h=core?2200:1200
  g.units.push({uid:++g.uid,id:0,type:'T',core,s,x,y:rel(s,core?3:7),h,max:h,r:core?6:5.5,dmg:core?85:68,delay:core?20:18,mask:'GL',awake:!core,ready:0,freeze:0})
 }
}
function make(deck,bot,arena=0){
 const g={match:'local',loadouts:[deck,bot],arena,state:'playing',live:true,liveVersion:3}
 start(g,0);return g
}
function view(g,s){
 const {tick,started,sim,arena,extra,units,casts,fx,hp,crowns,match,custom,until,uid,serial,state}=g
 return {live:true,liveVersion:3,state,match,arena,extra,tick,started,sim,until,units,casts,fx,hp,crowns,uid,serial,custom:!!custom,side:s,players:g.players.map((p,i)=>s===i?p:{m:0,loss:0,damage:[0,0,0]})}
}
// IDs 0–2 are the original open arenas. 3–38 are chapters, 39–50 are vaults.
const worlds=[
 ['Bosstroom','Na de bladoversteek herstellen troepen 80 leven.',8],
 ['IJspad','Bij aankomst vertraagt het blad vijanden binnen 3 m voor 2 s.',6],
 ['Vuurbrug','Bij aankomst raakt een vonk vijandelijke troepen binnen 2 m voor 90.',7],
 ['Maanmist','Het blad verbergt aankomende troepen maximaal 2 s tot hun eerste aanval.',10],
 ['Zandwind','Het blad geeft na aankomst 4 s lang 25% extra snelheid.',5],
 ['Sterrenlicht','Een oversteek op het blad levert 100 schild op. Schilden stapelen niet.',3]
]
function board(arena){
 if(arena<3)return {skin:[0,1,3][arena],period:arena===2?400:600,reverse:false,world:-1}
 const index=arena-3,vault=index>=36,chapter=vault?(index-36)*3+2:index,region=Math.floor(chapter/3),world=region%6
 const boss=!vault&&chapter%3===2,night=region>=6
 const period=(vault?15:night?[26,22,18][chapter%3]:[30,28,24][chapter%3])*20
 const deck=(vault?[2,3,1,4,0,5][world]:[[0,4,1],[4,2,3],[1,3,5],[2,5,4],[3,0,2],[5,1,5]][world][chapter%3])
 const order=[...decks[deck].order],shift=(world+Number(night)*2+(vault?3:0))%4
 order.push(...order.splice(0,shift))
 const guardian=[3,6,7,10,5,15][world]
 if((boss||vault)&&!order.includes(guardian))order[0]=guardian
 return {index,world,skin:world,region,night,boss,vault,period,reverse:night!==vault,deck,order,
  pace:vault?20:Math.max(28,85-2*chapter-(boss?10:0)),rule:worlds[world][1],title:worlds[world][0]}
}
const boards=Array.from({length:51},(_,i)=>board(i))
function tide(g){
 const b=boards[g.arena]
 return (Math.floor(Math.max(0,g.tick)/b.period)+Number(b.reverse))%2?15:3
}
function event(g,kind,u,to=u,value=0){
 g.fx.push({n:++g.serial,t:g.tick,kind,x:u.x,y:u.y,x2:to.x,y2:to.y,s:u.s,value})
 if(g.fx.length>70)g.fx.shift()
}
function spots(g,c,x,y){
 const obstacles=g.units.filter(u=>!troop(u)&&u.h>0)
 const out=[]
 for(let i=0;i<c.count;i++){
  const v=x+(i-(c.count-1)/2)*.5
  let ok=false
  for(const [a,b] of (troop(c)?[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5],[1,0],[-1,0],[0,1],[0,-1]]:[[0,0]])){
   const z={x:v+a,y:y+b},r=troop(c)?1.2:2
   if(z.x<.4||z.x>17.6||z.y<.5||z.y>29.5||Math.abs(z.y-15)<2||obstacles.some(o=>Math.abs(o.x-z.x)<r&&Math.abs(o.y-z.y)<r)||out.some(o=>dist(o,z)<.49))continue
   out.push(z);ok=true;break
  }
  if(!ok)return null
 }
 return out
}
function spawn(g,s,id,pos,path,leaf,lv=1){
 const c=cards[id],m=troop(c)?1+.03*(lv-1):1,h=Math.round(c.hp*m),ready=g.tick+(troop(c)?12:20)
 const u={uid:++g.uid,id,s,type:c.type,...pos,path,leaf,h,max:h,dmg:Math.round(c.dmg*m),mask:c.mask,r:c.r,speed:c.speed,delay:Math.round(c.delay*20),ready,freeze:0,travel:0,shield:id===3?180:0,hidden:id===10?ready+40:0}
 if(c.type==='B')u.end=ready+[18,14,22,16,15][id-21]*20
 g.units.push(u);event(g,'spawn',u)
}
function place(g,s,d){
 const p=g.players[s],c=Number.isInteger(d.id)?cards[d.id]:null,err=(error,status=400)=>({error,status})
 if(g.state!=='playing'||d.match!==g.match||g.tick<0)return err('Wacht op de start.',409)
 if(d.seq===p.seq&&p.seq>0)return
 if(d.seq!==p.seq+1||p.last===g.tick)return err('Zet verlopen.',409)
 if(!Number.isInteger(d.id)||!p.deck.slice(0,4).includes(d.id))return err('Kaart niet in je hand.')
 if(p.m<c.cost*56)return err('Niet genoeg mana.')
 const {x,y}=d
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>17||y<0||y>30)return err('Kies een vak binnen de arena.')
 if(c.type==='S'){
  g.casts.push({s,x,y,id:d.id,t:g.tick+[12,10,10,24,8][d.id-16],left:d.id===18?4:1})
 }else{
  if(rel(s,y)<1||rel(s,y)>13)return err('Kies een plek op je eigen helft.')
  const list=spots(g,c,x,y)
  if(!list)return err('Deze plek is bezet.')
  list.forEach((v,i)=>{
   let path=lane(x)
   if(x===6||x===12)path=d.id===12?x+(i?3:-3):Math.abs(d.path-x)===3&&Number.isInteger(d.path)?d.path:9
   spawn(g,s,d.id,v,path,path===9&&d.leaf===true&&c.type==='G',p.levels[d.id])
  })
 }
 p.seq++;p.last=g.tick;p.m-=c.cost*56
 const i=p.deck.indexOf(d.id);p.deck[i]=p.deck[4];p.deck.splice(4,1);p.deck.push(d.id)
}
function advance(g,now){
 while(g.sim+50<=Math.min(now,g.until)){
  g.sim+=50;g.tick++
  if(g.tick<=0)continue
  step(g)
  if(g.hp.includes(0))return true
  if(g.tick>=3600){
   if(g.crowns[0]!==g.crowns[1]||g.tick>=4800)return true
   if(!g.extra){g.extra=true;g.until+=60000}
  }
 }
 return false
}
function step(g){
 const t=g.tick,units=g.units,by=new Map(units.map(u=>[u.uid,u]))
 for(const p of g.players){p.m+=g.extra?2:1;p.loss+=Math.max(0,p.m-560);p.m=Math.min(p.m,560)}
 g.fx=g.fx.filter(f=>t-f.t<38)
 const hits=[],add=(u,v,n)=>hits.push([u,v,n])
 const stop=(v,k)=>{v.freeze=Math.max(v.freeze,t+k);v.travel=0;v.aim=0}
 for(const u of units)if(u.end<=t)u.h=0
 for(const a of g.casts)if(t>=a.t){
  const c=cards[a.id]
  event(g,'spell',a,a,a.id)
  for(const v of units){
   if(!v.h||dist(a,v)>c.r)continue
   if(a.id===18){if(v.s===a.s&&troop(v))add(a,v,-55);continue}
   if(v.s===a.s)continue
   if(a.id===17){if(!fixed(v))stop(v,troop(v)?30:15)}
   else if(a.id===20){
    if(!troop(v))continue
    add(a,v,55);v.travel=0
    if(!v.raft){
     const y=rel(v.s,v.y)
     v.y=rel(v.s,Math.max(v.type==='G'&&y>=16?16:.5,y-1.5))
    }
   }else add(a,v,fixed(v)?c.dmg/5:c.dmg)
  }
  a.t+=20;a.left--
 }
 g.casts=g.casts.filter(a=>a.left)
 const choices=new Map()
 for(const u of units){
  if(!u.h||u.ready>t||u.freeze>t||u.raft||fixed(u)&&!u.awake)continue
  const age=t-u.ready
  if(u.id===24){
   if([20,120,220].includes(age))for(const dx of [-.25,.25])spawn(g,u.s,13,{x:u.x+dx,y:rel(u.s,Math.min(14,rel(u.s,u.y)+1.1))},u.path,false)
   continue
  }
  if(u.id===25){if(age&&age%40===0)for(const v of units)if(v.s===u.s&&troop(v)&&dist(u,v)<=3)add(u,v,-55);continue}
  if(!u.r)continue
  const can=v=>v&&v.h>0&&v.s!==u.s&&!(v.hidden>t)&&
   (fixed(u)?troop(v):u.mask==='B'?!troop(v):u.mask.includes(v.type==='L'?'L':'G'))&&
   (!v.core||!units.some(b=>fixed(b)&&!b.core&&b.s===v.s&&b.h&&b.x===u.path)&&!(u.path===9&&g.crowns[u.s]===0))&&
   !(u.type==='G'&&Math.abs(v.y-u.y)>=2&&((u.y<=14&&v.y>=16)||(u.y>=16&&v.y<=14))&&dist(u,v)>u.r)
  const radius=troop(u)?Math.max(5,u.r):u.r
  let target=by.get(u.target)
  if(!can(target)||dist(u,target)>radius+(troop(u)?2:0)||u.id===23&&!u.aim){
   target=null;let best=Infinity
   for(const v of units)if(can(v)){
    const d=dist(u,v)
    if(d<=radius&&d<best){best=d;target=v}
   }
  }
  if(u.id===8){
   let gap=0
   for(const v of units)if(v!==u&&v.h&&v.s===u.s&&troop(v)&&dist(u,v)<=3&&v.max-v.h>gap){gap=v.max-v.h;target=v}
  }
  choices.set(u,target)
 }
 const plans=[]
 for(const u of units){
  if(!u.h||u.ready>t)continue
  if(u.raft){
   const f=(t-u.raft)/40
   u.x=9+(u.path-9)*f;u.y=rel(u.s,14+2*f)
   if(f>=1){
    u.raft=0;u.leaf=false
    const w=boards[g.arena].world
    if(w===0)add(u,u,-80)
    if(w===1||w===2)for(const v of units)if(v.s!==u.s&&troop(v)&&v.h&&dist(u,v)<=(w===1?3:2)){
     if(w===1)v.frost=t+40
     else add(u,v,90)
    }
    if(w===3)u.hidden=t+40
    if(w===4)u.rage=t+80
    if(w===5)u.shield=Math.max(u.shield,100)
    if(w>=0)event(g,'cross',u,u,w)
   }continue
  }
  if(!choices.has(u))continue
  const v=choices.get(u)
  if(u.target!==v?.uid){u.target=v?.uid;u.aim=0}
  if(v&&dist(u,v)<=u.r){
   if(!u.aim){
    u.hidden=0
    u.aim=Math.max(t+(u.id===23?40:troop(u)?7:8),u.next||0)
    if(u.id===23&&u.next)u.aim=Math.max(t+1,u.next)
   }
   if(t<u.aim)continue
   u.next=u.aim=t+u.delay
   event(g,'shot',u,v,u.id)
   if(v.s===u.s){add(u,v,-60);continue}
   let n=u.dmg
   if(u.id===2&&!u.used&&v.type==='L'){n+=60;u.used=true}
   if(u.id===5&&!u.used&&u.travel>=3){n+=90;u.used=true}
   if(u.id===9&&!u.used&&troop(v)){v.stun=t+8;u.used=true}
   if((u.id===6||u.id===22)&&troop(v)){if(u.id===6)v.frost=t+30;else v.mist=t+20}
   add(u,v,n)
   if(v.id===21&&dist(u,v)<=1.5)add(v,u,40)
   if(u.id===4||u.id===7)for(const w of units)if(w!==v&&w.h&&w.s!==u.s){
    const cone=dist(u,w)<=3&&((v.x-u.x)*(w.x-u.x)+(v.y-u.y)*(w.y-u.y))>=.866025*dist(u,v)*dist(u,w)
    if(u.id===4?dist(v,w)<=1.4:cone)add(u,w,n)
   }
  }else if(troop(u)){
   u.aim=0
   const y=rel(u.s,u.y)
   let dest=v
   if(u.type==='G'&&y>=14&&y<16){
    if(u.leaf){u.raft=t;u.path=tide(g);u.target=0;continue}
    dest={x:u.path,y:rel(u.s,16)}
   }else if(!dest){
    const bases=units.filter(b=>fixed(b)&&b.s!==u.s&&b.h)
    if(u.type==='L'){
     const options=bases.filter(b=>!b.core||g.crowns[u.s])
     dest=options.sort((a,b)=>dist(u,a)-dist(u,b))[0]
    }else if(y<16)dest={x:u.path,y:rel(u.s,14)}
    else if(u.path===9&&!g.crowns[u.s]){
     if(y<19)dest={x:9,y:rel(u.s,19)}
     else{u.path=tide(g);dest=bases.find(b=>b.x===u.path)}
    }else dest=bases.find(b=>b.x===u.path)||bases.find(b=>b.core)
   }
   if(!dest)continue
   // A melee target moving onto a bridge cannot pull a walker diagonally into open water.
   if(u.type==='G'&&y<14&&rel(u.s,dest.y)>14)dest={x:u.path,y:rel(u.s,14)}
   if(u.type==='G'&&y>=16&&rel(u.s,dest.y)<16)dest={x:lane(u.x),y:rel(u.s,16)}
   const d=dist(u,dest),sprint=u.id===1&&!u.used&&u.travel>=4&&v
   const m=Math.min(d,sprint?1:u.speed/20*(u.frost>t?.7:u.mist>t?.75:1)*(u.rage>t?1.25:1))
   if(sprint)u.used=true
   if(d)plans.push([u,u.x+(dest.x-u.x)*m/d,u.y+(dest.y-u.y)*m/d,m])
  }
 }
 for(const v of units)if(v.stun>t){stop(v,v.stun-t);v.stun=0}
 for(const [u,x,y,m] of plans){
  if(u.freeze>t)continue
  if(u.type==='G'&&units.some(v=>v!==u&&v.type==='G'&&v.h&&!v.raft&&v.ready<=t&&v.s===u.s&&dist(v,{x,y})<.49&&dist(v,{x,y})<dist(u,v)&&v.uid<u.uid))continue
  // Keep render and server coordinates stable on reflected paths.
  u.x=Math.round(x*1e6)/1e6;u.y=Math.round(y*1e6)/1e6;u.travel+=m
 }
 while(hits.length){
  const totals=new Map()
  for(const [a,v,n] of hits.splice(0).sort((a,b)=>b[2]-a[2])){
   if(!v.h)continue
   if(n>0&&v.shield){v.shield=Math.max(0,v.shield-n);event(g,'shield',v);continue}
   totals.set(v,(totals.get(v)||0)+n)
  }
  for(const [v,n] of totals){
   const before=v.h
   v.h=clamp(v.h-n,0,v.max);event(g,'hit',v,v,before-v.h)
   if(fixed(v)){
    const other=1-v.s,heart=units.find(b=>b.core&&b.s===v.s)
    g.players[other].damage[(v.x-3)/6]+=before-v.h
    if(v.core||!v.h)heart.awake=true
    if(v.core)g.hp[v.s]=v.h
    if(!v.h&&!v.core)g.crowns[other]++
   }
   if(v.id===15&&v.h&&v.h<v.max/2&&!v.used){
    v.used=true;for(const w of units)if(w!==v&&w.s===v.s&&troop(w)&&dist(w,v)<=3)w.rage=t+80
   }
   if(!v.h&&v.id===11)for(const w of units)if(w.s!==v.s&&w.type!=='L'&&dist(v,w)<=2)add(v,w,fixed(w)?30:120)
  }
 }
 for(const s of [0,1])if(!g.hp[s])g.crowns[1-s]=3
 g.units=units.filter(v=>v.h||fixed(v))
}
// Local rival uses only its own hand and visible positions.
function bot(g,s=1){
 const p=g.players[s],t=g.tick,b=boards[g.arena]
 if(t<12||t<(p.consider||0)||t<(b.pace||0))return
 p.consider=t+12
 const own=g.units.filter(u=>u.s===s&&u.h),enemy=g.units.filter(u=>u.s!==s&&u.h&&!(u.hidden>t)),troops=enemy.filter(troop)
 const threats=troops.filter(u=>rel(s,u.y)<17).sort((a,b)=>rel(s,a.y)-rel(s,b.y))
 const front=threats[0],urgent=front&&rel(s,front.y)<11
 const liveBeacons=enemy.filter(v=>fixed(v)&&!v.core).sort((a,b)=>a.h-b.h||a.x-b.x)
 const aim=liveBeacons[0]||enemy.find(u=>u.core)
 if(!aim)return
 const friendly=own.filter(troop),wounded=friendly.filter(u=>u.max-u.h>=45)
 const options=[],yOf=y=>clamp(Math.round(y),1,13)
 const push=(id,x,y,score,leaf=false)=>options.push({score,x:clamp(Math.round(x),1,17),y:rel(s,y),leaf,id,match:g.match,seq:p.seq+1})
 const resource=p.m/56
 const attackLane=lane(aim.x)
 for(const id of p.deck.slice(0,4)){
  const c=cards[id]
  if(c.cost*56>p.m)continue
  if(c.type==='S'){
   const targets=id===18?wounded:enemy
   for(const v of targets){
    if(id===17&&!troop(v)&&fixed(v)||id===20&&!troop(v))continue
    const site={x:Math.round(v.x),y:Math.round(v.y)}
    const hits=targets.filter(w=>dist(site,w)<=c.r)
    let score=0
    for(const w of hits){
     if(id===18)score+=Math.min(w.max-w.h,220)/55
     else if(id===17&&troop(w))score+=rel(s,w.y)<11?1.6:0.6
     else if(id===20&&troop(w))score+=rel(s,w.y)<11?1.8:0.7
     else if(c.dmg&&fixed(w))score+=w.h<=c.dmg/5?30:(resource>8?1.2:.1)
     else if(c.dmg)score+=Math.min(w.h,c.dmg)/110+(w.h<=c.dmg?2.8:0)
    }
    if(id===17&&!friendly.some(w=>dist(w,v)<5))score*=.25
    if(id===18&&hits.length<2&&v.max-v.h<150)score*=.4
    if(score>=2.6||resource>=9&&score>0)push(id,site.x,rel(s,site.y),score+1-c.cost*.25)
   }
   continue
  }
  if(c.type==='B'){
   if(id===23){
    push(id,attackLane,13,resource>=6?7:2)
   }else if(id===24){
    const path=urgent?lane(front.x):attackLane
    push(id,path,10,5.4)
   }else if(id===25){
    for(const w of wounded.filter(w=>rel(s,w.y)<=14))push(id,lane(w.x),yOf(rel(s,w.y)-.8),5+wounded.length*.3)
   }else if(front&&(id!==22||threats.some(v=>v.type==='L'))){
    push(id,lane(front.x),yOf(rel(s,front.y)-3),urgent?8:4)
   }
   continue
  }
  // Support an advancing tank, or spend spare mana on the threatened lane.
  if(front){
   const laneX=lane(front.x),can=c.mask.includes(front.type==='L'?'L':'G')
   let score=can?5+Number(urgent)*2+c.dmg/c.delay/100:0
   if((id===4||id===7)&&threats.filter(v=>dist(front,v)<2.5).length>1)score+=3
   if(id===13&&front.mask==='B')score-=2
   if(can)push(id,laneX,yOf(rel(s,front.y)-Math.max(1.3,Math.min(4,c.r-0.8))),score-c.cost*.22)
  }
  const main=friendly.filter(v=>v.max>=650&&rel(s,v.y)<18).sort((a,b)=>rel(s,b.y)-rel(s,a.y))[0]
  if(main&&id!==main.id&&(id===8||c.r>=3)&&rel(s,main.y)>4)push(id,lane(main.x),yOf(rel(s,main.y)-2.5),6.5+Number(id===8)*1.5)
  const attackScore=(c.mask==='B'?7.5:5)+Number(id===12||id===14)*.9-c.cost*.18
  if(c.mask==='B'&&c.hp>=1000)push(id,attackLane,9,attackScore)
  else push(id,attackLane,13,attackScore)
  if(p.seq%3===2&&c.type==='G'&&tide(g)===attackLane)push(id,9,13,attackScore+.2,true)
  if(c.cost<=2&&p.m>=480)push(id,attackLane===3?15:3,13,6)
 }
 if(!urgent&&resource<4.2)return
 if(b.index<6&&p.seq>=1&&t<p.last+Math.max(80,210-b.index*20))return
 for(const o of options.sort((a,b)=>b.score-a.score)){
  const spell=cards[o.id].type==='S'
  const alternatives=spell?[[0,0]]:[[0,0],[1,0],[-1,0],[0,2],[0,-2],[2,0],[-2,0],[0,-3]]
  for(const [dx,dy] of alternatives){
   const x=o.x+dx,y=rel(s,rel(s,o.y)+dy)
   if(!place(g,s,{...o,x,y})){p.consider=t+(b.pace||28);return}
  }
 }
}
return {boards,bot,cards,decks,valid,start,make,place,view,advance,tide,rel,lane,spots}
})()
