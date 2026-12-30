// Adapt the existing illustrated map in place. Old saves have no Sterfang path.
export function patchMap(html){
 const begin=html.indexOf("window.showProgressMap=function(bookIndex")
 if(begin<0)throw Error('World map not found')
 const end=html.indexOf('setInterval(function(){',html.indexOf('var prev = window.showProgressMap;',begin))
 if(end<0)throw Error('World map hooks not found')
 let map=html.slice(begin,end)
 function edit(a,b){
  if(map.includes(b))return
  if(!map.includes(a))throw Error('Missing map anchor '+a)
  map=map.replace(a,()=>b)
 }
 edit('window.showProgressMap=function(bookIndex){','window.showProgressMap=function(bookIndex,sterMode=false){')
 edit('return canPlayChapter(i);','return sterMode?window.ffStarRoute.unlocked(i):canPlayChapter(i);')
 edit('switchBook.disabled=!offset&&cur<18;', 'switchBook.disabled=!offset&&(sterMode?!window.ffStarRoute.unlocked(18):cur<18);')
 edit('var offset=(bookIndex',`if(sterMode){starsArr=window.ffStarRoute.stars();cur=window.ffStarRoute.current()}
    var offset=(bookIndex`)

 edit("switchBook.onclick=function(){window.showProgressMap(offset?0:1)}",`switchBook.onclick=function(){window.showProgressMap(offset?0:1,sterMode)}
    const toggle=document.createElement('button')
    toggle.id='ffStarToggle';toggle.textContent=sterMode?'Verhaal':'Sterfang'
    toggle.style.cssText='font-size:13px;padding:4px 12px;min-height:38px;margin:2px 6px'
    switchBook.after(toggle)
    if(sterMode&&!offset&&window.ffStarRoute.unlocked(18))switchBook.textContent='Boek II →'
    toggle.onclick=()=>window.showProgressMap(undefined,!sterMode)
    if(sterMode){
      document.querySelector('.ffMagicTitle').textContent='Sterfang · '+(offset?'II':'I')
      document.querySelector('.ffMagicLeg').textContent='♛ Wachter    •    ✦ Geheim bij vijf sterren'
      document.getElementById('ffMapScroll').classList.add('ffStarRoute')
    }`)
 edit('seen=discovered(id),won=realm.secrets[id]', 'seen=sterMode?window.ffStarRoute.secret(id):discovered(id),won=sterMode?window.ffStarRoute.stars()[36+id]:realm.secrets[id]')
 edit('btn.onclick=()=>visitVault(id)','btn.onclick=()=>sterMode?window.ffStarRoute.open(36+id):visitVault(id)')
 edit('var isCur=n.i===cur&&!storyFinished();','var isCur=n.i===cur&&(sterMode?!starsArr.slice(0,36).every(Boolean):!storyFinished());')
 edit('if(!canPlayChapter(lv))return;', 'if(sterMode)return window.ffStarRoute.open(lv);if(!canPlayChapter(lv))return;')
 edit('window.showProgressMap = function(bookIndex){','window.showProgressMap = function(bookIndex,sterMode=false){')
 edit('if (typeof prev === "function") prev(bookIndex);','if (typeof prev === "function") prev(bookIndex,sterMode);')
 edit("nodes.forEach((n,j)=>{if(j)trail(nodes[j-1],n,n.i<=cur?'#ffdf89':'#d7e8ff80')})",`nodes.forEach((n,j)=>{
        if(j)trail(nodes[j-1],n,sterMode?(unlocked(n.i)?'#85fff0':'#bde6ff99'):n.i<=cur?'#ffdf89':'#d7e8ff80')
        if(sterMode&&n.i%3===0){
          const marker=document.createElement('div')
          marker.style.cssText='position:absolute;transform:translate(-50%,-50%);background:#092039ec;border:1px solid #78ebda;color:#fff4b1;font:700 11px system-ui;border-radius:12px;padding:2px 6px;white-space:nowrap;pointer-events:none'
          marker.style.left=(n.i%18===0?78:50)+'%'
          marker.style.top=(n.i%18===0?8:n.y-5)+'%'
          marker.textContent=Ster.boards[n.i+3].title
          layer.appendChild(marker)
        }
      })`)
 edit('if(typeof panel==="function") panel("worldmap", html);',`if(typeof panel==="function") panel("worldmap", html);
    const closeMap=document.getElementById("ffMapClose")
    if(closeMap)closeMap.onclick=()=>dlg.close()`)
 edit("layer.style.height=mapScroll.querySelector('img').offsetHeight+'px';",`const height=mapScroll.querySelector('img').offsetHeight+'px';
        if(layer.style.height!==height)layer.style.height=height;`)
 edit('var t0 = performance.now();\n    function frame(){\n      if (!sky.isConnected) { if(skyObserver)skyObserver.disconnect(); return; }\n      paintBands(sky, (performance.now() - t0) / 1000);\n      requestAnimationFrame(frame);\n    }',`var t0=performance.now(),nextFrame=0;
    function frame(now){
      if(!dlg.open||!sky.isConnected){if(skyObserver)skyObserver.disconnect();sky.remove();return}
      if(!document.hidden&&now>=nextFrame){
        paintBands(sky,motion?(now-t0)/1000:0);
        nextFrame=now+50;
      }
      requestAnimationFrame(frame);
    }`)
 return html.slice(0,begin)+map+html.slice(end)
}
