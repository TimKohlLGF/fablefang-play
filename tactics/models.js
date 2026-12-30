// Orthographic low-poly rigs. Coordinates are lateral, height, forward.
// Each joint is posed in model space before camera projection and depth sorting.
const BattleRig=(()=>{
 const styles={1:[0xe6a13c,0x904120,'lion'],2:[0xf78a37,0x39734b,'fox'],5:[0x9871db,0x342456,'hood'],7:[0xf2ba83,0x72432d,'giant'],65:[0xc89142,0x376859,'smith'],66:[0xc4b9f4,0x613a89,'bug'],67:[0xb8c788,0x495735,'sage']}
 const {sin,cos,PI}=Math,cache=new Map()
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
   for(let i=0;i<n;i++){const angle=(i+.5)*2*PI/n,dx=w*cos(angle),dz=depth*sin(angle)
    lo.push(project(x+dx,h,z+dz));hi.push(project(x+shift+dx*top,h+height,z+lean+dz*top))}
   for(let i=0;i<n;i++){const j=(i+1)%n;face([lo[i],lo[j],hi[j],hi[i]],color)}
   face(hi.slice().reverse(),color);face(lo,color)
  }
  const big=id===7?1.27:1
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
   if(sign===1){
    const long=id===67||id===7
    part(x+3,y,z,2.1,long?41:15,2.1,gold,1,hit*16)
    if(long||id===65)part(x+3,y+(long?36:14),z+hit*16,6,10,id===67?6:13,id===67?0x76ffed:steel,.85)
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
  q.save();q.translate(0,size*.29);q.scale(size/82,size/82)
  q.globalAlpha*=1-(a.nu?.weg||0);q.rotate(a.nu?.rot||0)
  faces.sort((a,b)=>a[0]-b[0]);q.lineWidth=.65;q.lineJoin='round'
  for(const [,p,col] of faces){q.fillStyle=q.strokeStyle=col;q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);q.closePath();q.fill();q.stroke()}
  q.restore()
 }
 return {styles,render}
})()
