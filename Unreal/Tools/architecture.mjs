import fs from 'node:fs'
import assert from 'node:assert/strict'
// Capture polygons at the boundary before projection and camera culling.
// Keep the original procedural designs as the sole source of dimensions.
function capture(name){
 const s=fs.readFileSync('../tactics/'+name+'.js','utf8')
 const a=s.indexOf('  const project='),b=s.indexOf('\n  }',s.indexOf('  function face(',a)),c=s.indexOf('  q.save()')
 assert(a>0&&b>a&&c>b,'Architecture source changed: '+name)
 const script=s.slice(s.indexOf(' const palettes='),a)+
  'const project=(x,h,z)=>[-z,x,h]; function face(p,col){faces.push({p,col})'+s.slice(b,c)+'return faces } return render'
 return new Function(script)()
}
const tower=capture('forts'),building=capture('structures')
export const ids=[0,68,69,...Array.from({length:12},(_,i)=>41+i)]
export function exportArchitecture(out){
 for(let region=0;region<6;region++)for(const id of ids){
  const draw=id===0||id>67?tower:building
  const blue=draw(null,id,region,0,86),red=draw(null,id,region,1,86)
  assert(blue.length===red.length&&blue.length>10)
  const data=Buffer.alloc(blue.length*64)
  let at=4,faces=0
  for(let i=0;i<blue.length;i++){
   let {p,col}=blue[i]
   assert.deepEqual(p,red[i].p)
   // Original caps/cloth can have a coincident reversed face.
   if(i&&blue[i-1].col===col&&p.every((v,k)=>v.every((x,j)=>x===blue[i-1].p.at(-1-k)?.[j])))continue
   assert(p.length>=3&&p.length<=32)
   if(p.every(v=>v[2]===p[0][2])){
    const area=p.reduce((sum,[x,y],j)=>sum+x*p[(j+1)%p.length][1]-y*p[(j+1)%p.length][0],0)
    if(area<0)p=p.slice().reverse()
   }
   data.writeUInt8(p.length,at++)
   for(const color of [col,red[i].col]){assert(Number.isInteger(color));data.writeUIntBE(color,at,3);at+=3}
   for(const v of p)for(const x of v){assert(Number.isFinite(x));data.writeInt16LE(Math.round(x*128),at);at+=2}
   faces++
  }
  data.writeUInt32LE(faces)
  fs.writeFileSync(out+region+'-'+id+'.rrb',data.subarray(0,at))
 }
 console.log('Exported 90 regional models with two team palettes')
}
