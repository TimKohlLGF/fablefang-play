// Display-only budget: world simulation, user input and damage are never
// throttled. Prioritize actors whose pose has not been refreshed recently.
const BattleBudget=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 function create(){
  let last=0,avg=16.7,drawAvg=5,quality=1,slow=0,fast=0,lastDraw=0,granted=new Set()
  function begin(now,actors,count){
   const delta=last?now-last:16.7;last=now
   if(delta>0&&delta<250){avg=avg*.92+delta*.08
    if(avg>27||drawAvg>22){slow++;fast=0}
    else if(avg<19&&drawAvg<13){fast++;slow=Math.max(0,slow-1)}
    else{slow=Math.max(0,slow-1);fast=0}
    if(slow>=6&&quality>0){quality--;slow=0}
    if(fast>=90&&quality<2){quality++;fast=0}
   }
   const ranked=[...actors].filter(([,a])=>(a.pose||a.relief)&&a.actie!=='verslagen').map(([id,a])=>[id,(a.tijd-(a.poseTime??-1))+(a.actie==='aanval'?.05:0)+(a.actie==='geraakt'?.06:0)])
   ranked.sort((a,b)=>b[1]-a[1]||a[0]-b[0])
   const budget=quality===2?6:quality===1?4:2
   granted=new Set(ranked.slice(0,budget).map(a=>a[0]));lastDraw=now
  }
  function finish(now){const d=now-lastDraw;if(d>=0&&d<160)drawAvg=drawAvg*.9+d*.1}
  function allow(id,actor){return !(actor?.pose||actor?.relief)||granted.has(id)}
  return {begin,finish,allow,level:()=>quality,snapshot:()=>({fps:Math.round(1000/avg),drawMs:Math.round(drawAvg*10)/10,quality})}
 }
 return {create}
})()

// Presentation only: a living fighter is visible unless its card explicitly
// supports invisibility AND the simulation has granted an active concealment timer.
const BattleVisibility=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 function concealed(u,card,pulse){return card?.invisibility===true&&Number.isFinite(u.invisibleUntilPulse)&&u.invisibleUntilPulse>pulse}
 const offsets=[...[-1,1].map(shift=>{
  const points=[[0,0],[shift*18,0],[-shift*18,0],[shift*32,0],[-shift*32,0],[0,-19],[0,19],[shift*24,-16],[-shift*24,-16],[shift*24,16],[-shift*24,16],[shift*36,-25],[-shift*36,-25],[shift*36,25],[-shift*36,25]]
  for(const radius of [54,78,101,119])for(let i=0;i<12;i++){const a=i*Math.PI/6;points.push([shift*radius*Math.cos(a),radius*.86*Math.sin(a)])}
  return points
 })]
 function place(x,y,size,placed,uid,memory=null,dt=0){
  const r=Math.min(48,size*.46),minX=Math.max(30,size*.43),maxX=560-minX,minY=49+size*.77,maxY=811-size*.35
  let best=null,bestCost=Infinity
  // Only nearby silhouettes can overlap any candidate. The unchanged cost
  // function retains the same separation and true world-coordinate tether.
  const nearby=placed.filter(a=>Math.abs(a.x-clamp(x,minX,maxX))<220&&Math.abs(a.y-clamp(y,minY,maxY))<235)
  const candidates=memory?[[memory.dx,memory.dy],...offsets[uid%2]]:offsets[uid%2]
  for(const [dx,dy] of candidates){
   const px=clamp(x+dx,minX,maxX),py=clamp(y+dy,minY,maxY)
   const shift=Math.hypot(px-x,py-y)*1.12+(memory?Math.hypot(px-x-memory.dx,py-y-memory.dy)*.16:0)
   if(shift>=bestCost)continue
   let overlap=0
   for(const a of nearby){
    const sum=r+a.r,dxx=a.x-px,dyy=.80*(a.y-py),d2=dxx*dxx+dyy*dyy
    if(d2<sum*sum){overlap+=(sum-Math.sqrt(d2))**2;if(overlap*5+shift>=bestCost)break}
   }
   const cost=overlap*5+shift
   if(cost<bestCost){bestCost=cost;best={x:px,y:py,r,uid,cost}}
   if(cost===0)break
  }
  if(memory&&dt>0){
   const targetX=best.x-x,targetY=best.y-y
   // Ease the display offset, not the unit's actual battle coordinate.
   // Where a crowd closes rapidly, accelerate rather than hiding a fighter.
   const overlap=(px,py)=>nearby.reduce((sum,a)=>sum+Math.max(0,r+a.r-Math.hypot(a.x-px,.8*(a.y-py)))**2,0)
   let mix=1-Math.exp(-dt*20),px=clamp(x+memory.dx+(targetX-memory.dx)*mix,minX,maxX),py=clamp(y+memory.dy+(targetY-memory.dy)*mix,minY,maxY)
   if(overlap(px,py)>overlap(best.x,best.y)+r*r*.32){mix=Math.max(mix,.72);px=clamp(x+memory.dx+(targetX-memory.dx)*mix,minX,maxX);py=clamp(y+memory.dy+(targetY-memory.dy)*mix,minY,maxY)}
   best={...best,x:px,y:py}
  }
  placed.push(best);return best
 }
 return {concealed,place}
})()

