// Articulated orthographic meshes. Coordinates are lateral, height, forward.
// Each joint is posed in model space before camera projection and depth sorting.
const BattleRig=(()=>{
 const styles={1:[0xe6a13c,0x904120,'lion'],2:[0xf78a37,0x39734b,'fox'],5:[0x9871db,0x342456,'hood'],7:[0xf2ba83,0x72432d,'giant'],65:[0xc89142,0x376859,'smith'],66:[0xc4b9f4,0x613a89,'bug'],67:[0xb8c788,0x495735,'sage']}
 Object.assign(styles,{
  3:[0xe8c698,0x684677,'archer'],4:[0x82926d,0x54684e,'stone'],6:[0xe8c5ae,0x6445a5,'sorceress'],
  8:[0xeaa24b,0x663124,'tigerknight'],9:[0xe1e7e5,0x40709b,'bear'],10:[0xff893a,0x933649,'dragon'],
  11:[0xa1d45c,0x28684e,'archer'],12:[0xe0e7eb,0x384f92,'stormcat'],13:[0x8c88cd,0x34284c,'hood'],
  14:[0xe4c499,0x8e5748,'stone'],15:[0xffdbbc,0xc45c44,'fox'],16:[0x99d045,0x487346,'sprout'],
  17:[0xcaa7f9,0x51417b,'moth'],18:[0xb8c6c6,0x51436c,'wolfknight'],19:[0x91b85a,0x41624b,'guard'],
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
 for(const n of [4,5,6,8,10,12,16,18])circles[n]=Array.from({length:n},(_,i)=>[cos((i+.5)*2*PI/n),sin((i+.5)*2*PI/n)])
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
 function render(q,id,size,enemy,a,forceCanvas=false,collect=false){
  const [fur,coat,kind]=styles[id],fox=kind==='fox',gold=0xc79344,steel=0x8597ab,ink=0x302a33,team=enemy?0xe34844:0x249de9
  const t=a.tijd,phase=a.stride||0,run=a.walk||0,swing=sin(phase)*run,raw=a.strike||0
  const [twist,lean,roll,bounce,load]=gait[id],hit=raw<0?raw*load/50:raw,curve=a.choreo,weight=curve?.weight||0
  const move=BattleStyle[id],smash=move.weapon==='hammer'||move.weapon==='slam'
  const bespoke=HeroSculpt.has(id),width=bespoke?1:[1,1.08,.82,.83,1.32,.78,.85,1.38,1.15,1.26,.98,.85,1.12,.83,1.38,.83,.88,1,.95,1.06,.79,1.13,.77,1,.99,1,.83,.87,.9,1.21,.74,.91,.86,1.33,1,.79,1.12,.95,.98,1.24,1][id]??(id===65?1.18:id===66?.82:.87)
  const stature=bespoke?1:[1,1.08,.94,1.12,1.03,1.17,1.15,1.20,.94,1.15,1,1.10,1.03,1.12,1.11,.94,.77,1,1.04,1.04,1.14,.91,.88,1,1.13,1,1.19,1.02,1.16,.96,1,.94,1.05,1.12,1,1.17,1.05,.91,1.08,.95,1][id]??1.07
  const yaw=collect?0:(a.yaw??(enemy?.38:PI-.38))+(.05+bounce*.004)*swing+twist*.011*hit+(curve?.twist||0)*.26,C=cos(yaw),S=sin(yaw)
  const bob=-(.55+bounce*.076)*run*cos(phase*2)-(a.reeling||0)*2.5+.95*sin((2+move.stride*.11)*t+id)-(smash?5:1.5)*hit*hit+ (a.nu?.y||0)*-.16+((curve?.air||0)*12)-Math.abs(weight)*1.5
  const faces=[];a.muzzle=null
  function project(x,h,z){
   x*=width;h*=stature
   const spine=Math.max(0,h-14)
   if(!bespoke){z+=spine*(lean*hit*.008+run*.067+(a.charge||0)*.13+weight*.12);x+=spine*(roll*hit*.008+swing*.04+(curve?.roll||0)*.09)}
   const d=z*C-x*S;return [x*C+z*S,d*.45-h*.893,d*.893+h*.45,x,h,z]}
  function anchor(x,h,z){const p=project(x,h,z);a.muzzle={x:p[0]*size/82,y:p[1]*size/82+size*.29};if(collect)a.meshMuzzle=p.slice(3)}
  function face(p,color,normals=null){
   const [u,v,w]=p,dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2],ex=w[0]-u[0],ey=w[1]-u[1],ez=w[2]-u[2]
   const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
   if(!collect&&nz<=0)return
   const mag=Math.hypot(nx,ny,nz)||1,n=[nx/mag,ny/mag,nz/mag]
   const light=(-.48*nx-.66*ny+.57*nz)/mag
   faces.push([p.reduce((s,v)=>s+v[2],0)/p.length,p,shade(color,Math.max(7,Math.round(11.5+7.5*light))),color,n,normals])
  }
  function part(x,h,z,w,height,depth,color,top=.72,lean=0,shift=0,n=6){
   const lo=[],hi=[]
   for(let i=0;i<n;i++){const v=circles[n][i],dx=w*v[0],dz=depth*v[1]
    lo.push(project(x+dx,h,z+dz));hi.push(project(x+shift+dx*top,h+height,z+lean+dz*top))}
   for(let i=0;i<n;i++){const j=(i+1)%n;face([lo[i],lo[j],hi[j],hi[i]],color)}
   face(hi.slice().reverse(),color);face(hi,color);face(lo,color)
  }
  function rounded(x,h,z,w,height,depth,color,top=.9,lean=0,n=10){
   if(collect)n=n===8?12:n===10?16:n===12?18:n
   const rings=[[-.03,.54],[.10,.82],[.25,.98],[.46,1],[.67,.99],[.83,top*.95],[.94,top*.64],[1,top*.18]].map(([f,r])=>
    circles[n].map(([cx,cz])=>project(x+w*r*cx,h+height*f,z+depth*r*cz+lean*f)))
   const normals=rings.map((ring,j)=>ring.map((v,i)=>{
    const a=ring[(i+n-1)%n],b=ring[(i+1)%n],c=rings[Math.max(0,j-1)][i],d=rings[Math.min(rings.length-1,j+1)][i]
    const tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],ux=d[0]-c[0],uy=d[1]-c[1],uz=d[2]-c[2]
    const cross=[ty*uz-tz*uy,tz*ux-tx*uz,tx*uy-ty*ux],l=Math.hypot(...cross)||1
    return cross.map(x=>x/l)
   }))
   for(let j=1;j<rings.length;j++){
    const lo=rings[j-1],hi=rings[j]
    for(let i=0;i<n;i++){const k=(i+1)%n;face([lo[i],lo[k],hi[k],hi[i]],color,[normals[j-1][i],normals[j-1][k],normals[j][k],normals[j][i]])}
   }
   face(rings.at(-1).slice().reverse(),color);face(rings.at(-1),color)
  }
  function eyes(h,z,width=6){
   for(const side of [-1,1]){
    rounded(side*width,h+1,z,3.8,3.7,3,ink,.8,0,10)
    rounded(side*width,h+1.6,z+2,1.6,1.55,1.5,0xffcb76,.7,0,8)
   }
  }
  function panel(points,color){
   const p=points.map(v=>project(...v))
   face(p,color);face(p.slice().reverse(),color)
  }
  function orb(x,h,z,r,color){
   rounded(x,h-r,z,r,2*r,r,color,.95,0,10)
  }
  if(bespoke){HeroSculpt.sculpt(id,a,{project,face,anchor})}
  else if(flying.has(kind)){
   const hz=kind==='moth'?11:id===40?4.7:7.3
   const flap=sin(t*hz+id),h=35+flap*4-hit*6+(curve?.air||0)*11,neck=12+hit*9
   rounded(0,h-11,0,13,22,18,coat,.87,0,10)
   rounded(0,h-4,2,14,7,18,team,.96,0,8)
   // Hinged wings, articulated at shoulder and elbow, with cambered tips.
   for(const side of [-1,1]){
    const span=kind==='moth'?35:kind==='dragon'?43:id===40?47:38
    const lift=flap*(kind==='moth'?15:21),fold=4+Math.abs(flap)*8
    const root=[side*8,h+1,7],elbow=[side*21,h+lift*.48,11],tip=[side*span,h+lift,-2-fold]
    if(kind==='dragon'||kind==='moth'){
     for(let i=0;i<5;i++){
      const a=i/5,edge=[side*(span-4-i*5),h+lift*(1-a*.57)-i*1.6,-14-i*3-fold]
      const prev=i===0?tip:[side*(span-4-(i-1)*5),h+lift*(1-(i-1)/5*.57)-(i-1)*1.6,-14-(i-1)*3-fold]
      panel([root,elbow,prev,edge],i%2?coat:fur)
      panel([[root[0],root[1]-.7,root[2]],[elbow[0],elbow[1]-.7,elbow[2]],edge,prev],coat)
      const h1=Math.min(elbow[1],edge[1])
      part(edge[0],h1,edge[2],1.6,Math.abs(elbow[1]-edge[1])+1.2,1.2,i%2?fur:coat,.75,elbow[2]-edge[2],elbow[0]-edge[0],6)
     }
     if(kind==='moth'){
      for(const k of [0,1])orb(side*(22+k*5),h+lift*.65-2,-7-k*9,3.8,k===0?gold:0xeee2ff)
     }else{
      part(side*20,Math.min(h,elbow[1]),4,2.4,Math.abs(elbow[1]-h)+3,2.1,fur,.8,4,side*3)
     }
    }else{
     // Overlapping tapered feather surfaces; the tips trail the power stroke.
     for(let i=0;i<7;i++){
      const a=i/6,xx=span-12*a,zz=-6-23*a-fold,hh=h+lift*(1-.45*a)-2
      panel([root,[side*(13+5*a),h+lift*.32,7-13*a],[side*xx,hh,zz],[side*(xx-3),hh-2,zz-8]],i%2?coat:fur)
      panel([[side*(13+5*a),h+lift*.32+1,7-13*a],[side*xx,hh+1,zz],[side*(xx-4),hh,zz-4]],i%3===0?gold:fur)
     }
     panel([root,elbow,tip,[side*(span-9),h+lift*.78,-12-fold]],coat)
    }
    if(kind==='dragon'||kind==='owl')part(side*9,h+16,neck,5,11,5,gold,.04,-6,side*3)
    if(kind==='falcon'||kind==='owl')part(side*6,h-16,9,3,7,4,gold,.7,1,side*2)
   }
   for(let j=0;j<3;j++){
    const zz=-13-j*9,hh=h-6+j*sin(t*4)*2
    rounded(0,hh,zz,kind==='dragon'?5-j:6-j,9-j,7-j,coat,.68,-3,8)
   }
   rounded(0,h+1,neck,kind==='owl'?16:13,20,13,fur,.84)
   eyes(h+7,neck+10)
   part(0,h+2,neck+17,3,6,4,kind==='dragon'?coat:gold,2,-6);anchor(0,h+7,neck+22)
   if(kind==='moth')for(const side of [-1,1]){
    part(side*5,h+16,neck,1.3,12,1.3,coat,.6,3,side*6)
    orb(side*11,h+28,neck+3,2.4,id===17?0xffdb94:0x9ffffe)
   }
   if(id===25)for(let k=0;k<4;k++)part(0,h+15-k*2,neck-6*k,3,14-k*2,4,0xcbb3ff,.04,-6)
   if(id===40)for(const side of [-1,1])part(side*6,h+13,neck,5,13,6,0xffefcf,.1,-11,side*4)
   if(kind==='dragon'){
    for(let i=0;i<4;i++)part(0,h+8-i*1.7,-i*9,2.8,7-i*.8,4,gold,.02,-3)
   }
  }else if(beasts.has(kind)){
   const h=21+bob+hit*3,neck=15+hit*8+(curve?.forward||0)*3
   for(const side of [-1,1])for(const end of [-1,1]){
    const z=13*end+side*end*swing*9,lift=Math.max(0,side*end*cos(phase))*run*8
    part(side*8,lift,z,5,6,6,ink)
    part(side*8,lift+5,z,4,h-lift,5,fur,1.45,-side*end*swing*9)
   }
   rounded(0,h-7,0,15,20,23,coat,.92,0,8)
   part(0,h+4,0,15,10,11,team,.7)
   part(0,h,-17,4,17,4,fur,.45,-12,7*sin(t*4))
   rounded(0,h-1,neck,16,23,14,fur,.96)
   part(0,h+1,neck+11,10,8,9,0xffdfa6,.78)
   part(0,h+6,neck+19,4,4,3,ink)
   eyes(h+10,neck+12,7);anchor(0,h+7,neck+22)
   for(const side of [-1,1]){
    part(side*10,h+15,neck,6,kind==='hare'?22:10,5,coat,.12,-4,side*4)
    if(kind==='tusk'||kind==='ram')part(side*12,h+(kind==='ram'?8:0),neck+10,5,16,6,kind==='ram'?gold:0xfff1cc,.08,6,side*4)
    if(id===22)part(side*10,h+18,neck+4,3,15,2,0xf2aaba,.1,-3,side*3)
    if(id===31){part(side*13,h+21,neck-2,2.6,10,3,ink,.05,-2,side*2);part(side*13,h+4,neck+6,5,9,5,0xeaffff,.28,2,side*4)}
    if(id===37){part(side*13,h+3,neck-4,6,14,6,0x762140,.04,-6,side*5);orb(side*12,h+6,neck+7,2.6,0xffc079)}
    if(id===39)for(let j=0;j<3;j++)part(side*10,h+11,4-j*8,4,11+j,4,0x597c38,.04,-5,side*4)
    if(id===29){part(side*9,h+16,neck,9,6,12,steel,.74);part(side*7,h+18,neck+9,3,4,3,gold,.5)}
    if(kind==='tiger')for(let j=0;j<3;j++)part(side*13,h+4+j*4,neck+4,3,3,6,ink,.7)
   }
  }else if(kind==='sprout'){
   const h=9+Math.abs(swing)*7+hit*7
   for(const side of [-1,1])part(side*6,h-8,side*swing*6,5,10,6,coat)
   part(0,h,0,14,18,14,coat,1.1);part(0,h+5,0,16,5,15,team)
   part(0,h+15,0,21,12,19,fur,.48);eyes(h+9,13)
   for(const side of [-1,1])part(0,h+24,0,4,10,5,fur,.3,2,side*10+4*sin(4*t))
  }else{
  const big=id===7||kind==='stone'||kind==='bear'?1.27:kind==='tigerknight'?1.14:1
  for(const sign of [-1,1]){
   const z=sign*swing*10+weight*3*sign,h=Math.max(0,sign*cos(phase))*run*7+(curve?.air||0)*8
   rounded(sign*7,h,z+2,7,8,10,0x5d4034,.85,0,10)
   // Leather toe-cap and sewn ankle, separate from the metal greaves.
   rounded(sign*7,h+.4,z+7,6.7,4.7,6.5,ink,.85,0,8)
   const knee=z*.46+4+h*.83+Math.max(0,-hit)*2,mid=Math.max(h+6,12+bob*.5+h*.35)
   part(sign*7,h+5,z,5,Math.max(2,mid-h-3),5,coat,1,knee-z)
   part(sign*7,mid,knee,6,10+bob-mid+12,6,coat,1,-knee)
   part(sign*7,h+.15,z+3,7.2,2,10.5,0x151f29,.96,0,0,8)
   part(sign*7,h+6,z,6,3,6,gold)
   if(['lion','guard','smith','tigerknight','wolfknight','giant','stone'].includes(kind)){
    part(sign*7,h+7,z+5,5.2,7.5,2,steel,.8,2,0,6);part(sign*7,h+9,z+7,1.1,4,1,gold,.8)
   }
  }
  const y=19+bob
  // Articulated cloth with six fluttering hem panels, and contrasting trim.
  if(['lion','guard','mage','hood','sage','tigerknight','wolfknight','sorceress','smith'].includes(kind)){
   const flutter=sin(t*3.3+id)*1.3+sin(phase-.65)*run*2.4
   const tail=-12-run*15-Math.max(0,hit)*5+flutter,clothY=y-7+flutter*.45
   for(let j=0;j<6;j++){
    const l=-15+j*5,r=l+5,fold=sin(t*5+j*.7)*2+run*3,
     b1=[l*1.17,clothY+Math.abs(l)*.13,tail+fold],b2=[r*1.17,clothY+Math.abs(r)*.13,tail+sin(t*5+(j+1)*.7)*2+run*3],
     top1=[l*.84,y+24,-9],top2=[r*.84,y+24,-9],mid1=[l,y+9,tail*.83+1],mid2=[r,y+9,tail*.83+1]
    panel([top1,top2,mid2,mid1],j%2?coat:team);panel([mid1,mid2,b2,b1],j%2?coat:team)
    panel([b1,b2,[b2[0],b2[1]+2.1,b2[2]+.35],[b1[0],b1[1]+2.1,b1[2]+.35]],gold)
   }
   // A gold lozenge on the back of the cloak stays readable from the player's end.
   const z=tail*.83-3
   panel([[0,y+19,-12],[-6,y+10,z],[0,y+3,tail-3],[6,y+10,z]],gold)
   panel([[0,y+16,-13],[-3.4,y+10,z-1],[0,y+6,tail-4],[3.4,y+10,z-1]],fur)
  }else part(0,y,-10-run*7+2*sin(4*t),16,23,5,team,.68,run*7+2*swing,-3*swing)
  rounded(0,y-1,0,15*big,25,11,coat,1.13,3,10)
  part(0,y+4,0,15*big,4,12,gold,1)
  part(0,y+19,2,17*big,6,12,team,.79)
  // Separate metal buckles, collar trim and chest insignia catch the key light.
  part(0,y+4,12,5,5,2,gold,.9)
  part(0,y+5,14,2.4,2.8,1.1,ink,.9)
  if(['guard','lion','smith','stone','giant','tigerknight','wolfknight','bear'].includes(kind)){
   rounded(0,y+11,8,12*big,13,6,0x657d91,.83,1,10)
   rounded(0,y+13,12,10*big,9,3,steel,.74,0,10)
   // Engraved raised breastplate with individual gilded ribs.
   part(0,y+14,15,4,5,1.2,gold,.65)
   for(const side of [-1,1]){part(side*5.7,y+13,14,1.0,6.2,1.3,0xedd18c,.6,0,side*-1.2,4);part(side*7.8,y+12,12,1.5,2.4,1.5,0xb98942,.7,0,0,6)}
   for(let j=-1;j<=1;j++){part(j*6,y+11,13,2.4,2,1.3,gold,.7);part(j*6,y+19,10.8,1.3,1.8,1.4,ink,.5)}
  }else if(['mage','hood','sage','bug','sorceress','stormcat'].includes(kind)){
   part(0,y+15,12,5,7,3,gold,.33)
   part(0,y+16,15,3,4,2,fur,.4)
  }
  for(const sign of [-1,1])part(sign*10*big,y+15,10,1.5,8,1.5,gold,1,1,sign*2)

  if(fox) {
   part(0,y-3,-11,7,14,7,fur,1.35,-15,8*swing);part(8*swing,y+11,-26,9,10,8,0xffedc4,.08,-6)
   // Forest scout: layered, folded scarf with a moving tail and leather equipment.
   rounded(0,y+23,4,18,5,12,0x344c31,.88,0,10)
   rounded(-4,y+19,13,13,5,4,0x486541,.82,-1,10)
   part(-6,y+18,17,11,2,2,0x84945b,.78,0,-3,6)
   // Knotted scarf and a short leather shoulder strap.
   rounded(-12,y+20,15,4.5,6.5,3.8,0x556b43,.8,0,8)
   panel([[-10,y+22,16],[-6,y+21,16],[11,y+8,15],[7,y+7,15]],0x684632)
   panel([[-9,y+22,16.3],[-8,y+21,16.3],[9,y+8,15.3],[8,y+7,15.3]],0xd1a66b)
   part(-12,y+7,-7,7,23,2.5,0x354e33,.80,5+swing*13,0,8)
   part(-12,y+6,-6,1.7,17,1.1,0x82905a,.74,5+swing*13,0,6)
   part(7,y+6,10,6,9,4,0x73492e,.8,0,0,4)
   part(7,y+8,15,2,2,1.2,gold,.75)
  }
  for(const sign of [-1,1]){
   const z=3-sign*swing*10+(sign===1?hit*(move.weapon==='stab'?28:smash?22:14)+(curve?.forward||0)*4:kind==='archer'?-9*hit:smash?hit*11:0),x=sign*17*big+(sign===1?(curve?.twist||0)*4:0)
   const elbow=z*.38-5
   part(x,y+5,z,5,7,6,coat,1,elbow-z)
   part(x,y+11,elbow,6,8,6,coat,1,2-elbow)
   rounded(x,y+14,2,10,10,10,id===1||id===65?gold:fur,.76,0,8)
   if(['lion','guard','smith','tigerknight','wolfknight','giant','stone','bear'].includes(kind)){
    rounded(x+sign*2,y+17.5,3,9.3,8.4,10,0x657d91,.77,0,10)
    rounded(x+sign*2,y+20,3,8.5,5.6,9,steel,.71,0,10)
    part(x+sign*2,y+20.5,10,6.6,2.1,1.8,gold,.9,0,0,6)
    for(let k=0;k<3;k++)part(x+sign*(2+k*2.5),y+19.2-k*.7,11-k*.25,1.1,1.6,1.2,0xedd18c,.55,0,0,6)
    part(x+sign*5,y+19,-2,2.5,4,5,team,.8)
   }
   if(['lion','guard','smith','tigerknight','wolfknight','giant'].includes(kind)){
    part(x,y+17,9,7,3,1.4,steel,.8);part(x,y+19,10,2,2,1,gold,.7)
   }
   if(kind==='archer'&&sign===-1){part(x,y+5,z,4.7,4,5.3,gold,.84)}
   if(kind==='guard'&&sign===1)part(x,y+8,z,6,4,6,steel,.82)
   rounded(x,y+3,z,6.5,8,6.5,ink,.85,0,8)
   if(kind==='guard'&&sign===-1){
    rounded(x,y-2,z+5,14,30,4,gold,.82,0,10)
    rounded(x,y,z+9,11.8,25,3,team,.87,0,10)
    part(x,y+8,z+13,5,9,3,gold,.60)
    part(x,y+10,z+16,2.4,4,2,steel,.42)
    for(const dir of [-1,1])part(x+dir*6,y+5,z+13,1.4,15,1.2,steel,.8,0,dir*-2,4)
   }
   if(sign===1&&kind==='archer'){
    const draw=8+Math.max(0,-hit)*27
    for(const dir of [-1,1])part(x,y+6+Math.min(0,dir*22),z+(dir<0?-5:-draw),.65,22,.65,0xffebbc,1,dir*(draw-5))

    for(const dir of [-1,1])part(x,y+6+Math.min(0,dir*22),z+(dir<0?-5:6),2,22,2,gold,1,-dir*11)
    part(x,y+6,z-10,2,2,20,steel);anchor(x,y+7,z+11)
   }else if(sign===1&&(kind==='stone'||kind==='bear')){
    rounded(x,y-2,z+5,11,17,12,fur,.87,0,10)
    for(let claw=-1;claw<=1;claw++)part(x+claw*5,y+1,z+14,2,6,3,kind==='bear'?0xd5eafa:steel,.25,5,claw,4)
   }else if(sign===1){
    const w=move.weapon,tilt=smash?hit*30:hit*16
    if(w==='hammer'||w==='slam'){
     const reach=id===65?12:9,shaft=34,xx=x+3+reach,zz=z+tilt
     part(x+3,y,z,2.7,shaft,2.7,0x684b38,.9,tilt,reach)
     for(let j=0;j<3;j++)part(x+3+reach*(j+.5)/8,y+3+j*4,z+tilt*(j+.5)/8,3,2,3,j%2?gold:0x493729,.94,0,0,8)
     rounded(xx,y+shaft-8,zz,10,14,12,0x546a82,.88,0,10)
     part(xx,y+shaft-4,zz,13,9,9,steel,.85,0,0,8)
     for(const side of [-1,1]){part(xx+side*10,y+shaft-6,zz,4.2,12,9.5,gold,.82,0,0,8);part(xx+side*12,y+shaft-2,zz+9,1.8,4,1.4,0xedd18c,.7,0,0,6)}
     part(xx,y+shaft,zz+9,5,5,1.8,team,.4,0,0,4)
     anchor(xx,y+shaft+5,zz)
    }else if(kind==='pike'||w==='spear'){
     part(x+3,y-6,z,1.8,52,1.8,0x855937,1,tilt)
     part(x+3,y+42,z+tilt,5,14,3,steel,.03,8,0,4);anchor(x+3,y+50,z+tilt+3)
     part(x+3,y+39,z+tilt,3,4,3,gold,.8)
    }else if(['orb','bolt','shard','fire'].includes(w)||kind==='mage'||kind==='sage'){
     part(x+3,y-4,z,2.1,43,2.1,0x735238,.9,tilt)
     orb(x+3,y+46,z+tilt,5.5+Math.max(0,-hit)*2,fur);anchor(x+3,y+50,z+tilt)
     for(const side of [-1,1])part(x+3+side*5,y+35,z+tilt,2.2,12,2.2,gold,.12,0,side*-2)
    }else{
     part(x+3,y,z,2.5,12,2.5,0x794b38,.9,hit*8)
     part(x+3,y+10,z+hit*8,9,3,3,gold,.68)
     const blade=w==='stab'?(fox?24:29):kind==='lion'?42:kind==='guard'?35:36,sweep=kind==='lion'?17:kind==='hood'?15:11,thrust=9+hit*17
     part(x+3,y+13,z+hit*10,5.1,blade,2.9,steel,.04,thrust,sweep,4)
     // Long forged diamond blade, fuller, bright edge and a beveled point.
     part(x+3,y+14,z+hit*10,1.2,blade*.82,3.15,0x536d82,.06,thrust*.82,sweep*.82,4)
     panel([[x+2,y+14,z+hit*10+2.3],[x+5,y+14,z+hit*10+2.3],[x+3+sweep,y+13+blade,z+hit*10+thrust]],0xe7ebdf)
     anchor(x+3+sweep,y+13+blade,z+hit*10+thrust)
     part(x+3,y+11,z+hit*8,2,3,2,0xedd18c,.75,0,0,6)
    }
   }
  }
  const head=y+22
  const spellcaster=kind==='mage'||kind==='sage'||kind==='sorceress'
  const faceWidth=fox?13.8:kind==='hood'?14:kind==='giant'?16:kind==='lion'?15:16
  rounded(0,head-2,3,faceWidth,23,16,kind==='hood'?coat:fur,.90,0,12)
  // Layered cheek volumes create character-specific facial silhouettes.
  if(fox||['lion','tigerknight','wolfknight','stormcat','bear'].includes(kind))for(const side of [-1,1]){
   rounded(side*10,head-2,10,6.5,11,7,fur,.75,0,10)
   for(let j=0;j<3;j++)part(side*(13+j*1.4),head+1-j*1.8,8,2.8,6-j*.7,3.7,fur,.12,0,side*(3+j),5)
  }
  if(id===1){
   for(let i=0;i<12;i++){
    const a=2*PI*i/12,xx=16*cos(a),zz=9*sin(a),h=head-6+(i%3)*3
    rounded(xx,h,zz,7.3,20,7.8,i%2?0xa64e22:0x753617,.86,0,10)
    part(xx*.96,h+1,zz+1,4,13,4,0xc17a35,.08,-2,xx*.15,6)
   }
   part(0,head+21,4,13,5,12,gold,.82)
   for(let j=-1;j<=1;j++)part(j*8,head+24,6,3,7+2*(j===0),3,gold,.12)
  }
  // Distinct silhouettes on related units, including from behind.
  if(id===13||id===66)for(const side of [-1,1]){
   part(side*9,head+15,2,2,14,2,coat,.7,-3,side*6)
   orb(side*15,head+29,-1,3,id===13?0xc585ff:0xffe6ba)
  }
  if(id===5)for(const side of [-1,1])part(side*8,head+6,17,1.6,10,2,0xb578e7,.42,-3,side*4)
  if([3,11,20,32].includes(id)){
   const plume=id===11?0x87ce53:id===20?0xb5eaff:id===32?0xff6329:0xffedc1
   part(0,head+15,0,17,4,16,coat,.95)
   for(let j=0;j<(id===3?1:3);j++)part(-8+j*4,head+17,-4,3.8,11+j*2,4,plume,.07,-8, -8+j*5)
   orb(0,head+16,16,2.7,plume)
  }
  if(id===24||id===36){
   part(0,head+19,1,4,9,16,id===24?0xe54432:0x3c5171,.62,-5)
   for(const side of [-1,1])part(side*13,head+6,9,3.2,15,4,gold,.72,-3)
  }
  if(id===19||id===35||id===67)for(const side of [-1,1]){
   const wood=id===67?0x92633d:0x516b2f
   part(side*11,head+14,0,3,13,3,wood,.45,-2,side*6)
   part(side*14,head+20,0,3.5,8,2,fur,.04,-1,side*-4)
  }
  if(id===27||id===38)for(let j=-1;j<=1;j++)part(j*8,head+17,0,4.2,13-Math.abs(j)*4,5,id===27?0x78edff:0xfdf4ae,.04,-3,j*4)
  if(id===65){part(0,head+14,3,19,9,16,steel,.8);part(0,head+17,18,4,5,2,gold,.5)}
  if(id===7){
   for(const side of [-1,1]){
    rounded(side*15,head+11,4,6.8,9,6.8,0xa88e6d,.84,-3,10)
    part(side*18,head+16,2,5.5,9,5.5,0xddd0ac,.86,-4,side*7,10)
    part(side*25,head+23,-2,4.5,10,4.5,0xf5dfb4,.07,-3,side*3,10)
   }
   for(let j=-3;j<=3;j++){rounded(j*3.4,head-9+Math.abs(j),17,3.5,18+3*(3-Math.abs(j)),4,j%2?0xe9ddd0:0xc2b7a5,.78,0,10);part(j*3.4,head-12+Math.abs(j),17,3.1,9,3.4,0xe9ddd0,1.05,0,0,8)}
  }
  if(id===4||id===14||id===9||id===33){
   for(let i=0;i<5;i++){
    const side=i%2?1:-1,z=-7+i*3,hh=y+17+i%3*3
    part(side*(12+i%3*3),hh,z,6,12+i%3*5,6,id===9?0xa9f4ff:id===4?0x769749:id===14?0xcb8d55:0xd9b191,.08,-3,side*3,6)
   }
  }
  if(fox){for(const side of [-1,1]){
    part(side*13,head+19,2,6,14,5,fur,.08,-1,side*4,4)
    part(side*13,head+20,7,3,9,2,0xf8d2ba,.04,-1,side*3,4)
   }}
  if(kind==='hood'){
   rounded(0,head+6,-1,19,22,17,coat,.6,-5,12)
   part(0,head+21,-2,12,11,12,coat,.05,-9,0,10)
   part(0,head+3,17,12,10,3,0x231c39,.74)
   for(const side of [-1,1])part(side*12,head+4,18,2,14,2.7,0x9268c7,.5,-3,side*-2,8)
  }
  if(spellcaster){
   part(0,y-7,0,17,25,11,coat,.74,-2,0,10)
   for(const side of [-1,1])part(side*8,y-7,8,2,24,1.8,gold,.9,-1,side*-4)
  }
  if(id===67||id===7)part(0,head-6,13,4,15,4,0xefe1c0,2.9)
  if(fox||[1,8,9,12,18].includes(id)){
   const muzzle=id===18?0xb7bdca:0xe9c9a1
   rounded(0,head-2,15,fox?8.8:11,9,fox?11:9,muzzle,.86,0,10)
   rounded(0,head+4,fox?25:24,3.9,4.5,3,ink,.78,0,10)
   part(0,head+1,fox?26.7:25.5,1.8,2.2,1.2,0x725441,.8,0,0,6)
   for(const side of [-1,1]){
    for(let j=0;j<3;j++)part(side*(10+j*1.6),head-1+j*1.4,17+j*.2,1.25,4,2,fur,.18,-1,side*1.8,4)
    part(side*4,head+.1,23,2,1.2,1,0x52362d,.8,0,0,4)
   }
   for(const side of [-1,1]){
    rounded(side*7,head+1,19,5.1,5,4,muzzle,.85,0,8)
    part(side*4,head+1,26,1.6,1.3,1,ink,.8)
   }
  }
  if([8,12,18].includes(id)){
   for(const side of [-1,1]){
    part(side*12,head+17,3,6,id===18?15:9,6,fur,.15,0,side*3,6)
    part(side*12,head+18,7,3,id===18?9:5,3,0xeac6b1,.16,0,side*2,4)
    if(id===8||id===12)for(let j=0;j<3;j++)part(side*(13-j),head+4+j*5,12,3,2,5,id===8?0x492b25:0x52647b,.68,0,side*j,4)
   }
  }
  if(id===9)for(const side of [-1,1]){orb(side*13,head+19,2,6,fur);orb(side*13,head+19,6,3.8,0x9eabb0)}
  if(id===6){
   for(const side of [-1,1]){
    rounded(side*14,head-7,0,6,28,8,0xd4d8ed,.76,0,10)
    part(side*11,head+9,11,3.5,10,3,0xeed4b9,.10,0,side*7,4)
   }
   rounded(0,head+17,1,16,10,15,0xe4dded,.82,-3,12)
   part(0,head+18,12,4,9,3,gold,.14)
   orb(0,head+20,15,2.8,0xc799ff)
  }
  for(const s of [-1,1]){
   const bug=id===66,hood=kind==='hood',ew=bug?5.4:3.05,eh=bug?7.2:3.3,ey=head+8.9
   rounded(s*5.7,ey,17,ew,eh,2.4,hood?0x34214d:0xede2c9,.86,0,10)
   rounded(s*5.7,ey+.4,19.1,bug?3.9:1.9,bug?5:2.6,1.5,ink,.85,0,10)
   rounded(s*5.7,ey+.6,20.2,bug?2.8:1.3,bug?3.2:2,1.1,kind==='stone'||kind==='bear'?0x72d9e8:hood?0xd8a8ff:0x9e602b,.88,0,10)
   rounded(s*5.7,ey+.7,21,bug?1.8:.8,bug?2.3:1.6,.65,0x151625,.9,0,8)
   part(s*5.7-.58,ey+1.6,21.8,bug?1.1:.7,bug?1.1:.75,.6,0xffffed,.72,0,0,6)
   // Tapered brows are lowered into a determined expression during attacks.
   const brow=2+Math.max(0,hit)*1.8
   panel([[s*2,head+15-brow,19],[s*10.4,head+16.8,16],[s*11,head+13.8,17],[s*2.5,head+12.6-brow,20]],kind==='hood'?coat:fox?0xa64c26:ink)
   if(!fox&&kind!=='hood')part(s*10,head+15,2,5,9,6,id===1?gold:fur,.04,-1,s*5)
  }
  if([4,14,9,33,24,36,19,21,30].includes(id)){
   const visor=id===4?0x364437:id===14?0x644231:0x394959
   for(const s of [-1,1]){
    const A=[0,head+8,23],B=[s*13,head+10,17],D=[s*10,head-1,15],E=[0,head-5,20]
    panel([A,B,D,E],visor);panel([A,[0,head+6,23.5],[s*13,head+9,17.4],B],gold)
    panel([[0,head+11,23],[s*15,head+17,14],[s*10,head+21,12],[0,head+22,18]],visor)
    for(let i=0;i<3;i++)part(s*(2+i*2),head-1+i,22-i*.87,.53,5,.65,ink,.84,0,s*.52,6)
   }
  }
  if(id===3){
   for(const side of [-1,1]){
    part(side*7,head+4,16,7,11,4,0xffe6b1,.9)
    part(side*7,head+7,20,4,7,3,ink,.85)
    part(side*7,head+10,23,1.4,2,1.4,gold)
   }
   part(0,head+1,19,4,7,6,0xc18932,.28,-1)
   for(const side of [-1,1])for(let i=0;i<4;i++)part(side*(10+i*2),head+12-i*4,2,4,10,4,0xd4b68a,.20,-2,side*3)
  }
  if(id===1)for(const side of [-1,1])for(let i=0;i<3;i++)
   part(side*(12+i),head-6+i*6,7,5,10,6,0xb35a21,1.45,-1,side*3)
  if(kind==='guard'||kind==='stone')part(0,head+12,3,18,11,16,steel,.6)
  if(kind==='mage')part(0,head+15,2,21,18,19,coat,.1,-10)
  // Individual equipment silhouettes: quivers, satchels and heirloom relics.
  if(kind==='archer'){part(-11,y+10,-12,5,20,5,0x684a39,.78,-4);for(let j=0;j<3;j++){part(-15+j*4,y+29,-15,1.3,12+j,1.3,0xae906d,.8);part(-15+j*4,y+38+j,-15,3,4,1.2,fur,.55)}}
  if(kind==='hood'||kind==='wolfknight'){part(-10,y+3,-2,5,8,6,0x4e3843,.75);part(-10,y+7,3,2,2,1.5,gold,.7)}
  if(kind==='smith'){part(-11,y+3,-2,7,10,7,0x764d34,.82);part(-12,y+7,4,3,4,1.5,steel,.8)}
  if(kind==='sorceress'||kind==='sage'){orb(-9,y+8,12,3,fur);part(-9,y+8,13,1.1,6,1.1,gold,.7)}
  if(kind==='bear'||kind==='stone'){for(let j=0;j<3;j++){part(-7+j*7,y+6,10,3.8,4,2.7,fur,.45)}}
  if(!a.muzzle)anchor(0,head+7,19)

  }
  if(collect)return {faces,muzzle:a.meshMuzzle||[0,38,12]}
  q.save();q.translate(0,size*.29);q.scale(size/82,size/82)
  // Living actors cannot inherit a defeated animation's opacity.
  q.globalAlpha*=a.alive?1:1-(a.nu?.weg||0);q.rotate(a.alive&&a.actie==='verslagen'?0:a.nu?.rot||0)
  if(!forceCanvas&&typeof BattleLight!=='undefined'&&BattleLight.paint(q,faces)){q.restore();return}
  faces.sort((a,b)=>a[0]-b[0]);q.lineWidth=.38;q.lineJoin='round'
  for(const [,p,col] of faces){q.fillStyle=q.strokeStyle=col;q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);q.closePath();q.fill();q.stroke()}
  q.restore()
 }
 // Store one pose per active actor. Keep movement at display refresh rate
 // and redraw immediately on turning, attacking, landing or changing action.
 function draw(q,id,size,enemy,a){
  if(!a){render(q,id,size,enemy,{tijd:0,alive:true});return}
  if(!a.pose){
   a.pose=document.createElement('canvas')
   // Supersample silhouettes for smoother edges on Retina screens.
   a.pose.width=a.pose.height=288
   a.shadow=document.createElement('canvas');a.shadow.width=a.shadow.height=288
   a.outline=document.createElement('canvas');a.outline.width=a.outline.height=288
  }
  const age=a.tijd-(a.poseTime??-1)
  const interval=a.actie==='rust'&&!flying.has(styles[id][2])?.095:.033+(a.detail||0)
  if((a.poseBudget!==false||a.poseTime===undefined)&&(age<0||age>=interval||a.poseAction!==a.actie||a.poseSize!==size||a.poseAlive!==a.alive||Math.abs((a.poseYaw||0)-(a.yaw||0))>.12||Math.abs((a.poseStrike||0)-(a.strike||0))>.35)){
   const ctx=a.pose.getContext('2d')
   ctx.setTransform(1.5,0,0,1.5,144,154.5);ctx.clearRect(-96,-103,192,192)
   render(ctx,id,size,enemy,a,a.forceCanvas)
   // If a device supplies a blank initial GPU pose, immediately draw CPU geometry.
   if(a.alive&&!a.checkedPose){
    a.checkedPose=true;const px=ctx.getImageData(0,0,288,288).data
    let visible=false;for(let i=3;i<px.length;i+=4)if(px[i]>96){visible=true;break}
    if(!visible){a.forceCanvas=true;ctx.clearRect(-96,-103,192,192);render(ctx,id,size,enemy,a,true)}
   }
   const sh=a.shadow.getContext('2d')
   sh.clearRect(0,0,288,288);sh.drawImage(a.pose,0,0)
   sh.globalCompositeOperation='source-in';sh.fillStyle='#192833';sh.fillRect(0,0,288,288);sh.globalCompositeOperation='source-over'
   const outline=a.outline.getContext('2d');outline.clearRect(0,0,288,288);outline.drawImage(a.pose,0,0)
   outline.globalCompositeOperation='source-in';outline.fillStyle=enemy?'#f27356':'#4cdef4';outline.fillRect(0,0,288,288);outline.globalCompositeOperation='source-over'
   a.poseTime=a.tijd;a.poseAction=a.actie;a.poseYaw=a.yaw;a.poseStrike=a.strike;a.poseSize=size;a.poseAlive=a.alive
  }
  q.save();q.globalAlpha*=.30
  q.translate(0,size*.29);q.transform(1,0,-.52,.40,0,0)
  q.drawImage(a.shadow,-96,-103-size*.29,192,192);q.restore()
  if(a.alive&&a.outline){
   // Thin faction edge: keep the original sculpted material visible.
   q.save();q.globalAlpha*=.70
   for(const [dx,dy] of [[-1.1,0],[1.1,0],[0,-1.1],[0,1.1]])q.drawImage(a.outline,-96+dx,-103+dy,192,192)
   q.restore()
  }
  q.drawImage(a.pose,-96,-103,192,192)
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

// Original painted cutouts shared by the hand, inspector, and both armies.
const PaintedArmy=(()=>{
 const cache=new Map()
 function get(id){
  if(cache.has(id))return cache.get(id)
  const c=Tactics.roster[id],cv=document.createElement('canvas');cv.width=cv.height=224
  const q=cv.getContext('2d')
  if(!TacticsArt.sprite(q,c,0,0,224,224,0))return null
  cache.set(id,cv);return cv
 }
 function draw(q,id,size,enemy,a={}){
  const img=get(id);if(!img)return false
  const t=a.tijd||0,step=a.stride||0,walk=a.walk||0,hit=a.strike||0
  const air=Tactics.roster[id].air,dir=Math.sin(a.yaw||0),style=BattleStyle[id],recoil=a.reeling||0
  const oldLook=a.look||(enemy?-1:1),quality=a.quality??2
  if(a.poseTime>t){a.poseTime=t-.2;a.reliefPrevious=null}
  if(a.turnAt>t)a.turnAt=undefined
  if(a.reliefBlendAt>t)a.reliefPrevious=null
  if(Math.abs(dir)>.26)a.look=dir<0?-1:1
  const facing=a.look||(enemy?-1:1),r=size*.5
  if(oldLook&&oldLook!==facing){a.turnAt=t}
  const turn=a.turnAt===undefined?1:Math.max(0,Math.min(1,(t-a.turnAt)/.12))
  const compression=turn<1?.65+.35*(turn*turn*(3-2*turn)):.90+.10*Math.min(1,Math.abs(dir)*2)
  const body=BattleMotion.body(style.weapon,a.choreo,walk,step,air,t+id*.16,recoil)
  const h=size*.29-body.lift-.75*Math.sin(t*2.7+id)-(a.choreo?.air||0)*6
  let angle=Math.round(Math.max(-3,Math.min(3,dir*facing*2+hit*2+walk*Math.sin(step))))
  const gait=air?Math.sin(5*t+id):walk*Math.sin(step)
  let pose=Math.round(Math.max(-2,Math.min(2,gait*1.6+hit*2-recoil)))
  if(quality<2){angle=2*Math.round(angle/2);angle=Math.max(-2,Math.min(2,angle));pose=quality===0?0:Math.sign(pose)}
  const key=id+':'+angle+':'+facing+':'+pose
  const cached=RushRelief.cached(key),age=t-(a.poseTime??-1)
  function change(mesh,nextKey){
   if(a.relief!==mesh&&a.relief&&quality>0&&oldLook===facing){a.reliefPrevious=a.relief;a.reliefBlendAt=t}
   a.relief=mesh;a.reliefKey=nextKey;a.poseTime=t
  }
  if(cached){if(a.reliefKey!==key)change(cached,key);else a.poseTime=t}
  else if(a.poseBudget!==false&&(!a.relief||age>=(quality===2?.055:quality===1?.10:.20)))change(RushRelief.view(img,id,angle,facing,pose),key)
  if(!a.relief)change(RushRelief.view(img,id,0,1,0),id+':0:1:0')
  const mesh=a.relief,blend=a.reliefPrevious&&quality>0?Math.max(0,Math.min(1,(t-a.reliefBlendAt)/.095)):1
  if(blend>=1||oldLook!==facing)a.reliefPrevious=null
  RushRelief.cast(q,img,-r,h-size,size,size,size*.29)
  q.save()
  const shift=size*body.sway+hit*4-recoil*4,rotation=body.lean+(a.choreo?.roll||0)*.05
  q.translate(facing*shift,h)
  q.scale(facing*compression,1)
  q.rotate(rotation)
  q.transform(body.squash,0,body.shear,body.stretch,0,0)
  if(!a.alive)q.globalAlpha*=1-(a.nu?.weg||0)
  q.imageSmoothingQuality=quality===2?'high':'medium'
  // Continuous body mechanics remain active even when the relief texture
  // is deliberately reused to protect the frame budget.
  const baseAlpha=q.globalAlpha,animated=quality===2&&blend===1&&(walk>.26||air||Math.abs(hit)>.2)
  q.shadowColor=(a.choreo?.load||0)>.55?style.color:enemy?'#ff602b':'#38d8ff'
  q.shadowBlur=animated?0:quality===2?4:quality===1?2:0
  q.shadowOffsetY=quality&&!animated?-1.4:0;q.shadowOffsetX=quality&&!animated?(enemy?1.6:-1.6):0
  if(a.reliefPrevious&&blend<1){q.globalAlpha=baseAlpha*(1-blend);q.drawImage(a.reliefPrevious,-r,-size,size,size);q.globalAlpha=baseAlpha*blend}
  if(animated){
   // Four overlapping scan bands counter-rotate the shoulders and hips.
   // Their offsets are tiny and continuous: the original silhouette stays
   // recognizable, with weight visibly moving through the body.
   const N=mesh.height
   for(let band=0;band<4;band++){
    const sy=Math.floor(band*N/4),end=Math.ceil((band+1)*N/4)+(band<3?1:0),v=(band+.5)/4
    const sway=(walk*Math.sin(step+v*2.6)*(1-v)*.025+(a.choreo?.twist||0)*(.62-v)*.055+body.wing*Math.sin(v*Math.PI))*size
    q.drawImage(mesh,0,sy,mesh.width,end-sy,-r+sway,-size+sy*size/N,size,(end-sy)*size/N)
   }
  }else q.drawImage(mesh,-r,-size,size,size)
  q.restore()
  // Weapon tip follows the same transform as the body instead of floating
  // independently when a fighter leans, lands or recoils.
  const px=size*.24,py=-size*.54,ux=body.squash*px+body.shear*py,uy=body.stretch*py
  a.muzzle={x:facing*(shift+compression*(ux*Math.cos(rotation)-uy*Math.sin(rotation))),y:h+ux*Math.sin(rotation)+uy*Math.cos(rotation)}
  return true
 }
 return {get,draw}
})()
const BattlePortrait=(()=>{
 const portraits=new Map()
 return id=>{
  if(portraits.has(id))return portraits.get(id)
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const q=cv.getContext('2d'),img=TacticsArt.portraits[id]
  if(!img?.naturalWidth)return cv
  const card=Tactics.roster[id]
  CardFinish.paint(q,card,()=>{
   // The studio render is baked from this exact combat mesh.
   q.imageSmoothingQuality='high';q.shadowColor='#030916c0';q.shadowOffsetY=4;q.shadowBlur=6
   q.drawImage(img,1,1,126,126);q.shadowBlur=0;q.shadowOffsetY=0
  })
  portraits.set(id,cv);return cv
 }
})()
if(typeof window!=='undefined'){
 window.ffRushFace=(canvas,id)=>TacticsArt.ready.then(()=>canvas.getContext('2d').drawImage(BattlePortrait(id),0,0)).catch(()=>{})
 const images=new Map()
 window.ffSharedPortrait=label=>{
  const c=Tactics.roster.find(c=>c&&BattleRig.styles[c.id]&&c.names[0]===label)
  if(!c||!TacticsArt.portraits[c.id]?.naturalWidth)return
  if(!images.has(label)){
   const canvas=BattlePortrait(c.id)
   canvas.src=canvas.toDataURL();images.set(label,canvas)
  }
  return images.get(label)
 }
}

// A front-facing bas-relief for each painted fighter. Orthographic yaw
// preserves scanlines, so even devices without WebGL can light the mesh.
const RushRelief=(()=>{
 const N=160,frames=new Map(),fields=new WeakMap()
 function surface(img){
  if(fields.has(img))return fields.get(img)
  const cv=document.createElement('canvas');cv.width=cv.height=N
  const q=cv.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0,N,N)
  const pixels=q.getImageData(0,0,N,N).data,z=new Float32Array(N*N)
  // Initialize the opaque interior away from the boundary. The two
  // chamfer sweeps now recover real relief across armor and clothing,
  // rather than treating every opaque pixel as one pixel from the edge.
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(pixels[i*4+3]>54)z[i]=N*2}
  for(let i=N+1;i<z.length-N-1;i++)if(z[i]>0)
   z[i]=Math.min(z[i],z[i-1]+1,z[i-N]+1,z[i-N-1]+1.414,z[i-N+1]+1.414)
  for(let i=z.length-N-2;i>N;i--)if(z[i]>0)z[i]=Math.min(z[i],z[i+1]+1,z[i+N]+1,z[i+N+1]+1.414,z[i+N-1]+1.414)
  for(let i=0;i<z.length;i++){
   const k=i*4
   z[i]=19*(1-Math.exp(-z[i]/15))*(.86+(pixels[k]+pixels[k+1]*2+pixels[k+2])*.00032)
  }
  const nx=new Float32Array(z.length),ny=new Float32Array(z.length),nz=new Float32Array(z.length),lum=new Float32Array(z.length),ao=new Float32Array(z.length)
  for(let i=N+1;i<z.length-N-1;i++){
   if(!pixels[i*4+3])continue
   const a=(z[i-1]-z[i+1])*.48,b=(z[i-N]-z[i+N])*.48,l=1/Math.sqrt(1+a*a+b*b)
   nx[i]=a*l;ny[i]=b*l;nz[i]=l;lum[i]=(pixels[i*4]+2*pixels[i*4+1]+pixels[i*4+2])*.25
   ao[i]=.90+.10*Math.min(1,z[i]/8)
  }
  const field={z,pixels,nx,ny,nz,lum,ao};fields.set(img,field);return field
 }
 let generated=0,hits=0
 function cached(key){const v=frames.get(key);if(v){frames.delete(key);frames.set(key,v);hits++}return v}
 function view(img,id,angle,sign,pose=0){
  const key=id+':'+angle+':'+sign+':'+pose
  const existing=cached(key);if(existing)return existing
  generated++;const {pixels:p,z,nx:tx,ny:ty,nz:tz,lum,ao}=surface(img),cv=document.createElement('canvas')
  cv.width=cv.height=N
  const q=cv.getContext('2d'),out=q.createImageData(N,N),d=out.data

  for(let y=1;y<N-1;y++){
   const v=y/N,hips=Math.max(0,(v-.62)/.38),chest=Math.exp(-((v-.41)**2)/.029)
   const theta=angle*.105+pose*(chest*.108-hips*.14)
   const sn=Math.sin(theta),cs=Math.cos(theta)
   const stride=pose*(chest*2.7-hips*2.8)
   let prev=0
   for(let x=1;x<N-1;x++){
    const i=y*N+x,k=i*4,X=(x-80)*cs+80+sn*z[i]+stride,last=prev;prev=X
    if(!p[k+3])continue
    const nx=(tx[i]*cs+tz[i]*sn)*sign,ny=ty[i],nz=tz[i]*cs-tx[i]*sn
    // Warm main light, cool reflected light, ambient occlusion and a
    // restrained specular shoulder preserve the original painted palette.
    const keyLight=Math.max(0,.68*nz-.51*nx-.52*ny)
    const bounce=Math.max(0,.57*nz+.72*nx+.39*ny)
    const luminance=lum[i]
    const glint=Math.pow(Math.max(0,.915*nz-.31*nx-.26*ny),28)*(.09*luminance+6)
    const edge=Math.max(0,1-nz)**2*105
    const gain=(.65+.56*keyLight+.15*bounce+.05*(1-y/N))*ao[i]
    for(let u=Math.max(0,Math.round(last));u<Math.min(N,Math.round(X));u++){
     const j=(y*N+u)*4
     d[j]=p[k]*(gain+.045*keyLight)+glint*1.12+edge*.42
     d[j+1]=p[k+1]*gain+glint+edge*.72+3*bounce
     d[j+2]=p[k+2]*(gain+.035*bounce)+glint*.81+edge+8*bounce
     d[j+3]=p[k+3]
    }
   }
  }
  q.putImageData(out,0,0)
  if(frames.size>=192)frames.delete(frames.keys().next().value)
  frames.set(key,cv);return cv
 }
 const masks=new WeakMap()
 function cast(q,img,x,y,w,h,foot){
  let m=masks.get(img)
  if(!m){
   m=document.createElement('canvas');m.width=img.width;m.height=img.height
   const c=m.getContext('2d');c.drawImage(img,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#10142e';c.fillRect(0,0,m.width,m.height);masks.set(img,m)
  }
  q.save();q.translate(0,foot);q.transform(1,0,-.52,-.32,0,0);q.globalAlpha*=.33
  q.drawImage(m,x,y-foot,w,h);q.restore()
 }
 return {view,cast,cached,stats:()=>({generated,hits,size:frames.size})}
})()
