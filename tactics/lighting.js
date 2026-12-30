// A single small offscreen WebGL renderer is shared between all miniature poses.
// Materials are lit in camera space. The 2D renderer remains available on
// devices where WebGL is disabled and for deterministic reduced-motion views.
const BattleLight=(()=>{
 const extent=124,capacity=65536
 let canvas,gl,program,buffer,attrs,scaleUniform,clearUniform,failed=false,ready=false
 let payload=new Float32Array(capacity*10)
 let lastError=''
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  return sh
 }
 function init(){
  if(ready)return true
  if(failed||typeof document==='undefined')return false
  try{
   canvas=document.createElement('canvas');canvas.width=canvas.height=320
   gl=canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   if(!gl)throw Error('WebGL unavailable')
   const vs=shader(gl.VERTEX_SHADER,`
   attribute vec3 p;
   attribute vec3 n;
   attribute vec3 c;
   attribute float m;
   uniform float span;
   varying vec3 normal;
   varying vec3 color;
   varying vec3 pos;
   varying float metal;
   void main(){
    gl_Position=vec4(p.x/span,-p.y/span,-p.z/220.0,1.0);
    normal=n;color=c;pos=p;metal=m;
   }`)
   const fs=shader(gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying vec3 normal;
   varying vec3 color;
   varying vec3 pos;
   varying float metal;
   void main(){
    vec3 n=normalize(normal);
    vec3 key=normalize(vec3(-0.49,-0.67,0.68));
    vec3 fill=normalize(vec3(0.65,0.29,0.73));
    vec3 h=normalize(key+vec3(0.0,0.0,1.0));
    vec3 h2=normalize(fill+vec3(0.0,0.0,1.0));
    float diffuse=max(0.0,dot(n,key));
    float bounce=max(0.0,dot(n,fill));
    float rim=pow(1.0-max(0.0,n.z),2.7);
    float spec=pow(max(0.0,dot(n,h)),mix(16.0,60.0,metal))*(0.075+metal*0.49);
    float secondary=pow(max(0.0,dot(n,h2)),24.0)*metal*0.15;
    vec3 albedo=pow(color,vec3(2.0));
    float occlusion=0.82+0.18*clamp((-pos.y+24.0)/86.0,0.0,1.0);
    vec3 lights=vec3(0.31,0.35,0.43)+vec3(1.08,0.92,0.70)*diffuse+vec3(0.22,0.34,0.46)*bounce;
    vec3 sheen=vec3(1.0,0.93,0.76)*spec*mix(vec3(1.0),albedo+0.24,metal)+vec3(0.55,0.82,1.0)*secondary;
    vec3 outColor=sqrt(clamp(albedo*lights*occlusion+sheen+vec3(0.24,0.48,0.66)*rim*0.12,0.0,1.0));
    gl_FragColor=vec4(outColor,1.0);
   }`)
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   attrs=['p','n','c','m'].map(name=>gl.getAttribLocation(program,name))
   for(let i=0;i<attrs.length;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],i===3?1:3,gl.FLOAT,false,40,i*12)}
   scaleUniform=gl.getUniformLocation(program,'span');gl.uniform1f(scaleUniform,extent)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.viewport(0,0,320,320)
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;ready=false})
   ready=true;return true
  }catch(e){lastError=String(e);failed=true;return false}
 }
 function metallic(col){
  if(col===0xffc15c||col===0xc6deec||col===0x8ddfff||col===0xd9b191||col===0xf5dfb4)return .85
  if(col===0x251e31)return .17
  return .11
 }
 function paint(q,faces){
  if(!init())return false
  try{
   let len=0
   function vertex(v,n,col,m){
    payload[len++]=v[0];payload[len++]=v[1];payload[len++]=v[2]
    payload[len++]=n[0];payload[len++]=n[1];payload[len++]=n[2]
    payload[len++]=((col>>16)&255)/255;payload[len++]=((col>>8)&255)/255;payload[len++]=(col&255)/255;payload[len++]=m
   }
   for(const f of faces){
    const [,p,,col,n,normals]=f,m=metallic(col)
    if(len+(p.length-2)*30>payload.length)return false
    for(let i=1;i<p.length-1;i++){vertex(p[0],normals?.[0]||n,col,m);vertex(p[i],normals?.[i]||n,col,m);vertex(p[i+1],normals?.[i+1]||n,col,m)}
   }
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.bufferData(gl.ARRAY_BUFFER,payload.subarray(0,len),gl.DYNAMIC_DRAW)
   gl.drawArrays(gl.TRIANGLES,0,len/10)
   q.drawImage(canvas,-extent,-extent,extent*2,extent*2)
   return true
  }catch(e){lastError=String(e);failed=true;return false}
 }
 return {paint,available:()=>init(),status:()=>({ready,failed,lastError})}
})()
