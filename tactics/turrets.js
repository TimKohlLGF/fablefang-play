// Three original turret mechanisms. Each rotates independently of the
// architecture, and exposes a projected firing point for the projectile.
const TowerTurrets=(()=>{
 const cache=new Map(),TAU=Math.PI*2
 const clamp=t=>Math.max(0,Math.min(1,t))
 const color={0:0xffda86,68:0xffc15c,69:0x8ddfff}
 function geometry(id,angle,stage,enemy){
  const faces=[],a=Math.atan2(Math.sin(angle)/.49,Math.cos(angle)),C=Math.cos(a),S=Math.sin(a)
  const brass=0xd9b191,steel=0xc6deec,deep=0x443c44,wood=0x855b3c,team=enemy?0xa73b49:0x245d98,c=color[id]
  const recoil=stage===4?4:stage===5?2:0,draw=stage<4?stage*2.7:0
  const proj=(f,l,h)=>{const x=f*C-l*S,z=f*S+l*C;return [x,z*.49-h*.872,z*.872+h*.49,x,h,z]}
  function face(p,col){
   const [u,v,w]=p,dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2],ex=w[0]-u[0],ey=w[1]-u[1],ez=w[2]-u[2]
   const n=[dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex],m=Math.hypot(...n)||1
   if(n[2]<=0)return
   const normal=n.map(c=>c/m),light=.64+.45*(-.5*normal[0]-.65*normal[1]+.65*normal[2])
   faces.push([p.reduce((s,v)=>s+v[2],0)/p.length,p,'rgb('+[16,8,0].map(b=>Math.min(255,Math.round(((col>>b)&255)*light))).join(',')+')',col,normal])
  }
  function poly(p,col){face(p,col);face(p.slice().reverse(),col)}
  function box(f,l,h,fw,lw,ht,col,top=1,n=4){
   const rings=[0,ht].map((y,j)=>Array.from({length:n},(_,i)=>{const a=TAU*(i+.5)/n;return proj(f+fw*Math.cos(a)*(j?top:1),l+lw*Math.sin(a)*(j?top:1),h+y)}))
   for(let i=0;i<n;i++){const j=(i+1)%n;poly([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],col)}poly(rings[1],col)
  }
  function beam(a,b,w,col){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len*w,ny=dx/len*w
   const rings=[a,b].map(([f,l,h])=>[proj(f+nx,l+ny,h-w),proj(f-nx,l-ny,h-w),proj(f-nx,l-ny,h+w),proj(f+nx,l+ny,h+w)])
   for(let i=0;i<4;i++){const j=(i+1)%4;poly([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],col)}poly(rings[1],col)
  }
  box(0,0,0,12,12,3,deep,.94,10);box(0,0,3,10,10,3,brass,.9,10);box(0,0,6,8,8,3,team,.8,8)
  let muzzle
  if(id===68){
   box(-recoil,0,8,16,6.8,5,wood,.94)
   box(-recoil,0,12,15,4.2,2,brass,.92)
   for(const side of [-1,1]){
    beam([3-recoil,0,12],[0-recoil,side*10,13],2.7,wood)
    beam([0-recoil,side*10,13],[-6-recoil,side*17,13],2.1,brass)
    beam([-6-recoil,side*17,13],[-12-draw*.6-recoil,0,13],.42,0xffe6be)
    box(-6-recoil,side*17,12,2.1,2.1,3,steel,.8,6)
   }
   if(stage<4){beam([-11-draw*.45,0,14],[14-draw*.45,0,14],.65,wood);box(14-draw*.45,0,13,3,1.9,2,steel,.45,4)}
   muzzle=proj(16-recoil,0,14)
  }else if(id===69){
   for(const side of [-1,1]){box(-2,side*8,9,3.8,3,12,steel,.58,6);box(-2,side*8,21,3,2.9,3,brass,.1,6)}
   box(0,0,9,6.2,6.2,5,c,1.12,6);box(0,0,14,7,7,10,c,.45,6);box(0,0,24,3.3,3.3,5,0xd9faff,.02,6)
   muzzle=proj(6,0,18)
  }else{
   // The keep's sunwheel focuses a pulse through three raised bronze petals.
   box(0,0,9,7,7,4,brass,.95,8);box(0,0,13,5.2,5.2,9,c,.75,8)
   for(let i=0;i<5;i++){const a=i*TAU/5,f=9*Math.cos(a),l=9*Math.sin(a)
    beam([f*.65,l*.65,9],[f,l,20],2.1,brass);box(f,l,20,2.8,2.8,4,c,.12,6)}
   muzzle=proj(4,0,20)
  }
  return {faces,muzzle}
 }
 function render(q,id,angle,stage,enemy){
  const {faces,muzzle}=geometry(id,angle,stage,enemy)
  if(typeof BattleLight!=='undefined'&&BattleLight.paint(q,faces))return muzzle
  faces.sort((a,b)=>a[0]-b[0]);q.lineWidth=.3
  for(const [,p,col] of faces){q.fillStyle=q.strokeStyle=col;q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);q.closePath();q.fill();q.stroke()}
  return muzzle
 }
 function draw(q,id,angle,phase,size,t,enemy,release=.5){
  const turn=((Math.round(angle/TAU*24)%24)+24)%24
  const stage=phase>=1?0:phase<release?Math.min(3,Math.floor(4*phase/Math.max(.05,release))):phase<release+.10?4:phase<release+.22?5:0
  const key=[id,turn,stage,enemy].join(':')
  if(!cache.has(key)){
   const cv=document.createElement('canvas');cv.width=cv.height=116
   const ctx=cv.getContext('2d');ctx.translate(58,62)
   const muzzle=render(ctx,id,turn/24*TAU,stage,enemy)
   cache.set(key,{cv,muzzle});if(cache.size>144)cache.delete(cache.keys().next().value)
  }
  const asset=cache.get(key),scale=size/100,baseY=id===0?-25:-16
  const exact=turn/24*TAU,residual=Math.atan2(Math.sin(angle-exact),Math.cos(angle-exact))
  const kick=phase>=release&&phase<release+.23?2.7*Math.sin(Math.PI*clamp((phase-release)/.23)):0
  const rx=-Math.cos(angle)*kick,ry=-Math.sin(angle)*kick
  q.save();q.translate(rx,baseY+ry);q.scale(scale,scale);q.rotate(residual);q.drawImage(asset.cv,-58,-62)
  const [x,y]=asset.muzzle
  if(id!==68){
   const idle=.12+.08*Math.sin(t*3),pulse=phase>=1?idle:phase<release?clamp(phase/Math.max(release,.1)):idle+(1-idle)*(1-clamp((phase-release)/Math.max(.05,1-release))),r=10+12*pulse
   const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,id===69?'#b8ffffb5':'#ffe6a5ba');g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)
  }
  q.restore()
  return {x:rx+(x*Math.cos(residual)-y*Math.sin(residual))*scale,y:baseY+ry+(x*Math.sin(residual)+y*Math.cos(residual))*scale}
 }
 return {draw,render,geometry}
})()
