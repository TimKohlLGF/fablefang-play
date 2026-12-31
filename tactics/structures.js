// Original Fablefang card buildings. Real stone volumes and metal
// battlements share the same lighting pass as the articulated characters.
const ArenaStructure=(()=>{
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
  const wood=0x95623c,bark=0x544035,leaf=0x4c9a58,steel=0x90a7ba,night=0x44355a,flame=0xff952f,ice=0x8ddfff
  const post=(x,z,h=35,col=wood)=>{block(x,3,z,3.8,h,3.8,col,.06,6);block(x,h+3,z,4,8,4,rim,.95,6)}
  const crystal=(x,h,z,w,height,col)=>{block(x,h,z,w,height*.72,w,col,.08,6);block(x,h+height*.72,z,w*.94,height*.28,w*.94,col,.94,6)}
  const base=(w=25,d=19)=>{block(0,-2,0,w+3,6,d+2,deep,.15);block(0,4,0,w,5,d,stone,.13);block(0,9,0,w-2,2,d-2,team,.10)}
  base()
  switch(id){
   case 41:
    for(let i=-2;i<=2;i++){post(i*9,2,24+(i%2===0?8:0));block(i*9,15,7,5,4,2,bark,.05,4)}
    for(const x of [-21,21])post(x,-7,19);break
   case 42:
    for(let i=-2;i<=2;i++){block(i*8,9,2,8,13+(i%2===0?5:0),10,leaf,.48,6);crystal(i*8,18,6,3,13,bark);crystal(i*8,14,-5,3,12,leaf)}
    break
   case 43:
    for(const x of [-16,16])for(const z of [-11,11])post(x,z,27,wood)
    block(0,31,0,23,5,17,wood);block(0,36,0,20,3,15,gold)
    for(const x of [-17,17])block(x,39,0,2,6,14,team)
    block(0,40,0,5,7,12,steel,.14,4);block(0,47,3,19,3,3,wood,.08,4);block(0,49,7,2,4,10,gold,.12,4);break
   case 44:
    block(0,10,0,19,5,14,night)
    for(const x of [-17,17])for(const z of [-11,11]){block(x,13,z,4,21,4,deep);crystal(x,34,z,5,12,0xb7a4ff)}
    crystal(0,16,0,9,30,0x9665e9);break
   case 45:
    block(0,10,0,21,8,16,night);block(0,18,0,15,10,12,gold)
    for(const x of [-13,13]){block(x,26,0,4,19,6,steel);crystal(x,45,0,5,10,gold)}
    block(0,28,0,9,10,15,deep);block(0,38,-1,7,6,14,gold);crystal(0,45,-4,7,20,0xffd69a);break
   case 46:
    block(0,10,0,17,23,15,stone,.25,7);block(0,33,0,13,9,12,leaf,.35,7)
    for(let i=0;i<8;i++){const a=i*Math.PI/4;block(21*Math.cos(a),8,16*Math.sin(a),6,17,5,bark,.55,6);crystal(17*Math.cos(a),17,13*Math.sin(a),4,14,leaf)}
    crystal(0,39,0,6,16,0x9deea0);break
   case 47:
    block(0,10,0,17,6,14,gold);block(0,16,0,9,30,9,stone,.18,4)
    block(0,46,0,13,5,13,gold);crystal(0,51,0,10,17,0xffe6a0);break
   case 48:
    block(0,10,0,21,24,17,0xa44939,.12,12);block(0,34,0,17,6,14,0xd78b56)
    block(0,14,16,9,13,2,deep,.3,4);block(0,16,17.4,6,8,2,flame,.15,4)
    block(8,40,-5,7,13,7,deep);block(8,53,-5,8,4,8,stone);crystal(-7,40,3,5,11,flame);break
   case 49:
    block(0,10,0,16,10,14,steel);crystal(0,20,0,13,45,ice)
    for(const x of [-14,14])crystal(x,12,4,6,24,0x519acb);break
   case 50:
    for(const x of [-17,17]){post(x,0,38);block(x,21,0,6,5,7,steel)}
    block(0,43,0,24,5,5,wood,.04,4);block(8,49,0,3,9,3,gold)
    block(13,28,0,1.4,15,1.4,steel);block(13,14,0,9,13,9,deep,.35,7);break
   case 51:
    for(const x of [-15,15])for(const z of [-11,11])post(x,z,19)
    block(0,28,0,24,7,18,0xbfa25e,.28,4);block(0,35,0,18,9,12,0xd7c078,.45,4)
    block(0,13,12,6,3,4,0x67d8a7);crystal(0,39,0,4,9,leaf);break
   case 52:
    block(0,10,0,15,4,13,steel)
    for(const x of [-12,12])for(const z of [-7,7]){block(x,14,z,3,25,3,deep);crystal(x,39,z,4,7,ice)}
    crystal(0,17,0,8,24,0x90dfff);block(0,43,0,15,4,11,steel);crystal(0,47,0,4,9,ice);break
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
   if(cache.size>84)cache.delete(cache.keys().next().value)
  }
  q.drawImage(cache.get(key),-108,-105)
 }
 return {draw,render}
})()
