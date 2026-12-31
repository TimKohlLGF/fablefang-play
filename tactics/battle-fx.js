// Fablefang projectile choreography. All coordinates are screen-space world
// projections, captured at release so a fired projectile never moves with its caster.
const BattleFX=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x))
 const palettes=[['#ffb861','#493521'],['#bdefff','#41647c'],['#ff9049','#4f282a'],['#a3ffb8','#173c34'],['#ffe2a1','#56462a'],['#f5b5ff','#442965']]
 function ellipse(q,x,y,rx,ry,col){q.fillStyle=col;q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.fill()}
 function glow(q,x,y,r,color){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
 function point(a,b,f,h){return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f-4*h*f*(1-f)}}
 function projectile(q,a,b,f,style,seed=1,large=false){
  f=clamp(f);const w=style.weapon,h=style.lift||0,c=style.color,rad=large?1.32:1
  const p=point(a,b,f,h),angle=Math.atan2(b.y-a.y-4*h*(1-2*f),b.x-a.x)
  q.save()
  // Trails are tapered, using a fine white core and a colored outer glow.
  if(w!=='bolt'&&w!=='stone'){
   const trailLength=w==='arrow'||w==='spear'?.14:.24
   for(let j=0;j<12;j++){
    const u=f-trailLength*j/12,v=f-trailLength*(j+1)/12;if(v<0)break
    const a0=point(a,b,u,h),b0=point(a,b,v,h),alpha=(1-j/12)**1.5
    q.globalAlpha=alpha*.5;q.strokeStyle=c;q.lineWidth=(w==='arrow'||w==='spear'?4:11)*alpha*rad+.5;q.lineCap='round'
    q.beginPath();q.moveTo(a0.x,a0.y);q.lineTo(b0.x,b0.y);q.stroke()
    q.globalAlpha=alpha*.8;q.strokeStyle='#fff9dc';q.lineWidth=1.5*alpha;q.stroke()
   }
   q.globalAlpha=1
  }
  if(w==='bolt'){
   q.lineCap='round';q.lineJoin='round';q.beginPath();q.moveTo(a.x,a.y)
   const n=10
   for(let j=1;j<=n;j++){const v=f*j/n,k=Math.sin(seed*5+j*17+f*10)*(j===n?0:8),z=point(a,b,v,0);q.lineTo(z.x+k,z.y-k*.6)}
   q.shadowBlur=12;q.shadowColor=c;q.strokeStyle=c;q.lineWidth=7;q.stroke();q.lineWidth=2;q.strokeStyle='#fff9dc';q.stroke()
   glow(q,p.x,p.y,25,c);q.restore();return
  }
  // Trajectory particles and a separate, very soft ground shadow.
  ellipse(q,p.x,p.y+22+4*h*f*(1-f),w==='stone'?12:6,3,'#10172260')
  if(['fire','orb','shard','stone'].includes(w)){
   for(let j=8;j>=1;j--){const u=Math.max(0,f-j*.025),z=point(a,b,u,h);q.globalAlpha=(1-j/9)*.78
    if(w==='fire'){const r=(11-j)*1.25*rad;glow(q,z.x,z.y,r*2,c+'b0');ellipse(q,z.x,z.y,r,r*.75,j%2?'#ff8b38':c)}
    else if(w==='stone'){ellipse(q,z.x,z.y,2+j*.25,1+j*.20,'#b3a38b')}
    else{ellipse(q,z.x+Math.sin(j*seed)*3,z.y+Math.cos(j*2.7)*3,5-j*.42,5-j*.42,j%2?c:'#fff8df')}
   }
  }
  q.globalAlpha=1;q.translate(p.x,p.y);q.rotate(angle);q.scale(rad,rad)
  if(w==='arrow'||w==='spear'){
   const l=w==='spear'?31:21
   q.fillStyle='#755134';q.fillRect(-l,-1.7,l+13,3.4)
   q.fillStyle='#e7e9e3';q.beginPath();q.moveTo(15,0);q.lineTo(4,-4.4);q.lineTo(5,4.4);q.closePath();q.fill()
   q.fillStyle=c;for(const sign of [-1,1]){q.beginPath();q.moveTo(-l,0);q.lineTo(-l-4,sign*6);q.lineTo(-l+9,sign*3);q.closePath();q.fill()}
  }else if(w==='shard'){
   glow(q,0,0,22,c+'dd');q.fillStyle=c;q.beginPath();q.moveTo(15,0);q.lineTo(0,-7);q.lineTo(-13,-3);q.lineTo(-8,6);q.closePath();q.fill()
   q.fillStyle='#fff';q.beginPath();q.moveTo(15,0);q.lineTo(0,-7);q.lineTo(-1,0);q.closePath();q.fill()
  }else if(w==='stone'){
   q.rotate(f*10);const g=q.createRadialGradient(-4,-6,1,1,1,17);g.addColorStop(0,'#e1cfaa');g.addColorStop(.55,'#8e775d');g.addColorStop(1,'#362c2c')
   q.fillStyle=g;q.beginPath();for(let j=0;j<9;j++){const a=j*Math.PI*2/9,r=13*(.83+.18*Math.sin(seed+j*2.3));q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}q.closePath();q.fill()
   q.strokeStyle='#4b3b32';q.lineWidth=1.5;q.beginPath();q.moveTo(-7,-8);q.lineTo(1,-2);q.lineTo(-3,4);q.lineTo(4,10);q.stroke()
  }else{
   glow(q,0,0,w==='fire'?29:23,c+'db')
   const g=q.createRadialGradient(-3,-3,1,0,0,12);g.addColorStop(0,'#fffbe0');g.addColorStop(.45,c);g.addColorStop(1,'transparent')
   ellipse(q,0,0,w==='fire'?14:11,w==='fire'?9:11,g)
   if(w==='orb'){q.strokeStyle=c;q.lineWidth=1.5;q.beginPath();q.ellipse(0,0,13,6,f*7,0,Math.PI*2);q.stroke()}
  }
  q.restore()
 }
 function melee(q,a,b,f,style){
  f=clamp(f);const range=Math.hypot(b.x-a.x,b.y-a.y),angle=Math.atan2(b.y-a.y,b.x-a.x),c=style.color,w=style.weapon
  q.save();q.translate(a.x,a.y);q.rotate(angle);q.globalAlpha=Math.sin(f*Math.PI);q.lineCap='round'
  if(w==='hammer'||w==='slam'){
   glow(q,range,0,38,c+'a0');q.strokeStyle=c;q.lineWidth=3.5*(1-f)+1
   q.beginPath();q.ellipse(range,2,7+34*f,4+20*f,0,0,Math.PI*2);q.stroke()
   for(let j=0;j<5;j++){const v=j*2.4,r=7+30*f;ellipse(q,range+Math.cos(v)*r,Math.sin(v)*r*.65,3,2,'#d7c8ab')}
  }else if(['ram','pounce','dive','stab','jab'].includes(w)){
   for(let j=-1;j<=1;j++){q.strokeStyle=j?c:'#fff6dc';q.lineWidth=j?2:5;q.beginPath();q.moveTo(range*f-13,j*10);q.lineTo(range*f+20,j*4);q.stroke()}
  }else{
   const r=Math.max(18,range-6),a0=-1.42+f*1.8
   q.strokeStyle=c;q.lineWidth=10*(1-f)+1;q.beginPath();q.arc(0,0,r,a0-.58,a0+.58);q.stroke()
   q.strokeStyle='#fff7d9';q.lineWidth=2.5;q.beginPath();q.arc(0,0,r+3,a0-.5,a0+.51);q.stroke()
  }
  q.restore()
 }
 function ground(q,marks,now,region){
  const [lit,dark]=palettes[region]||palettes[0]
  q.save()
  for(const m of marks){const f=clamp((now-m.start)/m.life);if(f>=1)continue;q.globalAlpha=(1-f)**.65
   if(m.kind==='step'){ellipse(q,m.x,m.y,4,2.4,dark+'75');continue}
   const r=m.radius||34
   const g=q.createRadialGradient(m.x,m.y,1,m.x,m.y,r);g.addColorStop(0,dark+'ac');g.addColorStop(.54,dark+'65');g.addColorStop(1,'transparent')
   q.save();q.translate(m.x,m.y);q.scale(1,.62);q.translate(-m.x,-m.y);ellipse(q,m.x,m.y,r,r,g);q.restore()
   for(let j=0;j<7;j++){const a=j*2.399+m.seed,k=r*(.26+.54*Math.abs(Math.sin(j*3.1+m.seed))),x=m.x+Math.cos(a)*k,y=m.y+Math.sin(a)*k*.56;ellipse(q,x,y,2+j%3,1+j%2,j%2?lit+'84':dark+'aa')}
  }
  q.restore()
 }
 function burst(q,x,y,t,style,seed,large=false){
  const c=style.color,w=style.weapon,r=large?66:34,heavy=['slam','hammer','stone','ram'].includes(w),flame=w==='fire',f=clamp(t)
  q.save();q.globalAlpha=1-f
  // A fast additive contact flash, followed by a low ground ring and arcs.
  if(f<.30){const k=1-f/.30;q.save();q.globalAlpha=k*.78;glow(q,x,y,18+r*.4*k,'#fff5cfdf');q.restore()}
  q.save();q.globalAlpha=(1-f)**1.5;q.strokeStyle=c;q.lineWidth=2.8*(1-f)+.5
  q.beginPath();q.ellipse(x,y+9,8+f*r*1.1,4+f*r*.55,0,0,Math.PI*2);q.stroke()
  q.strokeStyle='#fff0c8';q.globalAlpha=(1-f)*.5;q.lineWidth=1
  q.beginPath();q.ellipse(x,y+9,6+f*r*.84,3+f*r*.42,0,0,Math.PI*2);q.stroke();q.restore()
  if(heavy){
   q.strokeStyle='#cfb58f';q.lineWidth=4*(1-f)+.5;q.beginPath();q.ellipse(x,y+12,9+f*r,5+f*r*.55,0,0,Math.PI*2);q.stroke()
   for(let j=0;j<(large?14:8);j++){const a=j*2.399+seed,dist=8+f*r,xx=x+Math.cos(a)*dist,yy=y+Math.sin(a)*dist*.65-44*f*(1-f)
    ellipse(q,xx,y+Math.sin(a)*dist*.65,5,2,'#3032236a')
    q.save();q.translate(xx,yy);q.rotate(j+f*7)
    const dust=q.createLinearGradient(-3,-4,4,4);dust.addColorStop(0,'#e1c69b');dust.addColorStop(.52,'#a89170');dust.addColorStop(1,'#55483b')
    q.fillStyle=dust;q.beginPath();q.moveTo(-4,-2);q.lineTo(1,-4);q.lineTo(4,-1);q.lineTo(2,3);q.lineTo(-4,2);q.closePath();q.fill();q.restore()}
  }else{
   glow(q,x,y,r*(.5+f*.7),c+'de')
   for(let j=0;j<(large?14:9);j++){const a=j*2.399+seed,dist=7+f*r,xx=x+Math.cos(a)*dist,yy=y+Math.sin(a)*dist*.65-f*(flame?30:10)
    if(flame)glow(q,xx,yy,7+8*f,'#ff852b98')
    q.fillStyle=j%3===0?'#fff5cf':c;q.beginPath();q.moveTo(xx,yy);q.lineTo(xx-Math.cos(a)*(9-5*f),yy-Math.sin(a)*(9-5*f));q.lineTo(xx+2,yy-3);q.closePath();q.fill()
   }
  }
  q.restore()
 }
 // The six hero relics use original visual languages and their real effect
 // origins/destinations. No extra damage or movement is simulated here.
 function ruin(q,x,y,t,seed,king=false){
  const f=clamp(t),r=king?95:67;if(f>=1)return
  q.save();q.globalAlpha=(1-f)**.75
  glow(q,x,y,40+f*70,'#e9b46b6e')
  q.strokeStyle='#e7c89e';q.lineWidth=3.5*(1-f)+.6
  q.beginPath();q.ellipse(x,y+13,12+f*r,5+f*r*.48,0,0,Math.PI*2);q.stroke()
  for(let j=0;j<(king?21:15);j++){
   const a=j*2.399+seed,dist=(.5+.5*Math.abs(Math.sin(j*3.1)))*(12+f*r)
   const xx=x+Math.cos(a)*dist,gy=y+Math.sin(a)*dist*.58
   const h=Math.sin(Math.PI*f)*(20+j%5*11),yy=gy-h
   ellipse(q,xx,gy,5+j%3,2+j%2,'#28342e60')
   q.save();q.translate(xx,yy);q.rotate(j+f*(j%3===0?8:-5))
   const g=q.createLinearGradient(-5,-5,6,6);g.addColorStop(0,j%3===0?'#e7d4a9':'#aebeae');g.addColorStop(.5,'#837f6a');g.addColorStop(1,'#434d46')
   q.fillStyle=g;q.beginPath();q.moveTo(-4-j%3,-5);q.lineTo(4,-3);q.lineTo(6,3);q.lineTo(-1,5);q.lineTo(-5,1);q.closePath();q.fill();q.restore()
  }
  for(let j=0;j<8;j++){const a=j*2.399+seed,dist=12+f*r*.45;glow(q,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.55-28*f,12+f*22,'#ac947a43')}
  q.restore()
 }
 function hero(q,id,a,b,t){
  const f=clamp(t),fade=Math.sin(Math.PI*f),c=({1:'#ffcf69',5:'#c8a4ff',7:'#ffab68',65:'#ffc977',66:'#c29bff',67:'#a9ffd0'})[id]||'#fff3c2'
  function ring(x,y,r,alpha=1){q.save();q.globalAlpha=alpha;q.strokeStyle=c;q.lineWidth=3.5*(1-f)+.7;q.beginPath();q.ellipse(x,y,r,r*.62,0,0,Math.PI*2);q.stroke();q.restore()}
  q.save();q.globalAlpha=fade
  if(id===1){
   for(let j=0;j<3;j++)ring(a.x,a.y,12+(f+j*.14)*96,fade*(1-j*.20))
   for(let j=0;j<9;j++){const v=j*2.399,r=24+f*72,x=a.x+Math.cos(v)*r,y=a.y+Math.sin(v)*r*.58
    q.strokeStyle=c;q.lineWidth=3;q.beginPath();q.moveTo(x-7,y+6);q.lineTo(x,y-10-f*13);q.lineTo(x+7,y+6);q.stroke()}
  }else if(id===5||id===67){
   for(const p of [a,b]){glow(q,p.x,p.y,44,c+'bd');ring(p.x,p.y,17+f*26,fade);ring(p.x,p.y,27+f*20,fade*.65)}
   for(let j=0;j<10;j++){const v=j/9,k=(v+f*.23)%1,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k
    glow(q,x,y,10+7*Math.sin(v*Math.PI),c+'ba')}
   if(id===67){for(let j=0;j<7;j++){const v=j*Math.PI*2/7+f*3,x=b.x+Math.cos(v)*29,y=b.y+Math.sin(v)*17;q.strokeStyle=c;q.lineWidth=2;q.strokeRect(x-2,y-2,4,4)}}
  }else if(id===7){
   for(let j=0;j<3;j++)ring(a.x,a.y,15+f*(86+j*8),fade)
   for(let j=0;j<14;j++){const v=j*2.399,r=15+f*102;ellipse(q,a.x+Math.cos(v)*r,a.y+Math.sin(v)*r*.62-17*f*(1-f),3.7,2.1,j%2?'#c19878':'#fff0c7')}
  }else if(id===65){
   ring(b.x,b.y,12+f*45,fade);glow(q,b.x,b.y,58,c+'cf')
   for(let j=0;j<12;j++){const v=j*2.399,r=7+47*f,x=b.x+Math.cos(v)*r,y=b.y+Math.sin(v)*r*.65-54*f*(1-f);q.fillStyle=j%3?'#ffc354':'#fff5cf';q.fillRect(x-2,y-2,4,4)}
  }else if(id===66){
   const r=18+70*f;ring(a.x,a.y,r,fade);q.save();q.translate(a.x,a.y);q.rotate(f*2)
   for(let j=0;j<6;j++){q.rotate(Math.PI/3);q.strokeStyle=c;q.lineWidth=3;q.beginPath();q.moveTo(r*.7,-8);q.lineTo(r*.94,0);q.lineTo(r*.7,8);q.stroke()}
   q.restore();glow(q,a.x,a.y,46,'#8e51d77d')
  }
  q.restore()
 }
 return {projectile,melee,ground,burst,ruin,point,hero}
})()

