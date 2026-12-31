// The Aether Rift is Fablefang's own magical dividing landmark.
// Only a visual landmark: the engine still owns all crossing/placement rules.
// Everything is rendered before the living troops, including flying units.
const AetherRift=(()=>{
 const palettes=[
  ['#243f43','#586f63','#b6ad78','#4cd6d0','#cbfff2','#d89951'],
  ['#273d60','#607f9e','#c5e1ed','#81ccff','#e1faff','#b4cbe0'],
  ['#382c3b','#735043','#dcaa77','#ff793f','#ffe4aa','#d9a153'],
  ['#1e4040','#4b796b','#a1b77f','#72e9a1','#d9ffc2','#aec084'],
  ['#3d4c43','#8d8666','#d6bd82','#45d5e4','#ceffff','#e8b56b'],
  ['#332c50','#6d5988','#cbb9e0','#b68dff','#f4e3ff','#ce9cf4']
 ]
 const layers=new Map(),TAU=Math.PI*2
 function polygon(q,p,fill,stroke=null,width=1){
  q.beginPath();q.moveTo(...p[0]);for(const pt of p.slice(1))q.lineTo(...pt);q.closePath()
  q.fillStyle=fill;q.fill();if(stroke){q.strokeStyle=stroke;q.lineWidth=width;q.stroke()}
 }
 function gradient(q,x,y,x2,y2,stops){const g=q.createLinearGradient(x,y,x2,y2);for(const [v,c] of stops)g.addColorStop(v,c);return g}
 function glow(q,x,y,r,c){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
 function ellipse(q,x,y,rx,ry,fill,stroke=null,w=1){
  q.beginPath();q.ellipse(x,y,rx,ry,0,0,TAU);if(fill){q.fillStyle=fill;q.fill()}if(stroke){q.strokeStyle=stroke;q.lineWidth=w;q.stroke()}
 }
 function ring(q,x,y,r,scale,stroke,w){ellipse(q,x,y,r,r*scale,null,stroke,w)}
 function shard(q,x,y,size,angle,p){
  const [deep,stone,trim,magic,light]=p
  q.save();q.translate(x,y);q.rotate(angle);q.scale(size,size)
  const tip=[0,-44],left=[-15,-22],right=[14,-25],ll=[-14,4],rr=[13,9],base=[-1,24],mid=[0,-12]
  polygon(q,[tip,left,ll,base,mid],gradient(q,-14,-30,4,22,[[0,light],[.46,magic],[1,deep]]),'#112d3b88',.8)
  polygon(q,[tip,mid,base,rr,right],gradient(q,14,-30,-7,22,[[0,magic],[.36,stone],[1,deep]]),'#121e34b3',.8)
  polygon(q,[tip,mid,right],gradient(q,-5,-42,7,-14,[[0,'#ffffff'],[1,magic]]))
  polygon(q,[mid,rr,right],gradient(q,1,-17,13,16,[[0,magic],[1,deep]]))
  polygon(q,[left,tip,[-2,-20],ll],gradient(q,-15,-30,-1,7,[[0,light],[.65,magic],[1,stone]]))
  polygon(q,[mid,ll,base],gradient(q,-9,-9,4,19,[[0,light],[.35,magic],[1,stone]]))
  q.strokeStyle=light+'bf';q.lineWidth=.9;q.beginPath();q.moveTo(...tip);q.lineTo(...mid);q.lineTo(...base);q.stroke()
  q.strokeStyle=trim+'9e';q.lineWidth=.65;q.beginPath();q.moveTo(...left);q.lineTo(...mid);q.lineTo(...rr);q.stroke()
  q.restore()
 }
 // Dark fractured stone edges, deliberately interrupted at both real bridges.
 function banks(q,region){
  const [deep,stone,trim,magic,light]=palettes[region]||palettes[0]
  q.save()
  const strips=[[0,69],[171,389],[491,560]]
  for(const [a,b] of strips)for(const side of [-1,1]){
   const y=440+side*43
   q.save();q.translate(0,y);q.scale(1,side)
   const top=[],bottom=[]
   for(let x=a,i=0;x<=b;x+=9,i++){
    const jitter=3.8*Math.sin(x*.095+side*1.1)+2.6*Math.cos(x*.17)
    top.push([x,7+jitter]);bottom.push([x,-6+jitter*.36])
   }
   if(top.at(-1)[0]!==b){top.push([b,7]);bottom.push([b,-6])}
   polygon(q,[...top,...bottom.reverse()],gradient(q,0,-13,0,13,[[0,deep],[.42,stone],[.82,trim],[1,stone]]))
   // Jagged rock facets with real trough shadows.
   for(let x=a+4;x<b-3;x+=13){
    const j=Math.sin(x*.21)*4,w=5+(x%5)
    polygon(q,[[x-w,j+6],[x+w,j+5],[x+w*.85,j-4],[x-2,j-6],[x-w,j]],gradient(q,x-w,j-5,x+w,j+7,[[0,trim],[.47,stone],[1,deep]]),deep+'8a',.6)
    if(x%3>0){q.strokeStyle=light+'55';q.lineWidth=.8;q.beginPath();q.moveTo(x-w,j-2);q.lineTo(x-2,j-6);q.lineTo(x+w*.85,j-4);q.stroke()}
   }
   q.restore()
  }
  // Opposing shore runes emphasize the division without new gameplay zones.
  for(const side of [-1,1]){
   const x=280,y=440+side*66,col=side===-1?'#e78767':'#75d9e8'
   q.save();q.translate(x,y);q.scale(1,.56);q.rotate(Math.PI/4)
   polygon(q,[[-11,-11],[11,-11],[11,11],[-11,11]],deep+'7f',trim+'99',1.2)
   polygon(q,[[-6,-6],[6,-6],[6,6],[-6,6]],col+'55',col,1.4);q.restore()
  }
  q.restore()
 }
 function make(region){
  const p=palettes[region]||palettes[0],[deep,stone,trim,magic,light,metal]=p
  const cv=document.createElement('canvas');cv.width=184;cv.height=132;const q=cv.getContext('2d');q.translate(92,88)
  // Small isolated basalt island: no third bridge or passage.
  q.save();q.scale(1,.40);glow(q,0,8,79,'#101f2cbe');glow(q,0,-1,60,magic+'49');q.restore()
  const outer=[[-70,1],[-56,-14],[-27,-26],[10,-28],[43,-19],[65,-4],[72,10],[46,26],[4,32],[-37,26],[-64,15]]
  const low=outer.map(([x,y])=>[x*.92,y+13])
  polygon(q,[...outer.slice(5),...low.slice(5).reverse()],gradient(q,0,6,0,41,[[0,stone],[.58,deep],[1,'#101d2a']]),deep,1)
  polygon(q,[...outer.slice(0,6),...low.slice(0,6).reverse()],gradient(q,-60,-20,60,35,[[0,trim],[.34,stone],[1,deep]]),deep,.9)
  polygon(q,outer,gradient(q,-44,-28,48,25,[[0,trim],[.38,stone],[.75,deep],[1,stone]]),deep,1.6)
  for(let i=0;i<outer.length;i++){
   const a=outer[i],b=outer[(i+1)%outer.length],c=[a[0]*.63,a[1]*.70],d=[b[0]*.63,b[1]*.70]
   polygon(q,[a,b,d,c],gradient(q,...a,...d,[[0,i%3===0?trim:stone],[1,deep]]),deep+'a5',.8)
   if(i%2===0){q.strokeStyle=magic+'a0';q.lineWidth=1.2;q.beginPath();q.moveTo(...a);q.lineTo(...c);q.stroke()}
  }
  // Stone dais with a gold inlay and luminescent runes.
  ellipse(q,0,2,47,19,deep,trim,1.6)
  ellipse(q,0,-3,44,17,gradient(q,0,-19,0,14,[[0,stone],[.60,deep],[1,stone]]),metal,1.7)
  ring(q,0,-4,36,.40,magic,1.8);ring(q,0,-4,30,.40,trim,1)
  for(let j=0;j<10;j++){const a=j*TAU/10,x=Math.cos(a)*39,y=-4+Math.sin(a)*15
   q.save();q.translate(x,y);q.rotate(a);polygon(q,[[0,-2],[3,0],[0,2],[-3,0]],j%2?light:magic);q.restore()
  }
  // Broken chiseled stone plinths and little facet clusters around the relic.
  for(const [x,y,s] of [[-54,9,.43],[50,15,.36],[-39,-13,.27],[35,-15,.31]]){
   shard(q,x,y,s,x<0?-.22:.23,p)
  }
  const crystal=document.createElement('canvas');crystal.width=126;crystal.height=116;const g=crystal.getContext('2d');g.translate(63,73)
  shard(g,-22,-2,.54,-.27,p);shard(g,22,1,.61,.32,p);shard(g,0,-10,1.06,0,p)
  return {island:cv,crystal,p}
 }
 function draw(q,region,t=0,motion=true,quality=2){
  if(!layers.has(region))layers.set(region,make(region))
  const {island,crystal,p}=layers.get(region),[, , ,magic,light]=p,x=280,y=440
  q.save();q.drawImage(island,x-92,y-88)
  const pulse=motion?.5+.5*Math.sin(t*2.1):.53,bob=motion?3*Math.sin(t*1.7):0
  glow(q,x,y-18,53+4*pulse,magic+'49')
  q.drawImage(crystal,x-63,y-81+bob)
  // A low-cost dynamic soft halo, two tiny orbiters, and a glint on the tip.
  if(motion){
   const count=quality===0?3:quality===1?6:9
   for(let i=0;i<count;i++){
    const a=t*.55+i*TAU/count,r=34+7*Math.sin(t*1.1+i),xx=x+Math.cos(a)*r,yy=y-24+Math.sin(a)*r*.35-7*Math.cos(t*1.4+i)
    q.globalAlpha=.38+.38*Math.sin(t*2.7+i)**2;glow(q,xx,yy,7,magic+'bc');ellipse(q,xx,yy,1.7,1.4,i%3?magic:light)
   }
   q.globalAlpha=.55+.3*pulse;glow(q,x,y-58+bob,13,light+'bb')
  }
  q.restore()
 }
 return {banks,draw}
})()
