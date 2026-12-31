// ID order follows the immutable catalogue. The keep, ballista and prism are 0,68,69.
const Signature=(()=>{
 const tower=u=>u?.id||(u?.lane==='left'?68:u?.lane==='right'?69:0)
 const style=id=>id===68?{weapon:'arrow',lift:15,release:.39,color:'#ffca65'}:
  id===69?{weapon:'shard',lift:5,release:.5,color:'#6afafa'}:BattleStyle[id]
 // Material, resonance (Hz), decay (ms), number of attacks in the transient.
 const voices=(`bell:223:490:2
 steel:379:350:1 steel:711:175:2 string:520:220:1 rock:74:390:3 steel:971:190:2 glass:649:440:3
 rock:48:460:2 claw:159:275:3 ice:296:365:3 flame:114:445:3 string:728:186:1 spark:912:230:4
 steel:551:238:2 rock:62:510:3 steel:843:165:1 wood:303:230:2 glass:888:346:4 claw:124:346:2
 wood:233:310:1 string:414:390:1 wood:97:344:2 claw:421:184:2 wind:386:284:1 steel:324:363:1
 flame:171:500:2 wind:203:184:2 ice:738:366:2 steel:476:211:1 rock:105:300:2 spark:1283:216:3
 ice:558:221:3 string:615:192:2 rock:55:422:4 bell:511:420:2 wind:622:283:2 steel:247:418:2
 claw:187:183:3 spark:551:364:4 wood:73:338:3 wind:125:422:2
 wood:137:248:4 wood:376:275:3 string:368:253:2 wind:238:458:3 glass:405:530:4 wood:118:336:2
 bell:696:399:2 flame:87:440:4 ice:834:302:2 rock:89:455:2 wind:487:355:3 glass:730:391:2
 spark:1180:193:2 string:810:447:5 flame:140:550:5 spark:323:366:4 rock:44:593:3 rock:91:583:5
 ice:609:536:5 wind:194:563:2 claw:96:539:2 glass:927:577:5 wood:164:498:4 bell:839:484:3
 steel:186:359:2 claw:567:216:3 glass:353:493:3 string:252:330:2 ice:476:428:3`).split(/\s+/).map(s=>s.split(':'))
 // Frequency sweep, noise mix, low-pass factor, overtone ratio.
 const material={bell:[.03,.04,.45,2.77],steel:[.31,.44,.88,3.83],string:[1.9,.36,.83,2],
  rock:[2,.85,.13,1.56],glass:[-.31,.05,.79,2.34],claw:[1.6,.79,.53,1.45],flame:[.67,.95,.25,1.83],
  ice:[.53,.28,.96,4.19],wood:[.73,.52,.33,2.43],spark:[1.21,.56,.98,1.03],wind:[-.53,.96,.16,2]}
 function synth(id,kind){
  const [mat,hz,ms,n]=voices[id],rate=24000,dur=ms/1000,[bend,mix,lp,ratio]=material[mat]
  const wave=new Float32Array(Math.ceil(rate*dur*(kind==='release'?.55:1))),deploy=kind==='deploy',power=kind==='power',release=kind==='release'
  let seed=id+51
  for(let k=0;k<n;k++){
   let p=0,noise=0
   const start=Math.floor(k*wave.length*.44/n),freq=hz*(1+.11*k)*(release?1.55:deploy?.76:power?1.38:1)
   for(let i=start;i<wave.length;i++){
    const t=(i-start)/(wave.length-start)
    seed=Math.imul(seed,1664525)+1013904223|0
    noise+=(seed/2147483648-noise)*lp
    p+=6.283*freq/rate*(1+bend*Math.exp(-10*t)+(power?t*.7:0))
    const body=Math.sin(p)+.42*Math.sin(p*ratio)
    const env=Math.min(1,t*(mat==='wind'||deploy?6:90))*(1-t)**(mat==='bell'?2:3)
    wave[i]+=env*((1-mix)*body+mix*noise*1.6)/Math.sqrt(n)
   }
  }
  return wave
 }
 function audio(){
  let ctx
  const cache=new Map(),active=new Set()
  function unlock(){try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{}}
  function stop(){for(const src of active)src.stop();active.clear()}
  function play(id,kind,delay=0){
   if(!ctx||ctx.state!=='running'||active.size>=14||document.hidden)return false
   try{
    const key=id+kind
    if(!cache.has(key)){
     const data=synth(id,kind),buf=ctx.createBuffer(1,data.length,24000)
     buf.getChannelData(0).set(data);cache.set(key,buf)
    }
    const src=ctx.createBufferSource(),gain=ctx.createGain()
    gain.gain.value=(kind==='release'?.12:kind==='deploy'?.19:.33)/Math.sqrt(1+active.size*.4)
    src.buffer=cache.get(key);src.connect(gain);gain.connect(ctx.destination)
    src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()}
    src.start(ctx.currentTime+delay);active.add(src);return true
   }catch{return false}
  }
  return {unlock,play,stop,close(){stop();ctx?.close().catch(()=>{});ctx=null}}
 }
 return {audio,tower,style,synth}
})()

