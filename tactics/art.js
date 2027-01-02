// Original portrait, landscape and transparent miniature atlases are embedded for offline web/iOS parity.
const TacticsArt=(()=>{
 const sources=ART_DATA;
 const images=typeof Image==="function"?sources.slice(0,9).map(src=>{const img=new Image();img.src=src;return img}):[];
 const portraits={}
 if(typeof Image==='function'&&typeof STUDIO_DATA!=='undefined')for(const [id,src] of Object.entries(STUDIO_DATA)){
  const img=portraits[id]=new Image();img.src=src
 }
 const ready=Promise.all([...images,...Object.values(portraits)].map(img=>img.decode?img.decode():new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject})));
 function location(c,side=0){if(c.id===0)return [2,c.king?31:side===0?32:33];return c.id<=36?[1,c.id-1]:[2,c.id-37]}
 function crop(q,index,slot,columns,rows,x,y,w,h,insetX=0,insetY=0){const img=images[index];if(!img?.complete||!img.naturalWidth)return false;const cw=img.naturalWidth/columns,ch=img.naturalHeight/rows;const sx=(slot%columns)*cw,sy=Math.floor(slot/columns)*ch;const ix=2+cw*insetX,iy=2+ch*insetY;q.drawImage(img,sx+ix,sy+iy,cw-2*ix,ch-2*iy,x,y,w,h);return true}
 const card=(q,c,x,y,w,h,side)=>{const [i,n]=location(c,side);return crop(q,i,n,6,6,x,y,w,h)};
 const realm=(q,n,x,y,w,h)=>crop(q,0,n,3,2,x,y,w,h);
 const ground=(q,n,x,y,w,h)=>crop(q,3,n,3,2,x,y,w,h);
 const premium=(q,n,x,y,w,h)=>crop(q,8,n,3,2,x,y,w,h);
 // Decode the optional premium Sunwood image only for River Rush.
 // The classic mode and turn-based battles should not pay its memory cost.
 let deluxePromise=null
 function deluxeReady(n=0){
  if(n!==0||!sources[9]||typeof Image!=='function')return Promise.resolve(false)
  if(!deluxePromise){
   const img=images[9]=new Image();img.src=sources[9]
   deluxePromise=(img.decode?img.decode():new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject})).then(()=>true).catch(()=>false)
  }
  return deluxePromise
 }
 const deluxe=(q,n,x,y,w,h)=>n===0&&images[9]?.complete&&images[9].naturalWidth?(q.drawImage(images[9],x,y,w,h),true):premium(q,n,x,y,w,h);
 function sprite(q,c,x,y,w,h,side){
  if(c.id===0)return c.king?crop(q,6,15,4,4,x,y,w,h):crop(q,7,side,2,2,x+w*.14,y,w*.72,h,.16,.012);
  if(c.id>=31&&c.id<=40){
   const img=images[5],col=(c.id-31)%5,cut=[328,330,322,324,327][col]
   if(!img?.naturalWidth)return false
   const dy=img.naturalHeight/440,cw=img.naturalWidth/5
   const top=c.id<36?220:cut,end=c.id<36?cut:440
   q.drawImage(img,col*cw+2,top*dy,cw-4,(end-top)*dy,x,y,w,h)
   return true
  }
  if(c.id>=1&&c.id<=30)return crop(q,c.id<=20?4:5,(c.id-1)%20,5,4,x,y,w,h);
  if(c.id>=41&&c.id<=52)return crop(q,6,c.id-41,4,4,x,y,w,h);
  // The last three fighters start above the regular grid on the original sheet.
  if(c.id>=65&&c.id<=67){
   const img=images[6],col=c.id-65,top=[322,329,318][col]
   if(!img?.naturalWidth)return false
   const dy=img.naturalHeight/440,cw=img.naturalWidth/4
   q.drawImage(img,col*cw+2,top*dy,cw-4,(439-top)*dy,x,y,w,h)
   return true
  }
  return false
 }
 const bridge=(q,stone,x,y,w,h)=>crop(q,7,stone?3:2,2,2,x,y,w,h,.235,.01);
 return {portraits,ready,card,realm,ground,premium,deluxe,deluxeReady,sprite,bridge};
})();
// The classic game and River Rush now use the same six original open-field illustrations.
window.ffClassicTerrain=(q,n,x,y,w,h)=>TacticsArt.premium(q,n,x,y,w,h);