// Draw HUD in a second pass so health bars never disappear behind troops.
// In crowds, displace the least important bars a few pixels rather than
// overlay two bars or hide a tower's health.
const BattleHUD=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 function overlaps(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2+3}
 function layout(items){
  const out=[]
  const sorted=items.slice().sort((a,b)=>b.priority-a.priority||a.y-b.y||a.uid-b.uid)
  for(const a of sorted){
   const w=a.tower?(a.king?65:55):a.hero?58:a.squad?25:40,h=a.hero?32:a.tower?21:10
   const x=clamp(a.x,w/2+5,560-w/2-5),home=clamp(a.y+a.size*.35,14,856-h/2)
   let found=null
   for(const [dx,dy] of [[0,0],[0,14],[0,-14],[0,28],[0,-28],[-24,0],[24,0],[-24,22],[24,22],[-24,-22],[24,-22],[0,42],[0,-42],[-41,0],[41,0],[-41,36],[41,36],[-41,-36],[41,-36]]){
    const p={...a,x:clamp(x+dx,w/2+5,560-w/2-5),y:clamp(home+dy,14,856-h/2),home,anchorX:x,w,h}
    if(!out.some(b=>overlaps(p,b))&&!items.some(b=>b.uid!==a.uid&&!b.tower&&Math.abs(p.x-b.x)<b.size*.27+w/2&&Math.abs(p.y+h/2-b.y+b.size*.33)<b.size*.28)){found=p;break}
   }
   if(!found&&!a.tower&&!a.hero){
    for(let ring=0;ring<=8&&!found;ring++)for(let k=0;k<12&&!found;k++){
     const angle=k*Math.PI/6+a.uid*.41
     const p={...a,x:clamp(x+Math.cos(angle)*ring*15,11,549),y:clamp(home+Math.sin(angle)*ring*13,14,850),home,anchorX:x,w:12,h:7,compact:true}
     if(!out.some(b=>overlaps(p,b)))found=p
    }
   }
   out.push(found||{...a,x,y:home,home,anchorX:x,w,h})
  }
  return out.sort((a,b)=>a.priority-b.priority)
 }
 function render(q,items){
  q.save();q.lineJoin='round';q.textAlign='center'
  const rows=layout(items)
  for(const a of rows){
   const {x,y,w,h,tint,hp,max}=a,ratio=clamp(hp/max,0,1),big=a.hero||a.tower
   if(Math.hypot(x-a.anchorX,y-a.home)>10){q.save();q.strokeStyle=tint+'c0';q.lineWidth=1.5;q.beginPath();q.moveTo(a.anchorX,a.home);q.lineTo(x,y);q.stroke();q.restore()}
   if(a.compact){q.fillStyle='#061322';q.beginPath();q.arc(x,y+3,7,0,Math.PI*2);q.fill();q.strokeStyle='#50626f';q.lineWidth=2;q.beginPath();q.arc(x,y+3,4.7,0,Math.PI*2);q.stroke();if(ratio){q.strokeStyle=tint;q.beginPath();q.arc(x,y+3,4.7,-Math.PI/2,-Math.PI/2+ratio*Math.PI*2);q.stroke()}continue}
   q.fillStyle='#061322f0';q.beginPath();q.roundRect(x-w/2-2,y-2,w+4,big?11:8,4);q.fill();q.strokeStyle=tint;q.lineWidth=.85;q.stroke()
   if(ratio>0){const grad=q.createLinearGradient(0,y,0,y+6);grad.addColorStop(0,a.friendly?'#e1fff5':'#ffe3bd');grad.addColorStop(.38,tint);grad.addColorStop(1,a.friendly?'#257b9b':'#9a3e34')
    q.fillStyle=grad;q.beginPath();q.roundRect(x-w/2,y,w*ratio,big?7:4,2);q.fill()}
   if(a.guard>0){q.fillStyle='#1f2c3a';q.fillRect(x-w/2,y-6,w,3);q.fillStyle='#ffdc8d';q.fillRect(x-w/2,y-6,w*a.guard/a.guardMax,3)}
   if(big){
    q.font='800 13px system-ui';q.lineWidth=3;q.strokeStyle='#071420';q.fillStyle='#fff6dc';q.strokeText(String(Math.round(hp)),x,y+19);q.fillText(String(Math.round(hp)),x,y+19)
    if(a.hero){q.fillStyle='#facd72';q.beginPath();q.moveTo(x-w/2-10,y+3);q.lineTo(x-w/2-5,y-2);q.lineTo(x-w/2,y+3);q.lineTo(x-w/2-5,y+8);q.closePath();q.fill()
     if(a.label){q.font='800 13px system-ui';q.lineWidth=3.5;q.strokeStyle='#071420';q.fillStyle='#fff3c9';q.strokeText(a.label,x,y+32);q.fillText(a.label,x,y+32)}
    }
   }
  }
  q.restore();return rows
 }
 return {layout,render}
})()