// Layered scenery is rasterized once per region. Only glints and ripples move.
const RealmFX=(()=>{
 const palettes=[
 ['#803a15','#e88017','#ffd45d','#fff3ad'],['#35559c','#53bde7','#c4faff','#fff'],
 ['#311c32','#a63321','#ff831e','#ffef75'],['#143844','#178677','#69ffb8','#ecffb0'],
 ['#894326','#d9822f','#ffd467','#fff2c2'],['#382675','#944bea','#ff98ff','#f9efff']]
 function poly(q,c,...pts){q.fillStyle=c;q.beginPath();for(let i=0;i<pts.length;i+=2)q.lineTo(pts[i],pts[i+1]);q.closePath();q.fill()}
 function oval(q,c,x,y,w,h,r=0){q.fillStyle=c;q.beginPath();q.ellipse(x,y,w,h,r,0,6.284);q.fill()}
 function halo(q,c,x,y,r){
  const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)
 }
 function crystal(q,p,w,h){
  poly(q,p[0],-w,0,-w,-h*.64,0,-h,w,-h*.64,w,0,0,w*.45)
  poly(q,p[1],0,w*.45,0,-h*.51,w,-h*.64,w,0)
  poly(q,p[2],-w,-h*.64,0,-h,w,-h*.64,0,-h*.51)
  poly(q,p[3],-w,-h*.64,0,-h,-w*.45,-h*.6,-w,0)
 }
 function petals(q,p){
   for(let j=0;j<13;j++){
    q.save();q.rotate(j*2.4);q.translate(0,-(j<8?23:9))
    oval(q,p[0],0,0,10,19);oval(q,p[j%3===0?2:1],-2,-3,8,15)
    poly(q,p[2],-6,-10,0,-19,1,6);q.restore()
   }
   halo(q,'#ffb30096',0,0,43);oval(q,p[3],0,0,6,6)
 }
 let sunflower
 function flower(q){
  if(!sunflower){
   sunflower=document.createElement('canvas')
   sunflower.width=sunflower.height=192
   const ctx=sunflower.getContext('2d')
   ctx.translate(96,96);ctx.scale(2,2)
   petals(ctx,palettes[0])
  }
  q.drawImage(sunflower,-48,-48,96,96)
 }
 function stone(q,r,x,y,i){
  const p=palettes[r]
  q.save();q.translate(x,y);q.scale(.66+.19*Math.cos(i),.72+.16*Math.sin(i))
  oval(q,'#08122269',3,4,36,13)
  if(r===0){
   flower(q)
  }else if(r===3){
   oval(q,p[1],0,0,32,14);oval(q,p[0],0,2,27,10)
   for(let j=-3;j<=3;j++){oval(q,p[2],j*5,-10,6,19,j*.34);oval(q,p[1],j*5,-7,4,13,j*.34)}
   halo(q,'#51ffb6bc',0,-16,48);oval(q,p[3],0,-11,7,5)
  }else if(r===4){
   for(let j=0;j<3;j++){q.fillStyle=p[j];q.fillRect(-24+j*3,-7*j,48-j*6,7)}
   q.translate(0,-14);crystal(q,p,14,66)
   poly(q,'#193d4a',0,-37,8,-25,0,-13,-8,-25);oval(q,'#4efdef',0,-25,4,7)
  }else{
   halo(q,p[1]+'90',0,-16,65)
   for(const j of [1,-1,0]){q.save();q.translate(j*16,0);q.rotate(j*.45);crystal(q,p,j?10:15,j?36:62);q.restore()}
   if(r===5){q.strokeStyle=p[2];q.lineWidth=2;q.beginPath();q.ellipse(0,-29,41,9,-.4,0,6.284);q.stroke()}
  }
  q.restore()
 }
 function paint(q,r){
  const p=palettes[r]
  q.save()
  for(let side=0;side<2;side++){
   q.save();if(side){q.translate(560,0);q.scale(-1,1)}
   for(let k=0;k<2;k++){
    q.save();if(k){q.translate(0,880);q.scale(1,-1)}
    if(r===0||r===1){
     const g=q.createLinearGradient(0,0,185,0)
     g.addColorStop(0,p[2]+'47');g.addColorStop(1,p[2]+'00')
     for(let j=0;j<3;j++)poly(q,g,0,15+j*71,226,210+j*74,202,261+j*65,0,43+j*68)
    }
    if(r===2||r===5){
     q.lineJoin='round';q.beginPath();q.moveTo(0,0)
     for(let j=1;j<=14;j++){
      const x=r===2?10+Math.abs(Math.sin(j*12.23+side*7+k*4)*Math.cos(j*2.7))*69:14+(j*37%85),y=j*26;q.lineTo(x,y)
      if(r===2&&j%3===0){q.lineTo(x+10,y-14);q.lineTo(x+27,y-17);q.lineTo(x+10,y-14);q.lineTo(x,y)}
      if(r===5){oval(q,p[2],x,y,2,2);q.beginPath();q.moveTo(x,y);q.lineTo(14+((j+1)*37%85),y+26);q.strokeStyle='#efbaff75';q.lineWidth=1;q.stroke();q.beginPath();q.moveTo(x,y)}
     }
     if(r===2){q.save();q.shadowBlur=14;q.shadowColor='#ff3e00';q.strokeStyle='#541d12';q.lineWidth=6;q.stroke();q.strokeStyle='#ff5a14';q.lineWidth=3;q.stroke();q.strokeStyle=p[3];q.lineWidth=1;q.stroke();q.restore()}
    }
    for(let i=0;i<52;i++)oval(q,p[2]+'72',7+(i*29%62),i*89%390,1+i%3,1,i)
    q.restore()
   }
   for(const [i,y] of [74,241,396,532,689,870].entries())stone(q,r,10+10*Math.sin(i*7+r+side),y-23*Math.sin(i*11+side*5+r),i+side+r)
   q.restore()
  }
  // Bank ornaments distinguish the crossings even in the middle of the fight.
  for(const x of [120,440])for(const dx of [-41,41])for(const y of [391,496]){
   q.save();q.translate(x+dx,y);oval(q,'#2d2231',0,0,8,5);crystal(q,p,6,16);q.restore()
  }
  q.restore()
 }
 function air(q,r,t,quality=2){
  const p=palettes[r];q.save()
  for(let i=0;i<(quality===1?12:24);i++){
   const a=t*(.6+i%4*.22)+i*13,x=i%2?560-(i*41%104):i*41%104,y=(i*173+24)%880
   q.globalAlpha=.54+.42*Math.sin(a)
   const xx=x+10*Math.cos(a),yy=y+17*Math.sin(a*.73)
   if(r===0||r===4)oval(q,p[2],xx,yy,r===4?10:5,1.8,a)
   else {const w=r===5?5:3;q.fillStyle=p[3];q.fillRect(xx-w,yy,w*2,1.6);q.fillRect(xx,yy-w,1.5,w*2)}
  }
  q.restore()
 }
 function mount(q,id,t,phase,angle,tint){
  const st=Signature.style(id),h=st.color,a=phase/st.release,
   charge=a<1?a:Math.max(0,1-(phase-st.release)*7),
   recoil=Math.sin(Math.PI*Math.min(1,Math.max(0,phase-st.release)*4))
  q.save();q.translate(0,-19)
  if(id===68){
   q.scale(1,.73);q.rotate(angle);q.translate(-8*recoil,0)
   q.fillStyle='#452232';q.fillRect(-14,-6,38,12);q.fillStyle='#db8534';q.fillRect(-13,-4,36,6)
   q.lineWidth=5;q.strokeStyle='#583127';q.beginPath();q.moveTo(0,-22);q.quadraticCurveTo(25,0,0,22);q.stroke()
   q.lineWidth=2;q.strokeStyle=h;q.stroke();q.beginPath();q.moveTo(0,-22);q.lineTo(-13*charge,0);q.lineTo(0,22);q.stroke()
   if(!recoil)poly(q,'#fff6cf',29-10*charge,0,16-10*charge,-6,16-10*charge,6)
  }else if(id===69||!id){
   q.translate(0,3*Math.sin(t*3)+5*recoil)
   halo(q,h,0,-8,17+charge*23)
   if(!id){
    poly(q,'#8b4416',-18,-18,-9,-11,0,-23,9,-11,18,-18,14,2,-14,2)
    poly(q,h,-16,-15,-8,-7,0,-20,8,-7,16,-15,12,-2,-12,-2)
    oval(q,tint,0,-7,4,5)
   }else{
    crystal(q,palettes[1],8,20)
    for(let j=0;j<3;j++){const v=t*2+j*2.094;oval(q,'#f1ffff',16*Math.cos(v),-7+6*Math.sin(v),3,3)}
   }
  }else{
   const i=id-41,rate=[1.1,2.4,1.9,1,2,1.7,1.25,4,2.7,.9,1.5,2.2][i]
   q.translate(0,-6+3*Math.sin(t*rate)+7*recoil)
   halo(q,h+'bb',0,0,12+charge*18)
   if(id===43||id===50){
    q.rotate(angle);q.fillStyle='#563225';q.fillRect(-10,-4,26,8);q.fillStyle=h;q.fillRect(-9,-3,23,3)
    if(id===50)oval(q,'#777587',16,0,8,8)
    else poly(q,h,22,0,10,-6,10,6)
   }else if([41,42,46,51].includes(id)){
    for(let j=-1;j<2;j++)poly(q,h,j*8-3,3,j*10+4*Math.sin(t*rate+j),-8-i*.8-10*charge,j*8+3,3)
   }else{
    for(let j=0;j<3+i%4;j++){
     const v=t*rate+6.283*j/(3+i%4)
     oval(q,h,(10+6*charge)*Math.cos(v),id===48?-12*(1+Math.sin(v)):8*Math.sin(v),2,id===48?6:3,v)
    }
    oval(q,'#fffced',0,0,3+charge*3,3+charge*3)
   }
  }
  q.restore()
 }
 return {paint,air,mount}
})()

