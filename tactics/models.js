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
 // Torso twist, forward weight transfer, shoulder roll, stride bounce, wind-up.
 const gait=[null,
  [82,23,9,13,57],[21,38,-8,17,34],[-29,-16,6,9,43],[33,27,3,7,69],[-44,42,19,11,31],[38,-14,-13,15,48],
  [48,34,-8,6,75],[-26,37,9,22,44],[22,31,11,9,62],[14,26,-6,14,39],[-37,-11,-7,15,36],[16,-27,13,19,33],
  [-96,19,-18,14,32],[56,36,6,5,72],[35,43,-14,19,28],[-11,22,8,29,53],[29,-18,18,18,41],[36,29,13,23,55],
  [-68,25,11,10,57],[-42,-21,4,8,51],[8,46,3,13,62],[-18,34,-8,32,49],[31,39,22,18,58],[71,27,-13,12,56],
  [23,21,-15,11,59],[46,37,7,17,29],[-56,-17,12,12,53],[14,32,4,12,44],[-9,41,-5,8,68],[24,-31,-11,25,33],
  [-34,24,16,19,38],[31,-12,9,17,35],[-51,38,7,7,77],[47,-13,-23,14,52],[52,35,17,22,38],[-81,16,3,6,64],
  [19,41,12,23,32],[-22,-26,14,10,55],[13,44,6,11,63],[-36,35,-19,16,72]]
 gait[65]=[58,29,-16,11,65];gait[66]=[-38,36,14,25,27];gait[67]=[35,-20,11,13,59]
 function render(q,id,size,enemy,a){
  const [fur,coat,kind]=styles[id],fox=kind==='fox',gold=0xffc15c,steel=0xc6deec,ink=0x251e31,team=enemy?0xe34844:0x249de9
  const t=a.tijd,phase=a.stride||0,run=a.walk||0,swing=sin(phase)*run,raw=a.strike||0
  const [twist,lean,roll,bounce,load]=gait[id],hit=raw<0?raw*load/50:raw
  const move=BattleStyle[id],smash=move.weapon==='hammer'||move.weapon==='slam'
  const yaw=(a.yaw??(enemy?.38:PI-.38))+(.05+bounce*.004)*swing+twist*.011*hit,C=cos(yaw),S=sin(yaw)
  const bob=-(.55+bounce*.076)*run*cos(phase*2)+.95*sin((2+move.stride*.11)*t+id)-(smash?5:1.5)*hit*hit+ (a.nu?.y||0)*-.16
  const faces=[]
  function project(x,h,z){
   const spine=Math.max(0,h-14)
   z+=spine*(lean*hit*.008+run*.067)
   x+=spine*(roll*hit*.008+swing*.04)
   const d=z*C-x*S;return [x*C+z*S,d*.45-h*.893,d*.893+h*.45]}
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
   const z=3-sign*swing*10+(sign===1?hit*(move.weapon==='stab'?28:smash?22:14):kind==='archer'?-9*hit:0),x=sign*17*big
   const elbow=z*.38-5
   part(x,y+5,z,5,7,6,coat,1,elbow-z)
   part(x,y+11,elbow,6,8,6,coat,1,2-elbow)
   part(x,y+14,2,9,8,9,id===1||id===65?gold:fur,.62)
   part(x,y+3,z,6,8,6,ink,.85)
   if(kind==='guard'&&sign===-1){
    part(x,y,z+6,13,25,5,team,.84);part(x,y+8,z+11,5,9,3,gold)
   }
   if(sign===1&&kind==='archer'){
    const draw=8+Math.max(0,-hit)*27
    for(const dir of [-1,1])part(x,y+6+Math.min(0,dir*22),z+(dir<0?-5:-draw),.65,22,.65,0xffebbc,1,dir*(draw-5))

    for(const dir of [-1,1])part(x,y+6+Math.min(0,dir*22),z+(dir<0?-5:6),2,22,2,gold,1,-dir*11)
    part(x,y+6,z-10,2,2,20,steel)
   }else if(sign===1&&kind==='stone'){
    part(x,y,z+4,11,16,12,fur,.82)
   }else if(sign===1){

    const long=id===67||id===7||kind==='mage'||kind==='pike'
    const tilt=smash?hit*30:hit*16
    part(x+3,y,z,2.1,(long?41:15)-(smash?hit*10:0),2.1,gold,1,tilt)
    if(long||id===65)part(x+3,y+(long?36:14)-(smash?hit*10:0),z+tilt,6,10,id===67?6:13,kind==='mage'?fur:id===67?0x76ffed:steel,.85)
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
  if(id===3){
   for(const side of [-1,1]){
    part(side*7,head+4,16,7,11,4,0xffe6b1,.9)
    part(side*7,head+7,20,4,7,3,ink,.85)
    part(side*7,head+10,23,1.4,2,1.4,gold)
   }
   part(0,head,23,1,8,2,gold,3,-4)
  }
  if(id===1)for(const side of [-1,1])for(let i=0;i<3;i++)
   part(side*(12+i),head-6+i*6,7,5,10,6,0xb35a21,1.45,-1,side*3)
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

// Per-card choreography: weapon, strides per cell (radians), reach, lift, release, hue.
const BattleStyle=(()=>{
 const rows=[
 ['bolt',0,0,24,.46,'ffe393'],
 ['cleave',8,23,3,.52,'ffcc52'],['stab',13,26,4,.61,'ff9848'],['arrow',9,5,26,.42,'ffdd95'],
 ['slam',6,16,7,.54,'b4ccef'],['stab',14,31,2,.63,'cf90ff'],['orb',8,6,36,.44,'fff581'],
 ['hammer',5,20,10,.5,'ffae58'],['pounce',12,29,12,.55,'ff9832'],['slam',7,18,6,.51,'80e9ff'],
 ['fire',8,13,9,.46,'ff6625'],['arrow',11,6,18,.48,'bef567'],['bolt',12,8,2,.57,'ffef53'],
 ['cleave',15,27,6,.6,'b795ff'],['slam',5.5,22,9,.48,'f5ae81'],['stab',15,24,7,.62,'ff8155'],
 ['pounce',16,17,14,.58,'b3fc65'],['orb',14,7,17,.47,'da93ff'],['pounce',9,26,9,.52,'ffda7c'],
 ['cleave',8,17,2,.57,'a6e255'],['arrow',7,4,43,.36,'a6e6ff'],['ram',10,33,1,.49,'ffc45c'],
 ['pounce',17,25,17,.52,'d0e7ff'],['dive',10,32,14,.49,'98f8ff'],['cleave',7,21,5,.54,'ffe397'],
 ['fire',6,15,17,.43,'cb78ff'],['jab',12,20,4,.62,'ffae64'],['shard',8,9,39,.39,'74fff9'],
 ['spear',9,18,1,.54,'69ddec'],['ram',7,28,2,.47,'aec1dc'],['bolt',15,10,1,.56,'78ffe1'],
 ['shard',10,16,7,.48,'8ddfff'],['arrow',14,8,12,.5,'ff9243'],['hammer',6,24,12,.45,'ff9860'],
 ['orb',9,8,31,.38,'ffe584'],['spear',13,24,4,.53,'6affac'],['cleave',6,19,3,.5,'98beed'],
 ['pounce',14,30,8,.59,'ff666b'],['bolt',8,5,4,.55,'a6d9ff'],['ram',8,31,3,.5,'dda569'],
 ['dive',7,28,18,.45,'f8df99'],
 ['stakes',0,0,0,.5,'daa465'],['thorn',0,0,0,.5,'adfa63'],['arrow',0,0,25,.4,'ffdd81'],
 ['orb',0,0,10,.48,'8affe5'],['shard',0,0,36,.35,'ebadff'],['jab',0,0,2,.54,'93cc57'],
 ['bolt',0,0,0,.55,'ffeb65'],['fire',0,0,32,.39,'ff773d'],['shard',0,0,8,.49,'7fffee'],
 ['stone',0,0,65,.32,'eed5a3'],['reed',0,0,0,.5,'f4da78'],['orb',0,0,21,.41,'9deaff'],
 ...['ffb441','ffdc99','ff6932','97eaff','ff8241','cbab89','9ff8ff','b6faff','ffd053','86ffbb','b0e856','dca5ff'].map((col,i)=>['spell'+i,0,0,0,.45,col]),
 ['hammer',8,19,8,.53,'ffd477'],['jab',14,22,5,.58,'dfacff'],['orb',9,12,24,.45,'6dffdd']
 ]
 return rows.map(([weapon,stride,reach,lift,release,color])=>({weapon,stride,reach,lift,release,color:'#'+color}))
})()

const BattlePortrait=(()=>{
 const portraits=new Map()
 return id=>{
  if(portraits.has(id))return portraits.get(id)
  const c=Tactics.roster[id],cv=document.createElement('canvas')
  cv.width=cv.height=128
  if(BattleRig.styles[c.id]){
   const q=cv.getContext('2d')
   const hue=BattleStyle[c.id].color,light=q.createRadialGradient(63,50,5,64,68,95)
   light.addColorStop(0,hue);light.addColorStop(.59,hue+'88');light.addColorStop(1,'#111828')
   q.fillStyle='#111828';q.fillRect(0,0,128,128);q.fillStyle=light;q.fillRect(0,0,128,128)
   q.save();q.translate(64,c.air?82:c.id===16?67:89)
   BattleRig.render(q,c.id,c.air?130:c.id===16?190:159,0,{tijd:.4,yaw:-.36,strike:.12})
   q.restore();portraits.set(c.id,cv);return cv
  }

 }
})()
if(typeof window!=='undefined'){
 const images=new Map()
 window.ffSharedPortrait=label=>{
  const c=Tactics.roster.find(c=>c&&BattleRig.styles[c.id]&&c.names[0]===label)
  if(!c)return
  if(!images.has(label)){
   const canvas=BattlePortrait(c.id)
   canvas.src=canvas.toDataURL()
   images.set(label,canvas)
  }
  return images.get(label)
 }
}
