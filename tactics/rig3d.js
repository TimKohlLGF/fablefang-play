// Original Fablefang meshes. Five matching model-space poses are generated
// once per card and uploaded as a single immutable vertex buffer. Every
// subsequent frame interpolates the actual vertices in the GPU, not sprites.
const RealmRig3D=(()=>{
 const mod=(a,b)=>((a%b)+b)%b,clamp=x=>Math.max(0,Math.min(1,x))
 const meshes=new Map(),buffers=new Map(),metrics={meshes:0,triangles:0,frames:0,draws:0,fallback:0},STRIDE=22
 let cv,gl,program,attrib,uni,failed=false,scene=null,lastError='',ready=false
 let backend='cpu',lost=false
 // Positions retain float precision. Signed normal, RGBA and four
 // per-mesh scaled morphs fit in 32 additional bytes per vertex.
 function pack(mesh){
  const d=mesh.data,raw=new ArrayBuffer(mesh.vertices*44)
  const pos=new Float32Array(raw),normal=new Int8Array(raw),rgba=new Uint8Array(raw),delta=new Int16Array(raw)
  let span=1
  for(let i=0;i<d.length;i+=STRIDE)for(let k=10;k<22;k++)span=Math.max(span,Math.abs(d[i+k]))
  for(let v=0,i=0;v<mesh.vertices;v++,i+=STRIDE){
   for(let j=0;j<3;j++){
    pos[v*11+j]=d[i+j]
    normal[v*44+12+j]=Math.round(127*Math.max(-1,Math.min(1,d[i+3+j])))
   }
   for(let j=0;j<4;j++)rgba[v*44+16+j]=Math.round(255*d[i+6+j])
   for(let j=0;j<12;j++)delta[v*22+10+j]=Math.round(d[i+10+j]*32767/span)
  }
  return {raw,span}
 }
 function release(id){
  const b=buffers.get(id)
  if(!b)return
  if(b.vao)gl.deleteVertexArray(b.vao)
  gl.deleteBuffer(b.vbo);if(b.ibo)gl.deleteBuffer(b.ibo)
  buffers.delete(id)
 }
 function layout(){
  for(let k=0;k<attrib.length;k++){
   gl.enableVertexAttribArray(attrib[k])
   gl.vertexAttribPointer(attrib[k],k===2?4:3,[gl.FLOAT,gl.BYTE,gl.UNSIGNED_BYTE][k]??gl.SHORT,k!==0,44,[0,12,16,20,26,32,38][k])
  }
 }
 function pose(id,phase){
  const style=BattleStyle[id],kind=BattleRig.styles[id][2],flying=!!Tactics.roster[id].air
  const hz=kind==='moth'?11:id===40?4.7:7.3
  const a={tijd:flying&&phase>=1&&phase<=2?mod((phase===1?Math.PI/2:Math.PI*1.5)-id,2*Math.PI)/hz:0,walk:phase===1||phase===2?1:0,stride:phase===1?.7:Math.PI+.7,yaw:0,alive:true}
  if(phase===3||phase===4){a.choreo=BattleMotion.pose(style.weapon,phase===3?style.release:.78,style.release);a.strike=a.choreo.force}
  return BattleRig.render(null,id,82,0,a,true,true)
 }
 function model(id){
  if(meshes.has(id))return meshes.get(id)
  const poses=[0,1,2,3,4].map(p=>pose(id,p)),base=poses[0]
  if(poses.some(p=>p.faces.length!==base.faces.length))throw Error('Nonmatching rig '+id)
  const count=base.faces.reduce((sum,f)=>sum+(f[1].length-2)*3,0),indexed=HeroSculpt.has(id)&&count<65536,
   data=new Float32Array(count*STRIDE),indices=indexed?new Uint16Array(count):null,seen=indexed?new WeakMap():null
  let i=0,index=0
  for(let f=0;f<base.faces.length;f++){
   const face=base.faces[f],p=face[1],col=face[3],
    material=(HeroSculpt.has(id)?HeroSculpt.material(col):undefined)??([0xc79344,0x8597ab,0x657d91,0xedd18c,0xb98942,0x546a82,0x536d82,0xe7ebdf,0xe7e9e3,0x566879,0xcbb17a].includes(col)?.93:[0xf5dfb4,0xe9ddd0,0xc2b7a5,0xede2c9].includes(col)?.02:.11)
   if(poses.some(v=>v.faces[f][1].length!==p.length))throw Error('Nonmatching face '+id)
   for(let j=1;j<p.length-1;j++)for(const k of [0,j,j+1]){
    const v=p[k],n=face[5]?.[k]||face[4],h=-.893*n[1]+.45*n[2],z=.45*n[1]+.893*n[2]
    if(indexed){
     let normals=seen.get(v);if(!normals){normals=new Map();seen.set(v,normals)}
     let colors=normals.get(n);if(!colors){colors=new Map();normals.set(n,colors)}
     const prior=colors.get(col)
     if(prior!==undefined){indices[index++]=prior;continue}
     const next=i/STRIDE;colors.set(col,next);indices[index++]=next
    }
    data[i++]=v[3];data[i++]=v[4];data[i++]=v[5]
    data[i++]=n[0];data[i++]=h;data[i++]=z
    data[i++]=((col>>16)&255)/255;data[i++]=((col>>8)&255)/255;data[i++]=(col&255)/255
    data[i++]=material
    for(let k2=1;k2<poses.length;k2++){
     const w=poses[k2].faces[f][1][k];data[i++]=w[3]-v[3];data[i++]=w[4]-v[4];data[i++]=w[5]-v[5]
    }
   }
  }
  const mesh={data:indexed?data.slice(0,i):data,count,vertices:i/STRIDE,indices,muzzles:poses.map(p=>p.muzzle),id};metrics.meshes++;metrics.triangles+=count/3
  // At most eighteen active CPU/GPU meshes; revisit an evicted card lazily.
  if(meshes.size>=18){const old=meshes.keys().next().value;meshes.delete(old);release(old)}
  meshes.set(id,mesh);return mesh
 }
 function weights(id,a){
  const kind=BattleRig.styles[id][2],air=Tactics.roster[id].air,t=a.tijd||0
  const wave=air?Math.sin(t*(kind==='moth'?11:id===40?4.7:7.3)+id):Math.sin((a.stride||0)+Math.PI/2-.7)*(a.walk||0)
  const load=clamp(a.choreo?.load||0),strike=clamp(Math.max(0,a.choreo?.force??a.strike??0))
  const move=1-Math.max(load,strike)
  return [Math.max(0,wave)*move,Math.max(0,-wave)*move,load,strike]
 }
 function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function init(){
  if(lost||failed||typeof document==='undefined')return false
  if(ready)return !gl.isContextLost()
  for(const api of gl?[backend]:['webgl2','webgl'])try{
   if(!gl){
    cv=document.createElement('canvas');cv.width=560;cv.height=880
    gl=cv.getContext(api,{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})
    if(!gl)continue
    backend=api
    cv.addEventListener('webglcontextlost',e=>{
     e.preventDefault();if(e.target!==cv)return
     lost=true;ready=false;buffers.clear()
    })
    cv.addEventListener('webglcontextrestored',e=>{
     if(e.target!==cv)return
     lost=false;failed=false;ready=false;lastError=''
    })
   }
   const vs=compile(gl.VERTEX_SHADER,`
   attribute vec3 p,n,d1,d2,d3,d4;attribute vec4 c;
   uniform float span;uniform vec4 weights;uniform vec2 facing;uniform vec2 viewport;uniform vec4 matrix;uniform vec2 origin;
   uniform float size,depth,bob,enemy,opacity,lean;
   varying vec3 normal,albedo,localPos;varying float alpha,metal;
   void main(){
    vec3 local=p+span*(d1*weights.x+d2*weights.y+d3*weights.z+d4*weights.w);
    local.z+=max(0.,local.y-10.)*lean;
    local.y+=bob;
    float x=local.x*facing.x+local.z*facing.y,z=local.z*facing.x-local.x*facing.y;
    vec2 screen=vec2(x,z*.45-local.y*.893)*size/82.+vec2(0.,size*.29);
    vec2 world=origin+vec2(matrix.x*screen.x+matrix.z*screen.y,matrix.y*screen.x+matrix.w*screen.y);
    float d=z*.893+local.y*.45;
    gl_Position=vec4(world.x/viewport.x*2.-1.,1.-world.y/viewport.y*2.,depth-d*.000035,1.);
    float nx=n.x*facing.x+n.z*facing.y,nz=n.z*facing.x-n.x*facing.y;
    normal=vec3(nx,nz*.45-n.y*.893,nz*.893+n.y*.45);
    vec3 team=vec3(36.,157.,233.)/255.;
    albedo=distance(c.rgb,team)<.008?mix(vec3(.09,.54,.82),vec3(.86,.23,.17),enemy):c.rgb;
    metal=c.a;
    localPos=local;alpha=opacity;
   }`)
   const fs=compile(gl.FRAGMENT_SHADER,`
   precision mediump float;
   uniform float sculpted;
   varying vec3 normal,albedo,localPos;varying float alpha,metal;
   float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   void main(){
    vec3 n=normalize(normal),key=normalize(vec3(-.52,-.65,.72)),fill=normalize(vec3(.76,.19,.61));
    float diffuse=max(0.,dot(n,key)),bounce=max(0.,dot(n,fill)),rim=pow(1.-max(0.,n.z),2.3);
    vec3 halfv=normalize(key+vec3(0.,0.,1.));float shine=pow(max(0.,dot(n,halfv)),mix(13.,48.,metal));
    float grain=hash(floor(localPos*2.15)),fold=sin(localPos.x*.72+localPos.y*.38)*sin(localPos.z*.88+localPos.y*.49);
    float fabric=sin(localPos.y*5.7+localPos.z*.38)*sin(localPos.x*4.9);
    float brushed=sin(localPos.y*8.9+localPos.x*.28)*.023;
    float surfaceGrain=mix(.88+.21*grain+.07*fold,.94+.08*grain,metal)+sculpted*mix(fabric*.045,brushed,metal);
    vec3 base=pow(albedo,vec3(2.05))*surfaceGrain;
    float ao=.62+.38*clamp(localPos.y/55.,0.,1.);ao*=.86+.14*clamp(-n.y*.65+.55,0.,1.);
    vec3 lit=base*(vec3(.23,.27,.33)+diffuse*mix(vec3(1.43,1.19,.88),vec3(1.62,1.29,.94),sculpted)+bounce*mix(vec3(.27,.40,.65),vec3(.28,.40,.58),sculpted))*ao;
    lit+=mix(vec3(.95,.90,.78),base+.2,metal)*shine*(.10+.85*metal);
    lit+=base*pow(max(0.,dot(n,normalize(vec3(.53,-.30,.80)))),mix(8.,23.,metal))*(.04+metal*.13);
    lit+=rim*mix(vec3(.055,.105,.17),vec3(.28,.39,.47),metal);
    lit+=sculpted*base*max(0.,dot(n,normalize(vec3(.3,-.87,-.25))))*.22;
    // Cool grazing strip and warm reflection on polished armour.
    float edge=pow(max(0.,dot(n,normalize(vec3(.91,-.35,.15)))),4.);
    float strip=pow(max(0.,dot(n,normalize(vec3(-.74,-.12,.66)))),22.);
    lit+=edge*vec3(.11,.26,.38)*(.48+metal)+strip*vec3(.87,.64,.34)*metal;
    lit*=.86+.14*smoothstep(0.,16.,localPos.y);
    vec3 tone=lit*(1.+lit/2.7)/(1.+lit);
    gl_FragColor=vec4(pow(clamp(tone*1.19,0.,1.),vec3(.5))*alpha,alpha);
   }`)
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   attrib=['p','n','c','d1','d2','d3','d4'].map(n=>gl.getAttribLocation(program,n));uni=Object.fromEntries(['span','weights','facing','viewport','matrix','origin','size','depth','bob','enemy','opacity','lean','sculpted'].map(n=>[n,gl.getUniformLocation(program,n)]))
   gl.deleteShader(vs);gl.deleteShader(fs)
   ready=true;lastError='';return true
  }catch(e){lastError=String(e);gl=null;backend='cpu';buffers.clear()}
  failed=true;return false
 }
 function begin(q,quality=2){
  if(scene||!init())return false
  scene={q,quality,items:[]};return true
 }
 function muzzle(mesh,id,size,a,w,yaw){
  const b=mesh.muzzles[0].slice()
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)b[j]+=(mesh.muzzles[i+1][j]-mesh.muzzles[0][j])*w[i]
  const x=b[0]*Math.cos(yaw)+b[2]*Math.sin(yaw),z=b[2]*Math.cos(yaw)-b[0]*Math.sin(yaw)
  a.muzzle={x:x*size/82,y:(z*.45-b[1]*.893)*size/82+size*.29}
 }
 function fallback(q,id,size,enemy,a){
  if(a.tijd===undefined)a.tijd=0;if(a.alive===undefined)a.alive=true
  if(size>164)BattleRig.render(q,id,size,enemy,a,true);else BattleRig.draw(q,id,size,enemy,a)
 }
 function draw(q,id,size,enemy,a={}){
  if(!BattleRig.styles[id])return false
  const immediate=!scene||scene.q!==q
  if(immediate&&!begin(q,a.quality??2)){metrics.fallback++;fallback(q,id,size,enemy,a);return true}
  try{
   const mesh=model(id),w=weights(id,a),yaw=a.yaw??(enemy?.35:Math.PI-.35),m=q.getTransform(),t=a.tijd||0
   const twist=(a.choreo?.twist||0)*.24+Math.sin(a.stride||0)*(a.walk||0)*.065
   muzzle(mesh,id,size,a,w,yaw+twist)
   scene.items.push({id,size,enemy,a,mesh,w,yaw:yaw+twist,m,opacity:q.globalAlpha*(a.alive===false?1-(a.nu?.weg||0):1),bob:Math.sin(t*3+id)*.7+(1-Math.cos((a.stride||0)*2))*.78*(a.walk||0),lean:(a.choreo?.weight||0)*.05-(a.reeling||0)*.08})
  }catch(e){lastError=String(e);metrics.fallback++;fallback(q,id,size,enemy,a)}
  if(immediate)end(q);return true
 }
 function end(q){
  if(scene?.q!==q)return
  const batch=scene;scene=null;if(!batch.items.length)return
  try{
   const ratio=batch.quality===0?.85:batch.quality===1?1.10:1.45,W=q.canvas.width,H=q.canvas.height,width=Math.round(W*ratio),height=Math.round(H*ratio)
   if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
   gl.viewport(0,0,width,height);gl.useProgram(program);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);gl.cullFace(gl.BACK)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform2f(uni.viewport,W,H)
   for(let i=0;i<batch.items.length;i++){
    const a=batch.items[i],{mesh,m}=a;let b=buffers.get(a.id)
    if(!b){
     if(buffers.size>=18)release(buffers.keys().next().value)
     const {raw,span}=pack(mesh)
     b={vbo:gl.createBuffer(),ibo:mesh.indices?gl.createBuffer():null,vao:backend==='webgl2'?gl.createVertexArray():null,span}
     if(b.vao)gl.bindVertexArray(b.vao)
     gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW)
     if(b.ibo){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)}
     layout();buffers.set(a.id,b)
    }else if(b.vao)gl.bindVertexArray(b.vao)
    else{gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);if(b.ibo)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ibo);layout()}
    gl.uniform1f(uni.span,b.span)
    gl.uniform4fv(uni.weights,a.w);gl.uniform2f(uni.facing,Math.cos(a.yaw),Math.sin(a.yaw));gl.uniform4f(uni.matrix,m.a,m.b,m.c,m.d);gl.uniform2f(uni.origin,m.e,m.f)
    gl.uniform1f(uni.size,a.size);gl.uniform1f(uni.depth,.84-i*1.68/Math.max(1,batch.items.length));gl.uniform1f(uni.bob,a.bob);gl.uniform1f(uni.enemy,a.enemy);gl.uniform1f(uni.opacity,a.opacity);gl.uniform1f(uni.lean,a.lean);gl.uniform1f(uni.sculpted,HeroSculpt.has(a.id)?1:0)
    if(b.ibo)gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);else gl.drawArrays(gl.TRIANGLES,0,mesh.count);metrics.draws++
   }
   if(gl.isContextLost())throw Error('Context lost')
   q.save();q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.drawImage(cv,0,0,W,H);q.restore();metrics.frames++
  }catch(e){
   lastError=String(e);failed=true
   for(const a of batch.items){q.save();q.setTransform(a.m);q.globalAlpha=a.opacity;fallback(q,a.id,a.size,a.enemy,a.a);q.restore();metrics.fallback++}
  }
 }
 function warm(ids){if(typeof document==='undefined')return;const queue=[...new Set(ids)].filter(id=>BattleRig.styles[id]&&!meshes.has(id));if(!queue.length)return
  const run=()=>{const id=queue.shift();if(id&&!meshes.has(id)){try{model(id)}catch(e){lastError=String(e)}}if(queue.length)schedule()}
  const schedule=()=>{if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:350});else setTimeout(run,65)};schedule()
 }
 return {draw,begin,end,model,pack,weights,warm,available:init,status:()=>({...metrics,backend:ready&&!failed?backend:'cpu',cache:meshes.size,gpu:ready&&!failed,lastError})}
})()

