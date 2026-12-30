// Access the actual offline renderer's private state; online never runs local simulation.
window.ffOnlinePresentation={
 intro(){
  const v=document.createElement('div');v.className='vs';v.id='ffOnlineIntro'
  v.innerHTML='<div class="top"><img src="'+n4(level)+'" alt=""><b>Rood</b>'+names[level]+'</div><h1>VS</h1><div class="low">'+deck.slice(0,4).map(i=>'<img src="'+heroArt(i).src+'" alt="">').join('')+'<b>Blauw</b>Voor de Sterfang</div>'
  document.body.append(v);noise(.4,300,.8);seq([196,196,392],.22,.5,'sawtooth',.2)
 },
 start(){banner('Vecht!');noise(.5,900,.5);seq([392,523,784],.1,.3,'square',.22)},
 line(enemy,text){$('#arena').querySelectorAll('.talk').forEach(n=>n.remove());talk(enemy,text)},
 begin(){this.greeted=false;this.low=[false,false];callUntil=0;towers=[];crowns=[0,0];bubbles=[];fallen=[];impacts=[];pick=null;cool=[0,0,0]},
 controls(){return {bar:box,spells:spellB,call:callB,emotes:[...box.querySelectorAll('button')].filter(b=>!spellB.includes(b)&&b!==callB),audio:toggles[0]}},
 state(next){
  const age=(next.serverTime-next.started)/1000
  if(next.state==='playing'){
   if(!this.greeted&&age>=0){this.greeted=true;if(age<5)this.line(true,TAUNT[level][0])}
   for(const i of [0,1])if(!this.low[i]&&hp[i]<100){this.low[i]=true;this.line(false,i?'Nog één stoot, voor de Sterfang!':'Het kasteel wankelt. Samen volhouden!')}
  }
  towers=next.towers.map(t=>({...t,kind:t.kind||'tower'}));crowns=next.crowns.slice();bubbles=(next.bubbles||[]).map(b=>({...b,t:Math.max(0,2-(next.serverTime-b.at)/1000)}))},
 effect(f){if(f.id!=null)impacts.push({l:f.l,x:f.to,lv:f.gear||1,stones:f.lv||1,t:0,id:f.id,from:f.x});sfx.hit()},
 event(e){
  switch(e.type){
   case 'deploy':sfx.deploy(stats[e.id][6]);jingle(e.id);burst(e.x,ys[e.l],colors[e.side]);if(e.mine){buzz('tap');if(voices[e.id]&&arsenal[e.id])callout(e.id,voices[e.id])};break
   case 'crystal':sfx.crystal(!e.side);burst(e.x,ys[e.l],colors[e.side]);break
   case 'rise':case 'reborn':sfx.rise();burst(e.x,ys[e.l],'#ffda74');break
   case 'fall':fallen.push({u:{id:e.id,l:e.l,x:e.x,side:e.side},t:0});break
   case 'crown':sfx.crown();this.line(true,TAUNT[level][e.side?2:1]);banner('👑 Kroon!');burst(e.x,ys[e.l],colors[e.side]);break
   case 'rune':sfx.spell(e.runeType);break
   case 'trio':if(e.mine){banner('Trio!');sfx.rise()}break
   case 'call':announce('Fabelroep!');break
   case 'spell':if(e.spell===0)seq([659,784,988,1319],.09,.4,'sine',.3);else noise(.3,500,.7);break
   case 'emote':seq(e.side?[520,390]:[660,880],.08,.14,'square',.2);break
   case 'extra':announce('Verlenging!');banner('Verlenging!');break
  }
 },
 frame(dt){fallen=fallen.filter(f=>(f.t+=dt)<1.1);impacts=impacts.filter(p=>(p.t+=dt)<.45);bubbles=bubbles.filter(b=>(b.t-=dt)>0)},
 result(won,state,again,leave){
  window.ffStopVoice?.()
  if(won>0){sfx.win();buzz('win')}else if(won<0)sfx.lose()
  const prior=reward
  reward=state.custom?'Oefenduel · eigen niveaus':'Online duel · level 1'
  popup(won>0?'Gewonnen!':won<0?'Verloren':'Gelijkspel','Kronen · '+[state.enemy===0?3:state.crowns[0],state.hp===0?3:state.crowns[1]].join(' – '),true)
  reward=prior
  const b=$('#restart');b.textContent='Nieuw online duel';b.onclick=again
  const back=b.nextElementSibling;back.onclick=leave
  const wrap=document.createElement('div');wrap.id='ffLiveResult';wrap.style.display='contents';dlg.append(wrap);wrap.append(b,back)
 },
 inspect(){return {towers:towers.map(t=>({...t})),crowns:crowns.slice(),bubbles:bubbles.slice()}},
 end(){window.ffStopVoice?.();$('#ffOnlineIntro')?.remove();$('#arena').querySelectorAll('.talk,.banner').forEach(n=>n.remove());towers=[];crowns=[0,0];bubbles=[];fallen=[];impacts=[];pick=null;cool=[0,0,0];box.style.display='none'}
}

// Realm Tactics shares the existing original game audio, with independent mute.
let ffTacticsPreviousAudio=null;
window.ffTacticsAudio=function(enabled){
 if(enabled===null){if(ffTacticsPreviousAudio!==null){mode2=ffTacticsPreviousAudio;ffTacticsPreviousAudio=null;vol()}return}
 if(ffTacticsPreviousAudio===null)ffTacticsPreviousAudio=mode2;
 mode2=enabled?0:2;
 if(enabled)wake();
 vol();
};
window.ffTacticsSound=function(kind){
 if(mode2>=2||window.ffBackground)return;
 wake();
 switch(kind){
  case 'select':sfx.tap();break;
  case 'deploy':sfx.deploy(1);break;
  case 'attack':sfx.hit();break;
  case 'spell':sfx.spell(2);break;
  case 'destroy':sfx.crown();break;
  case 'win':sfx.win();break;
  case 'lose':sfx.lose();break;
 }
};
