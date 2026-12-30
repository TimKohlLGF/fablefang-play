// The three original image atlases are embedded by the build for offline web/iOS parity.
const TacticsArt=(()=>{
 const sources=ART_DATA;
 const images=typeof Image==="function"?sources.map(src=>{const img=new Image();img.src=src;return img}):[];
 const ready=Promise.all(images.map(img=>img.decode?img.decode():new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject})));
 function location(c,side=0){if(c.id===0)return [2,c.king?31:side===0?32:33];return c.id<=36?[1,c.id-1]:[2,c.id-37]}
 function crop(q,index,slot,columns,rows,x,y,w,h){const img=images[index];if(!img?.complete||!img.naturalWidth)return false;const cw=img.naturalWidth/columns,ch=img.naturalHeight/rows;const sx=(slot%columns)*cw,sy=Math.floor(slot/columns)*ch;q.drawImage(img,sx+2,sy+2,cw-4,ch-4,x,y,w,h);return true}
 const card=(q,c,x,y,w,h,side)=>{const [i,n]=location(c,side);return crop(q,i,n,6,6,x,y,w,h)};
 const realm=(q,n,x,y,w,h)=>crop(q,0,n,3,2,x,y,w,h);
 return {ready,card,realm};
})();
