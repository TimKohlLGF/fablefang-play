globalThis.Rush=(()=>{
 const T=Tactics
 let g,stage,deck
 function collection(){
  return JSON.stringify({decks:T.decks,cards:T.roster.slice(1).map(c=>({
   id:c.id,name:c.names[0],cost:c.cost,hero:!!c.hero,type:c.type,hp:c.hp||0,damage:c.dmg||0
  }))})
 }
 function start(n,d=0,custom=null){
  const cards=custom===null?T.decks[d]:custom
  if(!Number.isInteger(n)||n<0||n>=48||!T.decks[d]||!T.validDeck(cards))throw Error('level/deck')
  stage=n;deck=d
  const r=Math.floor(n/8),j=n%8
  g=T.make(cards,T.chapterDeck(j<6?r*6+j:36+2*r+j-6),r,13007+n*8191)
  T.openRush(g)
  return read()
 }
 function read(error=''){
  const p=g.players[0],hero=g.units.find(u=>!u.side&&u.hp>0&&T.roster[u.id]?.hero)
  return JSON.stringify({stage,deck,error,round:g.round,pulse:g.pulse||0,done:g.state!=='playing',won:g.winner===0,
   stars:g.winner===0?1+g.units.filter(u=>u.type==="tower"&&!u.side&&!u.king&&u.hp>0).length:0,
   mana:p.mana,score:g.crowns,hero:hero&&!p.heroUsed?hero.uid:0,
   hand:T.hand(g,0).map(id=>({id,cost:T.roster[id].cost,name:T.roster[id].names[0]})),
   flights:(g.strikes||[]).filter(a=>a.released&&!a.melee).map(a=>({
    key:a.key,uid:a.uid,side:a.side,target:a.target,until:a.impactAt,
    fixed:!!a.aim,x:a.aim?.x??0,y:a.aim?.y??0
   })),
   units:g.units.filter(u=>u.hp>0).map(({uid,id,side,x,y,hp,max,king,air,type,freeze})=>({uid,id,side,x,y,hp,max,king,air,type,freeze})),events:error?[]:g.events})
 }
 function cast(id,x,y){
  let order={round:g.round,cards:[]}
  if(!id){
   const h=g.units.find(u=>!u.side&&u.hp>0&&T.roster[u.id]?.hero)
   if(!h)return read('power')
   order.power={uid:h.uid,x,y}
  }else{
   if(!T.hand(g,0).includes(id))return read('card')
   const p=T.roster[id].type==='spell'?{x,y}:T.assistPlacement(g,0,{x,y}).point
   order.cards=[{id,...p}]
  }
  return read(T.castNow(g,order)||'')
 }
 return {start,cast,collection,valid:T.validDeck,tick(){T.pulse(g);return read()}}
})()
