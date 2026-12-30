// Orthographic low-poly rigs. Coordinates are lateral, height, forward.
// Each joint is posed in model space before camera projection and depth sorting.
const BattleRig=(()=>{
 const styles={1:[0xe6a13c,0x904120,'lion'],2:[0xf78a37,0x39734b,'fox'],5:[0x9871db,0x342456,'hood'],7:[0xf2ba83,0x72432d,'giant'],65:[0xc89142,0x376859,'smith'],66:[0xc4b9f4,0x613a89,'bug'],67:[0xb8c788,0x495735,'sage']}
 Object.assign(styles,{
  3:[0xe8c698,0x684677,'archer'],4:[0xaab4c1,0x566579,'stone'],6:[0xffe684,0x5474cc,'mage'],
  8:[0xff9e36,0x3f3342,'tiger'],9:[0x91e2fc,0x40709b,'stone'],10:[0xff893a,0x933649,'dragon'],
  11:[0xa1d45c,0x28684e,'archer'],12:[0xffeb73,0x4841a2,'mage'],13:[0x8c88cd,0x34284c,'hood'],
  14:[0xe4c499,0x8e5748,'stone'],15:[0xffdbbc,0xc45c44,'fox'],16:[0x99d045,0x487346,'sprout'],
  17:[0xcaa7f9,0x51417b,'moth'],18:[0xe5cc98,0x5b4b69,'wolf'],19:[0x91b85a,0x41624b,'guard'],
  20:[0xc1dbff,0x605599,'archer'],21:[0xffda92,0x984d28,'ram'],22:[0xe2edff,0x7886ba,'hare'],
  23:[0xc8f7ff,0x496b8c,'falcon'],24:[0xffdb97,0xac5736,'guard'],25:[0xa175ff,0x493473,'dragon'],
  26:[0xf8aa65,0x894435,'mage'],27:[0x75fff7,0x455b96,'mage'],28:[0x9fd2db,0x2d687e,'pike'],
  29:[0xc0cfdd,0x535575,'tusk'],30:[0x7affdd,0x3680a4,'moth'],31:[0xb6ebff,0x527399,'lynx'],
  32:[0xffad59,0x8d3330,'archer'],33:[0xf1a97e,0x674b44,'stone'],34:[0xffe4a6,0x63418d,'owl'],
  35:[0x92e4af,0x31776e,'pike'],36:[0x8aa7be,0x394659,'guard'],37:[0xff6d65,0x883049,'wolf'],
  38:[0x90d2ff,0x414578,'mage'],39:[0xb98460,0x69513d,'tusk'],40:[0xfff2d2,0x5384be,'falcon']
 })
 const flying=new Set(['moth','falcon','owl','dragon']),beasts=new Set(['ram','tusk','wolf','tiger','lynx','hare'])
 const {sin,cos,PI}=Math,cache=new Map()
 const circles={}
 for(const n of [4,6,8])circles[n]=Array.from({length:n},(_,i)=>[cos((i+.5)*2*PI/n),sin((i+.5)*2*PI/n)])
 function shade(color,n){
  const key=color*32+n
  if(!cache.has(key))cache.set(key,'rgb('+[16,8,0].map(b=>Math.min(255,Math.round(((color>>b)&255)*n/16))).join(',')+')')
  return cache.get(key)
 }
 function render(q,id,size,enemy,a){
  const [fur,coat,kind]=styles[id],fox=kind==='fox',gold=0xffc15c,steel=0xc6deec,ink=0x251e31,team=enemy?0xe34844:0x249de9
  const t=a.tijd,phase=a.stride||0,run=a.walk||0,swing=sin(phase)*run,hit=a.strike||0
  const yaw=(a.yaw??(enemy?.38:PI-.38))+.12*swing+.45*hit,C=cos(yaw),S=sin(yaw)
  const bob=-1.6*run*cos(phase*2)+.95*sin(3*t)-2*hit*hit+ (a.nu?.y||0)*-.16
  const faces=[]
  function project(x,h,z){const d=z*C-x*S;return [x*C+z*S,d*.45-h*.893,d*.893+h*.45]}
  function face(p,color){
   const [u,v,w]=p,dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2],ex=w[0]-u[0],ey=w[1]-u[1],ez=w[2]-u[2]
   const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
   if(nz<=0)return
   const light=(.44*nx+.72*ny-.43*nz)/Math.hypot(nx,ny,nz)
   faces.push([p.reduce((s,v)=>s+v[2],0)/p.length,p,shade(color,Math.round(13-6*light))])
  }
  function part(x,h,z,w,height,depth,color,top=.72,lean=0,shift=0,n=6){
   const lo=[],hi=[]
   for(let i=0;i<n;i++){const v=circles[n][i],dx=w*v[0],dz=depth*v[1]
    lo.push(project(x+dx,h,z+dz));hi.push(project(x+shift+dx*top,h+height,z+lean+dz*top))}
   for(let i=0;i<n;i++){const j=(i+1)%n;face([lo[i],lo[j],hi[j],hi[i]],color)}
   face(hi.slice().reverse(),color);face(lo,color)
  }
  function eyes(h,z,width=6){
   for(const side of [-1,1]){
    part(side*width,h,z,3.5,6,3,ink,.9)
    part(side*width,h+2,z+2,1.5,2,1.5,0xfffaad)
   }
  }
  if(flying.has(kind)){
   const flap=sin(t*(kind==='moth'?12:7)+id),h=35+flap*4-hit*6,neck=12+hit*9
   part(0,h-11,0,12,22,17,coat,.8)
   part(0,h-4,2,13,6,18,team,.96)
   part(0,h-6,-10,7,10,9,fur,.18,-20)
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const span=(kind==='moth'?25:32)-i*3
     const root=h+3+flap*span*.63
     const tip=root+6+9*sin(t*(kind==='moth'?12:7)+id-.8)
     const low=Math.min(h,tip),base=tip<h?4:9,end=tip<h?9:4
     part(side*(tip<h?span+9:9),low,9-i*7+(tip<h?-5:0),base,Math.abs(tip-h)+3,base,i%2?coat:fur,end/base,tip<h?5:-5,side*(tip<h?-span:span),4)
    }
    if(kind==='dragon'||kind==='owl')part(side*9,h+16,neck,5,11,5,gold,.04,-6,side*3)
   }
   part(0,h+1,neck,kind==='owl'?16:13,17,12,fur,.74)
   eyes(h+7,neck+10)
   part(0,h+2,neck+17,3,6,4,kind==='dragon'?coat:gold,2,-6)
  }else if(beasts.has(kind)){
   const h=21+bob+hit*3,neck=15+hit*8
   for(const side of [-1,1])for(const end of [-1,1]){
    const z=13*end+side*end*swing*9,lift=Math.max(0,side*end*cos(phase))*run*8
    part(side*8,lift,z,5,6,6,ink)
    part(side*8,lift+5,z,4,h-lift,5,fur,1.45,-side*end*swing*9)
   }
   part(0,h-7,0,14,19,23,coat,.82)
   part(0,h+4,0,15,10,11,team,.7)
   part(0,h,-17,4,17,4,fur,.45,-12,7*sin(t*4))
   part(0,h,neck,16,19,14,fur,.86)
   part(0,h+1,neck+11,10,8,9,0xffdfa6,.78)
   part(0,h+6,neck+19,4,4,3,ink)
   eyes(h+10,neck+12,7)
   for(const side of [-1,1]){
    part(side*10,h+15,neck,6,kind==='hare'?22:10,5,coat,.12,-4,side*4)
    if(kind==='tusk'||kind==='ram')part(side*12,h+(kind==='ram'?8:0),neck+10,5,16,6,kind==='ram'?gold:0xfff1cc,.08,6,side*4)
    if(kind==='tiger')for(let j=0;j<3;j++)part(side*13,h+4+j*4,neck+4,3,3,6,ink,.7)
   }
  }else if(kind==='sprout'){
   const h=9+Math.abs(swing)*7+hit*7
   for(const side of [-1,1])part(side*6,h-8,side*swing*6,5,10,6,coat)
   part(0,h,0,14,18,14,coat,1.1);part(0,h+5,0,16,5,15,team)
   part(0,h+15,0,21,12,19,fur,.48);eyes(h+9,13)
   for(const side of [-1,1])part(0,h+24,0,4,10,5,fur,.3,2,side*10+4*sin(4*t))
  }else{
  const big=id===7||kind==='stone'?1.27:1
  for(const sign of [-1,1]){
   const z=sign*swing*10,h=Math.max(0,sign*cos(phase))*run*7
   part(sign*7,h,z+2,6,7,9,ink,.86)
   const knee=z*.48+3+h*.68,mid=12+bob*.5+h*.35
   part(sign*7,h+5,z,5,mid-h-3,5,coat,1,knee-z)
   part(sign*7,mid,knee,6,10+bob-mid+12,6,coat,1,-knee)
   part(sign*7,h+6,z,6,3,6,gold)
  }
  const y=19+bob
  part(0,y,-10-run*7+2*sin(4*t),16,23,5,team,.68,run*7+2*swing,-3*swing)
  part(0,y,0,13*big,22,10,coat,1.23,3)
  part(0,y+4,0,15*big,4,12,gold,1)
  part(0,y+19,2,17*big,6,12,team,.79)
  if(fox) {part(0,y-3,-11,7,14,7,fur,1.35,-15,8*swing);part(8*swing,y+11,-26,9,10,8,0xffedc4,.08,-6)}
  for(const sign of [-1,1]){
   const z=3-sign*swing*10+(sign===1?hit*17:0),x=sign*17*big
   const elbow=z*.38-5
   part(x,y+5,z,5,7,6,coat,1,elbow-z)
   part(x,y+11,elbow,6,8,6,coat,1,2-elbow)
   part(x,y+14,2,9,8,9,id===1||id===65?gold:fur,.62)
   part(x,y+3,z,6,8,6,ink,.85)
   if(kind==='guard'&&sign===-1){
    part(x,y,z+6,13,25,5,team,.84);part(x,y+8,z+11,5,9,3,gold)
   }
   if(sign===1&&kind==='archer'){
    for(const dir of [-1,1])part(x,y+6+Math.min(0,dir*22),z+(dir<0?-5:6),2,22,2,gold,1,-dir*11)
    part(x,y+6,z-10,2,2,20,steel)
   }else if(sign===1&&kind==='stone'){
    part(x,y,z+4,11,16,12,fur,.82)
   }else if(sign===1){

    const long=id===67||id===7||kind==='mage'||kind==='pike'
    part(x+3,y,z,2.1,long?41:15,2.1,gold,1,hit*16)
    if(long||id===65)part(x+3,y+(long?36:14),z+hit*16,6,10,id===67?6:13,kind==='mage'?fur:id===67?0x76ffed:steel,.85)
    else {part(x+3,y+12,z+hit*16,8,3,4,gold);part(x+3,y+15,z+hit*16,5,fox?17:25,4,steel,.05,6+hit*12,5)}
   }
  }
  const head=y+22
  part(0,head,3,17,17,15,kind==='hood'?coat:fur,.88,0,0,8)
  part(0,head+16,3,15,5,13,fur,.42)
  if(id===1||id===65)part(0,head+16,3,16,6,14,gold,1.04)
  if(id===67||id===7)part(0,head-6,13,4,15,4,0xefe1c0,2.9)
  if(fox||id===1){part(0,head+1,15,10,8,7,0xffebbd,.6);part(0,head+6,21,4,4,3,ink)}
  for(const s of [-1,1]){
   part(s*6,head+9,16,id===66?6:3,id===66?8:5,3,ink,.85)
   part(s*6,head+11,18,1.4,2,1.4,0xffedac)
   part(s*10,head+15,2,fox?7:5,fox?14:9,6,id===1?gold:fur,.04,-1,s*5)
  }
  if(kind==='guard'||kind==='stone')part(0,head+12,3,18,11,16,steel,.6)
  if(kind==='mage')part(0,head+15,2,21,18,19,coat,.1,-10)
  }
  q.save();q.translate(0,size*.29);q.scale(size/82,size/82)
  q.globalAlpha*=1-(a.nu?.weg||0);q.rotate(a.nu?.rot||0)
  faces.sort((a,b)=>a[0]-b[0]);q.lineWidth=.65;q.lineJoin='round'
  for(const [,p,col] of faces){q.fillStyle=q.strokeStyle=col;q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);q.closePath();q.fill();q.stroke()}
  q.restore()
 }
 // Store one pose per active actor. Keep movement at display refresh rate
 // and redraw immediately on turning, attacking, landing or changing action.
 function draw(q,id,size,enemy,a){
  if(!a){render(q,id,size,enemy,{tijd:0});return}
  if(!a.pose){
   a.pose=document.createElement('canvas')
   a.pose.width=a.pose.height=144
  }
  const age=a.tijd-(a.poseTime??-1)
  const interval=a.actie==='rust'&&!flying.has(styles[id][2])?.064:.032
  if(age>=interval||a.poseAction!==a.actie||Math.abs(a.poseYaw-a.yaw)>.02||
    Math.abs(a.poseStrike-a.strike)>.01||a.poseSize!==size||a.actie==='verslagen'){
   const ctx=a.pose.getContext('2d')
   ctx.setTransform(1,0,0,1,72,80);ctx.clearRect(-72,-80,144,144)
   render(ctx,id,size,enemy,a)
   a.poseTime=a.tijd;a.poseAction=a.actie;a.poseYaw=a.yaw;a.poseStrike=a.strike;a.poseSize=size
  }
  q.drawImage(a.pose,-72,-80)
 }
 return {styles,render,draw}
})()
