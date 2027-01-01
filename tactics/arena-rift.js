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
 // Orthographic masonry with a common key light. Heights affect both
 // the projected silhouette and the shadow on the ground below.
 function terraces(q,region){
  const p=palettes[region]||palettes[0], [dark,rock,sand,gem,ice,gold]=p
  const rnd=rand(2177+region)
  function block(x,y,w,d,h,opacity,edge=false){
   const b=Math.min(5,w*.17),pts=[[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b]]
   const top=pts.map(([a,c])=>[x+a,y+c-h]),foot=pts.map(([a,c])=>[x+a,y+c])
   q.save();q.globalAlpha=opacity
   polygon(q,foot.map(([a,c])=>[a+h*.58,c+h*.39]),'#11192888')
   for(let j=2;j<=5;j++)polygon(q,[foot[j],foot[j+1],top[j+1],top[j]],[dark,'#1c2431',dark,rock][j-2])
   polygon(q,top,gradient(q,x-w,y-d-h,x+w,y+d-h,[[0,edge?sand:'#e3c991'],[.46,edge?rock:'#bca578'],[1,edge?dark:'#7a7557']]),dark+'93',.8)
   q.beginPath();q.moveTo(...top[6]);for(const j of [7,0,1])q.lineTo(...top[j])
   q.strokeStyle='#fff5cbac';q.lineWidth=1.6;q.stroke()
   q.restore()
  }
  for(const s of [-1,1]){
   const y0=s===-1?0:880
   for(let j=0;j<12;j++){
    const y=y0-s*(17+j*33)
    for(let i=0;i<11;i++){
     const x=45+i*47+(j%2?0:23)
     if(x>505)continue
     const near=Math.min(Math.hypot((x-280)*.63,y-y0),Math.hypot(x-120,y-y0+s*190),Math.hypot(x-440,y-y0+s*190))
     const fade=Math.max(0,1-near/168)
     if(fade<.17&&rnd()<.63)continue
     block(x,y,22.9,15.9,2+rnd()*2,.065+fade*.52+rnd()*.06)
    }
   }
   for(const side of [-1,1]){
    const x=280+side*243
    for(let j=0;j<10;j++)block(x,y0-s*(19+j*38),9,18,8,.93,true)
    for(const dy of [106,316]){
     const y=y0-s*dy
     block(x,y,19,12,10,1,true)
     block(x,y-9,15,10,23,1,true)
     block(x,y-30,18,12,6,1,true)
     ellipse(q,x,y-37,13,7,dark,gold,2)
     glow(q,x,y-49,38,gem+'94')
     shard(q,x,y-47,.51,side*.13,p)
     glow(q,x-2,y-58,10,ice+'d4')
    }
   }
  }
  for(const x of [120,440])for(const side of [-1,1]){
   for(let j=2;j>=0;j--){
    const y=440+side*(64+12*j)
    block(x,y,36+4*j,6,5-j,.96-j*.24,true)
   }
  }
 }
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
 // The Rift is a suspended canyon, not water. Terrain and causeways are cached
 // per realm; only the slow aether current and relic need per-frame work.
 const terrainLayers=new Map(),W=560,TOP=397,BOTTOM=483
 function pathRibbon(q,top,bottom){q.beginPath();q.moveTo(...top[0]);for(const pt of top.slice(1))q.lineTo(...pt);for(const pt of [...bottom].reverse())q.lineTo(...pt);q.closePath()}
 function rand(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
 function cliff(q,points,side,p,rnd){
  const [deep,stone,trim,magic,light]=p;
  const foot=points.map(([x,y],i)=>[x+3*Math.sin(i*1.1),y+side*(10+14*rnd())]);
  pathRibbon(q,points,foot);q.fillStyle=gradient(q,0,side>0?397:483,0,side>0?421:459,[[0,trim],[.2,stone],[.65,deep],[1,'#101722']]);q.fill()
  for(let i=0;i<points.length-1;i++){
   const a=points[i],b=points[i+1],c=foot[i+1],d=foot[i],mid=[a[0]+(b[0]-a[0])*(.25+.55*rnd()),a[1]+side*(5+9*rnd())];
   polygon(q,[a,b,mid,d],gradient(q,...a,...d,[[0,i%3?stone:trim],[.4,stone],[1,deep]]),deep+'be',.65);
   polygon(q,[b,c,mid],gradient(q,...b,...c,[[0,deep],[.85,'#121924'],[1,deep]]));
   polygon(q,[d,mid,c],i%3?deep:'#19212e');
   // Weathered fracture layers and broken outcrops instead of repeating teeth.
   const lip=[a[0]+(b[0]-a[0])*.25,a[1]+side*4],ledge=[a[0]+(b[0]-a[0])*.63,a[1]+side*(6+4*rnd())];
   if(i%4!==1)polygon(q,[a,lip,ledge,b],gradient(q,...a,...ledge,[[0,trim+'d1'],[.56,stone],[1,deep]]),deep+'64',.55);
   q.strokeStyle=trim+'5d';q.lineWidth=.55;q.beginPath();q.moveTo(...lip);q.lineTo(...ledge);q.lineTo(b[0]-2,b[1]+side*2);q.stroke();
   if(i%3===0){q.strokeStyle=magic+'a0';q.lineWidth=1.25;q.beginPath();q.moveTo(...mid);q.lineTo((mid[0]+d[0])/2,d[1]-side*5);q.lineTo(...d);q.stroke()}
   if(i%2===0){q.strokeStyle=trim+'9e';q.lineWidth=1;q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke()}
  }
  // Irregular cap stones, worn by the energy beneath the terrain.
  for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],wide=4+7*rnd(),high=3+4*rnd();
   polygon(q,[[x-wide,y-side*2],[x-wide*.75,y-side*high],[x+wide*.28,y-side*(high+2)],[x+wide,y-side*2],[x+wide*.68,y+side*2],[x-wide*.45,y+side*3]],gradient(q,x-wide,y-side*high,x+wide,y+side*4,[[0,trim],[.47,stone],[1,deep]]),deep+'ba',.8)
  }
 }
 function bridge(q,x,p){
  const [deep,stone,trim,magic,light,metal]=p;
  q.save();q.translate(x,440);
  // Suspended original stone causeway. The 61 world-pixel walkable core is
  // visually unobstructed; all upright detail is outside the core.
  ellipse(q,0,10,49,61,'#050b1577');
  polygon(q,[[-38,-57],[38,-57],[38,54],[30,64],[-30,64],[-38,54]],gradient(q,0,-57,0,64,[[0,stone],[.42,deep],[1,'#101922']]),deep,1.3);
  polygon(q,[[-32,-59],[32,-59],[32,50],[27,56],[-27,56],[-32,50]],gradient(q,0,-59,0,56,[[0,trim],[.15,stone],[.5,deep],[.82,stone],[1,trim]]),metal,1.8);
  for(let i=0;i<6;i++){
   const y=-49+i*17,slant=i%2?3:-3;
   polygon(q,[[-28,y-7],[27,y-7],[28,y+6],[slant,y+8],[-28,y+6]],gradient(q,-23,y-8,20,y+8,[[0,trim],[.36,stone],[.75,deep],[1,stone]]),deep,1);
   q.strokeStyle=trim+'a0';q.lineWidth=.85;q.beginPath();q.moveTo(-26,y-6);q.lineTo(26,y-6);q.stroke();
   // Individual engraved joints, small natural stains and chipped corners.
   q.strokeStyle=deep+'85';q.lineWidth=.7;q.beginPath();q.moveTo(slant-4,y-6);q.lineTo(slant-2,y-2);q.lineTo(slant-3,y+1);q.stroke();
   for(let j=0;j<4;j++){const xx=-24+(i*17+j*19)%48,yy=y-4+(j*7)%7;ellipse(q,xx,yy,.8,.55,trim+'64')}
   if(i===2||i===3){polygon(q,[[0,y-5],[5,y],[0,y+5],[-5,y]],magic+'54',light+'a5',.9)}
  }
  for(const sign of [-1,1]){
   const xx=sign*34;
   q.strokeStyle=metal;q.lineWidth=3.1;q.beginPath();q.moveTo(xx,-54);q.lineTo(xx,53);q.stroke();
   q.strokeStyle=magic;q.lineWidth=1.7;q.beginPath();q.moveTo(xx,-41);q.lineTo(xx,40);q.stroke();
   for(const direction of [-1,1]){
    const yy=direction*48;
    ellipse(q,xx,yy+7,11,6,'#090f1c99');
    polygon(q,[[xx-8,yy+3],[xx+8,yy+3],[xx+8,yy+9],[xx-8,yy+9]],deep,metal,1);
    polygon(q,[[xx-7,yy+2],[xx-5,yy-15],[xx+4,yy-17],[xx+7,yy+2]],gradient(q,xx-7,yy-15,xx+7,yy+2,[[0,trim],[.56,stone],[1,deep]]),deep,1.1);
    polygon(q,[[xx,yy-30],[xx+7,yy-20],[xx,yy-9],[xx-7,yy-20]],gradient(q,xx-5,yy-25,xx+5,yy-11,[[0,light],[.43,magic],[1,deep]]),metal,1.2);
    q.strokeStyle=light;q.lineWidth=.9;q.beginPath();q.moveTo(xx,yy-29);q.lineTo(xx,yy-11);q.stroke();
   }
  }
  // Landing inlays mark the opposing sides clearly, without drawing lanes.
  for(const direction of [-1,1]){
   const yy=direction*68,col=direction===-1?'#e79273':'#77e7e9';
   q.save();q.translate(0,yy);q.scale(1,.54);ellipse(q,0,0,29,18,deep+'ab',trim+'bb',1.3);ring(q,0,0,23,.64,col+'aa',1.3);
   polygon(q,[[0,-11],[8,0],[0,11],[-8,0]],col+'66',col,1.3);q.restore()
  }
  q.restore()
 }
 function terrain(region){
  const p=palettes[region]||palettes[0],[deep,stone,trim,magic,light]=p,rnd=rand(7901+region*91);
  const cv=document.createElement('canvas');cv.width=W*2;cv.height=148*2;const q=cv.getContext('2d');q.scale(2,2);q.translate(0,-366);
  const top=[],bottom=[];
  for(let x=0;x<W;){const n=x/14;top.push([x,TOP+Math.sin(n*.8)*3+(rnd()-.5)*5]);bottom.push([x,BOTTOM+Math.sin(n*.69+.9)*3+(rnd()-.5)*5]);x+=9+Math.floor(rnd()*13)}top.push([W,TOP]);bottom.push([W,BOTTOM]);
  pathRibbon(q,top,bottom);q.fillStyle=gradient(q,0,TOP,0,BOTTOM,[[0,'#1a2631'],[.18,deep],[.44,'#07101d'],[.59,'#111a30'],[.84,deep],[1,'#101923']]);q.fill();
  q.save();q.clip();
  // Fractured, layered depths beneath the suspended battlefield.
  for(let i=0;i<16;i++){
   const y=412+rnd()*57,x=rnd()*W,w=35+rnd()*90;polygon(q,[[x-w,y+4],[x-w*.25,y-9],[x+w*.21,y-7],[x+w,y+8],[x+w*.16,y+11]],i%2?'#152334aa':'#111827aa',deep+'99',.7)
  }
  for(let j=0;j<5;j++){
   q.strokeStyle=magic+['21','36','62','48','26'][j];q.lineWidth=[14,7,2.1,1.4,1][j];q.beginPath();q.moveTo(-5,439+j*5-9);
   for(let x=0;x<W;x+=35)q.lineTo(x,440+j*5-9+5*Math.sin(x*.038+j*.8)+3*Math.sin(x*.072+j));q.stroke()
  }
  // Diffused light from fissures in the depths; tiny floating mineral shards.
  for(const x of [25,195,365,535]){q.save();q.translate(x,440);q.scale(1,.34);glow(q,0,0,62,magic+'2c');q.restore()}
  for(let i=0;i<22;i++){const x=rnd()*W,y=425+rnd()*30,sz=1.5+rnd()*3;polygon(q,[[x,y-sz],[x+sz*.6,y],[x,y+sz*.6],[x-sz*.6,y]],gradient(q,x-sz,y-sz,x+sz,y+sz,[[0,light+'95'],[.45,stone+'96'],[1,deep+'97']]))}
  q.restore();cliff(q,top,1,p,rnd);cliff(q,bottom,-1,p,rnd);
  // Thin ambient light at the top edges and roots on the rock caps.
  for(const pts of [top,bottom]){q.strokeStyle=magic+'62';q.lineWidth=.9;q.beginPath();q.moveTo(...pts[0]);for(const pt of pts.slice(1))q.lineTo(...pt);q.stroke()}
  return cv
 }
 function banks(q,region){
  if(!terrainLayers.has(region))terrainLayers.set(region,terrain(region));q.drawImage(terrainLayers.get(region),0,366,W,148)
 }
 // The factions have small carved terraces under their existing buildings.
 // These are scenery only. They are drawn into the same cached board layer.
 function court(q,region){
  terraces(q,region)
  const [deep,stone,trim,magic,light,metal]=palettes[region]||palettes[0];
  // Recessed brass inlays and beveled boundary slabs. Cached scenery only.
  for(const side of [-1,1]){
   const x=280+side*264;q.save();q.translate(x,0)
   const rail=gradient(q,-9,0,9,0,[[0,deep],[.22,stone],[.42,trim],[.58,metal],[.82,deep],[1,deep]])
   q.fillStyle=rail;q.fillRect(-6,0,12,390);q.fillRect(-6,490,12,390)
   for(const base of [0,490])for(let y=base+22;y<base+377;y+=43){polygon(q,[[-6,y-2],[6,y-2],[6,y+2],[-6,y+2]],deep+'ca');ellipse(q,0,y+11,3.8,2.4,metal,deep,1)}
   q.restore()
  }
  const g=q.createLinearGradient(0,0,560,880);g.addColorStop(0,trim+'22');g.addColorStop(.44,'transparent');g.addColorStop(1,deep+'22');q.fillStyle=g;q.fillRect(0,0,560,880)

  for(const [enemy,yy] of [[true,1],[false,-1]]){
   const team=enemy?'#d67453':'#66c9df',y0=enemy?40:840;
   for(const [x,y,r] of [[280,enemy?71:812,63],[120,y0+160*yy,49],[440,y0+160*yy,49]]){
    q.save();q.translate(x,y+13);q.scale(1,.52);glow(q,2,9,r*1.35,'#08171b63');
    const outer=Array.from({length:10},(_,i)=>[Math.cos((i+.5)*TAU/10)*r,Math.sin((i+.5)*TAU/10)*r]);
    polygon(q,outer,gradient(q,-r,-r,r,r,[[0,trim+'a8'],[.33,stone+'d6'],[1,deep+'d8']]),deep+'b1',1.8);
    for(let i=0;i<outer.length;i++){const a=outer[i],b=outer[(i+1)%outer.length],c=[a[0]*.78,a[1]*.78],d=[b[0]*.78,b[1]*.78];polygon(q,[a,b,d,c],i%3===0?trim+'b0':stone+'c4',deep+'9a',1)}
    ring(q,0,0,r*.76,1,team+'ae',2.2);q.restore()
   }
   // Ancient heraldic seals, rather than marked movement lanes.
   const y=enemy?312:568;q.save();q.translate(280,y);q.scale(1,.6);q.globalAlpha=.55;
   ellipse(q,0,0,31,31,deep+'77',trim+'a3',1.6);ring(q,0,0,25,1,team,1.3);
   if(enemy){q.beginPath();q.arc(0,0,13,.44,5.84);q.arc(7,0,11,5.47,.81,true);q.closePath();q.fillStyle=team;q.fill()}
   else{ellipse(q,0,0,8,8,team);for(let i=0;i<8;i++){const a=i*TAU/8;q.strokeStyle=team;q.lineWidth=2;q.beginPath();q.moveTo(Math.cos(a)*11,Math.sin(a)*11);q.lineTo(Math.cos(a)*18,Math.sin(a)*18);q.stroke()}}
   q.restore()
  }
 }
 function crossings(q,region){const p=palettes[region]||palettes[0];bridge(q,120,p);bridge(q,440,p)
  const hue=(palettes[region]||palettes[0])[3]
  q.save();q.globalCompositeOperation='screen'
  for(const x of [37,211,349,523]){
   q.save();q.translate(x,440);q.scale(1,.46)
   glow(q,0,0,80,hue+'cb');q.restore()
  }
  for(const x of [86,154,406,474])for(const y of [394,486]){
   glow(q,x,y,23,hue+'ac');ellipse(q,x,y,2,3,'#fff6cb')
  }
  q.restore()
 }
 function current(q,region,t,motion=true,quality=2){
  if(!motion)return
  // Woven team pennants above the outer parapets. Each strip shares its
  // edge with the next, with a delayed wave towards the free end.
  for(const s of [-1,1])for(const x of [38,522]){
   const y=s===-1?201:686,team=s===-1?'#bd2928':'#1466b5'
   q.save();q.translate(x,y)
   q.fillStyle='#06132560';q.fillRect(-12,1,29,55)
   const edge=i=>{
    const f=i/12,phase=i*.42+(motion?t*2.7:0)+x
    return [i*2.5-15,Math.sin(phase)*1.6,43+Math.sin(phase)*3+11*(1-Math.abs(2*f-1))]
   }
   for(let i=0;i<12;i++){
    const [l,h,a]=edge(i),[r,k,b]=edge(i+1)
    polygon(q,[[l,h],[r,k],[r,b],[l,a]],i===0||i===11?'#f8cb73':team,team,.4)
    polygon(q,[[l,h],[r,k],[r,b],[l,a]],'rgba(8,12,31,'+(.22+.21*Math.sin(i*.42+(motion?t*2.7:0)+x))+')')
    polygon(q,[[l,a-3],[r,b-3],[r,b],[l,a]],'#eec171')
   }
   polygon(q,[[0,9],[8,22],[0,34],[-8,22]],'#ffda83','#412325',1)
   polygon(q,[[0,14],[4,22],[0,29],[-4,22]],team)
   q.fillStyle='#472b1e';q.fillRect(-20,-5,40,7)
   q.fillStyle='#fed47f';q.fillRect(-20,-5,40,3)
   q.restore()
  }
  const p=palettes[region]||palettes[0],magic=p[3],light=p[4];q.save();q.beginPath();for(const [x,w] of [[0,72],[168,224],[488,72]])q.rect(x,413,w,55);q.clip();
  // Drifting energy streaks and motes in the abyss, never across walkways.
  const count=[9,16,24][quality]??24;
  for(let i=0;i<count;i++){
   const x=(i*167+t*(12+i%7))%590-15,y=438+14*Math.sin(i*2.7+t*.27),len=9+i%13;
   q.globalAlpha=.16+.18*Math.sin(t*1.8+i)**2;q.strokeStyle=magic;q.lineWidth=2;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+len*.5,y-3,x+len,y);q.stroke();
   if(i%3===0){q.globalAlpha=.36+.2*Math.sin(i+t*2);ellipse(q,x+len,y,1.8,1.1,light)}
  }
  q.restore();
  // Four light pulses on each crossing's rails; never cover walking fighters.
  q.save();for(const x of [120,440])for(const sign of [-1,1]){q.globalAlpha=.65;const y=403+(t*22+sign*31+76)%76;glow(q,x+sign*34,y,7,magic+'bc');ellipse(q,x+sign*34,y,1.5,2.2,light)}q.restore()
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
  shard(g,-22,-2,.54,-.27,p);shard(g,22,1,.61,.32,p)
  return {island:cv,crystal,p}
 }
 // Split the gyroscope into far and near faces so the crystal occludes the rear arc.
 function orbit(q,region,t,front,phase){
  const [,rock,trim,gem,ice,gold]=palettes[region]||palettes[0]
  const tilt=.32*Math.cos(t*.68),theta=t*(phase?1.12:.45)
  const project=(a,r,h)=>{
   const x=r*Math.cos(a),z=r*Math.sin(a),y=z*.38-h
   return [280+x*Math.cos(tilt)-y*Math.sin(tilt),412+y*Math.cos(tilt)+x*Math.sin(tilt)]
  }
  q.save()
  const n=16
  for(let i=0;i<n;i++){
   const a=theta+i*TAU/n,b=a+.345,mid=(a+b)*.5
   if((Math.sin(mid)>0)!==front)continue
   const x=project(a,52,1),y=project(b,52,1)
   polygon(q,[x,y,project(b,52,-3),project(a,52,-3)],i%2?'#774829':'#503434','#16182b',.7)
   polygon(q,[x,y,project(b,45,1),project(a,45,1)],Math.cos(mid)<-.25?'#fff1ad':gold,'#633f28',.65)
   if(i%4===0){
    const c=project(mid,49,3)
    glow(q,...c,13,gem+'94')
    polygon(q,[project(mid,49,12),project(mid-.094,51,3),project(mid,50,-5),project(mid+.094,51,3)],phase?'#fff3b0':ice,trim,1)
   }
  }
  q.restore()
 }
 // The last twenty seconds change the battlefield lighting, not the hitboxes.
 function lightField(q,region,t,phase){
  const [, , ,magic]=palettes[region]||palettes[0]
  q.save()
  const sky=q.createLinearGradient(0,0,0,880)
  sky.addColorStop(0,phase===2?'#d938493d':'#3e175245')
  sky.addColorStop(.5,'#20165216');sky.addColorStop(1,'#142d7855')
  q.fillStyle=sky;q.fillRect(0,0,560,880)
  q.globalCompositeOperation='screen'
  const color=phase===2?'#ff8d52':magic
  for(const x of [25,535]){
   for(const y of [106,316,564,774]){
    const f=.5+.5*Math.sin(t*2.7+y)
    glow(q,x,y-48,54+9*f,color+'85')
    for(let i=0;i<5;i++){
     const u=(i*.2+t*.46+y*.05)%1
     q.globalAlpha=(1-u)*.74
     ellipse(q,x+Math.sin(i+y+u*5)*11,y-42-u*49,1.8,2.4,'#fff6bb')
    }
    q.globalAlpha=1
   }
  }
  q.save();q.translate(280,433);q.scale(1,.34);glow(q,0,0,283,color+'78');q.restore()
  q.restore()
 }
 function draw(q,region,t=0,motion=true,quality=2,phase=0){
  if(!layers.has(region))layers.set(region,make(region))
  const {island,crystal,p}=layers.get(region),[, , ,magic,light]=p,x=280,y=440
  q.save();q.drawImage(island,x-92,y-88)
  q.save();q.scale(1,1);ellipse(q,x,y+4,64,21,null,magic+'55',1.2);ellipse(q,x,y+4,57,18,null,light+'42',.8);q.restore()
  const pulse=motion?.5+.5*Math.sin(t*2.1):.53,bob=motion?3*Math.sin(t*1.7):0
  glow(q,x,y-25,57+6*pulse,magic+'49')
  // Projected aether rings orbit the levitating core, cached geometry beneath.
  q.save();q.translate(x,y-20+bob);q.rotate(-.16);q.strokeStyle=magic+'9a';q.lineWidth=2;
  q.beginPath();q.ellipse(0,0,46,16,0,Math.PI*.9,Math.PI*1.9);q.stroke();q.restore();
  orbit(q,region,motion?t:0,false,phase)
  q.drawImage(crystal,x-63,y-85+bob)
  // Rotating octagonal crystal. Project the crown and pavilion separately
  // and sort the faces by depth before shading each facet.
  const phi=motion?t*.76:.36,coreY=y-33+bob,faces=[]
  const vertex=(i,r,h)=>{
   const a=phi+i*TAU/8
   return [x+r*Math.cos(a),coreY+h+r*Math.sin(a)*.37,r*Math.sin(a)]
  }
  for(let i=0;i<8;i++){
   const l=vertex(i,20,-7),r=vertex(i+1,20,-7),a=vertex(i,15,12),b=vertex(i+1,15,12)
   const normal=phi+(i+.5)*TAU/8
   if(Math.sin(normal)<0)continue
   const shine=Math.pow(Math.max(0,Math.sin(normal-.62)),14)
   faces.push({z:l[2]+r[2],l,r,a,b,shine,hot:Math.cos(normal)<0})
  }
  glow(q,x,coreY,53,magic+'85')
  for(const {l,r,a,b,shine,hot} of faces.sort((a,b)=>a.z-b.z)){
   polygon(q,[[x,coreY-41],l,r],hot?light:magic,light,.8)
   polygon(q,[l,r,b,a],gradient(q,l[0],l[1],b[0],b[1],[[0,hot?light:magic],[1,hot?magic:p[0]]]),magic,.65)
   polygon(q,[a,b,[x,coreY+31]],hot?magic:p[0],light+'ab',.8)
   if(shine>.02){q.save();q.globalAlpha=shine*.84;polygon(q,[l,r,b,a],'#fff');q.restore()}
  }
  glow(q,x,coreY-41,15,light+'c7')
  q.save();q.translate(x,y-20+bob);q.rotate(-.16);q.strokeStyle=light+'ac';q.lineWidth=1.25;q.beginPath();q.ellipse(0,0,46,16,0,-.08,Math.PI*.93);q.stroke();q.restore();
  orbit(q,region,motion?t:0,true,phase)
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
 return {banks,crossings,current,court,draw,lightField}
})()

