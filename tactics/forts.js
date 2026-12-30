// Original Fablefang miniature architecture. Real stone volumes and metal
// battlements share the same lighting pass as the articulated characters.
const ArenaFort=(()=>{
 const cache=new Map()
 const palettes=[
  [0x9ca49a,0xe6d4aa,0x555c55,0xd3a347,0x70834b],
  [0x7d9bb5,0xd9eff1,0x4b617c,0xaed8fc,0x6da6c1],
  [0xa76e59,0xffcb98,0x593b3b,0xf5a041,0xc45c31],
  [0x829c8c,0xd4eabf,0x3e555c,0x78d5a5,0x599b85],
  [0xb69b6b,0xffe6aa,0x775746,0xf3cb72,0x5da89e],
  [0x8271a7,0xded1f5,0x4f4167,0xd2a5f8,0x9068c7]
 ]
 function render(q,id,region,enemy,size){
  const [stone,rim,deep,gold,gem]=palettes[region],team=enemy?0xa73b49:0x245d98,bright=enemy?0xff8182:0x79d9ff
  const faces=[],rad=Math.PI/4
  const project=(x,h,z)=>[x,z*.49-h*.872,z*.872+h*.49]
  function face(p,col){
   const [a,b,c]=p,x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
   const n=[y*w-z*v,z*u-x*w,x*v-y*u],mag=Math.hypot(...n)||1
   if(n[2]<=0)return
   const normal=n.map(c=>c/mag),light=.64+.45*(-.5*normal[0]-.65*normal[1]+.65*normal[2])
   const hue='rgb('+[16,8,0].map(b=>Math.min(255,Math.round(((col>>b)&255)*light))).join(',')+')'
   faces.push([p.reduce((s,v)=>s+v[2],0)/p.length,p,hue,col,normal])
  }
  function block(x,h,z,w,height,d,col,bevel=.13,n=8){
   const rings=[[0,1],[Math.min(2,height*.25),1],[height-Math.min(2,height*.25),1],[height,1-bevel]].map(([dy,r])=>Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*(i+.5)/n;return project(x+w*r*Math.cos(a),h+dy,z+d*r*Math.sin(a))
   }))
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n;face([rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],col)
   }
   face(rings.at(-1).slice().reverse(),col)
  }
  function wall(x,z,w,d,h,small=false){
   block(x,6,z,w+2,5,d+2,deep)
   block(x,11,z,w,h-12,d,stone)
   for(let y=16;y<h-5;y+=9){
    for(let i=0;i<8;i++){
     const a=(i+.5)*rad,xx=x+(w-.5)*Math.cos(a),zz=z+(d-.5)*Math.sin(a)
     block(xx,y,zz,3.8,2,3.4,(i+y)%3===0?rim:deep,.22,6)
    }
   }
   block(x,h-5,z,w+3,4,d+3,rim)
   block(x,h-1,z,w+4,3,d+4,team,.08)
   block(x,h+2,z,w+5,4,d+5,gold)
   for(let i=0;i<8;i++){
    const a=i*rad,xx=x+(w+1)*Math.cos(a),zz=z+(d+1)*Math.sin(a)
    block(xx,h+6,zz,4,small?5:7,4,rim,.15,4)
   }
   // The front arch is part of the actual facade geometry.
   block(x,12,z+d-1,5,14,2,deep,.15,4)
   block(x,24,z+d-1,5,4,2,gold,.22,8)
   block(x,29,z+d,7,5,1.8,team,.13,4)
   block(x,30,z+d+1.6,2.4,4,2,gold,.4,4)
  }
  block(0,-2,0,id===0?39:28,6,id===0?26:24,deep,.18)
  block(0,4,0,id===0?35:26,5,id===0?24:21,rim,.10)
  block(0,9,0,id===0?33:24,3,id===0?22:19,team,.12)
  if(id===0){
   wall(0,-1,24,17,42)
   for(const side of [-1,1]){wall(side*20,5,9,10,37,true);block(side*20,48,5,4,6,4,gold,.44)}
   block(0,46,-2,14,6,12,deep)
   block(0,52,-2,12,5,9,team)
   for(const x of [-10,0,10])block(x,57,0,3.8,x===0?10:7,3.5,gold,.45,6)
  }else{
   wall(0,0,18,16,37)
   block(0,42,0,11,4,8,deep)
   block(0,46,0,9,4,8,gold)
   if(id===69){block(0,50,0,7,7,7,gem,.15)}
   else {block(0,50,0,8,6,6,team)}
  }
  // Team-colored side standards and beveled stone buttresses.
  for(const x of id===0?[-28,28]:[-19,19]){
   block(x,12,12,4,13,5,stone,.10,4)
   block(x,25,12,5,5,5,rim,.16,4)
   block(x,26,12,2,18,2,deep,.05,6)
   block(x,43,12,3,3,3,gold,.22,6)
   block(x,28,14,5,10,1.1,team,.04,4)
   block(x,32,15.2,2,4,1,bright,.12,4)
  }
  q.save();q.translate(0,size*.29);q.scale(size/86,size/86)
  if(typeof BattleLight!=='undefined'&&BattleLight.paint(q,faces)){q.restore();return}
  faces.sort((a,b)=>a[0]-b[0]);q.lineWidth=.5
  for(const [,p,col] of faces){q.fillStyle=q.strokeStyle=col;q.beginPath();q.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)q.lineTo(p[i][0],p[i][1]);q.closePath();q.fill();q.stroke()}
  q.restore()
 }
 function draw(q,id,region,enemy,size){
  const key=[id,region,enemy,size].join(':')
  if(!cache.has(key)){
   const cv=document.createElement('canvas');cv.width=cv.height=216
   const ctx=cv.getContext('2d');ctx.translate(108,105)
   render(ctx,id,region,enemy,size)
   cache.set(key,cv)
   if(cache.size>42)cache.delete(cache.keys().next().value)
  }
  q.drawImage(cache.get(key),-108,-105)
 }
 return {draw,render}
})()
