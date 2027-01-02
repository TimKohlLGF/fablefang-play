// Orthographic studio camera. Consume the same indexed geometry as the arena.
// Bake at build time so opening a deck never allocates 43 WebGL buffers.
import {readFileSync} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
import {roster} from './cards.mjs'
const source=['motion.js','hero-sculpt.js','models.js','rig3d.js'].map(n=>readFileSync(new URL(n,import.meta.url),'utf8')).join('\n')
const rig=new Function('Tactics',source+';return RealmRig3D')({roster})
function int(v){const b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
function chunk(type,data){const d=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([int(data.length),d,int(crc32(d))])}
function png(n,rows){return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(n),int(n),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))])}
export function portrait(id){
 const m=rig.model(id),d=m.data,N=192,S=2,W=N*S,L=W*W
 const z=new Float32Array(L).fill(-Infinity),rgba=new Uint8ClampedArray(L*4)
 const yaw=[5,66,2].includes(id)?.38:-.39,c=Math.cos(yaw),s=Math.sin(yaw)
 const top=({1:99,2:92,5:95,7:100,65:97,66:88,67:96})[id]
 let high=0
 for(let i=0;i<d.length;i+=22)high=Math.max(high,d[i+1])
 const h=top?top-9:high+3,scale=W/(top?(id===7?52:45):h*.82)
 const points=Array.from({length:m.vertices},(_,v)=>{
  const i=v*22,x=d[i],y=d[i+1],b=d[i+2]
  return [W*.5+scale*(x*c+b*s),scale*(h-y+(b*c-x*s)*.12),b*c-x*s+y*.12,d[i+3]*c+d[i+5]*s,d[i+4],d[i+5]*c-d[i+3]*s,i]
 })
 const get=i=>points[m.indices?m.indices[i]:i]
 for(let j=0;j<m.count;j+=3){
  const a=get(j),b=get(j+1),f=get(j+2),u=b[0]-a[0],v=b[1]-a[1],r=f[0]-a[0],t=f[1]-a[1],det=u*t-r*v
  if(Math.abs(det)<.001)continue
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],f[0]))),x1=Math.min(W,Math.ceil(Math.max(a[0],b[0],f[0])))
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],f[1]))),y1=Math.min(W,Math.ceil(Math.max(a[1],b[1],f[1])))
  const i=a[6],metal=d[i+9]
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const X=x+.5-a[0],Y=y+.5-a[1],B=(X*t-Y*r)/det,F=(Y*u-X*v)/det,A=1-B-F
   if(Math.min(A,B,F)<0)continue
   const k=y*W+x,Z=A*a[2]+B*b[2]+F*f[2]
   if(Z<=z[k])continue
   z[k]=Z
   let nx=A*a[3]+B*b[3]+F*f[3],ny=A*a[4]+B*b[4]+F*f[4],nz=A*a[5]+B*b[5]+F*f[5]
   const l=(nz<0?-1:1)/Math.max(.001,Math.hypot(nx,ny,nz));nx*=l;ny*=l;nz*=l
   const key=Math.max(0,-.52*nx+.61*ny+.59*nz),rim=Math.max(0,.88*nx+.46*ny-.12*nz)**3
   const glint=Math.max(0,-.32*nx+.34*ny+.884*nz)**(14+metal*31)*(.09+metal*.87)
   for(let p=0;p<3;p++)rgba[k*4+p]=255*(d[i+6+p]*(.32+.045*p+key*(1.09-.09*p))+glint+rim*(.34+.20*p))
   rgba[k*4+3]=255
  }
 }
 const rows=Buffer.alloc(N*(N*4+1))
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*(N*4+1)+x*4+1,acc=[0,0,0];let count=0
  for(let a=0;a<S;a++)for(let b=0;b<S;b++){
   const k=(y*S+a)*W+x*S+b;if(!rgba[k*4+3])continue
   let shadow=0
   for(const offset of [-W*7-4,-W*13-9,-W*22-14,-W*36-25,8,-8,6*W])if(z[k+offset]>z[k]+1.6)shadow++
   for(let p=0;p<3;p++)acc[p]+=rgba[k*4+p]*(1-shadow*.073)
   count++
  }
  if(count){for(let p=0;p<3;p++)rows[i+p]=Math.round(acc[p]/count);rows[i+3]=Math.round(255*count/(S*S))}
 }
 return png(N,rows)
}
export function portraits(){return Object.fromEntries(roster.filter(c=>c?.type==='troop').map(({id})=>[id,'data:image/png;base64,'+portrait(id).toString('base64')]))}
