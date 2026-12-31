// Display-only budget: world simulation, user input and damage are never
// throttled. Prioritize actors whose pose has not been refreshed recently.
const BattleBudget=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 function create(){
  let last=0,avg=16.7,drawAvg=5,quality=2,slow=0,fast=0,lastDraw=0,granted=new Set()
  function begin(now,actors,count){
   const delta=last?now-last:16.7;last=now
   if(delta>0&&delta<250){avg=avg*.92+delta*.08
    if(avg>27||drawAvg>22){slow++;fast=0}
    else if(avg<19&&drawAvg<13){fast++;slow=Math.max(0,slow-1)}
    else{slow=Math.max(0,slow-1);fast=0}
    if(slow>=14&&quality>0){quality--;slow=0}
    if(fast>=90&&quality<2){quality++;fast=0}
   }
   const ranked=[...actors].filter(([,a])=>a.pose&&a.actie!=='verslagen').map(([id,a])=>[id,(a.tijd-(a.poseTime??-1))+(a.actie==='aanval'?.05:0)+(a.actie==='geraakt'?.06:0)])
   ranked.sort((a,b)=>b[1]-a[1]||a[0]-b[0])
   const budget=quality===2?Math.max(4,Math.ceil(count*.60)):quality===1?Math.max(3,Math.ceil(count*.37)):Math.max(2,Math.ceil(count*.24))
   granted=new Set(ranked.slice(0,budget).map(a=>a[0]));lastDraw=now
  }
  function finish(now){const d=now-lastDraw;if(d>=0&&d<160)drawAvg=drawAvg*.9+d*.1}
  function allow(id,actor){return !actor?.pose||granted.has(id)||(actor.tijd-(actor.poseTime??0))>(quality===0?.34:.24)}
  return {begin,finish,allow,level:()=>quality,snapshot:()=>({fps:Math.round(1000/avg),drawMs:Math.round(drawAvg*10)/10,quality})}
 }
 return {create}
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
   const w=a.tower?(a.king?65:55):a.hero?49:a.squad?25:38,h=a.tower||a.hero?21:10
   const x=clamp(a.x,w/2+5,560-w/2-5),home=clamp(a.y+a.size*.35,14,856-h/2)
   let found=null
   for(const dy of [0,14,-14,27,-27,39,-39]){
    const p={...a,x,y:clamp(home+dy,14,856-h/2),home,w,h}
    if(!out.some(b=>overlaps(p,b))){found=p;break}
   }
   if(!found&&a.priority<2)continue
   out.push(found||{...a,x,y:home,home,w,h})
  }
  return out.sort((a,b)=>a.priority-b.priority)
 }
 function render(q,items){
  q.save();q.lineJoin='round';q.textAlign='center'
  for(const a of layout(items)){
   const {x,y,w,h,tint,hp,max}=a,ratio=clamp(hp/max,0,1),big=a.hero||a.tower
   if(Math.abs(y-a.home)>10){q.save();q.strokeStyle=tint+'86';q.lineWidth=1.5;q.beginPath();q.moveTo(x,a.home);q.lineTo(x,y);q.stroke();q.restore()}
   q.fillStyle='#061322d9';q.beginPath();q.roundRect(x-w/2-2,y-2,w+4,big?11:8,4);q.fill()
   if(ratio>0){const grad=q.createLinearGradient(0,y,0,y+6);grad.addColorStop(0,a.friendly?'#c3fff4':'#ffc2ad');grad.addColorStop(1,tint)
    q.fillStyle=grad;q.beginPath();q.roundRect(x-w/2,y,w*ratio,big?7:4,2);q.fill()}
   if(a.guard>0){q.fillStyle='#1f2c3a';q.fillRect(x-w/2,y-6,w,3);q.fillStyle='#ffdc8d';q.fillRect(x-w/2,y-6,w*a.guard/a.guardMax,3)}
   if(big){
    q.font='800 13px system-ui';q.lineWidth=3;q.strokeStyle='#071420';q.fillStyle='#fff6dc';q.strokeText(String(Math.round(hp)),x,y+19);q.fillText(String(Math.round(hp)),x,y+19)
    if(a.hero){q.fillStyle='#facd72';q.beginPath();q.moveTo(x-w/2-10,y+3);q.lineTo(x-w/2-5,y-2);q.lineTo(x-w/2,y+3);q.lineTo(x-w/2-5,y+8);q.closePath();q.fill()}
   }
  }
  q.restore()
 }
 return {layout,render}
})()
