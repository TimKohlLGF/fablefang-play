// Access the actual offline renderer's private state; online never runs local simulation.
window.ffOnlinePresentation={
 begin(){towers=[];crowns=[0,0];bubbles=[];fallen=[];impacts=[];pick=null;cool=[0,0,0]},
 controls(){return {bar:box,spells:spellB,call:callB,emotes:[...box.querySelectorAll('button')].filter(b=>!spellB.includes(b)&&b!==callB),audio:toggles[0]}},
 state(next){towers=next.towers.map(t=>({...t,kind:t.kind||'tower'}));crowns=next.crowns.slice();bubbles=(next.bubbles||[]).map(b=>({...b,t:Math.max(0,2-(next.serverTime-b.at)/1000)}))},
 effect(f){if(f.id!=null)impacts.push({l:f.l,x:f.to,lv:1,stones:1,t:0,id:f.id,from:f.x});sfx.hit()},
 event(e){
  switch(e.type){
   case 'deploy':sfx.deploy(stats[e.id][6]);jingle(e.id);burst(e.x,ys[e.l],colors[e.side]);if(e.mine)buzz('tap');break
   case 'crystal':sfx.crystal(!e.side);burst(e.x,ys[e.l],colors[e.side]);break
   case 'rise':case 'reborn':sfx.rise();burst(e.x,ys[e.l],'#ffda74');break
   case 'fall':fallen.push({u:{id:e.id,l:e.l,x:e.x,side:e.side},t:0});break
   case 'crown':sfx.crown();banner('👑 Kroon!');burst(e.x,ys[e.l],colors[e.side]);break
   case 'rune':sfx.spell(e.runeType);break
   case 'trio':if(e.mine){banner('Trio!');sfx.rise()}break
   case 'call':announce('Fabelroep!');break
   case 'spell':if(e.spell===0)seq([659,784,988,1319],.09,.4,'sine',.3);else noise(.3,500,.7);break
   case 'emote':seq(e.side?[520,390]:[660,880],.08,.14,'square',.2);break
   case 'extra':announce('Verlenging!');banner('Verlenging!');break
  }
 },
 frame(dt){fallen=fallen.filter(f=>(f.t+=dt)<1.1);impacts=impacts.filter(p=>(p.t+=dt)<.45);bubbles=bubbles.filter(b=>(b.t-=dt)>0)},
 result(won){if(won>0)sfx.win();else if(won<0)sfx.lose()},
 inspect(){return {towers:towers.map(t=>({...t})),crowns:crowns.slice(),bubbles:bubbles.slice()}},
 end(){towers=[];crowns=[0,0];bubbles=[];fallen=[];impacts=[];pick=null;cool=[0,0,0];box.style.display='none'}
}
