// Original Fablefang miniature architecture. Real stone volumes and metal
// battlements share the same lighting pass as the articulated characters.
const ArenaFort=(()=>{
 const cache=new Map()
 const palettes=[
  [0x9295a2,0xffe6bd,0x32304a,0xe29b31,0x70834b],
  [0x7d9bb5,0xd9eff1,0x4b617c,0xaed8fc,0x6da6c1],
  [0xa76e59,0xffcb98,0x593b3b,0xf5a041,0xc45c31],
  [0x829c8c,0xd4eabf,0x3e555c,0x78d5a5,0x599b85],
  [0xb69b6b,0xffe6aa,0x775746,0xf3cb72,0x5da89e],
  [0x8271a7,0xded1f5,0x4f4167,0xd2a5f8,0x9068c7]
 ]
 function render(q,id,region,enemy,size){
  const [stone,rim,deep,gold,gem]=palettes[region],team=enemy?0xc63625:0x145cb2,bright=enemy?0xf9a66e:0x85e5ee
  const faces=[],rad=Math.PI/4
  const project=(x,h,z)=>[x*.988-z*.154,(z*.988+x*.154)*.52-h*.854,(z*.988+x*.154)*.854+h*.52,x,h,z]
  function face(p,col){
   const [a,b,c]=p,x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
   const n=[y*w-z*v,z*u-x*w,x*v-y*u],mag=Math.hypot(...n)||1
   if(n[2]<=0)return
   const normal=n.map(c=>c/mag),light=.64+.45*(-.5*normal[0]-.65*normal[1]+.65*normal[2])
   const hue='rgb('+[16,8,0].map(b=>Math.min(255,Math.round(((col>>b)&255)*light))).join(',')+')'
   faces.push([p.reduce((s,v)=>s+v[2],0)/p.length,p,hue,col,normal])
  }
  function cloth(points,col){const p=points.map(v=>project(...v));face(p,col);face(p.slice().reverse(),col)}
  function block(x,h,z,w,height,d,col,bevel=.13,n=8){
   const rings=[[0,1],[Math.min(2,height*.25),1],[height-Math.min(2,height*.25),1],[height,1-bevel]].map(([dy,r])=>Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*(i+.5)/n;return project(x+w*r*Math.cos(a),h+dy,z+d*r*Math.sin(a))
   }))
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n;face([rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],col)
   }
   face(rings.at(-1).slice().reverse(),col);face(rings.at(-1),col)
  }
  // Six original building traditions. Their footings remain identical for
  // gameplay, while silhouettes, materials, arches and ornaments differ.
  function spire(x,h,z,w,height,col,n=8){
   // Flared eaves and individually overlapping roof shingles.
   block(x,h-1,z,w+1.6,2.4,w+1.6,deep,.15,n)
   block(x,h+1,z,w,height*.55,w,col,.30,n)
   block(x,h+height*.55,z,w*.70,height*.45,w*.70,col,.95,n)
   for(let j=0;j<4;j++){
    const f=j/4,r=w*(1-f*.86),yy=h+2+j*height*.22
    block(x,yy,z,r+1.0,1.8,r+1.0,j%2?col:gold,.16,n)
    for(let i=0;i<n;i++){const a=(i+.5+j*.5)*Math.PI*2/n
     const xx=x+Math.cos(a)*r*.90,zz=z+Math.sin(a)*r*.90
     block(xx,yy+.5,zz,1.0,2.6,1.0,deep,.42,4)}
   }
   block(x,h+height,z,1.25,2.3,1.25,gold,.3,6)
  }
  function gemcut(x,h,z,w,height,col){
   block(x,h,z,w,height*.24,w,col,.04,6)
   block(x,h+height*.24,z,w*.96,height*.48,w*.96,col,.06,6)
   block(x,h+height*.72,z,w*.9,height*.28,w*.9,col,.92,6)
  }
  function pilaster(x,h,z,w,height,col){
   block(x,h,z,w+1,3,w+1,deep,.09,4);block(x,h+3,z,w,height-6,w,col,.08,4);block(x,h+height-3,z,w+1,3,w+1,rim,.15,4)
  }
  function wall(x,z,w,d,h,small=false){
   block(x,6,z,w+2,5,d+2,deep)
   block(x,11,z,w,h-12,d,stone)
   // Masonry courses: alternating joints and recessed mortar, not flat lines.
   for(let y=14,row=0;y<h-5;y+=5.8,row++){
    // Broken staggered masonry and chamfered sandstone courses.
    const offs=row%2?.37:0
    for(let i=0;i<12;i++){
     const a=(i+.5+offs)*Math.PI/6,xx=x+(w-.7)*Math.cos(a),zz=z+(d-.7)*Math.sin(a)
     block(xx,y,zz,4.0,4.3,3.4,(i+row*2)%7===0?rim:(i+row)%5===0?deep:stone,.16,6)
    }
   }
   for(const side of [-1,1])pilaster(x+side*(w-4),11,z+d-2,2.9,h-15,stone)
   block(x,h-5,z,w+3,4,d+3,rim)
   block(x,h-1,z,w+4,3,d+4,team,.08)
   block(x,h+2,z,w+5,4,d+5,gold)
   for(let i=0;i<8;i++){
    const a=i*rad,xx=x+(w+1)*Math.cos(a),zz=z+(d+1)*Math.sin(a)
    block(xx,h+6,zz,3.4,small?5:7,3.4,rim,.15,4)
   }
   // Recessed arch + illuminated interior and brass keystone.
   block(x,12,z+d-.2,5,12,2.2,deep,.03,4)
   block(x,13,z+d+1.4,3.4,9,1.3,0x26303b,.05,4)
   for(let j=-1;j<=1;j++)block(x+j*2.15,13,z+d+2.6,.65,8.5,.7,0x705038,.04,4)
   block(x,16,z+d+3.1,3.8,1.1,.7,gold,.12,4)
   // Archvoussoirs and vertical oak doors provide an actual entrance silhouette.
   for(let i=0;i<7;i++){const a=i*Math.PI/6;block(x+Math.cos(a)*5.7,21+Math.sin(a)*4.7,z+d+1.6,2.0,2.5,2.0,i===3?gold:rim,.25,6)}
   block(x,29,z+d+.2,6.8,5,1.8,team,.13,4)
   for(const s of [-1,1]){
    block(x+s*9.5,16,z+d+1.5,1.6,10,1.6,0x5b4835,.1,4)
    block(x+s*9.5,25,z+d+1.5,2.3,2.2,2.3,gold,.1,6)
    gemcut(x+s*9.5,26,z+d+2.7,1.65,4.4,bright)
   }
   block(x,30,z+d+2,2.6,4,2,gold,.4,4)
   for(const side of [-1,1]){block(x+side*7.8,22,z+d+1,1.2,6,1.2,0x28323b,.4,4);block(x+side*7.8,23,z+d+2,1,3,1,gold,.4,4)}
  }
  block(0,-2,0,id===0?39:28,6,id===0?26:24,deep,.18)
  block(0,4,0,id===0?35:26,5,id===0?24:21,rim,.10)
  block(0,9,0,id===0?33:24,3,id===0?22:19,team,.12)
  // Wide steps and warm capstones connect the keep to the surrounding terrain.
  const stair=kingWidth(id)
  function kingWidth(i){return i===0?15:10}
  for(let i=0;i<3;i++)block(0,i*2.7,25-i*3.1,stair+i*.4,2.7,5.8,rim,.14,4)
  for(const s of [-1,1])block(s*(stair+2),3,24,2.6,6.4,4.6,stone,.12,4)
  const king=id===0
  if(king){
   wall(0,-1,24,17,42)
   for(const side of [-1,1]){wall(side*20,5,9,10,37,true);block(side*20,48,5,4,6,4,gold,.44)}
   block(0,46,-2,14,6,12,deep);block(0,52,-2,12,5,9,team)
  }else{
   wall(0,0,18,16,37)
   block(0,42,0,11,4,8,deep);block(0,46,0,9,4,8,gold)
  }
  const cap=king?56:49,w=king?19:13
  switch(region){
   case 0: // Sunwood: guild copperwork, oak beams and forest heraldry.
    for(const side of [-1,1]){
     const x=side*(king?21:14)
     block(x,12,10,3.5,31,3.5,0x764d2d,.08,6)
     spire(x,king?49:42,0,king?8:6,king?20:17,enemy?0x9b4838:0x477f83,8)
     block(x,king?68:58,0,1.1,4,1.1,gold,.6,6)
     for(let j=0;j<3;j++){block(x+side*3,15+j*9,13,3.6,6,2.3,0x71854c,.50,6)}
    }
    block(0,cap,-4,w,5,w*.66,0x8d683d,.12,8)
    spire(0,cap+4,-4,w*.72,king?24:19,enemy?0xb45639:0x568b8b,8)
    block(0,cap+(king?27:22),-4,2.2,4,2.2,gold,.4,6)
    if(king){block(0,cap+30,-4,.8,10,.8,gold,.1,6);cloth([[0,cap+39,-4],[16,cap+35,-4],[0,cap+31,-4]],team)}
    // Timber trusses and small illuminated windows on every Sunwood roof.
    for(const s of [-1,1]){const xx=s*(king?12:7)
     block(xx,cap+3,4,3.2,7,3.2,deep,.10,4)
     block(xx,cap+4,7,1.9,4,1.4,bright,.12,4)
     spire(xx,cap+9,4,5.2,8,enemy?0x8c4234:0x426b78,6)
    }
    break
   case 1: // Frostbank: translucent-looking jagged blue crystalline fins.
    for(const side of [-1,1]){
     const x=side*(king?27:18)
     gemcut(x,10,12,5,30,0x79c6e8);gemcut(x-side*7,cap-7,-3,6,king?21:17,0xbcecff)
    }
    gemcut(0,cap,-5,w*.54,19,0xa0e8ff);break
   case 2: // Emberreach: basalt chimney towers and bronze furnace ports.
    for(const side of [-1,1]){
     const x=side*(king?22:15)
     block(x,13,12,5,21,5,0x493341,.08,5)
     block(x,28,15,2.2,4,1.1,0xff963a,.08,4)
     block(x,cap-9,-3,5.5,17,5.5,0x4f383c,.05,6);block(x,cap+8,-3,6.3,4,6.3,0xc17a45,.08,6)
    }
    block(0,cap,-4,w*.6,12,w*.55,0x673c36,.13,8);block(0,cap+9,-4,w*.48,3,w*.46,0xffaf48,.23,8);break
   case 3: // Mistmere: a living temple of green roots and lanterns.
    for(const side of [-1,1]){
     const x=side*(king?25:17)
     for(let i=0;i<3;i++){block(x-side*i*3,10+i*8,12-i*3,4,11,4,0x52735c,.43,6);block(x-side*i*3,17+i*8,14-i*3,5,5,3.5,0x84a86e,.53,6)}
     spire(x-side*3,cap-10,-1,5,18,0x66af8b,6)
    }
    block(0,cap,-4,w*.7,6,w*.6,0x6da18b,.27,8);gemcut(0,cap+5,-4,w*.34,14,0xb0fbd4);break
   case 4: // Goldfen: stepped sandstone observatory topped by a sun dome.
    for(const side of [-1,1]){
     const x=side*(king?25:16)
     pilaster(x,11,12,3,26,0xd3b47b)
     block(x,cap-7,-2,6,7,5,0xeed4a1,.10,4);spire(x,cap,-2,5,10,0x4e9e9d,8)
    }
    for(let j=0;j<4;j++)block(0,cap+j*3,-4,w*(1-j*.16)*.78,4,w*(1-j*.16)*.57,j%2?gold:0x5ba6a2,.14,10)
    break
   case 5: // Starfall: obsidian spires, astral gems and asymmetric silver fins.
    for(const side of [-1,1]){
     const x=side*(king?24:16)
     block(x,11,12,4,21,4,0x56496e,.08,6);gemcut(x,25,11,4,13,0xba8bf3)
     spire(x-side*2,cap-9,-4,5,23,0x5c4879,6)
    }
    gemcut(0,cap,-4,w*.45,21,0xc3a3fc);break
  }
  // The target-facing weapon is a separate animated mount. This deck is
  // deliberately kept clear at the front for the rotating ballista/prism.
  if(id===68){block(0,cap-3,8,10,4,8,deep,.07);block(0,cap,8,8,4,7,gold,.12)}
  else if(id===69){block(0,cap-3,8,9,4,8,deep,.10);gemcut(0,cap,8,6,12,gem)}
  // Metallic standards and a team emblem are geometry, not flat sprites.
  for(const x of king?[-30,30]:[-20,20]){
   block(x,12,12,4,13,5,stone,.10,4)
   block(x,25,12,5,5,5,rim,.16,4)
   block(x,26,12,2,18,2,deep,.05,6)
   block(x,43,12,3,3,3,gold,.22,6)
   // Long swallowtail heraldic banner with inset gold embroidery.
   cloth([[x-5,41,14.4],[x+5,41,14.4],[x+5,26,16.9],[x,30,17.8],[x-5,26,16.9]],team)
   cloth([[x-1,39,14.9],[x+1,39,14.9],[x+1,31,17.7],[x-1,31,17.7]],gold)
   cloth([[x-3,36,15.9],[x+3,36,15.9],[x,32.5,17.7]],bright)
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
  const tower=cache.get(key)
  q.save()
  const r=size*(id===0?.55:.45)
  q.translate(0,size*.29);q.scale(1,.49)
  for(const [dy,width,color] of [[11,1.04,'#1b2432'],[6,1.02,'#59493e'],[2,1,'#e6bb76'],[0,.96,'#39394a']]){
   q.beginPath()
   for(let j=0;j<12;j++){
    const a=(j+.5)*Math.PI/6
    q.lineTo(Math.cos(a)*r*width,dy+Math.sin(a)*r*width)
   }
   q.closePath();q.fillStyle=color;q.fill()
  }
  q.lineWidth=3;q.strokeStyle=enemy?'#f57249':'#51ceff'
  q.beginPath();q.arc(0,0,r*.86,0,Math.PI*2);q.stroke()
  q.restore()
  RushRelief.cast(q,tower,-108,-105,216,216,size*.29)
  q.drawImage(tower,-108,-105)
 }
 return {draw,render}
})()

