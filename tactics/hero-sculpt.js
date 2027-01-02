// Hero-specific, articulated, closed 3D sculptures based on the original
// Fablefang deck miniatures (units-a / units-c). Each has its own anatomy,
// costume, equipment and silhouette. All poses share exactly the same mesh
// topology; the renderer morphs the joints on the GPU at display cadence.
const HeroSculpt=(()=>{
 const ids=new Set([1,2,5,7,65,66,67])
 const gold=0xc58b3f,lightGold=0xf0cd76,darkGold=0x82511e,steel=0xa8b5bd,steelDark=0x526275,
  leather=0x513627,leatherDark=0x282522,bronze=0x997044,black=0x151619,ivory=0xe6d9bb
 const materials=new Map([[gold,.9],[lightGold,.98],[darkGold,.85],[steel,.92],[steelDark,.86],[bronze,.82],[black,.22],[leather,.04],[leatherDark,.03],[ivory,.03],[0x20232b,.66],[0xd2c7af,.1],[0x5d6371,.89],[0x88572e,.78],[0x7d91a5,.84],[0xcfb47b,.88],[0x3c4754,.76],[0xffd272,.7]])
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map(v=>v*b),
  lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=x=>Math.max(0,Math.min(1,x))
 const trig=new Map()
 function circle(n){if(!trig.has(n))trig.set(n,Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)]));return trig.get(n)}
 const design={
  1:{hip:32,chest:56,neck:65,head:80,shoulder:15,gap:8,body:1.04,skin:0xb47737,cloth:0x8e2822,trim:lightGold},
  2:{hip:28,chest:51,neck:59,head:75,shoulder:10.4,gap:6.7,body:.82,skin:0xc46625,cloth:0x355234,trim:0xc1ac61},
  5:{hip:33,chest:55,neck:64,head:79,shoulder:10.2,gap:6.3,body:.84,skin:0xc79577,cloth:0x4c285f,trim:0xb3904d},
  7:{hip:31,chest:55,neck:66,head:83,shoulder:20,gap:10.7,body:1.34,skin:0xaa7757,cloth:0x59513d,trim:0x927341},
  65:{hip:33,chest:56,neck:65,head:81,shoulder:13.6,gap:7.8,body:1.01,skin:0xc28b60,cloth:0x314d3d,trim:0xc8a455},
  66:{hip:26,chest:46,neck:54,head:72,shoulder:9.5,gap:6.7,body:.77,skin:0xcfc2ad,cloth:0x64507e,trim:0x978499},
  67:{hip:32,chest:55,neck:64,head:80,shoulder:12.1,gap:7.4,body:.94,skin:0xb88a68,cloth:0x666346,trim:0xbc9d50}
 }
 function sculpt(id,a,api){
  const d=design[id],{project,face,anchor}=api,run=a.walk||0,phase=a.stride||0,t=a.tijd||0,
   swing=Math.sin(phase)*run,load=a.choreo?.load||0,force=a.choreo?.force??a.strike??0,hit=Math.max(0,force),wind=Math.max(0,-force),
   crouch=(id===2||id===5||id===66?1.9:0)+load*2.7,breath=.55*Math.sin(t*2.9+id),lift=(a.choreo?.air||0)*3,
   push=hit*5-wind*2,twist=(a.choreo?.twist||0)*2.1,sway=swing*.9
  const hips=[sway,d.hip-crouch+lift,0],chest=[sway+twist,d.chest-crouch+lift+breath,push+run*2.5],
   neck=[chest[0],d.neck-2-crouch+lift+breath,chest[2]+.3],head=[neck[0],d.head-5-crouch+lift+breath,neck[2]+.8],
   body=d.body,skin=d.skin,cloth=d.cloth,trim=d.trim
  // Smooth ring-based surfaces. Tangent normals are in the same camera
  // coordinate convention as BattleRig, and every mesh has closed end caps.
  function tube(rings,col,n=10,ref=[1,0,0],smooth=true){
   const rows=rings.map((r,j)=>{
    const dir=norm(sub(rings[Math.min(rings.length-1,j+1)][0],rings[Math.max(0,j-1)][0]))
    let u=sub(ref,mul(dir,dot(ref,dir)));if(Math.hypot(...u)<.01)u=cross(dir,[0,0,1])
    u=norm(u);const v=norm(cross(u,dir))
    return circle(n).map(([cs,sn])=>{const p=add(r[0],add(mul(u,cs*r[1]),mul(v,sn*r[2])));return project(...p)})
   })
   const normals=smooth?rows.map((row,j)=>row.map((p,i)=>{
    const before=row[(i+n-1)%n],after=row[(i+1)%n],lo=rows[Math.max(0,j-1)][i],hi=rows[Math.min(rows.length-1,j+1)][i]
    return norm(cross(sub(after.slice(0,3),before.slice(0,3)),sub(hi.slice(0,3),lo.slice(0,3))))
   })):null
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,p=[rows[j-1][i],rows[j-1][k],rows[j][k],rows[j][i]],color=typeof col==='function'?col(i,j):col
    face(p,color,normals?[normals[j-1][i],normals[j-1][k],normals[j][k],normals[j][i]]:null)
   }
   const cap=typeof col==='function'?col(0,0):col
   face(rows[0],cap);face(rows.at(-1).slice().reverse(),cap)
  }
  function ell(A,B,rx,rz,col,n=12,ref=[1,0,0]){
   tube([[A,rx*.08,rz*.08],[lerp(A,B,.12),rx*.62,rz*.62],[lerp(A,B,.30),rx*.94,rz*.94],[lerp(A,B,.52),rx,rz],
    [lerp(A,B,.73),rx*.91,rz*.91],[lerp(A,B,.89),rx*.57,rz*.57],[B,rx*.07,rz*.07]],col,n,ref)
  }
  function bulb(p,rx,ry,rz,col,n=12){ell(add(p,[0,-ry,0]),add(p,[0,ry,0]),rx,rz,col,n)}
  function shaft(A,B,r0,r1,col,n=8,ref=[1,0,0]){
   tube([[A,r0,r0],[lerp(A,B,.12),r0,r0],[lerp(A,B,.87),r1,r1],[B,r1*.88,r1*.88]],col,n,ref)
  }
  function strand(points,width,col,n=6,ref=[1,0,0]){
   const rings=points.map((p,i)=>{const f=i/(points.length-1),r=width*(i===0?.73:i===points.length-1?.055:1-f*.68);return [p,r,r*.79]})
   tube(rings,col,n,ref)
  }
  function panel(points,col){const pp=points.map(p=>project(...p));face(pp,col);face(pp.slice().reverse(),col)}
  function ribbon(A,B,width,col,normal=[0,0,1]){
   const v=mul(norm(cross(sub(B,A),normal)),width/2);panel([add(A,v),sub(A,v),sub(B,v),add(B,v)],col)
  }
  function ringY(p,r,w,col,n=14){
   tube([[add(p,[0,-w,0]),r*.92,r*.76],[p,r,r*.82],[add(p,[0,w,0]),r*.93,r*.76]],col,n)
  }
  function trimLine(A,B,width,col=lightGold){shaft(A,B,width,width,col,6,Math.abs(B[0]-A[0])>Math.abs(B[1]-A[1])?[0,1,0]:[1,0,0])}
  function lock(P,Q,R,r,col){strand([P,Q,R],r,col,7)}
  // Individually jointed legs, posed with planted feet and bent knees.
  for(const s of [-1,1]){
   const step=s*swing,up=Math.max(0,s*Math.cos(phase))*run*4.9+lift,
    H=add(hips,[s*d.gap,0,0]),K=[H[0]+s*(id===7?1.2:.6),d.hip*.46-crouch*.25+up*.5,step*4+2.7+push*.24],
    F=[H[0]+s*.9,2.4+up,step*8+2.2+hit*s*2]
   const thigh=id===7?7.2:id===1?5.7:id===66?3.4:4.7,calf=id===7?5.9:id===1?4.7:id===66?2.8:3.7
   ell(F,K,calf,calf*.82,id===7?0x9b8064:leatherDark,10)
   ell(K,H,thigh,thigh*.88,id===7?skin:id===66?0x62584f:0x494237,12)
   bulb(K,calf*.91,calf*.83,calf*.76,id===1?darkGold:id===66?steelDark:leather,10)
   if(id===1||id===66){
    const c=id===1?gold:steelDark,edge=id===1?lightGold:steel
    ell(add(F,[0,.9,2.7]),add(K,[0,-1.7,2.8]),calf*.76,calf*.36,c,10)
    trimLine(add(F,[0,2.1,calf+2.4]),add(K,[0,-2.5,calf*.69+2]),.65,edge)
    bulb(add(K,[0,.3,calf*.50]),calf*.9,calf*.7,2.1,c,12)
    bulb(add(K,[0,.3,calf*.91]),1.2,1.1,.8,edge,8)
   }else{
    for(let i=0;i<3;i++){const p=lerp(F,K,.22+i*.2);ringY(p,calf*.94,.65,id===7?0x897763:0x6a5237,10)}
   }
   // Heel, toe and sole are separate, oriented like the original boots.
   const boot=id===7?0x81705c:0x513c2d
   ell(add(F,[0,-1.8,-1]),add(F,[0,1.5,7.6]),calf*1.07,2.9,boot,11,[1,0,0])
   panel([add(F,[-calf,-2.5,-1]),add(F,[calf,-2.5,-1]),add(F,[calf*1.09,-2.5,7]),add(F,[-calf*1.09,-2.5,7])],leatherDark)
   if(id===1){ell(add(F,[0,-.8,3.8]),add(F,[0,3.4,8]),calf*.92,2.3,gold,10);trimLine(add(F,[-calf*.8,1,5]),add(F,[calf*.8,1,5]),.6,lightGold)}
   if(id===7)for(let k=-2;k<=2;k++)bulb(add(F,[k*1.95,-.1,7.6]),1.13,1.4,2.3,0xa88b6d,8)
  }
  // Anatomical waist, upper chest and collar with real volume.
  bulb(add(hips,[0,1,0]),body*10.2,8.0,body*6.2,id===7?skin:leatherDark,14)
  tube([[add(hips,[0,2,0]),body*8,body*5.7],[lerp(hips,chest,.33),body*9.3,body*6.6],
    [lerp(hips,chest,.73),d.shoulder*.78,body*8.6],[chest,d.shoulder*.87,body*8],[add(neck,[0,-2.3,0]),body*5.3,body*4.3]],id===7?skin:cloth,16)
  ell(add(chest,[0,0,0]),neck,body*4.85,body*4.8,skin,12)
  // Structured costume: cuirass for the lion, leather bodice for Kael,
  // wrapped adventurers' coats for Voss, Tim and Sander.
  if(id===1){
   tube([[add(hips,[0,5,3]),7.5,3.9],[lerp(hips,chest,.5).map((v,i)=>v+(i===2?3.3:0)),11.7,5.3],[add(chest,[0,-.5,3.3]),13.5,5.4],[add(chest,[0,4.5,2.4]),8.5,4.2]],
    (i,j)=>j===1?darkGold:i%4===0?lightGold:gold,18)
   for(const s of [-1,1]){
    trimLine(add(hips,[s*2,7,7.0]),add(chest,[s*10,-3,8.0]),.8,lightGold)
    trimLine(add(chest,[s*10,-3,8]),add(chest,[s*5,4,7.5]),.73,lightGold)
    for(let i=0;i<3;i++)bulb(add(chest,[s*(3+i*2.6),-7+i*2.4,8.7]),.75,.75,.45,lightGold,7)
   }
   // Embossed lion-head crest. No crown; the card's mane is the silhouette.
   bulb(add(chest,[0,-3.3,9]),3.4,3.5,1.8,darkGold,10)
   bulb(add(chest,[0,-3,10.3]),2.4,2.3,1.2,lightGold,10)
   for(const s of [-1,1])bulb(add(chest,[s*1.3,-2.4,11.3]),.42,.51,.35,leatherDark,7)
  }else if(id===7){
   // Broad exposed chest and sculpted muscles with carved spiral markings.
   for(const s of [-1,1]){
    bulb(add(chest,[s*7,-2.5,5.4]),7.6,6.6,4.3,0xb17b58,14)
    for(let i=0;i<3;i++)bulb(add(lerp(hips,chest,.29+i*.15),[s*3.4,0,6.2]),3.6,3,2.2,0xaa7453,10)
    for(let i=0;i<8;i++){
     const rr=2.3+i*.37,b=i*.67,c=(i+1)*.67
     const A=add(chest,[s*(7+Math.cos(b)*rr),-1+Math.sin(b)*rr,9.45]),B=add(chest,[s*(7+Math.cos(c)*(rr+.37)),-1+Math.sin(c)*(rr+.37),9.45])
     ribbon(A,B,1.0,0x514956)
    }
   }
  }else{
   const vest=id===5?0x39263e:id===66?0x60534e:cloth
   tube([[add(hips,[0,1,2]),body*8,3.9],[add(lerp(hips,chest,.5),[0,0,2.9]),body*10,4.7],[add(chest,[0,-1,2]),body*10.8,4.4],[add(chest,[0,4,1]),body*6,3.9]],vest,14)
   for(const s of [-1,1]){
    ribbon(add(neck,[s*3.3,-1,4.4]),add(hips,[s*6,4,6.5]),1.4,trim)
    for(let i=0;i<3;i++){const p=add(lerp(hips,chest,.35+i*.15),[s*4.2,0,7.1]);trimLine(p,add(p,[s*1.4,1.1,.2]),.35,trim)}
   }
   if(id===65||id===67||id===2){
    ribbon(add(chest,[-d.shoulder*.79,1,6.7]),add(hips,[5.7,4,7.2]),3.8,leather)
    ribbon(add(chest,[-d.shoulder*.79,2,7]),add(hips,[5.7,5,7.5]),.65,trim)
    bulb(add(chest,[-5,-2,8.8]),2,1.9,.65,bronze,9)
   }else if(id===5){
    for(let i=0;i<3;i++){const p=add(lerp(hips,chest,.25+i*.18),[0,0,7.9]);trimLine(add(p,[-4,-.9,0]),add(p,[4,.9,0]),.45,trim)}
   }
  }
  // Belt and hanging equipment, with a split tabard cut to each card.
  ringY(add(hips,[0,3,0]),body*10.35,1.5,leather,16)
  bulb(add(hips,[0,3,body*8.65]),2.8,2.3,1,trim,10)
  bulb(add(hips,[0,3,body*8.65+.65]),1.7,1.35,.8,leatherDark,10)
  for(const s of [-1,1]){
   const P=add(hips,[s*(body*8.7),2,3.9]),Q=add(P,[s*.6,-6.8,1])
   if(id!==7){ell(P,Q,2.8,2.9,leather,10);trimLine(add(P,[0,-1,2.5]),add(Q,[0,3.2,2.4]),.5,trim)}
   const hue=id===1?0x8d2923:id===7?0x5a563d:id===5?0x573276:id===65?0x38503c:id===67?0x6a6549:id===66?0x756187:0x476039
   const topL=add(hips,[s*1.7,2,body*6.2]),topR=add(hips,[s*7.7,2,body*5.8]),botL=add(hips,[s*2.7,-13,swing*s*2+body*7.1]),botR=add(hips,[s*8.9,-9,swing*s*3+body*6.9])
   panel([topL,topR,botR,botL],hue);ribbon(botL,botR,.8,trim);ribbon(topR,botR,.7,trim)
  }
  // Sculpted cloth surface. The return folds face the camera from both ends.
  function cape(col,edge,width,length,wrap=0){
   const rows=[],cols=12
   for(let j=0;j<=5;j++){
    const f=j/5,row=[]
    for(let i=0;i<=cols;i++){
     const v=(i/cols*2-1),wing=Math.abs(v),flap=Math.sin(t*3.7+i*.41)*1.25+run*2+hit*2.7,
      x=chest[0]+v*(d.shoulder*.80+width*f),h=neck[1]-3-length*f+wing*wing*4*f,
      z=chest[2]-5-(6+run*4)*f-3*Math.cos(v*2.3)+wing*wing*wrap+(Math.sin(i*1.15)*1.1+flap)*f
     row.push([x,h,z])
    }rows.push(row)
   }
   for(let j=1;j<rows.length;j++)for(let i=0;i<cols;i++){
    const c=i%4===0?col[0]:i%4===1?col[1]:col[2],P=[rows[j-1][i],rows[j-1][i+1],rows[j][i+1],rows[j][i]]
    panel(P,c)
    if(i===0||i===cols-1)ribbon(rows[j-1][i===0?0:cols],rows[j][i===0?0:cols],1.2,edge,[0,0,1])
   }
   for(let i=0;i<cols;i++)ribbon(rows.at(-1)[i],rows.at(-1)[i+1],1.05,edge,[0,0,1])
   // Subtle embroidered diamond/leaf ornament visible from the player's side.
   const on=(i,j)=>add(rows[j][i],[0,0,-.25])
   for(const sign of [-1,1])for(let i=1;i<=3;i++){
    const j=i+1,c=6+sign*(3+i),P=on(c,j),Q=on(c-sign,j-1)
    ribbon(P,Q,.6,edge);panel([P,add(P,[-sign*1.1,2.2,0]),Q,add(P,[sign*.9,1.5,0])],edge)
   }
   const P=on(6,2),Q=on(6,4)
   panel([P,add(P,[-3.4,-5,0]),Q,add(P,[3.4,-5,0])],edge)
   panel([add(P,[0,-1, -.22]),add(P,[-2.2,-5,-.22]),add(Q,[0,1,-.22]),add(P,[2.2,-5,-.22])],col[1])
  }
  if(id===1)cape([0x6b1a1b,0x9c2a24,0x82201e],lightGold,6.5,45,2)
  if(id===2)cape([0x314733,0x425d35,0x385433],0xb8a160,8.2,37,5)
  if(id===5)cape([0x35203f,0x593174,0x44265d],0xb4955d,10,42,3)
  if(id===65)cape([0x253d35,0x3a503b,0x2d4638],0xc6a155,4,38,5)
  if(id===66)cape([0x4e3b68,0x7a6499,0x5e4d7e],0xaf97ba,11,30,2)
  if(id===67)cape([0x494c32,0x73704c,0x5e5e3d],0xac9350,7.5,46,8)
  // Collar and shoulder mantle folds are distinct silhouettes even from above.
  if([1,2,5,65,66,67].includes(id)){
   const c=id===1?0x89251f:id===2?0x385232:id===5?0x4c285e:id===65?0x314c3b:id===66?0x796498:0x6d6949
   for(let i=0;i<3;i++){const p=add(neck,[0,-3-i*1.25,1.0+i*.26]);tube([[add(p,[0,-1,0]),body*8.8+i*1.2,body*5.7+i*.4],[p,body*9.5+i*1.4,body*6.2+i*.5],[add(p,[0,1.1,0]),body*8.4+i*1.2,body*5.3+i*.4]],c,14)}
   bulb(add(neck,[id===2?5:0,-3.6,body*7.2]),1.9,1.9,.8,trim,10)
  }
  const hands={}
  for(const s of [-1,1]){
   const S=add(chest,[s*d.shoulder,-1,-.4]),E=add(chest,[s*(d.shoulder+2.6),-12,s===1?3+hit*9-wind*6:4+hit*4]),
    H=add(chest,[s*(d.shoulder+3.4),-22+hit*(id===7?10:4)+wind*4,5+swing*-s*4+hit*(id===7?16:12)-wind*9])
   hands[s]=H
   const upper=id===7?7.5:id===1?5.5:id===65?4.6:id===66?3.5:3.8,fore=id===7?6.6:id===1?4.8:id===65?4.4:id===66?3.1:3.4
   ell(S,E,upper,upper*.86,id===7||id===65?skin:id===1?darkGold:cloth,12)
   bulb(E,fore*.90,fore,fore*.78,id===7?skin:leatherDark,10)
   ell(E,H,fore,fore*.84,id===7||id===65?skin:id===1?gold:leather,12)
   if([1,65,66].includes(id)){
    const c=id===66?steelDark:gold,edge=id===66?steel:lightGold
    // Convex overlapping shoulder lames, recessed lower seam and rivets.
    bulb(add(S,[s*.9,.4,0]),upper*1.34,upper*.99,upper*1.23,darkGold,14)
    bulb(add(S,[s*1.8,1.7,.3]),upper*1.27,upper*.78,upper*1.15,c,16)
    const edgeP=add(S,[s*1.5,0,upper*.94])
    trimLine(add(edgeP,[-upper*.83,-1,0]),add(edgeP,[upper*.83,1.3,0]),.68,edge)
    for(let k=0;k<3;k++){
     const p=add(S,[s*(2.5+k*1.1),-.7-k*.7,upper*1.04-k*.25]);bulb(p,.7,.7,.55,edge,8)
    }
    const p=lerp(E,H,.73);ell(add(p,[0,-3,2.4]),add(p,[0,4,1.8]),fore*.83,2.6,c,10)
    trimLine(add(p,[0,-2.6,fore*.65+2.5]),add(p,[0,3.9,fore*.65+2.2]),.55,edge)
   }else{
    for(let k=0;k<3;k++){const p=lerp(E,H,.38+k*.18);ringY(p,fore*.90,.75,id===7?0x97826b:0x79623f,10)}
    if(id===7)for(let k=0;k<4;k++){
     const P=lerp(S,E,.16+k*.18);ribbon(add(P,[s*.2,1,upper*.86]),add(P,[s*2,-1,upper*.86]),.85,0x62505b)
    }
   }
   const hand=id===7?skin:id===66?0x998d78:leatherDark
   bulb(H,fore*.91,fore*.91,fore*.87,hand,12)
   for(let j=0;j<4;j++){
    const f=(j-1.5)*fore*.40,p=add(H,[f,-fore*.45,fore*.52]);bulb(p,fore*.23,fore*.52,fore*.29,id===7?0xbe8d68:hand,8)
   }
   bulb(add(H,[-s*fore*.70,-1,fore*.17]),fore*.31,fore*.57,fore*.35,hand,8)
  }
  // Individual equipment with full blade cross-sections, guards and caps.
  function sword(H,dir,length,width,col=steel,dagger=false){
   const n=norm(dir),A=add(H,mul(n,-2.5)),B=add(H,mul(n,5.2)),G=add(H,mul(n,5.7)),
    v=norm(cross(n,[0,0,1])),u=Math.hypot(...v)<.01?[1,0,0]:v,tip=add(G,mul(n,length))
   shaft(A,B,1.45,1.35,leather,9)
   for(let k=0;k<3;k++){const q=add(A,mul(n,1.4+k*2));shaft(q,add(q,mul(n,.7)),1.6,1.6,darkGold,8)}
   bulb(A,2.0,1.7,1.8,gold,10)
   trimLine(add(G,mul(u,-width*1.35)),add(G,mul(u,width*1.35)),1.15,gold)
   tube([[G,width*.76,1.12],[add(G,mul(n,length*.14)),width,1.32],[add(G,mul(n,length*.74)),width*.72,1.05],[tip,.055,.055]],col,4,u,false)
   const f=add(G,[0,0,1.25]),end=add(lerp(G,tip,.78),[0,0,.7]);ribbon(f,end,width*.29,steelDark)
   return tip
  }
  if(id===1){
   const H=hands[1],tip=sword(H,[.35+hit*.3,-.67+hit*.9,.37+hit*.6],27,3.7);anchor(...tip)
  }else if(id===2||id===5||id===66){
   const H=hands[1],tip=sword(H,[.40+hit*.3,-.72+hit*.8,.45+hit*.6],id===2?15:19,2.1,steel,true);anchor(...tip)
   if(id!==2)sword(hands[-1],[-.40,-.7+hit*.55,.45],id===5?17:13,1.85,steel,true)
  }else if(id===65){
   const H=hands[1],axis=norm([.22+hit*.12,.91-hit*.30,.23+hit*.54]),B=add(H,mul(axis,22))
   shaft(add(H,mul(axis,-9)),B,1.85,1.65,0x80552f,10)
   for(let k=0;k<4;k++){const p=add(H,mul(axis,k*3.7-5));shaft(p,add(p,mul(axis,.8)),2.0,2.0,gold,8)}
   const v=norm(cross(axis,[0,0,1])),A=add(B,mul(v,-8)),C=add(B,mul(v,8))
   tube([[A,4.5,4.6],[lerp(A,C,.12),5,5],[lerp(A,C,.88),5,5],[C,4.5,4.6]],steelDark,4,[0,0,1],false)
   for(const s of [-1,1]){
    const p=add(B,mul(v,s*7.6));tube([[add(p,mul(v,-1)),5,5],[p,5.4,5.4],[add(p,mul(v,1)),4.7,4.7]],gold,4,[0,0,1],false)
   }
   const emblem=add(B,[0,0,5.1]);bulb(emblem,2.3,2.3,.55,lightGold,10);anchor(...B)
  }else if(id===67){
   const H=hands[1],B=add(H,[3,43,hit*7]),base=add(H,[-2,-17,-4])
   strand([base,H,add(H,[2,22,4]),B,add(B,[-5,6,2])],2.65,0x8f6c41,10)
   for(let k=0;k<3;k++)trimLine(add(H,[0,1+k*2,1.7]),add(H,[1.6,2+k*2,1.5]),.72,bronze)
   // Original curved wooden staff and amber lantern.
   const L=add(B,[-5,-10,5]);shaft(add(B,[-5,6,2]),add(L,[0,7,0]),.69,.69,bronze,6)
   tube([[add(L,[0,-5,0]),3.7,3.7],[add(L,[0,-3,0]),3.4,3.4],[add(L,[0,5,0]),3.3,3.3],[add(L,[0,7,0]),.7,.7]],0xffd272,4)
   for(const x of [-3.35,3.35])for(const z of [-3.35,3.35])trimLine(add(L,[x,-5,z]),add(L,[x,5,z]),.62,darkGold)
   ringY(add(L,[0,-5,0]),4.1,.85,bronze,8);ringY(add(L,[0,5,0]),4.1,.85,bronze,8);anchor(...L)
  }else {anchor(...hands[1])}
  // Backpacks and rolled scrolls belong to the two traveller illustrations.
  if(id===65||id===67){
   const P=add(chest,[-1,-10,-10.8]);ell(add(P,[0,-10,1]),add(P,[0,9,0]),7.8,5.2,leather,12)
   for(const s of [-1,1])trimLine(add(P,[s*5,-8,-4.5]),add(P,[s*5,8,-4.5]),.7,trim)
   for(let k=0;k<2;k++){
    const A=add(chest,[-8+k*7,4+k*1.1,-13.7]),B=add(A,[0,13+k*4,1]);shaft(A,B,3.0,2.8,id===65?0xb7a079:0x8d7653,12)
    ringY(add(A,[0,2,0]),3.2,.7,leather,10);ringY(add(B,[0,-2,0]),3.1,.7,leather,10)
    bulb(B,2.4,.4,2.4,0x625139,10)
   }
   if(id===67){const A=add(chest,[-9,6,-13]),B=add(A,[18,0,0]);shaft(A,B,4.6,4.6,0x947d5d,12,[0,1,0]);shaft(add(A,[-.3,0,0]),add(A,[.9,0,0]),2.5,2.5,0x5b4837,12,[0,1,0])}
  }
  // Overlapping gorget and textile folds follow both neck and chest.
  const gorget=id===1?darkGold:id===7?leatherDark:id===66?steelDark:cloth
  tube([[add(chest,[0,-3,.5]),d.shoulder*.95,body*9],[add(chest,[0,3,.6]),d.shoulder*.75,body*8.6],[neck,body*7.9,body*6.9],[add(head,[0,-6,0]),body*5.4,body*5.2]],(i,j)=>j===1?leatherDark:gorget,16)
  for(const s of [-1,1]){
   const A=add(chest,[0,-3,body*9.85]),B=add(chest,[s*d.shoulder*.66,3,body*7.2]),D=add(neck,[s*body*7.1,1.3,1])
   strand([A,B,D],2.1,gorget,8)
   trimLine(A,B,.52,trim);trimLine(B,D,.52,trim)
   for(let j=1;j<4;j++)bulb(add(lerp(A,B,j*.23),[0,1.7,.45]),.52,.55,.44,trim,6)
  }
  bulb(add(chest,[0,-1.7,body*10.4]),1.9,2.4,.84,trim,10)
  bulb(add(chest,[0,-1.7,body*10.9]),1.21,1.74,.81,id===1?0x9b2622:0x155f68,8)
  // FACE. Every hero has its own organic head, not a helmet over a toy body.
  const C=add(head,[0,-6,0]),faceZ=C[2]+6.5
  function eye(x,h,z,r,iris=0x8b632f,slit=false){
   const P=[x,h,z]
   bulb(P,r*1.44,r*.67,.85,0x352b25,12)
   bulb(add(P,[0,0,.57]),r*1.24,r*.54,.64,ivory,12)
   bulb(add(P,[0,0,1.03]),r*.56,r*.56,.36,iris,10)
   bulb(add(P,[0,0,1.35]),slit?r*.24:r*.30,r*.40,.22,black,9)
   bulb(add(P,[-.21,.25,1.52]),r*.19,r*.19,.12,0xffefd2,7)
  }
  function humanHead(width,skinTone,beard=false,hair=0x4c3728){
   tube([[add(C,[0,-7.2,1.5]),width*.41,3.3],[add(C,[0,-4.8,1.7]),width*.76,4.7],[add(C,[0,-1.0,.6]),width*.96,5.6],
    [add(C,[0,3.8,.0]),width,5.9],[add(C,[0,7.3,-.8]),width*.86,5.3],[add(C,[0,9.4,-1.1]),width*.43,3.5]],skinTone,18)
   for(const s of [-1,1]){
    bulb(add(C,[s*width*.91,-.6,.45]),1.2,2.1,1.4,skinTone,10)
    bulb(add(C,[s*2.9,-.7,5.5]),2.15,2.4,1.5,skinTone,12)
    eye(C[0]+s*2.8,C[1]+1.5,faceZ-.9,1.12,0x685044)
    lock(add(C,[s*.7,3,6.1]),add(C,[s*2.8,3.4,6.55]),add(C,[s*4.9,2.7,5.6]),.63,hair)
   }
   ell(add(C,[0,-.4,7.7]),add(C,[0,3.4,5.6]),1.25,1.33,skinTone,12)
   bulb(add(C,[0,-.8,7.7]),1.45,1,.95,skinTone,10)
   trimLine(add(C,[-1.6,-3.4,6.3]),add(C,[1.6,-3.45,6.25]),.27,0x654333)
   if(beard){
    const shades=[hair,0x655041,0x4d392f]
    for(let i=-3;i<=3;i++)lock(add(C,[i*1.4,-2.4,5.6]),add(C,[i*1.28,-5.7,6.2]),add(C,[i*.77,-8.7+Math.abs(i)*.78,4.8]),1.4,shades[(i+3)%3])
    for(const s of [-1,1])lock(add(C,[s*.5,-1.5,7.15]),add(C,[s*2,-2.7,6.95]),add(C,[s*3.6,-3.2,5.6]),.75,hair)
   }
  }
  function hair(col){
   for(let i=0;i<13;i++){
    const angle=Math.PI*2*i/13,x=Math.cos(angle)*5.9,z=Math.sin(angle)*4.7
    lock(add(C,[x*.23,9.5,z*.24-1.4]),add(C,[x*.7,8.0,z*.8-.8]),add(C,[x,3.8+1.6*Math.cos(angle),z-.8]),2.3,i%3===0?0x6d4d35:col)
   }
  }
  function hood(col,edge){
   // Hood encloses the face with a true open front, not a closed cone.
   const rows=[],n=16
   for(let j=0;j<6;j++){
    const f=j/5,row=[],r=(1-Math.pow(f,3))*8.6+1.15
    for(let i=0;i<=n;i++){
     const ang=.67+(Math.PI*2-1.34)*i/n
     row.push(add(C,[Math.sin(ang)*r,-7+f*22,Math.cos(ang)*r*.82-1.1-f*f*4]))
    }rows.push(row)
   }
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)panel([rows[j-1][i],rows[j-1][i+1],rows[j][i+1],rows[j][i]],i%4===0?col[0]:col[1])
   // Connect the opening across the forehead above the eyes, leave face clear.
   for(let j=1;j<rows.length;j++)for(const i of [0,n])trimLine(rows[j-1][i],rows[j][i],.63,edge)
   for(let i=0;i<n;i++)panel([rows.at(-1)[i],rows.at(-1)[i+1],add(C,[0,15,-5.4])],col[0])
   const A=add(C,[-5.7,7.3,4.2]),B=add(C,[0,10.6,5.4]),D=add(C,[5.7,7.3,4.2])
   panel([A,B,D,add(C,[0,8.9,4.6])],col[0]);trimLine(A,B,.58,edge);trimLine(B,D,.58,edge)
  }
  if(id===1||id===2){
   const lion=id===1,fur=lion?0xb77b36:0xd6742b,cream=lion?0xe1bb7c:0xf0d4a9,headW=lion?8.3:6.3
   tube([[add(C,[0,-6,1]),headW*.60,3.7],[add(C,[0,-2.4,1]),headW*.84,4.9],[add(C,[0,3,0]),headW,5.9],
    [add(C,[0,7.5,-.6]),headW*.85,5.3],[add(C,[0,9,-1.5]),headW*.52,3.3]],fur,18)
   for(const s of [-1,1]){
    if(lion){bulb(add(C,[s*6.7,6,-.6]),2.7,2.85,1.8,0xa96a35,12);bulb(add(C,[s*6.7,6,1.0]),1.55,1.6,.55,0x694333,10)}
    else {strand([add(C,[s*4.2,5.0,-.4]),add(C,[s*6.25,10,-.3]),add(C,[s*7.6,15.2,-1.1])],2.9,fur,10);panel([add(C,[s*4.55,7.3,1.2]),add(C,[s*6.45,12.9,.0]),add(C,[s*6.83,6.4,1.2])],0xd4a48b)}
    bulb(add(C,[s*3.6,-1.4,5.4]),lion?3.3:2.7,2.8,2.1,cream,12)
    eye(C[0]+s*(lion?3.7:3.2),C[1]+2.3,C[2]+5.5,1.16,lion?0xaa7629:0x837345,true)
    lock(add(C,[s*.8,3.6,6.0]),add(C,[s*3.6,4.4,6.0]),add(C,[s*6.0,3.4,4.4]),.85,lion?0x9c602a:0xaa421b)
    for(let j=0;j<4;j++)lock(add(C,[s*(3.7+j*.55),-1.1+j*.68,4.8]),add(C,[s*(6.1+j*.45),-1.5+j*.33,3.9]),add(C,[s*(7.7+j*.36),-3.1+j*.45,1.6]),1.3,j%2?fur:cream)
   }
   const nose=add(C,[0,-1.2,lion?9.8:12.2])
   ell(add(C,[0,-3.7,4.6]),add(nose,[0,0,-.1]),lion?4.3:3.0,lion?3.1:2.3,cream,14)
   bulb(nose,lion?1.9:1.65,1.26,1.17,0x2a211e,12)
   trimLine(add(nose,[-1.6,-1.5,-1.2]),add(nose,[1.6,-1.6,-1.2]),.31,0x67452e)
   if(lion){
    for(const s of [-1,1])for(let i=0;i<6;i++){
     const x=6.7+i*.62
     lock(add(C,[s*6.7,5-i,1]),add(C,[s*x,2-i*1.7,4]),add(C,[s*(x+1),-8-i*.92,2.3]),2.65,[0x67351f,0x904321,0xb06428][i%3])
    }
    // Multi-layer swept locks, not a faceted crown or a ring of spheres.
    const cols=[0x8b4a1f,0xa65d27,0xc08137,0xdda64f,0x774017]
    for(let layer=0;layer<3;layer++)for(let i=0;i<17;i++){
     const angle=i*Math.PI*2/17,cs=Math.cos(angle),sn=Math.sin(angle),r=6.7+layer*1.1
     const A=add(C,[cs*r,sn*r+1.0,-3.1-layer*.85]),B=add(C,[cs*(r+3.7),sn*(r+2.8)-1,-4.7-layer*1.1]),D=add(C,[cs*(r+5.9)+twist*.3,sn*(r+2.9)-6.8,-6.7-layer*1.2])
     lock(A,B,D,2.3-layer*.12,cols[(i+layer*2)%cols.length])
    }
    for(let i=0;i<8;i++){const x=(i-3.5)*1.55;lock(add(C,[x,7.5,-.4]),add(C,[x*.85,12.5,-3.7]),add(C,[x*.65,10.7,-8.5]),2.0,cols[i%cols.length])}
   }else{
    const tailA=add(hips,[0,0,-4]),tailB=add(hips,[swing*5,5,-12]),tailC=add(hips,[swing*8,15,-24]),tailD=add(hips,[swing*11,24,-29])
    tube([[tailA,2.5,2.0],[tailB,5.4,4.8],[tailC,6.4,5.8],[lerp(tailC,tailD,.55),4.8,4.4],[tailD,.4,.4]],(i,j)=>j>=3?cream:fur,14)
   }
  }else if(id===5){
   humanHead(5.9,0xb38975);hair(0x302638);hood([0x412459,0x593376],0xb29668)
   for(const s of [-1,1]){
    const a=add(C,[0,-.8,9.3]),b=add(C,[s*6.4,1,6.7]),c=add(C,[s*5.1,-7,4.2]),d=add(C,[0,-9,6.4])
    panel([a,b,c,d],0x221d32);trimLine(a,b,.36,trim);trimLine(a,d,.25,trim)
   }
  }else if(id===7){
   humanHead(8.7,skin,false,0xbeb39b)
   for(let i=0;i<11;i++){const x=(i-5)*1.6;lock(add(C,[x*.75,7.7,-1.7]),add(C,[x,10.8,-3.1]),add(C,[x*.92,5.4,-6.6]),2.3,i%2?0xd4c9ac:0xa99c85)}
   // Curved ridged horns arc outward, then sweep back and up.
   for(const s of [-1,1]){
    const P=add(C,[s*6,5.5,-.2]),Q=add(C,[s*11.8,7.5,-1.5]),R=add(C,[s*16.6,11.7,-1.3]),D=add(C,[s*17.4,16.9,.5]),E=add(C,[s*14.6,19.5,1.5])
    tube([[P,3.8,3.8],[Q,3.3,3.1],[R,2.5,2.35],[D,1.4,1.3],[E,.13,.13]],(i,j)=>i%3===0?0x9a7755:j>=4?0xdbba7c:0x7a5d44,12,[0,0,1])
    for(let k=0;k<3;k++){const p=lerp(P,Q,(k+1)/4);ringY(p,3.4-k*.14,.45,0xc1a07e,10)}
   }
   // Broad braided beard, sculpted white moustache and leather ties.
   for(let i=-3;i<=3;i++){
    const x=i*2.1,A=add(C,[x,-2.5,5.4]),B=add(C,[x*.9,-7.7,7.2]),D=add(C,[x*.64,-13.5+Math.abs(i)*1.25,8.1])
    lock(A,B,D,2.25,i%2===0?0xe4d5bb:0xb7aa94)
    if(i%2!==0){const P=add(D,[0,-1,0]);ringY(P,1.65,.55,bronze,8);lock(P,add(P,[0,-3,.5]),add(P,[0,-5.1,.1]),1.4,0xcfc0a4)}
   }
   for(const s of [-1,1])lock(add(C,[s*1,-1.5,8]),add(C,[s*4,-2.3,7.5]),add(C,[s*6.3,-4.1,6.3]),1.3,0xe9dcc3)
  }else if(id===65){
   humanHead(6.6,skin,true,0x3a3028);hair(0x483729)
  }else if(id===66){
   bulb(add(C,[0,2.2,0]),9.6,10.1,7.9,0xc7bda8,20)
   for(let i=0;i<15;i++){
    const ang=i*Math.PI*2/15,cs=Math.cos(ang),sn=Math.sin(ang)
    lock(add(C,[cs*7.0,sn*7.3+2,-1.9]),add(C,[cs*9,sn*8.3+2,-2.4]),add(C,[cs*10,sn*8.9+.9,-3.5]),1.2,i%2?0xd2c6af:0xb4a995)
   }
   for(const s of [-1,1]){
    const P=add(C,[s*4.6,2.8,5.6])
    bulb(P,4.3,4.1,3.0,0x20232b,18);bulb(add(P,[0,.1,2.12]),3.4,3.9,1.28,0x161b22,16)
    bulb(add(P,[-.65,1.35,3.1]),.6,.76,.43,0x82c4c9,10);bulb(add(P,[1.15,-1.65,2.74]),.72,.72,.28,0x75849a,9)
    const A=add(C,[s*5.2,10,-.3]),B=add(C,[s*9.5,15,-3]),D=add(C,[s*15.3,18,-2.3])
    strand([A,B,D],.92,0x685561,9);bulb(D,.94,.75,.84,0x928079,9)
   }
   bulb(add(C,[0,-5.2,6.9]),2.4,1.6,1.8,0xa99d87,12)
  }else if(id===67){
   humanHead(6.5,skin,false,0xb9ae95);hood([0x56583b,0x77734e],0xb99d58)
   for(let i=-3;i<=3;i++){const x=i*1.5;lock(add(C,[x,-2.7,5.6]),add(C,[x*.96,-6.2,6.3]),add(C,[x*.63,-12.1+Math.abs(i)*1.05,6.6]),1.6,i%2?0xc1b59c:0xe1d4bc)}
   for(const s of [-1,1])lock(add(C,[s*.6,-1.7,7.6]),add(C,[s*2.3,-2.2,7.3]),add(C,[s*4.2,-4.0,5.9]),.85,0xd3c5a9)
  }
 }
 return {has:id=>ids.has(id),ids:[...ids],material:color=>materials.get(color),sculpt}
})()
