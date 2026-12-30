import {Tactics as T} from './engine.mjs'
let seed=0x5fab
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
function deck(required){
 const d=required?[required]:[]
 while(d.length<8){
  const pool=T.roster.slice(1).filter(c=>!d.includes(c.id)&&(!c.hero||!d.some(i=>T.roster[i].hero)))
  const hasTroops=d.filter(i=>T.roster[i].type==='troop').length
  const filter=d.length>=5&&hasTroops<3?pool.filter(c=>c.type==='troop'):pool
  d.push(filter[Math.floor(random()*filter.length)].id)
 }
 return d
}
const trials=10,rows=[]
for(const c of T.roster.slice(1)){
 let win=0,draw=0,loss=0,plays=0,playedMatches=0,towers=0,rounds=0
 for(let i=0;i<trials;i++){
  const a=deck(c.id),b=deck(),s=Math.floor(random()*2**32)
  for(const side of [0,1]){
   const g=T.make(...(side===0?[a,b]:[b,a]),i%6,s)
   let used=0
   while(g.state==='playing'){
    const orders=[T.bot(g,0),T.bot(g,1)]
    T.resolve(g,orders)
    used+=g.events.filter(e=>e.side===side&&e.id===c.id&&(e.type==='spell'||e.type==='deploy')).length
   }
   if(g.winner===side)win++;else if(g.winner===null)draw++;else loss++
   plays+=used;if(used>0)playedMatches++
   towers+=g.crowns[side];rounds+=g.round
  }
 }
 rows.push([c.id,c.names[0],win,draw,loss,playedMatches,plays,towers,(rounds/(trials*2)).toFixed(2)])
}
console.log('id,card,wins,draws,losses,matches_played,uses,crowns,mean_rounds')
for(const r of rows)console.log(r.join(','))
