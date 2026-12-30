// The same interface consumes a public server view or a local engine view.
function ffTactics(client=null,initial=null,onExit=()=>{},login=()=>{}){
 if(document.getElementById('ffTacticsHost'))return
 const T=Tactics,C=T.roster
 const languages=['en-US','de-DE','fr-FR','zh-CN']
 const strings={
 title:['Fablefang: Realm Tactics','Fablefang: Reichstaktik','Fablefang : Tactique des royaumes','寓言之牙：王国战术'],
 offline:['Training','Training','Entraînement','训练'],online:['Online duel','Online-Duell','Duel en ligne','在线对决'],campaign:['World map','Weltkarte','Carte du monde','世界地图'],deck:['Build deck','Deck erstellen','Créer un deck','组建卡组'],rules:['Rules','Regeln','Règles','规则'],beginner:['Beginner','Einsteiger','Débutant','新手'],back:['Back','Zurück','Retour','返回'],exit:['Exit','Verlassen','Quitter','退出'],sound:['Voice','Stimme','Voix','语音'],round:['Round','Runde','Manche','回合'],mana:['Aether','Äther','Éther','以太'],next:['Next','Nächste','Suivante','下一张'],commit:['Lock choices','Auswahl bestätigen','Valider les choix','锁定选择'],pass:['Pass','Passen','Passer','跳过'],clear:['Clear choices','Auswahl löschen','Effacer les choix','清除选择'],select:['Select a card, then tap the arena.','Karte wählen, dann Arena antippen.','Choisis une carte puis touche l’arène.','选择卡牌，再点击竞技场。'],waiting:['Waiting for opponent','Warte auf Gegner','En attente de l’adversaire','等待对手'],win:['Victory!','Sieg!','Victoire !','胜利！'],lose:['Defeat','Niederlage','Défaite','失败'],draw:['Draw','Unentschieden','Égalité','平局'],power:['Hero power','Heldenkraft','Pouvoir héroïque','英雄技能'],priority:['Target priority','Zielpriorität','Priorité de cible','目标优先'],targetPrompt:['Tap your unit, then an enemy.','Tippe deine Einheit, dann einen Gegner an.','Touche ton unité puis un ennemi.','点击己方单位，再点击敌方单位。'],used:['Used','Verbraucht','Utilisé','已使用'],hp:['HP','LP','PV','生命'],damage:['DMG','SCH','DÉG','伤害'],range:['Range','Reichweite','Portée','射程'],speed:['Speed','Tempo','Vitesse','速度'],troop:['Troop','Truppe','Troupe','部队'],building:['Building','Gebäude','Bâtiment','建筑'],spell:['Spell','Zauber','Sort','法术'],hero:['Hero','Held','Héros','英雄'],air:['Air','Luft','Air','空中'],ground:['Ground','Boden','Sol','地面'],all:['Ground + air','Boden + Luft','Sol + air','地面及空中'],structures:['Structures','Bauwerke','Structures','建筑目标'],splash:['Area damage','Flächenschaden','Dégâts de zone','范围伤害'],life:['Rounds active','Aktive Runden','Manches actives','持续回合'],
 choose8:['Choose 8 unique cards, max. 1 hero.','Wähle 8 verschiedene Karten, max. 1 Held.','Choisis 8 cartes distinctes, max. 1 héros.','选择8张不同的卡牌，最多1名英雄。'],save:['Save deck','Deck speichern','Enregistrer le deck','保存卡组'],preset:['Preset','Vorlage','Modèle','预设'],lock:['Locked','Gesperrt','Verrouillé','未解锁'],chapter:['Chapter','Kapitel','Chapitre','章节'],vault:['Vault','Gewölbe','Crypte','秘境'],region:['Arena','Arena','Arène','竞技场'],rematch:['Play again','Erneut spielen','Rejouer','再玩一次'],find:['Find opponent','Gegner suchen','Trouver un adversaire','寻找对手'],room:['Private room','Privater Raum','Salon privé','私人房间'],join:['Join','Beitreten','Rejoindre','加入'],code:['Room code','Raumcode','Code du salon','房间代码'],login:['Sign in to play online','Für Online-Spiel anmelden','Connecte-toi pour jouer en ligne','登录后在线游玩'],connection:['Connection interrupted. Retry.','Verbindung unterbrochen. Erneut versuchen.','Connexion interrompue. Réessaie.','连接中断，请重试。'],resign:['Leave the duel? This counts as a loss.','Duell verlassen? Das zählt als Niederlage.','Quitter le duel ? Cela compte comme une défaite.','退出对决？这将算作失败。'],sudden:['Sudden death','Entscheidungsrunden','Mort subite','突然死亡'],planned:['Planned','Geplant','Prévu','已计划'],order:['Choice expired or already locked.','Auswahl abgelaufen oder bestätigt.','Choix expiré ou déjà validé.','选择已过期或已锁定。'],card:['Select an available card.','Wähle eine verfügbare Karte.','Choisis une carte disponible.','请选择可用卡牌。'],placement:['Choose an empty legal tile.','Wähle ein freies gültiges Feld.','Choisis une case libre autorisée.','请选择合法的空位。'],target:['Choose a valid target.','Wähle ein gültiges Ziel.','Choisis une cible valide.','请选择有效目标。'],powerError:['Hero power unavailable.','Heldenkraft nicht verfügbar.','Pouvoir indisponible.','英雄技能不可用。'],manaError:['Not enough aether.','Nicht genug Äther.','Pas assez d’éther.','以太不足。'],castleDown:['A tower has fallen!','Ein Turm ist gefallen!','Une tour est tombée !','一座塔倒塌了！'],locked:['Choices locked','Auswahl bestätigt','Choix validés','选择已锁定'],choosePower:['Choose the hero, then a destination if needed.','Wähle den Helden und ggf. ein Ziel.','Choisis le héros puis une destination si nécessaire.','选择英雄，必要时再选择目的地。'],
 damageSpell:['Damage','Schaden','Dégâts','伤害'],freeze:['No movement or attack for 1 round','1 Runde weder Bewegung noch Angriff','Ni mouvement ni attaque pendant 1 manche','1回合无法移动或攻击'],push:['Push enemies 2 tiles away','Gegner 2 Felder wegstoßen','Repousse les ennemis de 2 cases','将敌人推开2格'],buff:['Allied troops +2 damage, +1 speed','Eigene Truppen +2 Schaden, +1 Tempo','Troupes alliées +2 dégâts, +1 vitesse','友军伤害+2，速度+1'],heal:['Heal allied troops','Eigene Truppen heilen','Soigne les troupes alliées','治疗友方部队'],root:['No movement for 2 rounds','2 Runden keine Bewegung','Pas de mouvement pendant 2 manches','2回合无法移动'],copy:['Copy an allied non-hero with 1 HP','Kopiere einen eigenen Nichthelden mit 1 LP','Copie un allié non héros avec 1 PV','复制一个1生命值的非英雄友军'],rally:['Adjacent allies +2 damage','Angrenzende Verbündete +2 Schaden','Alliés adjacents +2 dégâts','相邻友军伤害+2'],blink:['Teleport up to 4 tiles','Bis zu 4 Felder teleportieren','Téléporte jusqu’à 4 cases','传送最多4格'],repel:['Push adjacent enemies back 2 tiles','Angrenzende Gegner 2 Felder zurückstoßen','Repousse les ennemis adjacents de 2 cases','击退相邻敌人2格'],palisade:['Free adjacent palisade; nearby buildings do not expire','Gratis angrenzende Palisade; benachbarte Gebäude verfallen nicht','Palissade adjacente gratuite ; les bâtiments adjacents ne s’expirent pas','免费相邻木栅栏；相邻建筑不衰减'],silence:['Nearby enemies cannot attack; takes half spell damage','Gegner in der Nähe greifen nicht an; halber Zauberschaden','Ennemis proches ne peuvent attaquer ; dégâts des sorts réduits de moitié','近处敌人无法攻击；受到法术伤害减半'],wander:['Cross rivers; jump to a random safe tile, no attack','Flüsse überqueren; Sprung auf sicheres Zufallsfeld, kein Angriff','Traverse les rivières ; saut vers une case sûre aléatoire, sans attaque','可渡河；随机跳至安全格，本回合不攻击'],
 rule1:['Choose 8 cards. Your hand has 4 and you see the next card. Start with 5 aether, gain 2 each round, then 3 from round 10. Maximum 10.','8 Karten wählen. 4 auf der Hand, nächste sichtbar. Start mit 5 Äther, +2 pro Runde, ab Runde 10 +3. Maximal 10.','Choisis 8 cartes. Main de 4, prochaine visible. Départ 5 éther, +2 par manche, +3 dès la 10e. Maximum 10.','选8张卡，手牌4张，下一张可见。初始5以太，每回合+2，第10回合起+3，上限10。'],
 rule2:['Secretly plan up to two cards, then lock. Spells resolve together, then deployment, alternating movement, simultaneous attacks. New troops may attack but not move.','Plane geheim bis zu zwei Karten, dann bestätige. Zauber gleichzeitig, danach Platzierung, abwechselnde Bewegung, gleichzeitige Angriffe. Neue Truppen greifen an, bewegen sich nicht.','Planifie secrètement deux cartes au plus, puis valide. Sorts ensemble, placement, mouvement alterné, attaques simultanées. Les nouvelles troupes attaquent sans bouger.','秘密选择最多两张卡并锁定。法术同时结算，然后部署、交替移动、同步攻击。新部队能攻击但不能移动。'],
 rule3:['Deploy on your empty territory; after a side tower falls, deploy two rows beyond the river on that flank. Spells can target anywhere. Ground troops use the two bridges.','Platziere auf freien eigenen Feldern; nach Turmfall zwei Reihen jenseits des Flusses auf der Flanke. Zauber überall. Bodentruppen nutzen zwei Brücken.','Place sur ton territoire libre ; après la chute d’une tour latérale, deux rangées au-delà de la rivière sur ce flanc. Sorts partout. Sol : deux ponts.','在己方空位部署；侧塔倒塌后可在该侧河对岸两排部署。法术全场可用。地面部队走两座桥。'],
 rule4:['Destroy the central keep to win. Watchtowers give 1 crown. After 12 rounds, most crowns win; ties enter 3 sudden-death rounds. If still tied, the weakest surviving tower decides; identical HP is a draw.','Zerstöre die Hauptburg. Wachtürme geben 1 Krone. Nach 12 Runden zählen Kronen; bei Gleichstand 3 Entscheidungsrunden. Danach entscheidet der schwächste übrige Turm; gleiche LP = unentschieden.','Détruis le donjon central. Tours de guet : 1 couronne. Après 12 manches, les couronnes décident ; égalité : 3 manches de mort subite. Puis la tour restante la plus faible ; PV égaux = nul.','摧毁主堡获胜。哨塔值1冠。12回合后冠数多者胜；平局进入3回合突然死亡。仍平则比较剩余最弱塔生命，相同为平局。'],
 rule5:['Range is measured in horizontal and vertical steps. The keep awakens when damaged or a watchtower falls. Hero power once per match. Damage to fixed towers from spells is halved, rounded up.','Reichweite zählt waagerechte und senkrechte Schritte. Hauptburg erwacht bei Schaden oder Turmfall. Heldenkraft einmal pro Duell. Zauberschaden an Türmen halbiert, aufgerundet.','Portée en pas horizontaux et verticaux. Le donjon s’éveille après dégâts ou chute d’une tour. Pouvoir une fois par duel. Dégâts des sorts aux tours divisés par deux, arrondis au supérieur.','射程按横纵格数计算。主堡受伤或哨塔倒塌后激活。英雄技能每局一次。固定塔所受法术伤害减半向上取整。'],
 beginnerRules:['8 rounds, one card per round, no hero powers or advanced deployment.','8 Runden, eine Karte pro Runde, keine Heldenkräfte oder Vorwärtsplatzierung.','8 manches, une carte par manche, sans pouvoirs ni placement avancé.','8回合，每回合1张卡，不使用英雄技能或前沿部署。']
 }
 let lang=0,voice=true,saved=T.decks[0].slice(),region=0,progress={}
 try{lang=languages.indexOf(localStorage.getItem('ff.tactics.language'));if(lang<0)lang=0;voice=localStorage.getItem('ff.tactics.voice')!=='0';const d=JSON.parse(localStorage.getItem('ff.tactics.deck'));if(T.validDeck(d))saved=d;progress=JSON.parse(localStorage.getItem('ff.tactics.progress')||'{}')}catch{}
 const tr=k=>strings[k]?.[lang]??k,name=id=>C[id]?.names[lang]||'—'
 const store=(k,v)=>{try{localStorage.setItem('ff.tactics.'+k,v)}catch{}}
 const speak=k=>{if(!voice)return;try{const api=window.speechSynthesis;if(!api)return;api.cancel();const u=new SpeechSynthesisUtterance(tr(k));u.lang=languages[lang];const voices=api.getVoices();const v=voices.find(v=>v.lang===u.lang)||voices.find(v=>v.lang.split('-')[0]===u.lang.split('-')[0]);if(v)u.voice=v;else if(voices.length)return;api.speak(u)}catch{}}
 const host=document.createElement('div');host.id='ffTacticsHost';host.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#090e18'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>*{box-sizing:border-box}section{font:600 15px system-ui,sans-serif;color:#f5e9d2;background:radial-gradient(ellipse at 50% 20%,#284b47,#121d25 55%,#0b1420);height:100%;max-width:620px;margin:auto;padding:max(8px,env(safe-area-inset-top)) 10px max(8px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;overflow:auto}h1{font:800 clamp(21px,5vw,36px) Georgia,serif;color:#f5d58b;margin:4px 0;text-align:center;text-shadow:0 3px #20150c}h2{font:700 20px Georgia;color:#f5d58b;margin:4px 0}button,select,input{font:600 14px system-ui;color:#f7ecd5;background:linear-gradient(#38535a,#1e333b);border:1px solid #bf9b60;border-radius:10px;min-height:44px;padding:8px;touch-action:manipulation;white-space:normal;box-shadow:0 2px #060e15}button:disabled{opacity:.42}button.on,button.gold{background:linear-gradient(#eac576,#a56932);color:#24190e;border-color:#ffe7a4}button:focus-visible{outline:2px solid #fff}nav,.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}nav>*{flex:1}p{line-height:1.55;margin:5px 0;color:#e3ddcf}small{color:#c7c0ad;font-size:12px}.menu{margin:auto 0;display:grid;gap:10px}.menu button{min-height:52px;font-size:17px}.rack{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.rack button{min-width:0;padding:4px;position:relative;font-size:11px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow-wrap:anywhere}.rack canvas,.rack img{width:100%;height:46px;object-fit:contain;pointer-events:none}.cost{position:absolute;top:3px;left:3px;background:#753ba2;border:1px solid #e8bcff;color:white;border-radius:50%;width:21px;height:21px;line-height:19px;text-align:center}.info{background:#101a24;border:1px solid #536854;border-radius:9px;padding:8px;white-space:pre-wrap;min-height:44px}.board{position:relative;min-height:0;flex:1;display:grid;place-items:center;overflow:hidden}.board canvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:none}.battle{overflow:hidden;gap:5px}.battle .rack{grid-template-columns:repeat(5,minmax(0,1fr))}.battle .rack button{min-height:65px}.battle .rack img,.battle .rack canvas{height:clamp(23px,6dvh,53px)}.battle .info{min-height:34px;padding:4px;font-size:11px;line-height:1.3}.battle nav button{min-width:0;padding:4px;font-size:11px}.meter{height:10px;border-radius:8px;background:#1a1025;border:1px solid #ba8fca;overflow:hidden;flex:1}.meter i{height:100%;display:block;background:linear-gradient(90deg,#9154d0,#f0a2ff)}.map{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.map button{min-height:62px;background:linear-gradient(135deg,#44634e,#182c32);border-color:#bfa16a}.map h2{grid-column:1/-1}.crest{height:160px;width:100%;object-fit:contain}.status{font-size:12px;color:#edce95;text-align:center}input{width:100%;background:#10232a}header{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px}header button,header select{min-height:36px;font-size:12px;padding:3px} .detail{font-size:11px;opacity:.85}</style><section></section>'
 const section=root.querySelector('section')
 document.body.append(host)
 try{if(typeof dlg!=='undefined'&&dlg.open)dlg.close()}catch{}
 window.ffSterActive=true;window.ffLivePlaying=true
 let game=null,local=null,screen='menu',poll=null,closed=false,level=null,selected=0,orders=[],power=null,priority={},targetMode='',firstTarget=null,busy=false,msg='',lastRound=0,lastEvents='',waiting=null,finishedSaved=false,renderEpoch=0
 const el=(tag,txt,parent=section)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a}
 const btn=(k,fn,parent=section,cls='')=>{const b=el('button',tr(k),parent);b.className=cls;b.type='button';b.onclick=fn;return b}
 const close=()=>{closed=true;clearTimeout(poll);window.speechSynthesis?.cancel();host.remove();window.ffSterActive=false;window.ffLivePlaying=false;onExit()}
 const langSelect=p=>{const s=el('select','',p);s.setAttribute('aria-label','Language / Sprache / Langue / 语言');['English','Deutsch','Français','简体中文'].forEach((n,i)=>s.add(new Option(n,i)));s.value=lang;s.onchange=()=>{lang=+s.value;store('language',languages[lang]);window.speechSynthesis?.cancel();rerender()};return s}
 const controls=(battle=false)=>{const h=el('header');el('span',battle?(tr('round')+' '+game.round+(game.round>12?' · '+tr('sudden'):'')):tr('title'),h);langSelect(h);btn('sound',()=>{voice=!voice;store('voice',voice?'1':'0');if(!voice)window.speechSynthesis?.cancel();rerender()},h,voice?'on':'');btn(battle?'exit':'back',battle?quit:screen==='menu'?close:menu,h)}
 const rerender=()=>{if(screen==='battle')paint();else if(screen==='deck')deckEditor(draft);else if(screen==='map')map();else if(screen==='rules')rules();else if(screen==='online')onlineMenu();else menu()}
 function reset(which){screen=which;section.className=which==='battle'?'battle':'';section.replaceChildren();renderEpoch++}
 const colors=[['#496d40','#81a14f','#538e9c'],['#74929b','#dbede8','#4b7599'],['#875840','#b59464','#476c88'],['#31554c','#678f7d','#3f6b72'],['#8e7750','#baa16a','#61827a'],['#4d456b','#776fa4','#496680']]
 function art(c){
  // Reuse original Fablefang portraits when available, never external game assets.
  const old={2:1,3:2,4:3,6:4,8:5,9:6,10:7,11:8,12:9,13:10,14:11,15:12,16:13,17:14,18:15}[c.id]
  if(old&&typeof sterIcon==='function'){const im=new Image();im.src=sterIcon(old);im.alt='';return im}
  const cv=document.createElement('canvas');cv.width=90;cv.height=70;const q=cv.getContext('2d');drawToken(q,c,45,36,26,'#d7ad64');return cv
 }
 function drawToken(q,c,x,y,r,tint){
  q.save();q.translate(x,y)
  const hue=(c.id*47)%360
  q.fillStyle='#10192299';q.beginPath();q.ellipse(0,r*.64,r*.8,r*.32,0,0,Math.PI*2);q.fill()
  if(c.type==='spell'){
   q.fillStyle='hsl('+hue+',65%,55%)';q.strokeStyle='#ffebba';q.lineWidth=2;q.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,b=i%2?r*.38:r;const x=Math.cos(a)*b,y=Math.sin(a)*b;i?q.lineTo(x,y):q.moveTo(x,y)}q.closePath();q.fill();q.stroke()
  }else if(c.type==='building'||c.type==='tower'){
   q.fillStyle='#4b4d48';q.fillRect(-r*.73,-r*.15,r*1.46,r*.85);q.fillStyle='#9e9980';q.fillRect(-r*.65,-r*.85,r*1.3,r*1.25)
   for(let i=0;i<3;i++){q.fillStyle='#d5ccab';q.fillRect(-r*.72+i*r*.53,-r,r*.38,r*.36)}
   q.fillStyle='#25262a';q.fillRect(-r*.15,-r*.15,r*.3,r*.56);q.fillStyle=tint;q.fillRect(-r*.65,-r*.8,r*1.3,r*.18)
   if(c.king){q.fillStyle='#efd078';q.beginPath();q.moveTo(-r*.55,-r);q.lineTo(-r*.45,-r*1.35);q.lineTo(0,-r*1.06);q.lineTo(r*.45,-r*1.35);q.lineTo(r*.55,-r);q.fill()}
  }else{
   if(c.air){q.fillStyle='hsl('+hue+',55%,62%)';q.beginPath();q.moveTo(0,-r*.1);q.lineTo(-r*1.15,-r*.8);q.lineTo(-r*.8,r*.4);q.lineTo(0,r*.15);q.lineTo(r*.8,r*.4);q.lineTo(r*1.15,-r*.8);q.closePath();q.fill()}
   q.fillStyle='hsl('+hue+',36%,35%)';q.beginPath();q.ellipse(0,0,r*.67,r*.76,0,0,Math.PI*2);q.fill()
   q.fillStyle='#d9c6a5';q.beginPath();q.arc(0,-r*.48,r*.46,0,Math.PI*2);q.fill()
   q.fillStyle=tint;q.fillRect(-r*.45,r*.05,r*.9,r*.38);q.fillStyle='#1b2931';q.fillRect(-r*.24,-r*.55,r*.18,r*.11);q.fillRect(r*.06,-r*.55,r*.18,r*.11)
   q.strokeStyle='#d9d9cf';q.lineWidth=3;q.beginPath();q.moveTo(r*.55,r*.45);q.lineTo(r*.9,-r*.6);q.stroke()
  }q.restore()
 }
 function describe(c){
  if(c.type==='spell')return (c.effect==='damage'?tr('damageSpell')+' '+c.value:tr(c.effect)+(c.effect==='heal'?' +'+c.value:''))+' · '+({square2:'2×2',square3:'3×3',plus:'＋',single:'1',line4:'1×4'}[c.shape])
  const target={G:'ground',A:'all',T:'structures',L:'air'}[c.target]
  return [tr('hp')+' '+c.hp,tr('damage')+' '+c.dmg,tr('range')+' '+c.range,tr('speed')+' '+c.speed,tr(target),c.air?tr('air'):'',c.splash?tr('splash'):'',c.life?tr('life')+' '+c.life:'',c.hero?tr(c.hero):''].filter(Boolean).join(' · ')
 }
 function tile(c,parent,fn,on=false,disabled=false){const b=btn(name(c.id),fn,parent,on?'on':'');b.prepend(art(c));const n=el('b',String(c.cost),b);n.className='cost';b.disabled=disabled;b.title=describe(c);return b}
 function menu(){reset('menu');controls();el('h1',tr('title'));const cv=el('canvas');cv.width=450;cv.height=190;cv.className='crest';const q=cv.getContext('2d');q.fillStyle='#263e42';q.fillRect(0,0,450,190);q.fillStyle='#c7a364';q.font='bold 88px Georgia';q.textAlign='center';q.fillText('✦',225,108);drawToken(q,{id:0,type:'tower',king:true},105,106,43,'#5ea9ba');drawToken(q,{id:0,type:'tower',king:true},345,106,43,'#b85c50');const m=el('div');m.className='menu';btn('campaign',map,m,'gold');btn('offline',()=>start(false),m);btn('online',()=>client?onlineMenu():loginAndClose() ,m);btn('deck',()=>deckEditor(saved.slice()),m);btn('beginner',()=>start(true),m);btn('rules',rules,m)}
 function loginAndClose(){closed=true;clearTimeout(poll);host.remove();window.ffSterActive=false;window.ffLivePlaying=false;login()}
 function rules(){reset('rules');controls();el('h1',tr('rules'));for(const k of ['rule1','rule2','rule3','rule4','rule5','beginnerRules'])el('p',tr(k));btn('back',menu)}
 let draft=[]
 function deckEditor(d){draft=d;reset('deck');controls();el('h1',tr('deck'));el('p',tr('choose8')+' '+draft.length+'/8');const nav=el('nav');T.decks.forEach((v,i)=>btn(tr('preset')+' '+(i+1),()=>deckEditor(v.slice()),nav));const detail=el('div','');detail.className='info';const grid=el('div');grid.className='rack';for(const c of C.slice(1)){tile(c,grid,()=>{detail.textContent=name(c.id)+' · '+describe(c);const i=draft.indexOf(c.id);if(i>=0)draft.splice(i,1);else if(draft.length<8&&(!c.hero||!draft.some(id=>C[id].hero)))draft.push(c.id);deckEditor(draft);section.querySelector('.info').textContent=name(c.id)+' · '+describe(c)},draft.includes(c.id))}
 const b=btn('save',()=>{saved=draft.slice();store('deck',JSON.stringify(saved));menu()},section,'gold');b.disabled=!T.validDeck(draft)
 }
 function map(){reset('map');controls();el('h1',tr('campaign'));const grid=el('div');grid.className='map';for(let r=0;r<6;r++){el('h2',T.regions[r][lang],grid);for(let n=0;n<6;n++){const i=r*6+n,unlocked=i===0||progress[i-1]>0;const b=btn(tr('chapter')+' '+(i+1)+(progress[i]?' · ★'.repeat(progress[i]):''),()=>{region=r;start(false,i)},grid);b.disabled=!unlocked}for(let n=0;n<2;n++){const i=36+r*2+n,unlocked=Array.from({length:3},(_,k)=>progress[r*6+n*3+k]||0).reduce((a,b)=>a+b,0)>=5;const b=btn(tr('vault')+' '+(r*2+n+1)+(progress[i]?' · ★'.repeat(progress[i]):''),()=>{region=r;start(false,i)},grid);b.disabled=!unlocked}}}
 function chooseArena(parent){const label=el('label',tr('region'),parent);const sel=el('select','',label);T.regions.forEach((v,i)=>sel.add(new Option(v[lang],i)));sel.value=region;sel.onchange=()=>region=+sel.value}
 function onlineMenu(){reset('online');controls();el('h1',tr('online'));chooseArena(section);btn('find',()=>join({}),section,'gold');btn('room',()=>join({create:true}));const f=el('input');f.placeholder=tr('code');f.maxLength=10;btn('join',()=>join({room:f.value.trim().toUpperCase()}));if(waiting){el('p',tr('waiting'));if(waiting.room)el('p',tr('code')+': '+waiting.room);btn('exit',async()=>{try{await client.request('queue','DELETE');waiting=null;menu()}catch{msg=tr('connection');onlineMenu()}})}if(msg)el('p',msg)}
 async function join(data){if(busy)return;busy=true;try{const current=await client.request('duel');if(current.liveVersion===4&&(current.state==='playing'||current.state==='waiting'))receive(current);else if(current.state==='playing'||current.state==='waiting'){msg=tr('order');onlineMenu()}else receive(await client.request('queue','POST',{live:true,liveVersion:4,deck:saved,arena:region,...data}))}catch(e){msg=tr(e.message)||tr('connection');onlineMenu()}finally{busy=false}}
 function receive(g){if(closed)return;if(game&&game.match===g.match&&(g.round<game.round||(g.round===game.round&&game.submitted[game.side]&&!g.submitted?.[game.side]&&g.state!=='finished'))) {schedule();return}if(g.liveVersion!==4){msg=tr('connection');onlineMenu();return}if(g.state==='waiting'){waiting=g;onlineMenu();schedule();return}if(g.state==='playing'||g.state==='finished'){waiting=null;local=null;level=null;setGame(g);schedule()}}
 function schedule(){clearTimeout(poll);if(!client||closed||game?.state==='finished')return;poll=setTimeout(async()=>{if(busy){schedule();return}try{receive(await client.request('duel'))}catch{msg=tr('connection');if(screen==='battle')paint();else onlineMenu();schedule()}},1400)}
 function start(beginner=false,chapter=null){level=chapter;const opponent=chapter===null?T.decks[(region+1)%6]:T.chapterDeck(chapter);local=T.make(saved,opponent,region,Date.now()>>>0,beginner);finishedSaved=false;game=null;lastEvents='';lastRound=0;setGame(T.view(local,0));speak('round')}
 function setGame(g){const fresh=!game||g.round!==game.round;if(fresh){selected=0;orders=[];power=null;priority={};targetMode='';firstTarget=null;msg='';lastRound=g.round;if(game)speak(g.events.some(e=>e.tower)?'castleDown':'round')}game=g;region=g.region;const signature=(g.match||'local')+':'+g.round+':'+g.state+':'+g.events.length;if(signature!==lastEvents){lastEvents=signature;if(g.state==='finished'){speak(g.winner===null?'draw':g.winner===g.side?'win':'lose');if(local&&level!==null&&!finishedSaved&&g.winner===g.side){const points=Math.min(3,1+g.crowns[g.side]+(g.reason==='king'?1:0));progress[level]=Math.max(progress[level]||0,points);store('progress',JSON.stringify(progress));finishedSaved=true}}}paint()}
 function quit(){if(!game||local||game.state==='finished'){game=null;local=null;level=null;menu();return}if(!confirm(tr('resign')))return;client.request('queue','DELETE').then(()=>{game=null;menu()}).catch(()=>{msg=tr('connection');paint()})}
 const pos=(u,s)=>s===0?{x:u.x,y:10-u.y}:{x:6-u.x,y:u.y}
 function drawBoard(cv){
  const q=cv.getContext('2d'),s=game.side,palette=colors[game.region],S=80,WW=560,HH=880
  q.clearRect(0,0,WW,HH);q.fillStyle=palette[0];q.fillRect(0,0,WW,HH)
  // Subtle natural texture, no permanent coordinate grid.
  for(let i=0;i<510;i++){const x=(i*127+11)%560,y=(i*193+37)%880;q.fillStyle=i%3?'#ffffff0d':'#08181018';q.beginPath();q.ellipse(x,y,8+i%9,3+i%5,(i%7)*.4,0,Math.PI*2);q.fill()}
  for(const x of [1,5]){q.fillStyle=palette[1];q.fillRect(x*S+13,0,54,HH);q.fillStyle='#ffffff0b';q.fillRect(x*S+13,0,54,HH)}
  q.fillStyle='#142e37';q.fillRect(0,5*S-6,WW,S+12);q.fillStyle=palette[2];q.fillRect(0,5*S,WW,S)
  for(let i=0;i<28;i++){q.strokeStyle='#d6f5f230';q.lineWidth=2;q.beginPath();const x=(i*71)%WW,y=5*S+8+(i*17)%64;q.moveTo(x,y);q.quadraticCurveTo(x+10,y-4,x+23,y);q.stroke()}
  for(const x of [1,5]){q.fillStyle='#382a23';q.fillRect(x*S+6,5*S-9,68,S+18);for(let y=5*S-6;y<6*S+8;y+=11){q.fillStyle=(y%3===0?'#b18b5d':'#997347');q.fillRect(x*S+10,y,60,8)}q.fillStyle='#ccac79';q.fillRect(x*S+7,5*S-8,5,S+16);q.fillRect(x*S+68,5*S-8,5,S+16)}
  q.fillStyle='#091a2820';q.fillRect(0,0,WW,5*S);q.fillStyle='#3f1c1c18';q.fillRect(0,0,WW,5*S);q.fillStyle='#183f5d18';q.fillRect(0,6*S,WW,5*S)
  if(selected&&C[selected]?.type!=='spell')for(let y=0;y<11;y++)for(let x=0;x<7;x++){
   const world=s===0?{x,y:10-y}:{x:6-x,y},p={x,y};if(T.placement(game,s,world)){q.fillStyle='#d9ffac28';q.fillRect(p.x*S+4,p.y*S+4,S-8,S-8)}
  }
  for(const a of orders){const p=pos(a,s),c=C[a.id];q.fillStyle='#edcf7255';q.strokeStyle='#ffe1a3';q.lineWidth=3;q.fillRect(p.x*S+4,p.y*S+4,S-8,S-8);q.strokeRect(p.x*S+4,p.y*S+4,S-8,S-8);drawToken(q,c,p.x*S+40,p.y*S+40,26,'#e5bf74')}
  for(const u of game.units.slice().sort((a,b)=>pos(a,s).y-pos(b,s).y||Number(a.air)-Number(b.air))){
   const p=pos(u,s),x=p.x*S+40+(u.air?9:0),y=p.y*S+40-(u.air?10:0),tint=u.side===s?'#70c7da':'#e8846f'
   const c=u.id?C[u.id]:{id:0,type:'tower',king:u.king}
   q.fillStyle=tint+'44';q.beginPath();q.ellipse(x,y+20,29,18,0,0,Math.PI*2);q.fill()
   drawToken(q,c,x,y,u.type==='tower'?33:26,tint)
   q.fillStyle='#17212b';q.fillRect(x-25,y+27,50,8);q.fillStyle=tint;q.fillRect(x-24,y+28,48*u.hp/u.max,6);q.fillStyle='#fff7e2';q.font='bold 14px system-ui';q.textAlign='center';q.fillText(String(u.hp),x,y+24)
   if(u.freeze||u.root){q.strokeStyle='#c7f5ff';q.lineWidth=3;q.beginPath();q.arc(x,y,30,0,Math.PI*2);q.stroke()}
   if(u.king&&!u.awake){q.fillStyle='#202e36';q.font='bold 20px Georgia';q.fillText('Z',x+20,y-25)}
  }
 }
 function chooseCell(cv,e){
  if(game.state!=='playing'||game.submitted[game.side]||busy)return
  const r=cv.getBoundingClientRect(),scale=Math.min(r.width/560,r.height/880),ox=(r.width-560*scale)/2,oy=(r.height-880*scale)/2
  const px=Math.floor((e.clientX-r.left-ox)/(80*scale)),py=Math.floor((e.clientY-r.top-oy)/(80*scale))
  if(px<0||px>6||py<0||py>10)return
  const s=game.side,p=s===0?{x:px,y:10-py}:{x:6-px,y:py},u=game.units.find(v=>v.x===p.x&&v.y===p.y)
  if(targetMode==='target'){
   if(!firstTarget&&u?.side===s){firstTarget=u.uid;msg=tr('targetPrompt')}
   else if(firstTarget&&u&&u.side!==s){priority[firstTarget]=u.uid;targetMode='';firstTarget=null;msg=''}
  }else if(targetMode==='hero'){
   if(u?.side===s&&C[u.id]?.hero){const h=C[u.id].hero;if(['blink','palisade'].includes(h)){firstTarget=u.uid;targetMode='destination'}else{power={uid:u.uid};targetMode='';msg=''}}
   else msg=tr('powerError')
  }else if(targetMode==='destination'){power={uid:firstTarget,...p};targetMode='';firstTarget=null;msg=''}
  else if(selected){
   const c=C[selected],existing=orders.findIndex(a=>a.id===selected),nextOrders=orders.filter(a=>a.id!==selected)
   if(nextOrders.length>=(game.beginner?1:2))msg=tr('order')
   else if(c.type!=='spell'&&!T.placement(game,s,p))msg=tr('placement')
   else if(nextOrders.reduce((v,a)=>v+C[a.id].cost,0)+c.cost>game.players[s].mana)msg=tr('manaError')
   else{orders=[...nextOrders,{id:selected,...p}];selected=0;msg=''}
  }else if(u&&C[u.id])msg=name(u.id)+' · '+describe(C[u.id])
  paint()
 }
 function paint(){
  if(!game)return;reset('battle');controls(true)
  const score=el('div',game.crowns[game.side]+'  ◈  '+game.crowns[1-game.side]+'   ·   '+T.regions[game.region][lang]);score.className='status'
  const board=el('div');board.className='board';const cv=el('canvas','',board);cv.width=560;cv.height=880;cv.setAttribute('aria-label',tr('region'));cv.onclick=e=>chooseCell(cv,e);drawBoard(cv)
  const info=el('div',msg||(selected?name(selected)+' · '+describe(C[selected]):game.submitted[game.side]?tr('waiting'):tr('select')));info.className='info';info.setAttribute('role','status')
  if(game.state==='finished'){
   el('h2',tr(game.winner===null?'draw':game.winner===game.side?'win':'lose'));btn('back',()=>{game=null;if(level!==null){local=null;level=null;map()}else{local=null;menu()}},section,'gold');return
  }
  const p=game.players[game.side],row=el('div');row.className='row';el('span',tr('mana')+' '+Math.max(0,p.mana-orders.reduce((v,a)=>v+C[a.id].cost,0))+'/10',row);const meter=el('div','',row);meter.className='meter';const bar=el('i','',meter);bar.style.width=(p.mana*10)+'%';if(!local&&game.until)el('small',Math.max(0,Math.ceil((game.until-Date.now())/1000))+'s',row)
  const rack=el('div');rack.className='rack';for(const id of p.hand)tile(C[id],rack,()=>{selected=id;targetMode='';msg='';paint()},selected===id||orders.some(a=>a.id===id),game.submitted[game.side]||busy)
  const ahead=tile(C[p.next],rack,()=>{},false,true);el('small',tr('next'),ahead)
  const nav=el('nav');btn('clear',()=>{orders=[];power=null;priority={};selected=0;msg='';paint()},nav).disabled=game.submitted[game.side]||busy
  btn('power',()=>{targetMode='hero';selected=0;msg=tr('choosePower');paint()},nav,power?'on':'').disabled=p.heroUsed||game.beginner||game.submitted[game.side]||busy
  btn('priority',()=>{targetMode='target';firstTarget=null;selected=0;msg=tr('targetPrompt');paint()},nav).disabled=game.submitted[game.side]||busy
  const commit=btn(orders.length||power?'commit':'pass',commitOrder,section,'gold');commit.disabled=game.submitted[game.side]||busy
 }
 async function commitOrder(){if(busy||game.submitted[game.side])return;const o={round:game.round,cards:orders.slice(),...(power?{power}:{}),priority}
  busy=true
  try{
   if(local){const err=T.validate(local,0,o);if(err)throw Error(err);T.resolve(local,[o,T.bot(local,1)]);setGame(T.view(local,0))}
   else{const r=await client.request('move','POST',{...o,match:game.match});setGame(r);schedule()}
  }catch(e){msg=tr(e.message==='mana'?'manaError':e.message==='power'?'powerError':strings[e.message]?e.message:'connection')}
  finally{busy=false;paint()}
 }
 if(initial)receive(initial);else menu()
}