// Illustrated collector-card treatment. All 67 existing identities retain
// their original art, with a matching material frame, studio lighting and
// an inset gemstone-colored border; no additional rarity/gameplay data.
const CardFinish=(()=>{
 function palette(c){return c.hero?['#ffdf95','#9f5527','#321e26']:c.type==='spell'?['#e1c4ff','#764ab8','#261c45']:c.type==='building'?['#c8eed2','#457f78','#102c35']:c.air?['#c0f1ff','#488aa9','#1a2c47']:['#e2d4a9','#777c84','#17273b']}
 function paint(q,c,content){
  const [light,mid,dark]=palette(c)
  q.save();q.clearRect(0,0,128,128);q.beginPath();q.roundRect(0,0,128,128,10);q.clip()
  const bg=q.createRadialGradient(64,48,3,64,68,88);bg.addColorStop(0,mid);bg.addColorStop(.58,dark);bg.addColorStop(1,'#080e1a');q.fillStyle=bg;q.fillRect(0,0,128,128)
  // Fine inset heraldic rays and a subdued, grounded platform.
  q.save();q.globalAlpha=.16;q.strokeStyle=light;q.lineWidth=.6
  for(let i=0;i<12;i++){const a=i*Math.PI/6;q.beginPath();q.moveTo(64+12*Math.cos(a),57+12*Math.sin(a));q.lineTo(64+96*Math.cos(a),57+96*Math.sin(a));q.stroke()}
  q.beginPath();q.ellipse(64,98,42,12,0,0,Math.PI*2);q.stroke();q.restore()
  content()
  const vignette=q.createRadialGradient(64,59,30,64,65,84);vignette.addColorStop(0,'transparent');vignette.addColorStop(.68,'transparent');vignette.addColorStop(1,'#030915bf');q.fillStyle=vignette;q.fillRect(0,0,128,128)
  const rim=q.createLinearGradient(0,0,128,128);rim.addColorStop(0,'#fff5cf');rim.addColorStop(.26,mid);rim.addColorStop(.52,light);rim.addColorStop(.75,dark);rim.addColorStop(1,light)
  q.strokeStyle='#030813';q.lineWidth=5;q.beginPath();q.roundRect(2.5,2.5,123,123,8);q.stroke()
  q.strokeStyle=rim;q.lineWidth=2.4;q.beginPath();q.roundRect(3.2,3.2,121.6,121.6,8);q.stroke()
  q.strokeStyle=light+'8a';q.lineWidth=.7;q.beginPath();q.roundRect(6,6,116,116,6);q.stroke()
  for(const x of [8,120])for(const y of [8,120]){q.save();q.translate(x,y);q.rotate(Math.PI/4);q.fillStyle=light;q.fillRect(-2,-2,4,4);q.fillStyle=mid;q.fillRect(0,0,2,2);q.restore()}
  q.restore()
 }
 return {paint}
})()
