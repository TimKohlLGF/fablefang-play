// The same interface consumes a public server view or a local engine view.
function ffTactics(client=null,initial=null,onExit=()=>{},login=()=>{},entry=null){
 if(document.getElementById('ffTacticsHost'))return
 const T=Tactics,C=T.roster
 const languages=['en-US','de-DE','fr-FR','zh-CN']
 const strings={
 gallery:['Hero gallery','Heldengalerie','Galerie des héros','英雄展厅'],
 rotateModel:['Drag to rotate','Zum Drehen ziehen','Glisser pour pivoter','拖动旋转'],
 
 points:['Points','Punkte','Points','积分'],
 byCard:['Card statistics','Kartenstatistik','Statistiques des cartes','卡牌统计'],
 pointsRule:['10 points per missing enemy tower HP, 100 per crown and 300 for the keep. Points measure damage. Crowns and the keep decide the match. The free scout can attack without a card play.','10 Punkte pro fehlendem gegnerischen Turm-LP, 100 pro Krone und 300 für die Burg. Kronen und Burg entscheiden. Der kostenlose Späher greift ohne Karteneinsatz an.','10 points par PV manquant aux tours adverses, 100 par couronne et 300 pour le donjon. Les couronnes et le donjon décident du match. L’éclaireur gratuit attaque sans jouer de carte.','敌方塔每损失一点生命得10分，每顶皇冠100分，主堡300分。胜负由皇冠和主堡决定。初始侦察兵无需出牌即可攻击。'],
 slots:['Deck','Deck','Deck','卡组'],
 daily:['Daily mirror duel','Tägliches Spiegelduell','Défi miroir du jour','每日镜像挑战'],
 dailyRule:['Same eight cards for both teams. A new matchup every day at 00:00 UTC. Your saved deck stays unchanged.','Beide Seiten haben die gleichen acht Karten. Täglich um 00:00 UTC wechselt das Deck. Dein Deck bleibt unverändert.','Les deux équipes ont les mêmes huit cartes. Nouveau deck chaque jour à 00 h UTC. Votre deck reste intact.','双方使用相同的八张卡。每天协调世界时零点更新，不影响已保存的卡组。'],

 riverOpen:['Both sides start with Voss on the field. This scout costs no aether and is separate from the eight cards in your deck.','Beide Seiten beginnen mit Voss. Dieser Späher kostet keinen Äther und zählt nicht zu deinen acht Deckkarten.','Les deux camps commencent avec Voss. Cet éclaireur gratuit ne compte pas parmi les huit cartes du deck.','双方开局各有一个免费的沃斯，不占用八张卡牌的名额。'],
 riverNext:['Next level','Nächstes Level','Niveau suivant','下一关'],
 levels:['Levels','Level','Niveaux','关卡'],
 riverStars:['Win for one star. Each surviving side tower adds one more.','Ein Sieg bringt einen Stern. Jeder erhaltene Seitenturm bringt einen weiteren.','Une victoire rapporte une étoile, plus une par tour latérale survivante.','获胜获得一星，每保留一座侧塔再得一星。'],
 riverRule:['Use eight different cards and at most one hero. Choose one of four cards in your hand. Destroy the keep to win immediately. Otherwise crowns decide, then the weakest surviving tower. A hero power can be used once per match.','Acht verschiedene Karten, höchstens ein Held. Vier Handkarten, einzeln spielbar. Die Zerstörung der Burg gewinnt sofort. Sonst entscheiden Kronen, dann der schwächste verbliebene Turm. Eine Heldenkraft pro Partie.','Huit cartes différentes, un héros maximum. Jouez une carte à la fois parmi les quatre en main. Détruisez le donjon pour gagner. Sinon les couronnes puis la tour restante la plus faible départagent les joueurs. Un pouvoir par partie.','八张不同卡牌，最多一位英雄。每次从四张手牌中打出一张。摧毁主堡立即获胜，否则比较皇冠数，再比较剩余最弱塔的生命值。每局可用一次英雄技能。'],
 title:['Fablefang: Realm Tactics','Fablefang: Reichstaktik','Fablefang : Tactique des royaumes','寓言之牙：王国战术'],
 offline:['Training','Training','Entraînement','训练'],online:['Online duel','Online-Duell','Duel en ligne','在线对决'],campaign:['World map','Weltkarte','Carte du monde','世界地图'],deck:['Build deck','Deck erstellen','Créer un deck','组建卡组'],rules:['Rules','Regeln','Règles','规则'],classic:['Classic game','Klassisches Spiel','Jeu classique','经典玩法'],beginner:['Beginner','Einsteiger','Débutant','新手'],back:['Back','Zurück','Retour','返回'],exit:['Exit','Verlassen','Quitter','退出'],sound:['Voice','Stimme','Voix','语音'],round:['Round','Runde','Manche','回合'],mana:['Aether','Äther','Éther','以太'],next:['Next','Nächste','Suivante','下一张'],commit:['Lock choices','Auswahl bestätigen','Valider les choix','锁定选择'],pass:['Pass','Passen','Passer','跳过'],clear:['Clear choices','Auswahl löschen','Effacer les choix','清除选择'],cancelPlacement:['Cancel','Abbrechen','Annuler','取消'],select:['Select a card, then tap the arena.','Karte wählen, dann Arena antippen.','Choisis une carte puis touche l’arène.','选择卡牌，再点击竞技场。'],waiting:['Waiting for opponent','Warte auf Gegner','En attente de l’adversaire','等待对手'],win:['Victory!','Sieg!','Victoire !','胜利！'],lose:['Defeat','Niederlage','Défaite','失败'],draw:['Draw','Unentschieden','Égalité','平局'],power:['Hero power','Heldenkraft','Pouvoir héroïque','英雄技能'],priority:['Target priority','Zielpriorität','Priorité de cible','目标优先'],fallback:['Fallback','Ausweichfeld','Case de secours','备用位置'],fallbackPrompt:['Tap an adjacent empty deployment tile.','Tippe ein benachbartes freies Feld an.','Touche une case de placement adjacente libre.','点击相邻的合法空位。'],sunward:['Sunward','Sonnenwacht','Garde solaire','日耀王国'],duskward:['Duskward','Dämmerwacht','Garde du crépuscule','暮影王国'],targetPrompt:['Tap your unit, then an enemy.','Tippe deine Einheit, dann einen Gegner an.','Touche ton unité puis un ennemi.','点击己方单位，再点击敌方单位。'],used:['Used','Verbraucht','Utilisé','已使用'],hp:['HP','LP','PV','生命'],damage:['DMG','SCH','DÉG','伤害'],range:['Range','Reichweite','Portée','射程'],speed:['Speed','Tempo','Vitesse','速度'],troop:['Troop','Truppe','Troupe','部队'],building:['Building','Gebäude','Bâtiment','建筑'],spell:['Spell','Zauber','Sort','法术'],hero:['Hero','Held','Héros','英雄'],air:['Air','Luft','Air','空中'],ground:['Ground','Boden','Sol','地面'],all:['Ground + air','Boden + Luft','Sol + air','地面及空中'],structures:['Structures','Bauwerke','Structures','建筑目标'],splash:['Area damage','Flächenschaden','Dégâts de zone','范围伤害'],life:['Rounds active','Aktive Runden','Manches actives','持续回合'],
 choose8:['Choose 8 unique cards, max. 1 hero.','Wähle 8 verschiedene Karten, max. 1 Held.','Choisis 8 cartes distinctes, max. 1 héros.','选择8张不同的卡牌，最多1名英雄。'],save:['Save deck','Deck speichern','Enregistrer le deck','保存卡组'],preset:['Preset','Vorlage','Modèle','预设'],lock:['Locked','Gesperrt','Verrouillé','未解锁'],chapter:['Chapter','Kapitel','Chapitre','章节'],vault:['Vault','Gewölbe','Crypte','秘境'],region:['Arena','Arena','Arène','竞技场'],rematch:['Play again','Erneut spielen','Rejouer','再玩一次'],find:['Find opponent','Gegner suchen','Trouver un adversaire','寻找对手'],room:['Private room','Privater Raum','Salon privé','私人房间'],join:['Join','Beitreten','Rejoindre','加入'],code:['Room code','Raumcode','Code du salon','房间代码'],login:['Sign in to play online','Für Online-Spiel anmelden','Connecte-toi pour jouer en ligne','登录后在线游玩'],connection:['Connection interrupted. Retry.','Verbindung unterbrochen. Erneut versuchen.','Connexion interrompue. Réessaie.','连接中断，请重试。'],resign:['Leave the duel? This counts as a loss.','Duell verlassen? Das zählt als Niederlage.','Quitter le duel ? Cela compte comme une défaite.','退出对决？这将算作失败。'],sudden:['Sudden death','Entscheidungsrunden','Mort subite','突然死亡'],planned:['Planned','Geplant','Prévu','已计划'],order:['Choice expired or already locked.','Auswahl abgelaufen oder bestätigt.','Choix expiré ou déjà validé.','选择已过期或已锁定。'],card:['Select an available card.','Wähle eine verfügbare Karte.','Choisis une carte disponible.','请选择可用卡牌。'],placement:['Choose an empty legal tile.','Wähle ein freies gültiges Feld.','Choisis une case libre autorisée.','请选择合法的空位。'],target:['Choose a valid target.','Wähle ein gültiges Ziel.','Choisis une cible valide.','请选择有效目标。'],powerError:['Hero power unavailable.','Heldenkraft nicht verfügbar.','Pouvoir indisponible.','英雄技能不可用。'],manaError:['Not enough aether.','Nicht genug Äther.','Pas assez d’éther.','以太不足。'],castleDown:['A tower has fallen!','Ein Turm ist gefallen!','Une tour est tombée !','一座塔倒塌了！'],locked:['Choices locked','Auswahl bestätigt','Choix validés','选择已锁定'],choosePower:['Choose the hero, then a destination if needed.','Wähle den Helden und ggf. ein Ziel.','Choisis le héros puis une destination si nécessaire.','选择英雄，必要时再选择目的地。'],
 damageSpell:['Damage','Schaden','Dégâts','伤害'],freeze:['No movement or attack for 1 round','1 Runde weder Bewegung noch Angriff','Ni mouvement ni attaque pendant 1 manche','1回合无法移动或攻击'],push:['Push enemies 2 tiles away','Gegner 2 Felder wegstoßen','Repousse les ennemis de 2 cases','将敌人推开2格'],buff:['Allied troops +2 damage, +1 speed','Eigene Truppen +2 Schaden, +1 Tempo','Troupes alliées +2 dégâts, +1 vitesse','友军伤害+2，速度+1'],heal:['Heal allied troops','Eigene Truppen heilen','Soigne les troupes alliées','治疗友方部队'],root:['No movement for 2 rounds','2 Runden keine Bewegung','Pas de mouvement pendant 2 manches','2回合无法移动'],copy:['Copy an allied non-hero with 1 HP','Kopiere einen eigenen Nichthelden mit 1 LP','Copie un allié non héros avec 1 PV','复制一个1生命值的非英雄友军'],rally:['Adjacent allies +2 damage','Angrenzende Verbündete +2 Schaden','Alliés adjacents +2 dégâts','相邻友军伤害+2'],blink:['Teleport up to 4 tiles','Bis zu 4 Felder teleportieren','Téléporte jusqu’à 4 cases','传送最多4格'],repel:['Push adjacent enemies back 2 tiles','Angrenzende Gegner 2 Felder zurückstoßen','Repousse les ennemis adjacents de 2 cases','击退相邻敌人2格'],palisade:['Free adjacent palisade; nearby buildings do not expire','Gratis angrenzende Palisade; benachbarte Gebäude verfallen nicht','Palissade adjacente gratuite ; les bâtiments adjacents ne s’expirent pas','免费相邻木栅栏；相邻建筑不衰减'],silence:['Nearby enemies cannot attack; takes half spell damage','Gegner in der Nähe greifen nicht an; halber Zauberschaden','Ennemis proches ne peuvent attaquer ; dégâts des sorts réduits de moitié','近处敌人无法攻击；受到法术伤害减半'],wander:['Cross rivers; jump to a random safe tile, no attack','Flüsse überqueren; Sprung auf sicheres Zufallsfeld, kein Angriff','Traverse les rivières ; saut vers une case sûre aléatoire, sans attaque','可渡河；随机跳至安全格，本回合不攻击'],
 rule1:['Choose 8 cards. Your hand has 4 and you see the next card. Start with 5 aether, gain 2 each round, then 3 from round 10. Maximum 10.','8 Karten wählen. 4 auf der Hand, nächste sichtbar. Start mit 5 Äther, +2 pro Runde, ab Runde 10 +3. Maximal 10.','Choisis 8 cartes. Main de 4, prochaine visible. Départ 5 éther, +2 par manche, +3 dès la 10e. Maximum 10.','选8张卡，手牌4张，下一张可见。初始5以太，每回合+2，第10回合起+3，上限10。'],
 rule2:['Secretly plan up to two cards, then lock. Spells resolve together, then deployment, alternating movement, simultaneous attacks. New troops may attack but not move.','Plane geheim bis zu zwei Karten, dann bestätige. Zauber gleichzeitig, danach Platzierung, abwechselnde Bewegung, gleichzeitige Angriffe. Neue Truppen greifen an, bewegen sich nicht.','Planifie secrètement deux cartes au plus, puis valide. Sorts ensemble, placement, mouvement alterné, attaques simultanées. Les nouvelles troupes attaquent sans bouger.','秘密选择最多两张卡并锁定。法术同时结算，然后部署、交替移动、同步攻击。新部队能攻击但不能移动。'],
 rule3:['Deploy on your empty territory; after a side tower falls, deploy two rows beyond the river on that flank. Spells can target anywhere. Ground troops use the two bridges.','Platziere auf freien eigenen Feldern; nach Turmfall zwei Reihen jenseits des Flusses auf der Flanke. Zauber überall. Bodentruppen nutzen zwei Brücken.','Place sur ton territoire libre ; après la chute d’une tour latérale, deux rangées au-delà de la rivière sur ce flanc. Sorts partout. Sol : deux ponts.','在己方空位部署；侧塔倒塌后可在该侧河对岸两排部署。法术全场可用。地面部队走两座桥。'],
 rule4:['Destroy the central keep to win. Watchtowers give 1 crown. After 12 rounds, most crowns win; ties enter 3 sudden-death rounds. If still tied, the weakest surviving tower decides; identical HP is a draw.','Zerstöre die Hauptburg. Wachtürme geben 1 Krone. Nach 12 Runden zählen Kronen; bei Gleichstand 3 Entscheidungsrunden. Danach entscheidet der schwächste übrige Turm; gleiche LP = unentschieden.','Détruis le donjon central. Tours de guet : 1 couronne. Après 12 manches, les couronnes décident ; égalité : 3 manches de mort subite. Puis la tour restante la plus faible ; PV égaux = nul.','摧毁主堡获胜。哨塔值1冠。12回合后冠数多者胜；平局进入3回合突然死亡。仍平则比较剩余最弱塔生命，相同为平局。'],
 rule5:['Range is measured in horizontal and vertical steps. The keep awakens when damaged or a watchtower falls. Hero power once per match. Damage to fixed towers from spells is halved, rounded up.','Reichweite zählt waagerechte und senkrechte Schritte. Hauptburg erwacht bei Schaden oder Turmfall. Heldenkraft einmal pro Duell. Zauberschaden an Türmen halbiert, aufgerundet.','Portée en pas horizontaux et verticaux. Le donjon s’éveille après dégâts ou chute d’une tour. Pouvoir une fois par duel. Dégâts des sorts aux tours divisés par deux, arrondis au supérieur.','射程按横纵格数计算。主堡受伤或哨塔倒塌后激活。英雄技能每局一次。固定塔所受法术伤害减半向上取整。'],
 beginnerRules:['8 rounds, one card per round, no hero powers or advanced deployment.','8 Runden, eine Karte pro Runde, keine Heldenkräfte oder Vorwärtsplatzierung.','8 manches, une carte par manche, sans pouvoirs ni placement avancé.','8回合，每回合1张卡，不使用英雄技能或前沿部署。']
 }
 Object.assign(strings,TacticsExtraStrings,{
  rushFreeze:['Freeze for 2 seconds','2 Sekunden einfrieren','Gel pendant 2 secondes','冻结2秒'],
  rushRoot:['Root for 4 seconds','4 Sekunden verwurzeln','Immobilisation pendant 4 secondes','定身4秒'],
  readySoon:['Next aether','Nächster Äther','Prochain éther','下次以太'],
  aimHero:['Choose a glowing destination','Leuchtendes Ziel wählen','Choisissez une destination lumineuse','选择发光的目的地'],
  watchRush:['Watch replay','Wiederholung ansehen','Revoir la partie','观看回放'],
  replayRush:['Replay','Wiederholung','Rediffusion','回放'],
  playedRush:['Cards played','Gespielte Karten','Cartes jouées','已用卡牌'],
  damageRush:['Tower damage','Turmschaden','Dégâts aux tours','对塔伤害'],
  strikeRush:['Strikes','Angriffe','Attaques','攻击次数'],
  finalRush:['Final seconds','Endspurt','Dernières secondes','最后冲刺']
 });
 let lang=0,voice=true,sound=true,saved=T.decks[0].slice(),region=0,progress={}
 try{lang=languages.indexOf(window.ffTacticsLanguage||localStorage.getItem('ff.tactics.language'));if(lang<0)lang=0;const prefs=window.ffTacticsSavedState||{};voice=(prefs.voice??localStorage.getItem('ff.tactics.voice'))!=='0';sound=(prefs.sound??localStorage.getItem('ff.tactics.sound'))!=='0';const d=JSON.parse(prefs.deck??localStorage.getItem('ff.tactics.deck')??'null');if(T.validDeck(d))saved=d;const raw=JSON.parse(prefs.progress??localStorage.getItem('ff.tactics.progress')??'{}');if(raw&&typeof raw==='object')for(const [k,v] of Object.entries(raw))if(/^([0-9]|[1-3][0-9]|4[0-7])$/.test(k)&&Number.isInteger(v)&&v>=1&&v<=3)progress[k]=v}catch{}
 const tr=k=>strings[k]?.[lang]??k,name=id=>C[id]?.names[lang]||'—'
 const store=(k,v)=>{try{localStorage.setItem('ff.tactics.'+k,v)}catch{};if(['voice','sound','deck','progress'].includes(k)){if(window.ffTacticsSavedState)window.ffTacticsSavedState[k]=v;nativeMessage('tacticsState',{key:k,value:v})}}
 const nativeMessage=(type,data)=>{try{window.ReactNativeWebView?.postMessage(JSON.stringify({type,data}))}catch{}}
 const stopVoice=()=>{window.speechSynthesis?.cancel();nativeMessage('tacticsSpeechStop',null)}
 const speakText=text=>{if(!voice||!text)return;stopVoice();if(window.ffTacticsNativeVoice){nativeMessage('tacticsSpeech',{language:languages[lang],text:text.slice(0,1000)});return}try{const api=window.speechSynthesis;if(!api){voiceMessage();return}const u=new SpeechSynthesisUtterance(text);u.lang=languages[lang];const voices=api.getVoices();const v=voices.find(v=>v.lang===u.lang)||voices.find(v=>v.lang.split('-')[0]===u.lang.split('-')[0]);if(v)u.voice=v;else if(voices.length){voiceMessage();return}u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))voiceMessage()};api.speak(u)}catch{voiceMessage()}}
 const speak=(k,suffix='')=>speakText(tr(k)+(suffix?' '+suffix:''));
 const voiceMessage=()=>{const n=root.querySelector('.voice-warning');if(n)n.textContent=tr('noVoice')};window.ffTacticsVoiceUnavailable=voiceMessage;
 const feedback=(kind)=>{if(sound)try{window.ffTacticsSound?.(kind)}catch{};if(['win','attack','select'].includes(kind))nativeMessage('pulse',kind==='attack'?'hit':kind==='win'?'win':'tap')};
 const cues=Signature.audio()
 const syncSound=()=>{if(!sound)cues.stop();try{window.ffTacticsAudio?.(sound)}catch{}}
 const classicTitle=document.title;const host=document.createElement('div');host.id='ffTacticsHost';host.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#090e18'
 for(const name of ['pointerdown','click','keydown'])host.addEventListener(name,()=>{if(sound)cues.unlock()},{capture:true})
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>*{box-sizing:border-box}section{font:600 15px system-ui,sans-serif;color:#f5e9d2;background:radial-gradient(ellipse at 50% 20%,#284b47,#121d25 55%,#0b1420);height:100%;max-width:620px;margin:auto;padding:max(8px,env(safe-area-inset-top)) 10px max(8px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;overflow:auto}h1{font:800 clamp(21px,5vw,36px) Georgia,serif;color:#f5d58b;margin:4px 0;text-align:center;text-shadow:0 3px #20150c}h2{font:700 20px Georgia;color:#f5d58b;margin:4px 0}button,select,input{font:600 14px system-ui;color:#f7ecd5;background:linear-gradient(#38535a,#1e333b);border:1px solid #bf9b60;border-radius:10px;min-height:44px;padding:8px;touch-action:manipulation;white-space:normal;box-shadow:0 2px #060e15}button:disabled{opacity:.42}button.on,button.gold{background:linear-gradient(#eac576,#a56932);color:#24190e;border-color:#ffe7a4}button:focus-visible{outline:2px solid #fff}nav,.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}nav>*{flex:1}p{line-height:1.55;margin:5px 0;color:#e3ddcf}small{color:#c7c0ad;font-size:12px}.menu{margin:auto 0;display:grid;gap:10px}.menu button{min-height:52px;font-size:17px}.rack{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.rack button{min-width:0;padding:4px;position:relative;font-size:11px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow-wrap:anywhere}.rack canvas,.rack img{width:100%;height:46px;object-fit:contain;pointer-events:none}.cost{position:absolute;top:3px;left:3px;background:#753ba2;border:1px solid #e8bcff;color:white;border-radius:50%;width:21px;height:21px;line-height:19px;text-align:center}.info{background:#101a24;border:1px solid #536854;border-radius:9px;padding:8px;white-space:pre-wrap;min-height:44px}.board{position:relative;min-height:0;flex:1;display:grid;place-items:center;overflow:hidden}.board canvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:none}.battle{overflow:hidden;gap:5px}.battle .rack{grid-template-columns:repeat(5,minmax(0,1fr))}.battle .rack button{min-height:65px}.battle .rack img,.battle .rack canvas{height:clamp(23px,6dvh,53px)}.battle .info{min-height:34px;padding:4px;font-size:11px;line-height:1.3}.battle nav button{min-width:0;padding:4px;font-size:11px}.meter{height:10px;border-radius:8px;background:#1a1025;border:1px solid #ba8fca;overflow:hidden;flex:1}.meter i{height:100%;display:block;background:linear-gradient(90deg,#9154d0,#f0a2ff)}.map{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.map button{min-height:62px;background:linear-gradient(135deg,#44634e,#182c32);border-color:#bfa16a}.map h2{grid-column:1/-1}.crest{height:160px;width:100%;object-fit:contain}.status{font-size:12px;color:#edce95;text-align:center}input{width:100%;background:#10232a}header{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px}header button,header select{min-height:36px;font-size:12px;padding:3px} .detail{font-size:11px;opacity:.85} .realm-art{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;border:1px solid #bd975e;border-radius:12px;box-shadow:0 6px 20px #0008;max-height:250px}.realm-banner{position:relative;grid-column:1/-1;border-radius:12px;overflow:hidden;height:110px}.realm-banner canvas{width:100%;height:100%;object-fit:cover;filter:brightness(.68)}.realm-banner h2{position:absolute;inset:auto 10px 8px;text-shadow:0 2px 6px #000;font-size:23px;color:#ffdf9a}.map button{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:4px;padding:8px;font-size:13px}.map button small{color:#ffe49e;font-size:15px}.map button:disabled small{color:#c3bda9}.crest{height:clamp(100px,24dvh,230px);object-fit:cover;border-radius:14px;border:1px solid #bca36d}.rack canvas{border-radius:5px;height:76px;object-fit:cover;width:100%;max-width:95px}.battle .rack canvas{height:clamp(32px,7dvh,66px);object-fit:contain}.rack button{background:linear-gradient(160deg,#52605c,#1b2634);border-color:#b9a16e;box-shadow:0 3px 4px #0006}.rack button.on{background:linear-gradient(#eac576,#a56932);color:#24190e}.rack button:disabled{opacity:.68}.battle header{flex-wrap:wrap;justify-content:center}.battle header span{flex:1 0 100%;text-align:center;font-weight:800;letter-spacing:.03em;color:#ffdf96}.battle header select,.battle header button{flex:1;min-width:0;font-size:10px;min-height:36px}.battle:has(h2){overflow:auto}.battle:has(h2) .board{flex:none;height:clamp(180px,40dvh,420px)} .battle .board{position:relative;display:block;flex:1 1 0;min-height:0;min-width:0;width:100%;border:1px solid #ba9b69;border-radius:9px;background:#0a1a1f}.battle:has(h2) .board{flex:none}.battle .board canvas{position:absolute;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}.battle .rack button{font-size:10px;line-height:1.1}.battle nav{flex-wrap:nowrap}.menu{margin:0}.menu button{min-height:46px}.voice-warning{color:#ffd4a0;text-align:center}.info{overflow-wrap:anywhere}.battle .info{max-height:70px;overflow:auto} @media(max-height:710px){.battle header button,.battle header select{min-height:29px;font-size:10px}.battle .rack button{min-height:51px}.battle .rack canvas{height:32px}.battle nav button{min-height:36px}.battle .gold{min-height:36px}.battle .info{min-height:28px;max-height:45px}.battle .rack{gap:3px}} .deck nav{display:grid;grid-template-columns:repeat(3,1fr)}.deck .info:empty{display:none}.deck .info{font-size:13px;flex:none}.deck .rack{overflow:auto;min-height:180px;flex:1;align-content:start;padding:3px 2px 8px;grid-template-columns:repeat(auto-fit,minmax(96px,1fr))}.deck .rack button{overflow-wrap:normal;word-break:normal;hyphens:auto;gap:5px}.deck .rack button.on{outline:2px solid #ffde8a}.deck>button{flex:none}.battle .rack button{padding:3px;hyphens:auto;text-wrap:balance}.battle .rack canvas{flex:none}.lobby{background:radial-gradient(ellipse at 50% 15%,#225256,#101d30 53%,#090f1d);gap:12px;padding-inline:16px}.lobby header>*{flex:1;min-width:0}.lobby header button,.lobby header select{font-size:11px;background:#102234;color:#f6dfa7;border-color:#96774d}.lobby header .on{background:#234e51;color:#ffedbb}.vista{position:relative;isolation:isolate;border-radius:22px;overflow:hidden;border:1px solid #e7c982;flex:none;box-shadow:0 12px 30px #03081688}.vista .crest{display:block;height:clamp(170px,33dvh,350px);border:0;border-radius:0}.vista h1{position:absolute;inset:auto 0 0;margin:0;padding:72px 10px 24px;background:linear-gradient(transparent,#07131df5);font:700 clamp(24px,6.6vw,36px) Georgia;letter-spacing:-.03em;color:#ffedbd;text-shadow:0 2px 6px #000}.lobby .status{font-size:13px;color:#ffe1a3}.menu{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.menu button{font-size:14px;min-height:51px}.menu button:first-child,.menu button:last-child{grid-column:1/-1}.menu button:first-child{font:800 22px Georgia;min-height:62px}.menu button:last-child{background:none;box-shadow:none;border:0;color:#a8bec8;font-size:12px}.menu button,.battle nav button{border-radius:14px;background:linear-gradient(#2c5066,#162a40);border-color:#72939c;box-shadow:inset 0 1px #ffffff30,0 4px #050d19,0 7px 10px #0004}.menu button.gold,.battle>button.gold{background:linear-gradient(#ffebaa,#eab452 56%,#d6973d);border:1px solid #fff0bc;color:#3a210f;box-shadow:inset 0 2px #fff3bd,0 4px #805024,0 7px 16px #0007}.menu button:active,.rack button:active{transform:translateY(2px)}.battle{background:linear-gradient(#122b3b,#080f1c 70%,#1d3046);padding-inline:7px}.battle .rack button:not(:disabled){touch-action:none;user-select:none;-webkit-touch-callout:none}.battle .rack button{border:1px solid #e0be72;border-radius:10px;background:linear-gradient(#554530,#17283c 66%);box-shadow:0 3px 6px #0009,inset 0 0 0 2px #ffffff14}.battle .rack button.on{transform:translateY(-4px);outline:2px solid #ffdf82;color:#ffe4a3;box-shadow:0 0 14px #f4bc4d80}.battle .rack canvas{object-fit:cover}.battle .rack .cost{background:radial-gradient(circle at 30% 20%,#c897ff,#682aa7 65%);box-shadow:0 2px 5px #000a}.battle .meter{height:13px}.meter i{box-shadow:inset 0 2px #ffffff63}.battle .board{box-shadow:inset 0 0 40px #020711;border-color:#b29456}.battle .status{letter-spacing:.03em}.battle.rush header span{font-size:15px;font-variant-numeric:tabular-nums}.rush .rack{grid-template-columns:repeat(4,minmax(0,1fr)) .78fr}.rush .rack canvas{height:clamp(38px,8dvh,76px)}.rush .row{font-size:13px}.rush .info{display:grid;align-items:center}.battle .rack .poor{filter:saturate(.38);opacity:.7}.rest{position:absolute;inset:0;display:grid;place-items:center;background:#091322aa;backdrop-filter:blur(4px)}.rest button{min-width:145px}.lobby{background:radial-gradient(ellipse at 60% 20%,#284145,#0a1725 56%,#070e19);gap:clamp(7px,1.45dvh,15px);padding-inline:clamp(12px,4vw,25px)}.lobby header{gap:7px}.lobby header>*{border-radius:11px;box-shadow:none}.lobby .vista{border-radius:18px;border-color:#a88b54;box-shadow:0 12px 30px #0005}.lobby .vista .crest{height:clamp(152px,31dvh,320px)}.vista h1{padding:80px 8px 18px;font:700 clamp(38px,11vw,62px)/1 Georgia,serif;letter-spacing:-.04em;background:linear-gradient(transparent,#081827bb 51%,#071320);color:#fff2c9}.vista h1 small{display:block;color:#ffda8b;font:700 12px/1.35 system-ui;letter-spacing:.2em;text-transform:uppercase;margin-top:8px}.lobby .status{margin:0;display:flex;align-items:center;gap:12px;font-size:12px;line-height:1.3}.status progress{flex:1;min-width:40px;width:50px;height:7px;border-radius:20px;overflow:hidden;border:0;background:#32404b;accent-color:#f6cb70}.status progress::-webkit-progress-bar{background:#32404b}.status progress::-webkit-progress-value{background:linear-gradient(90deg,#ce8736,#ffe39a)}.lobby .menu{gap:clamp(7px,1.45dvh,15px) 10px}.lobby .menu button{position:relative;overflow:hidden;isolation:isolate;text-align:left;min-height:clamp(56px,9dvh,91px);padding:10px 6px 10px 11px;font-size:clamp(12px,3.55vw,16px);text-shadow:0 2px 3px #000;border:1px solid #536571;box-shadow:0 4px 8px #0005,inset 0 1px #ffffff18;background:linear-gradient(120deg,#22394a,#112132)}.lobby .menu button canvas{position:absolute;inset:0 0 0 auto;height:100%;width:52%;object-fit:cover;z-index:-1;mask-image:linear-gradient(90deg,transparent,#000 63%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 63%);pointer-events:none}.lobby .menu button strong{display:block;max-width:67%;overflow-wrap:anywhere;line-height:1.17}.lobby .menu button.gold{background:linear-gradient(178deg,#ffe9a7,#eab258 66%,#c78732);color:#311d0b;text-shadow:0 1px #fff5;border-color:#f9dd96;box-shadow:inset 0 2px #fff6cf,0 4px #764827,0 8px 15px #0007;font:700 26px Georgia;text-align:center;min-height:clamp(54px,8dvh,80px)}.lobby .menu button.gold:before,.lobby .menu button.gold:after{content:"";display:inline-block;width:7px;height:7px;transform:rotate(45deg);border:1px solid #825226;margin:0 20px;vertical-align:middle}.lobby .menu button:last-child{min-height:40px;text-align:center;background:none;border:0;box-shadow:none;font-size:12px}.rush .status{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;font-size:12px;padding:2px 1px}.rush .status b{color:#92e7f2;text-align:left}.rush .status b:last-child{color:#ffafa2;text-align:right}.rush .status em{font:700 13px Georgia;color:#ffda8d}.battle.rush header span{font-size:16px;letter-spacing:.04em;line-height:1.6}.battle.rush:not(.stopped) header>:not(span){display:none}.battle.rush .board{border-radius:16px;background:radial-gradient(#253f3a,#091520);border-color:#9c8456}.battle.rush .info{min-height:22px;border:none;background:transparent;padding:2px;color:#dfd7c8}.battle.rush .row{padding:0 4px;gap:10px;color:#ead8ff}.rush .meter{position:relative;border-color:#8467a6;height:12px}.rush .meter:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),#130e28aa calc(10% - 2px) 10%)}.rush .meter i{background:linear-gradient(#efaaff,#be6bff 49%,#8542ca)}.battle.rush .rack{gap:5px;margin:5px 0}.battle.rush .rack button{min-height:60px;padding:2px 2px 5px;gap:3px;line-height:1.15;background:linear-gradient(145deg,#594934,#142232 75%);box-shadow:inset 0 0 0 1px #fae7ad44,0 3px 6px #0007}.rush .rack button canvas{border-radius:8px}.rush .rack button:last-child{border-color:#516275;align-self:center;font-size:9px}.rush .rack button:last-child canvas{height:clamp(29px,5dvh,52px)}.rush .rack .cost{left:-3px;top:-5px;width:23px;height:23px;line-height:21px;font-size:12px}.battle.rush nav button{min-height:44px;font-size:12px}.battle.rush nav button:last-child{border-color:#cfaa6a;color:#ffe1a3}.battle.rush .rest{background:linear-gradient(#07132299,#091525ed);z-index:2}.battle:has(h2) h2{text-align:center;font-size:30px;padding:12px;color:#ffe5a0}@media(max-height:710px){.battle.rush header span{line-height:1.25;font-size:14px}.battle.rush .rack canvas{height:40px}.battle.rush nav button{min-height:38px}.lobby .menu button{min-height:52px}.lobby .vista .crest{height:26dvh}}@media(prefers-reduced-motion:no-preference){.lobby .vista .crest{animation:drift 18s ease-in-out infinite alternate}.menu button canvas{transition:transform .28s ease}.menu button:hover canvas{transform:scale(1.09)}.rack button{transition:transform .14s ease}.rush .meter i{transition:width .08s linear}@keyframes drift{to{transform:scale(1.07)}}} .battle .rack .card-label{display:block;width:100%;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:-.025em;font-size:clamp(8px,2.45vw,11px);line-height:1.2}.battle .rack button:last-child .card-label{font-size:clamp(8px,2.2vw,10px)}.battle .rack button:last-child small{font-size:9px;line-height:1.1}  header select{-webkit-appearance:none;appearance:none;color:#fff3d4;background:linear-gradient(45deg,transparent 50%,#f2d8a1 50%) calc(100% - 13px) 50%/5px 5px no-repeat,linear-gradient(135deg,#f2d8a1 50%,transparent 50%) calc(100% - 8px) 50%/5px 5px no-repeat,linear-gradient(#38535a,#1e333b);padding-left:9px;padding-right:19px} header select option{background:#1e333b;color:#fff3d4} @media(prefers-reduced-motion:no-preference){.battle .rack button.on canvas{animation:cardLight 1.6s ease-in-out infinite alternate}@keyframes cardLight{to{filter:brightness(1.24) saturate(1.25)}}}.battle.rush:not(.stopped){padding-inline:3px;gap:3px}.battle.rush:not(.stopped) .info{height:22px;min-height:22px;display:block;white-space:nowrap;overflow:auto}.battle.rush:not(.stopped) .board{border-radius:8px}.rush:not(.stopped) .status{padding-inline:8px}.battle.rush:not(.stopped) .rack canvas{height:clamp(34px,6.6dvh,65px)}.battle.rush:not(.stopped) .rack{margin:3px 4px}.battle.rush:not(.stopped) nav{margin-inline:4px}.heritage{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:6px}.heritage button{font-size:12px;padding:4px;background:linear-gradient(#324652,#0d1e2f);overflow:hidden}.heritage button:first-child{display:flex;flex-direction:column-reverse;align-items:center}.heritage canvas{display:block;width:40px;height:40px;margin:auto;border-radius:50%}.heritage img{height:36px;width:28px;object-fit:contain;margin:0 -4px}.lobby:has(.heritage) .crest{height:clamp(115px,21dvh,225px)}.hero-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.hero-grid button{display:grid;justify-items:center;gap:2px;min-width:0;padding:5px;font-size:11px;overflow-wrap:anywhere}.hero-grid img{width:100%;height:65px;object-fit:contain}.hero-grid .on small{color:#36251b}.chosen{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin:6px 0}.chosen button{padding:1px;min-width:0;min-height:32px}.chosen img{width:100%;height:34px;object-fit:contain}.hero-detail{position:sticky;top:0;z-index:3;background:#112438;padding:10px;border-bottom:1px solid #ba974e;z-index:2}.cloudrows{display:grid;gap:10px}.cloudrows button{display:flex;align-items:center;gap:12px;text-align:left;background:linear-gradient(110deg,#364c57,#102136)}.cloudrows canvas{width:58px;height:58px;border-radius:9px}@media(prefers-reduced-motion:no-preference){@keyframes breatheCard{to{transform:translateY(-2px) scale(1.055)}}.battle .rack button:not(.poor):enabled canvas,.battle .rack button:not(.poor):enabled img{animation:breatheCard 1.65s ease-in-out infinite alternate}.battle .rack button:nth-child(even) :is(canvas,img){animation-delay:-1s}.battle .rack button{transition:transform .16s,box-shadow .16s}.battle .rack button.on{transform:translateY(-5px);box-shadow:0 0 14px #ffcf65aa}.battle .rack button:active{transform:scale(.94)}}.rushReport{display:grid;gap:8px;padding:12px 16px;background:linear-gradient(115deg,#113e4c,#151e2f 46%,#432831);border:1px solid #ad8d58;border-radius:16px}.rushReport>div{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-size:12px;color:#ffefcf;gap:4px}.rushReport strong{color:#8af1ff;text-align:left;font-size:16px}.rushReport strong:last-of-type{text-align:right;color:#ffa895}.rushReport i{grid-column:1/-1;height:4px;border-radius:5px;background:linear-gradient(90deg,#48cade var(--share),#fc856c var(--share))}.battle.rush header span.urgent{color:#ff997c;text-shadow:0 0 12px #fa4b32a6}.battle.rush .rack button:not(:last-child){border:1px solid var(--ink,#c5a16b);background:linear-gradient(160deg,var(--wash,#5f5746),#132032 80%);box-shadow:inset 0 0 0 2px #12192599,0 3px 4px #01081799}.battle.rush .rack button.on{outline:2px solid #fff2aa;color:#fff4d9}.battle.rush .rack .card-label{text-shadow:0 1px 3px #000}.battle.rush .status{border-radius:8px;background:linear-gradient(90deg,#18415a,#101c28 45%,#101c28 55%,#562731);padding:4px 8px}.battle.rush .meter i{box-shadow:0 0 8px #d089ef}.rush .rack button:not(.poor):enabled canvas{filter:saturate(1.22) contrast(1.06)}.battle.rush .rack button.poor:after{content:"";position:absolute;bottom:1px;left:8%;width:84%;height:3px;border-radius:4px;background:linear-gradient(90deg,#d9a1ff var(--charge,0%),#251835 var(--charge,0%))}.battle.rush nav button:nth-child(2):enabled{background:linear-gradient(#fbdb86,#be7730);color:#281b13;border-color:#ffe8a6;box-shadow:0 0 12px #fbcb5a55} .battle.rush:not(.stopped){background:radial-gradient(ellipse at 50% 12%,#315243,#0d1728 45%,#111b29);gap:4px;padding-inline:4px} .battle.rush .board{border:2px solid #c8a265;box-shadow:0 0 0 1px #4d321d,inset 0 0 12px #080f18,0 6px 15px #000b} .battle.rush .status{border:1px solid #a68c5c6e;box-shadow:inset 0 1px #ffffff18,0 2px 6px #0004} .battle.rush .rack button:not(:last-child){position:relative;overflow:visible;border-radius:10px;border-width:2px;border-color:var(--ink,#c8a365);background:linear-gradient(180deg,var(--wash,#5f5746),#132032 75%);box-shadow:inset 0 1px #fff2c2b3,0 3px 0 #081321,0 4px 7px #0008} .battle.rush .rack button canvas{width:100%;object-fit:cover;border-radius:6px;filter:saturate(1.02) contrast(1.03)} .battle.rush:not(.stopped) .rack canvas{height:clamp(34px,7.6dvh,73px)} .battle.rush .rack .cost{background:radial-gradient(ellipse at 35% 20%,#eac3ff,#9a55dc 48%,#4c216e);border:1px solid #fae3ff;box-shadow:0 2px 3px #0009,inset 0 1px #fff7} .battle.rush .rack button.on{transform:translateY(-3px);outline:2px solid #fff3a7;box-shadow:0 0 10px #ffc55abd} .battle.rush .rack button .card-label{font-size:clamp(9px,2.4vw,12px);line-height:1.04;font-weight:800;letter-spacing:.01em;text-shadow:0 1px 3px #000,0 1px 1px #000} .battle.rush .rack button:not(.poor):enabled canvas{filter:saturate(1.08) contrast(1.05)} .battle.rush .rack button:not(.poor):enabled:hover{box-shadow:0 0 10px var(--ink,#e8ba6a)} .battle.rush .meter{height:15px;box-shadow:inset 0 2px 4px #0e0920,0 1px 0 #e7c2ff66;border-color:#c49ce8} .battle.rush .meter i{background:linear-gradient(#fbdaff,#bf72fa 42%,#7933b3 85%);box-shadow:0 0 12px #d58cff} .battle.rush nav button{border-radius:11px;box-shadow:inset 0 1px #fff4bd4d,0 3px 4px #0006} @media (prefers-reduced-motion:no-preference){.battle.rush .rack button.on canvas{animation:litcard 1.7s ease-in-out infinite alternate}@keyframes litcard{to{filter:saturate(1.23) brightness(1.14)}}} .rack button canvas[data-rig]{object-fit:contain!important;background:#101827}.battle.rush .rack button:enabled canvas[data-rig]{filter:none!important}</style><section></section>'
 const section=root.querySelector('section')
 // Original Fablefang brass-and-obsidian battle chrome. No overlay on the arena.
 const polish=document.createElement('style');polish.textContent=`
 section.deck .rack{grid-auto-rows:126px;gap:9px;padding:5px 4px 12px;overscroll-behavior:contain}
 section.deck .rack button{height:126px;min-height:126px;max-height:none;overflow:hidden;padding:5px;gap:4px;justify-content:flex-start;background:linear-gradient(145deg,#30455b,#121e30);border:1px solid #7994a5;border-radius:13px}
 section.deck .rack button.on{background:linear-gradient(155deg,#ffdf94,#b97d37);color:#251808;border-color:#fff1b7;outline:1px solid #ffc765}
 section.deck .rack button canvas{width:100%;height:82px;flex:0 0 82px;object-fit:contain;background:#101827;border-radius:8px}
 section.deck .rack .card-label{display:grid;place-items:center;min-height:26px;width:100%;line-height:1.12;font-size:11px;white-space:normal;overflow-wrap:anywhere}
 section.deck .rack button .cost{top:3px;left:3px}
 .rack button[data-card-kind]{isolation:isolate;position:relative}
 .rack button[data-card-kind] .cost{border:1.5px solid #ffe6bc;background:radial-gradient(circle at 35% 18%,#efd4ff,#9664e0 43%,#4b246e 77%,#22153d);box-shadow:0 2px 3px #020510b0,inset 0 1px 2px #fff9}
 .rack button[data-card-kind] canvas{outline:1px solid #ffffff20;outline-offset:-1px}
 .rack button[data-card-kind] .card-label{text-shadow:0 1px 2px #030714,0 0 6px #030714;background:linear-gradient(180deg,#121d2be6,#080f1cee);border-top:1px solid #f3d9a64a}
 .rack button[data-card-kind].on .card-label{color:#fff3d4}
 .rack button[data-card-kind]:active:not(:disabled){filter:brightness(1.11)}
 .rack button[data-card-kind]{--accent:#78a7c7;--material:#183044}.rack button[data-card-kind=hero]{--accent:#e7bf73;--material:#63462d}.rack button[data-card-kind=air]{--accent:#8dddeb;--material:#14546b}.rack button[data-card-kind=spell]{--accent:#c6a0fa;--material:#573c82}.rack button[data-card-kind=building]{--accent:#9ddaab;--material:#2e5949}
 section.deck .rack button[data-card-kind]{border-color:var(--accent);background:linear-gradient(148deg,var(--material),#101828 85%);box-shadow:inset 0 1px #fff5d88c,0 3px 0 #070c17,0 5px 8px #0308166e}
 section.deck .rack button[data-card-kind].on{background:linear-gradient(155deg,#ffdf94,#b97d37);color:#251808;border-color:#fff1b7}
 section.battle.rush:not(.stopped) .rack button[data-card-kind]:not(:last-child){border-color:var(--accent)}
 section.battle.rush:not(.stopped) .rack button.on:not(:last-child){border-color:#fff4b1}
 .riverVista{isolation:isolate}.riverVista:after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 1px #ffedc55e,inset 0 -19px 30px #040a18aa,inset 0 3px 5px #ffe0ac45}
 .riverLevels button{position:relative;background:linear-gradient(155deg,#36526a,#141f32 75%);border-color:#8e9ba8}.riverLevels button.on{background:linear-gradient(145deg,#fff1ad,#d1a153 62%,#855226);color:#27190b;border-color:#fff6c1}
 section.inspect canvas{box-shadow:0 12px 26px #050a19aa,inset 0 1px #fff3cc}
 .battle.rush .rack button[data-card-kind] .card-label{font-weight:750;text-shadow:0 1px 2px #000}
 .battle.rush .meter{overflow:hidden}.battle.rush .meter i{position:relative}.battle.rush .meter i:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#fff9 0,transparent 52%,#2c095a44);pointer-events:none}
 
 
 .battle.rush:not(.stopped){background:radial-gradient(ellipse at 42% 5%,#293f48 0,#101925 38%,#0b1420 94%);padding-inline:4px}
 .battle.rush .status{border-color:#b9a17699;background:linear-gradient(100deg,#184052 0,#111d2a 40%,#1d202d 58%,#663c38 100%);box-shadow:inset 0 1px #e6c59148,0 2px 6px #0009}
 .battle.rush .status b:first-child{color:#a6e8f4}.battle.rush .status b:last-child{color:#ffb49a}.battle.rush .status em{font-family:Georgia,serif;color:#fbe2a7;letter-spacing:.03em}
 .battle.rush .board{border-color:#d5b77c;box-shadow:0 0 0 1px #543b21,0 5px 12px #000c}
 .battle.rush .rack button:not(:last-child){border-color:var(--ink,#c8a365);background:linear-gradient(160deg,var(--wash,#5f5746),#132032 75%);box-shadow:inset 0 1px #fff2c2b3,0 3px 0 #070e17,0 5px 9px #0009}
 .battle.rush .rack button.on{outline:2px solid #fff3a7;box-shadow:0 0 13px #ffc55abd,0 3px 0 #080f17}
 .battle.rush .rack button:not(.poor):enabled canvas{filter:saturate(1.06) contrast(1.08)}
 .battle.rush nav button{border-color:#9c8768;background:linear-gradient(#385165,#182b3a 75%);box-shadow:inset 0 1px #bcd8e04d,0 3px 0 #070f18;color:#f7ecd5}
 .battle.rush nav button:nth-child(2):enabled{background:linear-gradient(#ffdf94 0,#d69b50 52%,#a26733 100%);border-color:#ffe9b0;color:#282015}
 .battle.rush .meter i{background:linear-gradient(#f5deff 0,#c583f0 35%,#9a4bd0 75%,#642c8b 100%)}
 @media (prefers-reduced-motion:reduce){.battle.rush .rack button,.battle.rush .rack button canvas{animation:none!important;transition:none!important}}
section.battle.rush:not(.stopped){position:fixed;inset:0;max-width:none;width:100%;height:100%;padding:0;display:block;overflow:hidden;background:#101926;--safe:max(5px,env(safe-area-inset-bottom));--top:max(5px,env(safe-area-inset-top));--hand:clamp(70px,min(24vw,12dvh),125px);--dock:calc(var(--hand) + var(--safe) + 32px)}
section.battle.rush:not(.stopped) .board{position:absolute;inset:0;border:0;border-radius:0;box-shadow:none;background:#142131;overflow:hidden;height:100%;width:100%}
section.battle.rush:not(.stopped) .board canvas{top:0;width:100%;height:calc(100% - var(--dock) + 5px);object-fit:fill}
section.battle.rush:not(.stopped) header,section.battle.rush:not(.stopped) .status{position:absolute;top:var(--top);z-index:3;pointer-events:none;background:#0a1828df;border:1px solid #dcb271aa;min-height:32px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px #0005;border-radius:10px}
section.battle.rush:not(.stopped) header{right:50px;width:auto;padding:3px 7px}
section.battle.rush:not(.stopped) header span{font-size:12px;white-space:nowrap;letter-spacing:0}
section.battle.rush:not(.stopped) .status{left:6px;gap:7px;padding:3px 7px;font-size:11px}
section.battle.rush:not(.stopped) .status em{display:none}
section.battle.rush:not(.stopped) nav{display:contents}
section.battle.rush:not(.stopped) nav button{position:absolute;z-index:6;min-height:39px;border-radius:12px;padding:3px 6px;font-size:10px}
section.battle.rush:not(.stopped) nav button:first-child{bottom:calc(var(--dock) + 9px);left:7px}
section.battle.rush:not(.stopped) nav button:first-child:disabled{display:none}
section.battle.rush:not(.stopped) nav button:nth-child(2){bottom:calc(var(--dock) + 9px);right:7px;max-width:70px}
section.battle.rush:not(.stopped) nav button:nth-child(2):disabled{opacity:.48;pointer-events:none}
section.battle.rush:not(.stopped) nav button:nth-child(3){right:5px;top:var(--top);width:40px;font-size:0;background:#112235e8}
section.battle.rush:not(.stopped) nav button:nth-child(3):after{content:"Ⅱ";font-size:19px;color:#ffe0a2}
section.battle.rush:not(.stopped) .rack{position:absolute;inset:auto 0 0;margin:0;height:var(--dock);display:grid;grid-template-columns:.69fr repeat(4,minmax(0,1fr));gap:5px;align-items:center;padding:5px 7px calc(var(--safe) + 26px);background:linear-gradient(#3f5268f5,#1e3045 15%,#101927 97%);border-top:2px solid #dbb574;box-shadow:0 -4px 12px #080f2070;z-index:4}
section.battle.rush:not(.stopped) .rack button{width:100%;height:var(--hand);min-height:0;padding:0;display:block;position:relative;overflow:visible;border-radius:10px;background:#101927}
section.battle.rush:not(.stopped) .rack button canvas{width:100%;max-width:none;height:100%;display:block;object-fit:contain!important;object-position:center 20%;border-radius:8px}
section.battle.rush:not(.stopped) .rack .card-label{position:absolute;bottom:0;left:0;right:0;line-height:15px;background:#0a101ecc;color:#fff4d6;font-size:10px;border-radius:0 0 7px 7px;padding:0 2px}
section.battle.rush:not(.stopped) .rack .cost{top:-5px;left:-4px;min-width:23px;height:23px;display:grid;place-items:center;line-height:1;font-size:13px;border:1px solid #fff0ff}
section.battle.rush:not(.stopped) .rack button:last-child{order:-1;height:calc(var(--hand)*.62);margin-top:14px;opacity:.92;border:1px solid #8593a3}
section.battle.rush:not(.stopped) .rack button:last-child small{position:absolute;bottom:calc(100% + 5px);left:0;width:100%;font-size:10px;color:#fff1ce}
section.battle.rush:not(.stopped) .rack button:last-child .card-label{font-size:0;background:none}
section.battle.rush:not(.stopped) .rack button:last-child .cost{top:auto;bottom:-6px;left:calc(50% - 10px);min-width:19px;height:19px;font-size:11px}
section.battle.rush:not(.stopped) .row{position:absolute;z-index:5;left:7px;right:7px;bottom:var(--safe);height:22px;display:flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap;pointer-events:none}
section.battle.rush:not(.stopped) .row small{display:none}
section.battle.rush:not(.stopped) .meter{height:13px;flex:1}
section.battle.rush:not(.stopped) .rack{background:linear-gradient(#f4d18e 0,#65432e 3px,#34283a 7px,#152139 24%,#090f20 96%);box-shadow:0 -5px 16px #120e1c8c,inset 0 7px 10px #100f21}
section.battle.rush:not(.stopped) .rack button:not(:last-child){border:2px solid #d5ab73;box-shadow:0 3px 0 #673e27,0 5px 5px #03040d,inset 0 1px 3px #fff5bf;transition:transform .13s ease-out}
section.battle.rush:not(.stopped) .rack button:enabled:after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:8px;box-shadow:inset 0 2px 2px #fff9db99,inset 0 -3px 6px #130a14a1;background:linear-gradient(127deg,#fff8e536,transparent 28%,transparent 73%,#f9d6891c)}
section.battle.rush:not(.stopped) .rack button:disabled:not(:last-child){border-color:#77778a}
section.battle.rush:not(.stopped) .rack button[aria-pressed=true]{border-color:#fff8bb;box-shadow:0 0 12px #ffc352,0 3px 0 #b77630;transform:translateY(-7px)}
section.battle.rush:not(.stopped) .rack .cost{background:radial-gradient(circle at 34% 22%,#fff5ff,#cd68ff 21%,#8214bb 58%,#410268 83%);box-shadow:0 2px 2px #170e28;text-shadow:0 1px 3px #220129;color:white}
section.battle.rush:not(.stopped) .meter{border:1px solid #deb5fb;box-shadow:0 2px 2px #000,inset 0 2px 4px #0008}
section.battle.rush:not(.stopped) .info{position:absolute;bottom:calc(var(--dock) + 6px);left:20%;width:60%;height:auto;max-height:42px;font-size:11px;text-align:center;background:#101b2de8;border-radius:8px;pointer-events:none;white-space:normal;z-index:3}
section.battle.rush:not(.stopped) .info.idle-hint{display:none}
@media(max-width:365px){section.battle.rush:not(.stopped) header span,section.battle.rush:not(.stopped) .status{font-size:9px}}
section.riverLobby .riverTabs small{color:inherit;opacity:1;font-weight:800}
section.riverLobby .riverVista h1{max-width:65%;font-size:clamp(20px,7vw,30px)}
section.riverLobby .riverVista small{letter-spacing:1px}
section.riverLobby header span,section.deck header span,section.inspect header span{font-size:11px}
section.battle.rush:not(.stopped) header{max-width:calc(50% - 44px);overflow:hidden}
section.battle.rush:not(.stopped) header span{overflow:hidden;text-overflow:ellipsis}
section.battle.rush:not(.stopped) .status{max-width:47%;line-height:1.1}
section.riverLobby{background:radial-gradient(ellipse at 40% 14%,#244f62,#0e2035 53%,#090f1d);gap:10px;max-width:560px}
.riverLobby>*{flex-shrink:0}
.riverVista{height:clamp(112px,22dvh,218px);position:relative;overflow:hidden;border:1px solid #ffc978;border-radius:17px;box-shadow:0 6px 12px #04081480}
.riverVista canvas.realm-art{width:100%;height:100%;object-fit:cover;border:0}
.riverVista>div{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:end;align-items:start;padding:14px;background:linear-gradient(transparent 17%,#050d23e8);text-shadow:0 2px 6px #000}
.riverVista small{font-size:10px;color:#ffe2a6;letter-spacing:2px}
.riverVista h1{font:800 30px Georgia;margin:3px 0;color:white}
.riverTabs,.riverLevels,.rivalHand{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.riverLevels{grid-template-columns:repeat(4,1fr)}
.riverLevels button{font:800 19px Georgia;min-height:51px;padding:4px;box-shadow:inset 0 2px 1px #fffa,0 3px 0 #070c18}
.riverLevels small{display:block;color:#ffdd85;font:12px system-ui;letter-spacing:2px}
.riverLevels .on small{color:#60350b}
.riverLobby p{font-size:13px;line-height:1.45;margin:3px}
.riverLobby label{display:flex;align-items:center;justify-content:space-between}
.riverLobby label select{width:65%}
.rivalTitle{display:flex;justify-content:space-between;color:#ffda8e;font-size:13px}
.rivalHand{grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;padding-bottom:7px}
.rivalHand>div{position:relative}
.rivalHand canvas{width:100%;height:auto;display:block;border:1px solid #dfb475;border-radius:7px}
.rivalHand b{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);background:linear-gradient(#dd71fa,#591391);border:1px solid #f4d7ff;border-radius:100%;font-size:11px;width:17px;height:17px;line-height:15px;text-align:center}
.riverGuide{padding:10px 12px;background:#020d2080;border:1px solid #7295a6;border-radius:12px}
.riverGuide summary{cursor:pointer;color:#ffe1a4}
.riverGuide p{margin:10px 0}
.starResult{font:800 20px Georgia;text-align:center;color:#ffdc87}
section.battle.rush .status.points{display:flex;justify-content:center;align-items:center;background:linear-gradient(100deg,#123d66,#0b1528 48%,#501924);border:1px solid #f3c677;border-radius:12px;box-shadow:0 3px 0 #090f20,0 6px 12px #080f265c,inset 0 2px 3px #ffd79533;overflow:visible;padding:3px 8px;gap:6px;max-width:48%}
section.battle.rush .status.points b{position:relative;display:grid;min-width:32px;gap:1px;text-align:center;line-height:1;font-size:17px;font-weight:900;text-shadow:0 2px 2px #030816;font-variant-numeric:tabular-nums}
section.battle.rush .status.points b small{font-size:11px;color:#ffdc91;opacity:1}
section.battle.rush .status.points em{display:block;font:800 9px system-ui;letter-spacing:0;text-transform:uppercase}
.points b i{position:absolute;top:104%;left:0;right:0;font:900 14px system-ui;color:#fff4af;animation:scoreUp .95s ease-out forwards}
@keyframes scoreUp{0%{transform:translateY(12px);opacity:0}20%{opacity:1}100%{opacity:0;transform:translateY(0)}}
section.battle.rush.stopped .status.points{align-self:center;max-width:100%;width:100%;gap:22px}
.performance{display:grid;grid-template-columns:1fr 22% 22%;gap:5px;align-items:center;text-align:center;font-size:13px;margin:9px auto}
.performance span,.performance h3{display:flex;gap:7px;align-items:center;text-align:left;margin:0}
.performance canvas{width:32px;height:32px;border-radius:7px;border:1px solid #edc376}
.performance small{font-size:11px}
.slotPicker{display:flex;align-items:center;gap:10px}
.slotPicker select{flex:1;min-width:0;width:68%;font-size:13px;appearance:none;-webkit-appearance:none;color:#ffedc8;background:linear-gradient(45deg,transparent 50%,#f3d9a8 50%) calc(100% - 17px) 50%/6px 6px no-repeat,linear-gradient(135deg,#f3d9a8 50%,transparent 50%) calc(100% - 11px) 50%/6px 6px no-repeat,linear-gradient(145deg,#294b59,#112337);border:1px solid #ba9761;border-radius:10px;padding:12px 30px 12px 12px;box-shadow:inset 0 1px #ffffff30;color-scheme:dark;font-weight:650}.slotPicker select option{background:#142638;color:#ffedc8}
.mean{color:#ebc0ff;font-size:13px;font-weight:800}
 section.battle.rush .rack button:not(.on) canvas{animation:none!important}
 section.battle.rush .rack button.on canvas{animation:none!important;transform:none}

 section:not(.battle),section.battle.stopped{background:radial-gradient(ellipse at 68% 7%,#24404a,transparent 55%),linear-gradient(155deg,#111f2a,#080e18 72%);color:#e3e7e6}
 section:not(.battle) :is(button,select),section.battle.stopped button{border:1px solid #536474;border-radius:7px;background:linear-gradient(175deg,#263945,#101c2a);color:#ece5d7;box-shadow:inset 0 1px #ffffff18,0 2px 3px #01071670}
 section:not(.battle) :is(button.gold,button.on),section.battle.stopped button.gold{background:linear-gradient(169deg,#fff1bc,#dfaf63 55%,#a7713c);color:#201910;border-color:#ffe8ad;text-shadow:0 1px #fff3;box-shadow:inset 0 1px #fff8,0 2px #744724,0 5px 13px #03081675}
 section:not(.battle) header button.on{background:#183c42;color:#b8f5e8;border-color:#447977;box-shadow:inset 0 1px #c9fcf722;text-shadow:none}
 section.riverLobby .riverVista{border-radius:8px;border-color:#b39663;box-shadow:0 5px 14px #0007}
 section.riverLobby .riverVista>div{background:linear-gradient(85deg,#050e1db5,transparent 75%),linear-gradient(transparent 37%,#060b18eb)}
 section.riverLobby .riverVista h1{font:normal clamp(28px,8vw,42px)/1.08 Georgia,serif;color:#fff4d7}
 section.riverLobby .riverVista small,.rivalTitle{font:700 10px/1.5 system-ui;letter-spacing:1.75px;text-transform:uppercase;color:#f0d496}
 section.riverLobby .rivalHand b,.rack button[data-card-kind] .cost{background:linear-gradient(145deg,#8c68b8,#351e59);border-color:#e0c8fe;color:#fff}
 section.deck .rack button[data-card-kind].on{background:linear-gradient(150deg,#966739,#322820 70%);border-color:#ffe1a0;box-shadow:0 0 0 1px #deac65,inset 0 0 13px #efa7464d}
 section.deck .rack button[data-card-kind] canvas{background:transparent;outline:0}
 section.deck .rack button[data-card-kind]{border-radius:8px}
 section:not(.battle) :focus-visible{outline:2px solid #ffefb0;outline-offset:1px}
 section.riverLobby #rrInfo{order:6;background:none;box-shadow:none;border:0;color:#a8bec8;font-size:12px}
 section.riverLobby .riverGuide{border-radius:6px;border-color:#364a56}
 section.riverLobby .galleryLink{border-color:#967748;color:#efd59d}
 section.inspect .heroLine{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
 section.inspect .heroLine button{padding:1px;min-width:0;min-height:40px}
 .heroLine canvas{width:100%;height:auto;display:block}
 section.inspect .heroLine button[aria-pressed=true]{border-color:#f6c76f;box-shadow:0 0 7px #ffbd5866}
 section.inspect .turnHint{color:#cdb790;letter-spacing:1px;text-align:center;font-size:12px}
 section.inspect>canvas{touch-action:pan-y;cursor:grab}
 section.inspect>canvas:active{cursor:grabbing}
 section.battle.rush .board canvas{filter:contrast(1.075) saturate(.94)}
 section.battle.rush:not(.stopped) .rack button[data-card-kind]{border-radius:7px}
 section.battle.rush:not(.stopped) .rack button.on{box-shadow:0 -4px 14px #ffca6966,0 0 0 2px #efcc84}
 `;root.append(polish)
 host.lang=languages[lang];document.body.append(host)
 try{if(typeof dlg!=='undefined'&&dlg.open)dlg.close()}catch{}
 window.ffSterActive=true;window.ffLivePlaying=true
 let storyId=null,game=null,local=null,screen='menu',poll=null,closed=false,level=null,selected=0,orders=[],power=null,priority={},targetMode='',firstTarget=null,busy=false,msg='',lastRound=0,lastEvents='',waiting=null,finishedSaved=false,renderEpoch=0,fxUntil=0,frame=0
 const el=(tag,txt,parent=section)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a}
 const btn=(k,fn,parent=section,cls='')=>{const b=el('button',tr(k),parent);b.className=cls;b.type='button';b.onclick=()=>{feedback('select');fn()};return b}
 const close=()=>{closed=true;document.removeEventListener('visibilitychange',onVisibility);cues.close();window.ffTacticsVoiceUnavailable=null;window.ffTacticsAudio?.(null);clearInterval(timer);clearTimeout(poll);cancelAnimationFrame(frame);stopVoice();document.title=classicTitle;host.remove();window.ffSterActive=false;window.ffLivePlaying=false;onExit()}
 const langSelect=p=>{const s=el('select','',p);s.setAttribute('aria-label','Language / Sprache / Langue / 语言');['English','Deutsch','Français','简体中文'].forEach((n,i)=>s.add(new Option(n,i)));s.value=lang;s.onchange=()=>{lang=+s.value;host.lang=languages[lang];store('language',languages[lang]);window.ffTacticsLanguage=languages[lang];nativeMessage('tacticsLanguage',languages[lang]);stopVoice();rerender()};return s}
 const controls=(battle=false)=>{const h=el('header');el('span',battle?(tr('round')+' '+game.round+(game.round>12?' · '+tr('sudden'):'')):document.title,h);langSelect(h);const v=btn(voice?'voiceOn':'voiceOff',()=>{voice=!voice;store('voice',voice?'1':'0');if(!voice)stopVoice();rerender()},h,voice?'on':'');v.setAttribute('aria-pressed',String(voice));const a=btn(sound?'audioOn':'audioOff',()=>{sound=!sound;store('sound',sound?'1':'0');syncSound();rerender()},h,sound?'on':'');a.setAttribute('aria-pressed',String(sound));btn(battle?'exit':'back',battle?quit:screen==='menu'?close:screen==='inspect'?leaveInspect:screen==='deck'&&fromRush?()=>{fromRush=false;rushIntro()}:screen==='story'?map:screen==='recovery'?()=>{if(confirm(tr('saveCode'))){recovery='';menu()}}:screen==='online'&&waiting?cancelQueue:menu,h)}
 const rerender=()=>{if(screen==='hall')hall();else if(screen==='hub')hub();else if(screen==='battle')paint();else if(screen==='deck')deckEditor(draft);else if(screen==='inspect')inspectCard(inspected,inGallery);else if(screen==='map')map();else if(screen==='story')story(storyId);else if(screen==='rules')rules();else if(screen==='online')onlineMenu();else if(screen==='rushIntro')rushIntro();else if(screen==='training')training(trainingMode);else if(screen==='onlineInfo')onlineInfo(serverAvailable);else if(screen==='account')accountScreen();else if(screen==='recovery')recoveryScreen(recovery);else menu()}
 function reset(which){if(which!=='battle'){clearInterval(timer);drag=null;replaying=false}if(screen==='story'&&which!=='story')stopVoice();document.title=['rushIntro','deck','inspect'].includes(which)||which==='battle'&&game?.rush?'Fablefang · River Rush':tr('title');screen=which;section.className=which==='battle'?'battle':which==='deck'?'deck':'';cancelAnimationFrame(frame);section.replaceChildren();renderEpoch++}
 const colors=[['#496d40','#81a14f','#538e9c'],['#74929b','#dbede8','#4b7599'],['#875840','#b59464','#476c88'],['#31554c','#678f7d','#3f6b72'],['#8e7750','#baa16a','#61827a'],['#4d456b','#776fa4','#496680']]

 const portraits=new Map()
 function art(c){
  const cv=document.createElement('canvas');cv.width=128;cv.height=128;
  if(BattleRig.styles[c.id]){cv.dataset.rig=String(c.id);const q=cv.getContext('2d');const draw=()=>{q.clearRect(0,0,128,128);q.drawImage(BattlePortrait(c.id),0,0)};draw();TacticsArt.ready.then(draw).catch(()=>{});return cv}
  const draw=()=>{const q=cv.getContext('2d');q.clearRect(0,0,128,128);CardFinish.paint(q,c,()=>{
   if(c.type==='building'){q.save();q.translate(64,85);ArenaStructure.draw(q,c.id,0,0,121);q.restore()}
   else if(!TacticsArt.card(q,c,5,5,118,118,0))drawToken(q,c,64,64,48,'#d7ad64')
  })};
  draw();TacticsArt.ready.then(draw).catch(()=>{});return cv
 }
 function realmArt(r,parent,cls='realm-art'){
  const cv=el('canvas','',parent);cv.width=512;cv.height=340;cv.className=cls;
  const draw=()=>{const q=cv.getContext('2d');if(!TacticsArt.realm(q,r,0,0,cv.width,cv.height)){q.fillStyle=colors[r][0];q.fillRect(0,0,cv.width,cv.height)}};
  draw();TacticsArt.ready.then(draw).catch(()=>{});return cv
 }
  function drawToken(q,c,x,y,r,tint){
  q.save();q.translate(x,y)
  q.save();q.beginPath();q.arc(0,0,r*.96,0,Math.PI*2);q.clip();const illustrated=TacticsArt.card(q,c,-r,-r,r*2,r*2,tint==='#e8846f'?1:0);q.restore();if(illustrated){q.strokeStyle='#121519';q.lineWidth=6;q.beginPath();q.arc(0,0,r*.96,0,Math.PI*2);q.stroke();q.strokeStyle=tint;q.lineWidth=3;q.stroke();q.strokeStyle='#f8eab37a';q.lineWidth=1;q.beginPath();q.arc(0,0,r*.87,0,Math.PI*2);q.stroke();if(c.hero){q.fillStyle='#ffdc88';q.font='bold '+Math.round(r*.55)+'px system-ui';q.textAlign='center';q.fillText('◆',0,-r*.76)}q.restore();return}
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
   q.strokeStyle='#d9d9cf';q.lineWidth=3;q.beginPath();if(c.range>=3){q.arc(r*.58,0,r*.57,-Math.PI/2,Math.PI/2);q.moveTo(r*.58,-r*.57);q.lineTo(r*.58,r*.57)}else{q.moveTo(r*.55,r*.45);q.lineTo(r*.9,-r*.6)}q.stroke();if(c.hero){q.fillStyle='#ffdc88';q.beginPath();q.moveTo(-r*.36,-r*.86);q.lineTo(-r*.25,-r*1.1);q.lineTo(0,-r*.9);q.lineTo(r*.25,-r*1.1);q.lineTo(r*.36,-r*.86);q.fill()}
  }q.restore()
 }
 function describe(c){
  if(c.type==='spell'&&(game?.free||fromRush||screen==='rushIntro')&&['freeze','root'].includes(c.effect))return tr(c.effect==='freeze'?'rushFreeze':'rushRoot')+' · '+({square2:'2×2',square3:'3×3'}[c.shape]||c.shape)
  if(c.type==='spell')return (c.effect==='damage'?tr('damageSpell')+' '+c.value:tr(c.effect)+(c.effect==='heal'?' +'+c.value:''))+(c.ground?' · '+tr('groundOnly'):'')+' · '+({square2:'2×2',square3:'3×3',plus:'＋',single:'1',line4:'1×4'}[c.shape])
  const target={G:'ground',A:'all',T:'structures',L:'air'}[c.target]
  return [tr('hp')+' '+c.hp,tr('damage')+' '+c.dmg,tr('range')+' '+c.range,tr('speed')+' '+c.speed,tr(target),c.air?tr('air'):'',c.splash?tr('splash'):'',c.life?tr('life')+' '+c.life:'',c.hero?tr(c.hero):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&T.combatProfile(c.id)?tr('role'+T.combatProfile(c.id).stance):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&[9,31,42,51,52].includes(c.id)?tr('trait'+c.id):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&T.squadSize(c.id)>1?tr('squadCount')+' '+T.squadSize(c.id):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&T.wardSize(c.id)?tr('wardPoints')+' '+T.wardSize(c.id):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&[27,45,50].includes(c.id)?tr('traitArc'):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&[10,25,48].includes(c.id)?tr('traitEmber'):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&c.id===12?tr('traitChain'):'',(game?.free||screen==='deck'||screen==='inspect'||screen==='rushIntro')&&c.id===28?tr('traitBrace'):''].filter(Boolean).join(' · ')
 }
 function tile(c,parent,fn,on=false,disabled=false){const b=btn(name(c.id),fn,parent,on?'on':'');b.dataset.cardKind=c.hero?'hero':c.air?'air':c.type;b.textContent='';b.append(art(c));el('span',name(c.id),b).className='card-label';const n=el('b',String(c.cost),b);n.className='cost';b.disabled=disabled;b.title=name(c.id)+' · '+describe(c);return b}
 let lineup=[],focusHero=0,variant=0,nextClassic=''
 function accountDone(){const key=nextClassic;nextClassic='';if(key)leaveFor(key);else onlineMenu()}
 function leaveFor(key){const go=client?.classic?.[key];if(!go)return;close();go()}
 function hall(){
  reset('hall');controls();el('h1',tr('hall'))
  const heroes=client.classic.roster(),detail=el('div'),tools=el('nav'),grid=el('div')
  grid.className='hero-grid';detail.className='hero-detail'
  const save=btn('save',()=>{try{client.classic.save(lineup,region);menu()}catch{note.textContent=tr('saveFail')}},tools,'gold')
  btn('resetTeam',()=>{lineup=client.classic.team();refresh()},tools)
  const note=el('small','',detail),slots=el('div','',detail);slots.className='chosen'
  detail.append(tools)
  const tiles=heroes.map(h=>{
   const b=el('button','',grid),im=el('img','',b);im.src=h.art;im.alt='';im.loading='lazy'
   el('strong',h.name,b);el('small',h.cost+' ◆',b)
   b.onclick=()=>{focusHero=h.id;const i=lineup.indexOf(h.id);if(i>=0)lineup.splice(i,1);else if(lineup.length<8)lineup.push(h.id);refresh()}
   return b
  })
  function refresh(){
   slots.replaceChildren()
   for(const id of lineup){const b=el('button','',slots),im=el('img','',b);im.src=heroes[id].art;im.alt=heroes[id].name;b.onclick=()=>tiles[id].click()}
   const h=heroes[focusHero];note.textContent=h.name+(h.ability?' · '+h.ability:'')+' · '+tr('hp')+' '+h.hp+' · '+tr('damage')+' '+h.attack+' · '+lineup.length+'/8 — '+tr('classicTeam')
   save.disabled=lineup.length!==8
   tiles.forEach((b,i)=>{const picked=lineup.includes(i);b.classList.toggle('on',picked);b.setAttribute('aria-pressed',String(picked))})
  }
  refresh()
 }
 async function hub(){
  reset('hub');controls();el('h1',tr('network'));const epoch=renderEpoch
  const status=el('p',tr('waitingServer'));status.setAttribute('role','status')
  const rows=el('div');rows.className='cloudrows'
  const modes=[['liveClassic','live-arena-v2','duel',1],['clanBoss','clans','clan',7],['cloudSave','backup','cloud',65],['tactical','realm-tactics-v4',null,5]]
  const buttons=modes.map(([label,feature,key,id])=>{const b=btn(label,()=>{if(!key){nextClassic='';openOnline()}else if(key==='cloud'||client.ready())leaveFor(key);else{nextClassic=key;accountScreen()}},rows);b.prepend(art(C[id]));b.disabled=true;return b})
  btn('hall',()=>{lineup=client.classic.team();hall()});btn('retryCloud',hub)
  const features=await client.capabilities().catch(()=>false)
  if(closed||epoch!==renderEpoch)return
  status.textContent=features?tr('connected'):tr('offlineServer')
  modes.forEach(([,feature],i)=>{buttons[i].disabled=!features||!features.includes(feature)})
  if(features&&client.ready()&&features.includes('daily')){
   const daily=await client.request('event').catch(()=>null)
   if(closed||epoch!==renderEpoch||!daily?.boss||!(daily.target>0))return
   const boss=el('div','',buttons[1]);boss.style.flex='1';el('small',daily.boss+' · '+daily.total+'/'+daily.target,boss)
   const meter=el('progress','',boss);meter.max=daily.target;meter.value=daily.total;meter.style.width='100%';meter.setAttribute('aria-label',daily.boss)
  }
 }
 function menu(){if(client?.classic){close();return}
  nextClassic='';reset('menu');section.className='lobby';controls();section.querySelector('header span').remove();const vista=el('div');vista.className='vista';realmArt(region,vista,'crest');const title=tr('title').split(/[:：]/);const logo=el('h1',title[0].trim(),vista);el('small',title[1].trim(),logo);const total=Object.values(progress).reduce((a,b)=>a+b,0);const metric=el('p',tr('completion'));metric.className='status';const bar=el('progress','',metric);bar.max=144;bar.value=total;bar.setAttribute('aria-label',tr('completion'));el('b',total+'/144 ★',metric);if(client?.classic){
   const strip=el('div');strip.className='heritage'
   const heroes=btn('hall',()=>{lineup=client.classic.team();hall()},strip)
   const faces=el('div','',heroes);const roster=client.classic.roster()
   for(const id of client.classic.team().slice(0,5)){const im=el('img','',faces);im.src=roster[id].art;im.alt=''}
   const star=btn('starClassic',()=>leaveFor('star'),strip);star.prepend(art(C[18]))
   const cloud=btn('network',hub,strip);cloud.prepend(art(C[65]))
  }
  const m=el('div');m.className='menu';btn('rush',rushIntro,m,'gold');btn('campaign',map,m);btn('offline',()=>training(false),m);btn('online',client?.classic?hub:openOnline,m);btn('deck',()=>deckEditor(saved.slice()),m);btn('beginner',()=>training(true),m);btn('rules',rules,m);const portraits=[2,8,7,saved[0],17,3];portraits.forEach((id,i)=>{const b=m.children[i+1],label=b.textContent;b.textContent='';el('strong',label,b);const pic=art(C[id]);pic.setAttribute('aria-hidden','true');b.append(pic)});const n=el('small','',section);n.className='voice-warning';syncSound()}
 let trainingMode=false;function training(beginner){trainingMode=beginner;reset('training');controls();el('h1',tr(beginner?'beginner':'offline'));realmArt(region,section);chooseArena(section);el('p',tr('instructions'));if(beginner)el('p',tr('beginnerRules'));btn('begin',()=>start(beginner),section,'gold')}
 let serverAvailable=false,recovery='';
 async function openOnline(){
  if(!client){onlineInfo(false);return}
  if(client.health){reset('onlineInfo');controls();el('h1',tr('online'));el('p',tr('waitingServer'));const epoch=renderEpoch;const ok=await client.health();if(closed||renderEpoch!==epoch)return;serverAvailable=ok;if(!ok){onlineInfo(false);return}}
  if(client.ready&&!client.ready()){accountScreen();return}onlineMenu()
 }
 function onlineInfo(available=false){serverAvailable=available;reset('onlineInfo');controls();el('h1',tr('online'));el('p',tr('onlineNotice'));if(!available)el('p',tr('offlineServer'));else btn('account',accountScreen,section,'gold');btn('back',menu)}
 function publicPage(key){if(window.ReactNativeWebView)nativeMessage('publicInfo',key);else window.open('https://fablefang-test.tim-kohl.workers.dev/'+key,'_blank','noopener,noreferrer')}
 function accountScreen(){reset('account');controls();el('h1',tr('account'));el('p',tr('accountPrivacy'));btn('privacy',()=>publicPage('privacy'));btn('terms',()=>publicPage('terms'));const inp=el('input');inp.type='password';inp.autocomplete='off';inp.maxLength=130;inp.placeholder=tr('loginCode');inp.setAttribute('aria-label',tr('loginCode'));
  const note=el('p','');note.setAttribute('role','status');
  btn('signIn',async()=>{if(busy)return;busy=true;try{await client.login(inp.value.trim());inp.value='';accountDone()}catch{note.textContent=tr('loginFailed')}finally{busy=false}},section,'gold')
  btn('newPlayer',async()=>{if(busy||!confirm(tr('accountPrivacy')))return;busy=true;try{recovery=await client.create();recoveryScreen(recovery)}catch{note.textContent=tr('loginFailed')}finally{busy=false}})
 }
 function recoveryScreen(code){reset('recovery');controls();el('h1',tr('loginCode'));el('p',tr('saveCode'));const input=el('input');input.readOnly=true;input.value=code;input.setAttribute('aria-label',tr('loginCode'));input.onclick=()=>input.select();btn('savedCode',()=>{recovery='';input.value='';accountDone()},section,'gold')}
 
  function loginAndClose(){closed=true;document.removeEventListener('visibilitychange',onVisibility);cues.close();window.ffTacticsVoiceUnavailable=null;window.ffTacticsAudio?.(null);clearInterval(timer);clearTimeout(poll);cancelAnimationFrame(frame);stopVoice();document.title=classicTitle;host.remove();window.ffSterActive=false;window.ffLivePlaying=false;login()}
 function rules(){reset('rules');controls();el('h1',tr('rules'));el('p',tr('instructions'));for(const k of ['rule1','rule2','rule3','rule4','rule5','rule6','rule7','rule8','rule9','rule10','rule11','beginnerRules'])el('p',tr(k));btn('back',menu)}
 let draft=[],inspected=1
 let inGallery=false
 function leaveInspect(){if(inGallery){inGallery=false;rushIntro()}else deckEditor(draft)}
 function inspectCard(id,gallery=false){
  inGallery=gallery
  const c=C[id];if(!c)return
  inspected=id;reset('inspect');section.className='inspect';controls();el('h1',name(id))
  if(gallery){
   const line=el('div');line.className='heroLine';line.setAttribute('role','group');line.setAttribute('aria-label',tr('gallery'))
   for(const hero of C.filter(v=>v?.hero)){
    const b=btn('',()=>inspectCard(hero.id,true),line)
    b.setAttribute('aria-label',name(hero.id));b.setAttribute('aria-pressed',String(id===hero.id));b.dataset.hero=hero.id;b.append(art(hero))
   }
  }
  const stage=el('canvas');stage.width=480;stage.height=320;stage.style.cssText='display:block;width:100%;max-height:42vh;object-fit:contain;background:#142534;border:1px solid #d5b879;border-radius:14px'
  stage.setAttribute('aria-label',name(id)+' · '+tr('previewCard'))
  let orbit=null,dragX=null,baseYaw=0
  if(c.type==='troop'){
   el('div',tr('rotateModel')).className='turnHint'
   stage.tabIndex=0
   stage.onpointerdown=e=>{dragX=e.clientX;baseYaw=actor.yaw;stage.setPointerCapture(e.pointerId)}
   function turn(yaw){orbit=yaw;if(reduced())render(from+600)}
   stage.onpointermove=e=>{if(dragX!==null)turn(baseYaw+(e.clientX-dragX)*6/stage.clientWidth)}
   stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=()=>{dragX=null}
   stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(actor.yaw+(e.key==='ArrowLeft'?-.3:.3))}}
  }
  el('p',describe(c)).className='info'
  const nav=el('nav'),actions=c.type==='troop'?['restPose','walkPose','attackPose']:['restPose','attackPose']
  let mode='restPose',from=performance.now(),last=0
  const switches=actions.map(k=>btn(k,()=>{mode=k;from=performance.now();switches.forEach((v,i)=>v.classList.toggle('on',actions[i]===mode));if(k==='attackPose'&&sound)cues.play(id,'attack');if(reduced())render(from+600)},nav))
  switches[0].classList.add('on')
  btn('back',leaveInspect,section,'gold')
  const actor={tijd:0,walk:0,stride:0,yaw:-.58,actie:'rust',alive:true},style=BattleStyle[id]
  function render(now){
   const t=(now-from)/1000,p=mode==='attackPose'?Math.min(1,t/1.05):1,q=stage.getContext('2d')
   const bg=q.createRadialGradient(240,130,15,240,160,260);bg.addColorStop(0,style.color+'7c');bg.addColorStop(.58,'#263947');bg.addColorStop(1,'#0b1725');q.fillStyle=bg;q.fillRect(0,0,480,320)
   q.save();q.fillStyle='#10202999';q.beginPath();q.ellipse(240,251,103,30,0,0,Math.PI*2);q.fill()
   q.lineWidth=2;q.strokeStyle=style.color+'9c';q.beginPath();q.ellipse(240,251,94,26,0,0,Math.PI*2);q.stroke();q.restore()
   actor.tijd=reduced()?.4:t;actor.walk=mode==='walkPose'?1:0;actor.stride=t*style.stride;actor.yaw=reduced()?-.48:mode==='walkPose'?t*.65-.48:mode==='restPose'?t*.45-.48:-.48+Math.sin(t*.65)*.20
   if(orbit!==null)actor.yaw=orbit
   actor.choreo=BattleMotion.pose(style.weapon,p,style.release);actor.strike=actor.choreo.force;actor.actie=mode==='walkPose'?'lopen':mode==='attackPose'?'aanval':'rust'
   q.save();q.translate(240,198)
   if(c.type==='troop')RealmRig3D.draw(q,id,209,0,actor)
   else if(c.type==='building'){ArenaStructure.draw(q,id,region,0,166);RealmFX.mount(q,id,t,p,-.3,style.color)}
   else{TacticsArt.card(q,c,-65,-100,130,130,0)}
   q.restore()
   if(mode==='attackPose'&&p>style.release&&p<1){const f=clamp((p-style.release)/(.95-style.release)),a={x:240+(actor.muzzle?.x||0),y:198+(actor.muzzle?.y??-28)},b={x:365,y:212}
    if(c.type==='spell'){BattleFX.burst(q,240,205,f,style,id,true)}else if(c.range===1){BattleFX.melee(q,{x:240,y:190},b,f,style)}else BattleFX.projectile(q,a,b,f,style,id,c.splash)
   }
  }
  function animate(now){if(closed||!stage.isConnected)return;if(now-last>=15){render(now);last=now}if(!reduced())frame=requestAnimationFrame(animate)}
  render(from);if(!reduced())frame=requestAnimationFrame(animate)
 }
 function deckEditor(d){draft=d;reset('deck');controls();el('h1',tr('deck'));const count=el('p','');const mean=slotPicker();const nav=el('nav');T.decks.forEach((v,i)=>btn(tr('preset')+' '+(i+1),()=>deckEditor(v.slice()),nav))
 const detail=el('div','');detail.className='info';detail.setAttribute('role','status')
 const preview=btn('previewCard',()=>inspectCard(inspected),section);preview.disabled=true
 const grid=el('div');grid.className='rack'
 const save=btn('save',()=>{saved=draft.slice();bank[slot]=saved.slice();store('slots',JSON.stringify({active:slot,decks:bank}));store('deck',JSON.stringify(saved));if(fromRush){fromRush=false;rushIntro()}else menu()},section,'gold')
 function refresh(){mean.textContent='Ø '+(draft.reduce((a,id)=>a+C[id].cost,0)/Math.max(1,draft.length)).toFixed(1)+' '+tr('mana');count.textContent=tr('choose8')+' '+draft.length+'/8';save.disabled=!T.validDeck(draft)}
 for(const c of C.slice(1)){
  const card=tile(c,grid,()=>{
   const i=draft.indexOf(c.id);let reason=''
   if(i>=0)draft.splice(i,1)
   else if(draft.length>=8)reason=tr('deckFull')
   else if(c.hero&&draft.some(id=>C[id].hero))reason=tr('heroLimit')
   else draft.push(c.id)
   card.classList.toggle('on',draft.includes(c.id));card.setAttribute('aria-pressed',String(draft.includes(c.id)))
   detail.textContent=(reason?reason+' — ':'')+name(c.id)+' · '+describe(c);inspected=c.id;preview.disabled=false;refresh();card.scrollIntoView({block:'nearest'})
  },draft.includes(c.id))
  card.setAttribute('aria-pressed',String(draft.includes(c.id)))
 }
 refresh()
 }
 function unlocked(i){if(i<36)return i===0||progress[i-1]>0;const r=Math.floor((i-36)/2),n=(i-36)%2;return Array.from({length:3},(_,k)=>progress[r*6+n*3+k]||0).reduce((a,b)=>a+b,0)>=5}
 function map(){reset('map');controls();el('h1',tr('campaign'));el('p',tr('completion')+' · '+Object.keys(progress).length+'/48 · '+Object.values(progress).reduce((a,b)=>a+b,0)+'/144 ★');const grid=el('div');grid.className='map';for(let r=0;r<6;r++){const banner=el('div','',grid);banner.className='realm-banner';realmArt(r,banner);el('h2',T.regions[r][lang],banner);for(const i of [r*6,r*6+1,r*6+2,r*6+3,r*6+4,r*6+5,36+r*2,37+r*2]){const data=Campaign.records[i],open=unlocked(i);const b=btn((i<36?tr('chapter')+' '+(i+1):tr('vault')+' '+(i-35))+' · '+data.title[lang],()=>story(i,true),grid);const stars=el('small','★'.repeat(progress[i]||0)+'☆'.repeat(3-(progress[i]||0)),b);stars.setAttribute('aria-label',(progress[i]||0)+'/3');b.disabled=!open;b.title=open?data.title[lang]:tr(i<36?'unlock':'vaultUnlock');b.style.background='linear-gradient(135deg,'+colors[r][0]+',#182c32)'}}}
 function story(id,narrate=false){if(!unlocked(id)){map();return}storyId=id;const d=Campaign.records[id];region=d.region;reset('story');controls();realmArt(region,section);el('h1',d.title[lang]);el('small',T.regions[region][lang]+' · '+(id<36?tr('chapter')+' '+(id+1):tr('vault')+' '+(id-35)));el('p',d.story[lang]);const info=el('div',tr('objective')+'\n'+Campaign.objectives[d.objective][lang]);info.className='info';el('p','★'.repeat(progress[id]||0)+'☆'.repeat(3-(progress[id]||0)));btn('listen',()=>speakText(d.story[lang]));const v=el('small','');v.className='voice-warning';btn('begin',()=>{stopVoice();start(false,id)},section,'gold');btn('back',map);if(narrate)speakText(d.story[lang])}
  function chooseArena(parent){const label=el('label',tr('region'),parent);const sel=el('select','',label);T.regions.forEach((v,i)=>sel.add(new Option(v[lang],i)));sel.value=region;sel.onchange=()=>{region=+sel.value;if(tour)stageNo=region*8+stageNo%8;if(screen==='training')training(trainingMode);else if(screen==='rushIntro')rushIntro()}}
 async function cancelQueue(){try{await client.request('queue','DELETE');clearTimeout(poll);waiting=null;game=null;msg='';menu()}catch{msg=tr('connection');onlineMenu()}}
 function onlineMenu(){reset('online');controls();el('h1',tr('online'));chooseArena(section);btn('find',()=>join({}),section,'gold');btn('room',()=>join({create:true}));const f=el('input');f.placeholder=tr('code');f.setAttribute('aria-label',tr('code'));f.maxLength=10;btn('join',()=>join({room:f.value.trim().toUpperCase()}));if(waiting){el('p',tr('waiting'));if(waiting.room)el('p',tr('code')+': '+waiting.room);btn('exit',cancelQueue)}if(msg)el('p',msg)}
 async function join(data){if(busy)return;busy=true;try{const current=await client.request('duel');if(current.liveVersion===4&&(current.state==='playing'||current.state==='waiting'))receive(current);else if(current.state==='playing'||current.state==='waiting'){msg=tr('order');onlineMenu()}else receive(await client.request('queue','POST',{live:true,liveVersion:4,deck:saved,arena:region,...data}))}catch(e){msg=tr(strings[e.message]?e.message:'connection');onlineMenu()}finally{busy=false}}
 function receive(g){if(closed)return;if(game&&game.match===g.match&&(g.round<game.round||(g.round===game.round&&game.submitted[game.side]&&!g.submitted?.[game.side]&&g.state!=='finished'))) {schedule();return}if(g.liveVersion!==4){clearTimeout(poll);msg=tr('offlineServer');onlineMenu();return}if(g.state==='waiting'){waiting=g;onlineMenu();schedule();return}if(g.state==='playing'||g.state==='finished'){waiting=null;local=null;level=null;setGame(g);schedule()}}
 function schedule(){clearTimeout(poll);if(!client||closed||game?.state==='finished'||(!waiting&&!game))return;poll=setTimeout(async()=>{if(busy){schedule();return}try{receive(await client.request('duel'))}catch{msg=tr('connection');if(screen==='battle')paint();else onlineMenu();schedule()}},1400)}
 let suppressClick=false,timer=0,deadline=0,paused=false,left=2000,drag=null
 // Same real-time rules and decks everywhere. The old story save is independent.
 let tour=false,stageNo=0,fromRush=false,day=0
 const medals=Array(48).fill(0)
 try{
  const v=JSON.parse(localStorage.getItem('ff.tactics.riverStars')||'[]')
  medals.forEach((_,i)=>{if(Number.isInteger(v?.[i])&&v[i]>0&&v[i]<=3)medals[i]=v[i]})
 }catch{}
 const levelDeck=n=>{const r=Math.floor(n/8),j=n%8;return T.chapterDeck(j<6?r*6+j:36+2*r+j-6)}
 const levelLabel=()=>tr('levels')+' · '+(stageNo+1)+'/48'
 function guide(){
  const rules=el('details');rules.className='riverGuide'
  el('summary',tr('rules'),rules)
  el('p',tr('rushInfo'),rules);el('p',tr('riverOpen'),rules);el('p',tr('riverRule'),rules);el('p',tr('pointsRule'),rules);el('p',tr('riverStars'),rules)
  return rules
 }
 function rushIntro(){
  if(region===0)TacticsArt.deluxeReady(0).catch(()=>{});
  reset('rushIntro');day=Math.floor(Date.now()/86400000);if(variant===3)region=Math.floor((day%48)/8);section.className='riverLobby';controls()
  const hero=el('div');hero.className='riverVista'
  realmArt(region,hero)
  const title=el('div','',hero)
  el('small','FABLEFANG   /   RIVER RUSH',title)
  const face=el('canvas','',hero);face.width=face.height=240
  face.style.cssText='position:absolute;width:auto;height:97%;bottom:0;right:-4%;max-width:46%;object-fit:contain;filter:drop-shadow(0 6px 6px #0009)'
  const lead=variant===3?levelDeck(day%48)[0]:tour?levelDeck(stageNo)[0]:saved.find(i=>C[i].hero)||saved.find(i=>C[i].type==='troop')||1
  const ctx=face.getContext('2d');ctx.translate(120,165)
  let lastPose=-100
  function pose(t){
   if(!face.isConnected||closed)return
   if(t-lastPose>=31){lastPose=t;ctx.clearRect(-120,-165,240,240);RealmRig3D.draw(ctx,lead,211,0,{tijd:t/1000,yaw:-.32+.25*Math.sin(t*.0016),alive:true,quality:1})}
   if(!reduced())frame=requestAnimationFrame(pose)
  }
  pose(0)
  RealmRig3D.warm([2,...saved.filter(i=>C[i]?.type==='troop')])
  el('h1',T.regions[region][lang],title)
  const tabs=el('div');tabs.className='riverTabs'
  btn('rush',()=>{tour=false;rushIntro()},tabs,tour?'':'on')
  const campaign=btn('levels',()=>{tour=true;variant=0;stageNo=region*8+stageNo%8;rushIntro()},tabs,tour?'on':'')
  campaign.dataset.tour='true'
  el('small','  '+medals.reduce((a,b)=>a+b,0)+'/144 ★',campaign)
  if(variant!==3)chooseArena(section)
  const mode=el('select');mode.setAttribute('aria-label',tr('mode'))
  for(const key of ['rush','flux','draftRush','daily'])mode.add(new Option(tr(key),mode.length))
  mode.selectedIndex=variant;mode.onchange=()=>{variant=mode.selectedIndex;rushIntro()}
  if(tour){
   mode.remove()
   const grid=el('div');grid.className='riverLevels'
   for(let j=0;j<8;j++){
    const n=region*8+j
    const b=btn(String(n+1),()=>{stageNo=n;rushIntro()},grid,n===stageNo?'on':'')
    b.dataset.level=String(n+1);b.setAttribute('aria-pressed',String(n===stageNo))
    el('small','★'.repeat(medals[n])+'☆'.repeat(3-medals[n]),b)
   }
   el('p',tr('riverStars'))
  }else if(variant)el('p',tr(variant===1?'fluxInfo':variant===3?'dailyRule':'draftInfo'))
  const enemy=variant===3?levelDeck(day%48):tour?levelDeck(stageNo):T.decks[(region+1)%6]
  if(variant!==2){
   const label=el('div',tour?levelLabel():tr('duskward'));label.className='rivalTitle'
   el('span',tr('duskward')+'  ·  '+name(enemy[0]),label).hidden=!tour
   const line=el('div');line.className='rivalHand'
   for(const id of enemy){
    const c=C[id],slot=el('div','',line);slot.title=name(id)+' · '+describe(c)
    const face=art(c);face.setAttribute('aria-label',name(id));slot.append(face);el('b',String(c.cost),slot)
   }
  }
  btn('begin',startRush,section,'gold')
  if(variant!==3)btn('deck',()=>{fromRush=true;deckEditor(saved.slice())})
  btn('gallery',()=>inspectCard(C[lead]?.hero?lead:1,true),section,'galleryLink')
  const help=guide()
  if(entry==='riverHelp'){help.open=true;entry='rush';requestAnimationFrame(()=>help.scrollIntoView({block:'nearest'}))}
 }
 function award(){
  if(!tour)return
  const won=game.winner===0
  const stars=won?1+game.units.filter(u=>u.type==='tower'&&u.side===0&&!u.king&&u.hp>0).length:0
  if(!replaying&&stars>medals[stageNo]){
   medals[stageNo]=stars;store('riverStars',JSON.stringify(medals))
  }
  el('p',levelLabel()+'   '+ '★'.repeat(stars)+'☆'.repeat(3-stars)).className='starResult'
  if(won&&stageNo<47)btn('riverNext',()=>{stageNo++;region=Math.floor(stageNo/8);local=game=null;rushIntro()},section,'gold')
  btn('levels',()=>{game=local=null;rushIntro()})
 }
 let buffered=null
 function almostReady(card){
  return game.rush&&!paused&&!replaying&&card.cost>game.players[0].mana&&card.cost<=game.players[0].mana+(game.flux||game.round>=20?2:1)
 }
 function selectInPlace(){
  const info=section.querySelector('.info')
  info.textContent=msg||(selected?name(selected)+' · '+describe(C[selected]):tr(replaying?'replayRush':'dragHint'))
  info.classList.toggle('idle-hint',!selected&&!msg)
  section.querySelectorAll('.rack button').forEach((b,i)=>{
   const active=i<4&&game.players[0].hand[i]===selected
   b.classList.toggle('on',active)
   if(i<4)b.setAttribute('aria-pressed',String(active))
  })
  section.querySelector('nav button').disabled=paused||replaying||!selected&&!targetMode&&!msg
  if(reduced())drawBoard(section.querySelector('.board canvas'))
 }
 function heroAction(){
  selected=0;buffered=null
  if(!game.rush){targetMode='hero';msg=tr('choosePower');paint();return}
  const hero=game.units.find(u=>u.side===game.side&&C[u.id]?.hero)
  if(!hero||hero.freeze||hero.silence){msg=tr('powerError');selectInPlace();return}
  if(['blink','palisade'].includes(C[hero.id].hero)){
   firstTarget=hero.uid;targetMode='destination';msg=tr('aimHero');selectInPlace()
  }else{power={uid:hero.uid};instant()}
 }
 let recording=null,replaying=false,cursor=0,stats=null
 // Points are the current structural damage plus objectives, never a second win condition.
 const points=(g,side)=>{
  const keep=g.units.some(u=>u.type==='tower'&&u.king&&u.side!==side&&u.hp>0)
  const hp=g.units.reduce((n,u)=>n+(u.type==='tower'&&u.side!==side?Math.max(0,u.hp):0),0)
  return (60-hp)*10+g.crowns[side]*100+(keep?0:300)
 }
 function updateScore(g){
  const panel=section.querySelector('.status')
  if(!panel||!g.rush)return
  const values=[points(g,0),points(g,1)]
  const stamp=values.join('/')+':'+g.crowns.join('/')
  if(stamp===panel.dataset.score)return
  panel.dataset.score=stamp
  panel.setAttribute('aria-label',tr('points')+' · '+tr('sunward')+' '+values[0]+' · '+tr('duskward')+' '+values[1])
  panel.querySelectorAll('b').forEach((b,i)=>{
   const prev=Number(b.dataset.value||0)
   b.dataset.value=values[i]
   b.replaceChildren()
   el('span',String(values[i]),b)
   el('small','♛ '+g.crowns[i],b)
   if(values[i]>prev&&!reduced()&&g.state==='playing'){
    const pop=el('i','+'+(values[i]-prev),b)
    pop.onanimationend=()=>pop.remove()
   }
  })
 }
 function gameBreakdown(){
  const statsView=el('details');statsView.className='riverGuide breakdown'
  el('summary',tr('byCard'),statsView)
  el('p',tr('pointsRule'),statsView)
  for(const side of [0,1]){
   const group=el('div','',statsView);group.className='performance'
   el('h3',tr(side?'duskward':'sunward'),group)
   el('small',tr('playedRush'),group);el('small',tr('strikeRush'),group)
   for(const [id,value] of [...stats.byCard[side]].sort((a,b)=>b[1].attacks-a[1].attacks||a[0]-b[0])){
    const line=el('span',name(id),group);line.prepend(art(C[id]))
    el('b',String(value.plays),group);el('b',String(value.attacks),group)
   }
  }
 }
 let slot=0
 const bank=Array(12).fill(null)
 try{
  const cache=JSON.parse(localStorage.getItem('ff.tactics.slots')||'{}')
  bank.forEach((v,i)=>{if(T.validDeck(cache.decks?.[i]))bank[i]=cache.decks[i]})
  if(Number.isInteger(cache.active)&&bank[cache.active])slot=cache.active
 }catch{}
 if(!bank[slot])bank[slot]=saved.slice()
 function slotPicker(){
  const row=el('div');row.className='slotPicker'
  const picker=el('select','',row);picker.setAttribute('aria-label',tr('slots'))
  bank.forEach((deck,i)=>picker.add(new Option(tr('slots')+' '+(i+1)+' · '+(deck?name(deck.find(id=>C[id].hero)||deck[0]):'—'),i)))
  picker.value=slot
  picker.onchange=()=>{
   slot=Number(picker.value)
   if(bank[slot])deckEditor(bank[slot].slice())
  }
  const mean=el('span','',row);mean.className='mean'
  return mean
 }
 function recordStats(previous,g){
  if(!stats||!previous||!g.rush)return
  for(const ev of g.events){
   if(C[ev.id]&&['attack','deploy','spell'].includes(ev.type)){
    const map=stats.byCard[ev.side],v=map.get(ev.id)||{plays:0,attacks:0}
    if(ev.type==='attack')v.attacks++;else v.plays++
    map.set(ev.id,v)
   }
   if(ev.type==='attack')stats.strikes[ev.side]++
   if(ev.type==='deploy'||ev.type==='spell')stats.cards[ev.side]++
  }
  for(const tower of previous.units.filter(u=>u.type==='tower')){
   const hp=g.units.find(u=>u.uid===tower.uid)?.hp||0
   stats.damage[1-tower.side]+=Math.max(0,tower.hp-hp)
  }
 }
 function report(){
  const panel=el('div');panel.className='rushReport'
  for(const [key,pair] of [['playedRush',stats.cards],['strikeRush',stats.strikes],['damageRush',stats.damage],['points',[points(game,0),points(game,1)]]]){
   const line=el('div','',panel)
   el('strong',String(pair[0]),line);el('span',tr(key),line);el('strong',String(pair[1]),line)
   const meter=el('i','',line)
   meter.style.setProperty('--share',(pair[0]+pair[1]?100*pair[0]/(pair[0]+pair[1]):50)+'%')
  }
  gameBreakdown()
  btn('watchRush',()=>launchRush(true))
 }
 function startRush(){
  level=null;const pick=variant===2?Math.floor(Math.random()*T.decks.length):region
  local=variant===3?T.make(levelDeck(day%48),levelDeck(day%48),region,day):T.make(variant===2?T.decks[pick]:saved,tour?levelDeck(stageNo):T.decks[(pick+1)%6],region,tour?(13007+stageNo*8191):Date.now()>>>0);T.openRush(local)
  if(variant===3)local.players[1].deck=local.players[0].deck.slice()
  if(variant===1){local.flux=true;for(const player of local.players)player.mana=10}
  recording={initial:JSON.stringify(local),actions:[]}
  launchRush(false)
 }
 function launchRush(watch){
  buffered=null;replaying=watch;cursor=0
  if(watch)local=JSON.parse(recording.initial)
  RealmRig3D.warm([2,...local.players.flatMap(p=>p.deck)])
  stats={byCard:[new Map(),new Map()],cards:[0,0],strikes:[0,0],damage:[0,0]}
  orders=[];power=null;selected=0;msg='';drag=null;targetMode='';firstTarget=null
  actors.clear();scene=null;ambientTerrain=null;pausedAt=0;offset=0;previousFrame=0;game=null;lastEvents='';paused=false;deadline=performance.now()+2000;setGame(T.view(local,0))
  // Do not consume match time while the first arena and hand are being built.
  deadline=performance.now()+2000
  clearInterval(timer);timer=setInterval(tick,25)
  playRecorded()
 }
 function playRecorded(){
  while(replaying&&local.state==='playing'&&recording.actions[cursor]?.pulse===(local.pulse||0)){
   const action=recording.actions[cursor++]
   instant(JSON.parse(action.order))
  }
 }
 function pauseRush(){
  if(paused){offset+=performance.now()-pausedAt;pausedAt=0;deadline=performance.now()+left;paused=false}
  else{if(buffered){buffered=null;selected=0;msg=''}pausedAt=performance.now();left=Math.max(0,deadline-performance.now());paused=true;drag=null}
  paint()
 }
 function onVisibility(){if(document.hidden&&screen==='battle'&&game?.rush&&game.state==='playing'&&!paused)pauseRush()}
 document.addEventListener('visibilitychange',onVisibility)
 function tick(){
  if(closed||screen!=='battle'||!game?.rush||game.state!=='playing'){clearInterval(timer);return}
  if(paused)return
  if(document.hidden){pauseRush();return}
  const now=performance.now(),ms=Math.max(0,deadline-now)
  const clock=section.querySelector('header span')
  if(clock){
   const seconds=Math.ceil(((game.round>30?36:30)-game.round)*2+ms/1000)
   clock.classList.toggle('urgent',seconds<=10)
   const clockTitle=tour?'#'+(stageNo+1)+(replaying?' ↻':game.round>30?' +':''):tr(replaying?'replayRush':game.round>30?'sudden':seconds<=10?'finalRush':'rush')
   const label=clockTitle+' · '+seconds+'s'+(game.flux||game.round>=21?'  ×2':'')
   if(clock.textContent!==label)clock.textContent=label
  }
  const meter=section.querySelector('.meter i')
  const mana=Math.min(10,game.players[0].mana+(1-ms/2000)*(game.flux||game.round>=20?2:1))
  if(meter){const width=Math.round(mana*100)/10+'%';if(meter.style.width!==width)meter.style.width=width}
  if(busy)return
  if(!replaying){
   section.querySelectorAll('.rack button.poor').forEach(b=>{const charge=Math.min(100,Math.round(100*mana/Number(b.querySelector('.cost').textContent)))+'%';if(b.style.getPropertyValue('--charge')!==charge)b.style.setProperty('--charge',charge)})
  }
  // Yield between catch-up batches so a delayed frame never locks touch input.
  const budget=now>deadline+2000?20:5,workStart=performance.now()
  for(let i=0;i<budget&&local.state==='playing'&&now>=deadline-1900+(local.pulse%20||0)*100;i++){
   T.pulse(local)
   const boundary=local.pulse%20===0
   if(boundary)deadline+=2000
   if(!boundary&&!local.events.length&&local.state==='playing'){playRecorded();if(performance.now()-workStart>8)break;continue}
   const next=T.view(local,0)
   if(next.state!=='playing'){drag=null;lastEvents='';setGame(next);return}
   prepareMotion(game,next);game=next
   if(reduced()){const board=section.querySelector('.board canvas');if(board)drawBoard(board);if(!next.free&&next.events.some(e=>e.type==='attack'))nativeMessage('pulse','hit')}
   if(next.events.some(e=>e.type==='destroy'))feedback('destroy')
   const p=next.players[0]
   if(boundary&&next.round===21&&!next.flux&&!reduced()){
    meter?.animate?.([{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:900})
   }
   if(boundary){
    section.querySelector('.row span').textContent=tr('mana')+' '+p.mana+'/10'
    section.querySelectorAll('.rack button').forEach((b,i)=>{if(i<4)b.classList.toggle('poor',C[p.hand[i]].cost>p.mana)})
   }
   updateScore(next)
   section.querySelector('nav').children[1].disabled=replaying||p.heroUsed||!next.units.some(u=>u.side===0&&C[u.id]?.hero)
   if(buffered&&boundary){
    let card=buffered;buffered=null
    if(local.free&&C[card.id].type!=='spell'){const spot=assisted(local,card,0);card={id:card.id,x:spot.x,y:spot.y}}
    const err=T.validate(local,0,{round:local.round,cards:[card]})
    if(!err){orders=[card];instant()}
    else{msg=tr(err==='target'?'target':'placement');selectInPlace()}
   }
   playRecorded()
   if(performance.now()-workStart>8)break
  }
 }
 function instant(command){
  const order=command||{round:game.round,cards:orders,...(power?{power}:{})}
  const err=T.castNow(local,order)
  if(!err&&!replaying)recording.actions.push({pulse:local.pulse||0,order:JSON.stringify(order)})
  orders=[];power=null;targetMode='';selected=0
  if(err){msg=tr(err==='mana'?'manaError':err==='placement'?'dropOccupied':'order');if(game.rush)selectInPlace();else paint();return}
  const hand=game.players[0].hand
  lastEvents='';msg='';const next=T.view(local,0)
  if(next.state!=='playing'||!section.querySelector('.rack'))setGame(next)
  else{
   prepareMotion(game,next);game=next
   if(next.events.some(e=>e.type==='destroy'))feedback('destroy')
   else if(next.events.some(e=>e.type==='spell'))feedback('spell')
   else if(next.events.some(e=>e.type==='deploy'))feedback('deploy')
   nativeMessage('pulse','tap')
   const rack=section.querySelector('.rack');if(order.cards.length){rack.replaceChildren();renderRack(rack)}
   const p=next.players[0];section.querySelector('.row span').textContent=tr('mana')+' '+p.mana+'/10'
   const meter=section.querySelector('.meter i');if(meter)meter.style.width=p.mana*10+'%'
   updateScore(next)
   const powerButton=section.querySelector('nav').children[1];powerButton.disabled=replaying||p.heroUsed||!next.units.some(u=>u.side===0&&C[u.id]?.hero)
   selectInPlace()
  }
  if(!reduced()&&game.state==='playing'&&order.cards.length){
   const slots=section.querySelectorAll('.rack button')
   game.players[0].hand.forEach((id,i)=>{
    const from=hand.includes(id)?hand.indexOf(id):4
    if(from===i||!slots[i]||!slots[from])return
    const dx=slots[from].offsetLeft-slots[i].offsetLeft
    slots[i].animate?.([
     {transform:'translateX('+dx+'px) scale('+(from===4?.76:1)+')',opacity:from===4?.4:1},
     {transform:'translateY(-3px)',offset:.8},{transform:'none'}
    ],{duration:245,easing:'cubic-bezier(.22,.74,.34,1)'})
   })
  }
 }
 function start(beginner=false,chapter=null){pausedAt=0;level=chapter;const opponent=chapter===null?T.decks[(region+1)%6]:T.chapterDeck(chapter);local=T.make(saved,opponent,region,Date.now()>>>0,beginner);finishedSaved=false;game=null;lastEvents='';lastRound=0;setGame(T.view(local,0));speak('round',game.round)}
 function setGame(g){const previous=game;const fresh=!game||g.round!==game.round||g.match!==game.match;if(fresh){selected=0;orders=[];power=null;priority={};targetMode='';firstTarget=null;msg='';lastRound=g.round;if(game&&!g.rush)speak(g.events.some(e=>e.tower)?'castleDown':'round',g.round)}game=g;region=g.region;const signature=(g.match||'local')+':'+g.round+':'+g.state+':'+g.events.length;if(signature!==lastEvents){lastEvents=signature;prepareMotion(previous,g);fxUntil=performance.now()+(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:duration);if(g.events.some(e=>e.type==='destroy'))feedback('destroy');else if(g.events.some(e=>e.type==='spell'))feedback('spell');else if(g.events.some(e=>e.type==='attack')&&fxUntil<=performance.now())feedback('attack');else if(g.events.some(e=>e.type==='deploy'))feedback('deploy');if(g.state==='finished'){feedback(g.winner===null?'select':g.winner===g.side?'win':'lose');speak(g.winner===null?'draw':g.winner===g.side?'win':'lose');if(local&&level!==null&&!finishedSaved&&g.winner===g.side){const points=Campaign.score(level,g);progress[level]=Math.max(progress[level]||0,points);store('progress',JSON.stringify(progress));finishedSaved=true}}}paint()}
 function quit(){if(!game||local||game.state==='finished'){if(local&&game?.state==='playing'&&!confirm(tr('leaveTraining')))return;clearTimeout(poll);game=null;local=null;const chapter=level;level=null;if(chapter!==null&&chapter!==undefined)story(chapter);else menu();return}if(!confirm(tr('resign')))return;client.request('queue','DELETE').then(()=>{clearTimeout(poll);game=null;waiting=null;menu()}).catch(()=>{msg=tr('connection');paint()})}
 const arenaPoint=(x,y)=>game.free?
  {x:Math.round(Math.max(T.rushGeometry.minX,Math.min(T.rushGeometry.maxX,x/80-.5))*10000)/10000,y:Math.round(Math.max(T.rushGeometry.minY,Math.min(T.rushGeometry.maxY,y/80-.5))*10000)/10000}:
  {x:Math.floor(x/80),y:Math.floor(y/80)}
 const sameSpot=(v,p)=>game.free?Math.hypot(v.x-p.x,v.y-p.y)<.48:v.x===p.x&&v.y===p.y
 const pos=(u,s)=>s===0?{x:u.x,y:10-u.y}:{x:6-u.x,y:u.y}
 let overlay=null,scene=null,sceneRegion=-1,previousFrame=0,offset=0,pausedAt=0
 const motionPref=window.matchMedia?.('(prefers-reduced-motion: reduce)'),visible=new Map(),actors=new Map(),reduced=()=>!!motionPref?.matches
 const timeNow=()=>game?.rush?(pausedAt||performance.now())-offset:performance.now()
 const duration=1120,clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
 let ambient=null,ambientKey='',ambientStamp=0,ambientTerrain=null
 let deluxeRequested=false,terrain=null,terrainRegion=-1,terrainFree=null,paths=new Map(),shots=new Map(),fallen=[],oldUnits=new Map(),batches=[],hpTracks=new Map()
 TacticsArt.ready.then(()=>{terrain=null}).catch(()=>{})
 const arrivals=new Map(),presentation=new Map();let groundMarks=[],dropFlash=null,renderBudget=BattleBudget.create()
 function groundMark(m){groundMarks.push(m);if(groundMarks.length>100)groundMarks.shift()}
 function prepareMotion(previous,g){
  recordStats(previous,g)
  const span=g.rush?660:duration,now=timeNow(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const fresh=!previous||previous.match!==g.match||previous.side!==g.side||previous.region!==g.region
  if(fresh){actors.clear();visible.clear();arrivals.clear();presentation.clear();groundMarks=[];dropFlash=null;renderBudget=BattleBudget.create()}
  if(g.rush&&!reduced&&!fresh){
   for(const [id,t] of arrivals)if(now-t>720)arrivals.delete(id)
   for(const u of g.units)if(!previous.units.some(v=>v.uid===u.uid))arrivals.set(u.uid,now)
  }
  if(fresh||reduced){paths=new Map();shots=new Map();fallen=[];batches=[];hpTracks=new Map()}
  else{
   for(const [id,p] of paths)if(p.end+(g.free?140:0)<=now||!g.units.some(u=>u.uid===id))paths.delete(id)
   for(const [id,p] of shots)if(g.free?(p.canceledAt!==undefined?now>=p.canceledAt+155:p.impactStamp!==undefined?now>=p.impactStamp+Math.max(120,(p.event.visualMs||660)*.22):now>p.end+1600):p.end<=now)shots.delete(id)
   for(const [id,p] of hpTracks)if(p.end<=now)hpTracks.delete(id)
   fallen=fallen.filter(u=>u.end>now);batches=batches.filter(b=>b.end>now)
  }
  const incoming=new Map(),attacks=g.events.some(e=>e.type==='attack'),impact=g.events.some(e=>e.type==='impact')
  oldUnits=new Map((fresh?[]:previous.units).map(u=>[u.uid,u]))
  if(!reduced&&g.events.some(e=>e.type!=='move')){const events=g.events.filter(e=>e.type!=='move');batches.push({events,start:now,end:now+Math.max(span,...events.map(e=>(e.visualMs||0)+(g.free&&e.type==='attack'?1600:0))),span,attacks,impactPlayed:false,heard:new Set()})}
  for(const e of g.events){
   if(e.type==='power'){const hero=g.units.find(u=>u.id===e.id&&u.side===e.side);if(hero){const actor=actors.get(hero.uid);actor?.speel('speciaal');if(actor){actor.specialUntil=now+600;if(g.free&&e.to&&(e.power==='blink'||e.power==='wander'))actor.last={...pos(e.to,g.side)}}}}
   if(e.type==='destroy')actors.get(e.uid)?.speel('verslagen')
   if(e.type==='finish')for(const u of g.units)if(u.side===g.winner&&u.type==='troop')actors.get(u.uid)?.speel('winnen')

   if(e.type==='move'||e.type==='recoil'){
    if(e.type==='recoil'){const actor=actors.get(e.uid);if(actor)actor.recoilUntil=now+260}
    if(!incoming.has(e.uid))incoming.set(e.uid,[pos(e.from,g.side)])
    incoming.get(e.uid).push(pos(e.to,g.side))
   }
   if(e.type==='cancelStrike'){
    const a=shots.get(e.uid);if(a?.event.key===e.key){if(g.free&&!reduced){a.cancelPhase=BattleMotion.attackFrame(a,now).phase;a.canceledAt=now}else shots.delete(e.uid)}
    for(const batch of batches)for(const ev of batch.events)if(ev.key===e.key&&ev.type==='attack')ev.canceled=true
   }
   if(e.type==='release'){
    if(g.free){
     const activeShot=shots.get(e.uid);if(activeShot?.event.key===e.key)activeShot.releaseStamp=now
     const center=pos(e,g.side),v=visible.get(e.uid),actor=actors.get(e.uid),m=actor?.muzzle||v?.muzzle
     const source=v||{x:center.x*80+40,y:center.y*80+40}
     for(const batch of batches)for(const ev of batch.events)if(ev.type==='attack'&&ev.key===e.key){
      if(e.aim){ev.lockedTo=e.aim;ev.lockedFrom={x:e.x,y:e.y};ev.arc=e.arc}
      ev.firedAt=now;ev.fromScreen={x:source.x+(ev.melee?0:m?.x||0),y:source.y+(ev.melee?0:m?.y??-23)}
      ev.flightMs=Math.max(100,(ev.impactAt-ev.releaseAt)*100);batch.end=Math.max(batch.end,now+ev.flightMs+180)
     }
    }
    if(!e.melee&&sound)cues.play(e.id,'release')
   }
   if(e.type==='guard'&&sound)cues.play(e.id,'release')
   if(e.type==='miss'&&sound)cues.play(e.id,'attack')
   if(g.free&&['impact','miss'].includes(e.type)){
    const activeShot=shots.get(e.uid);if(activeShot?.event.key===e.key)activeShot.impactStamp=now
    // Contact effects use the last visible body for a targeted hit and the
    // true world position for an aimed area attack.
    const hit=visible.get(e.target);if(hit&&!e.arc)e.contactScreen={x:hit.x,y:hit.y-9}
    for(const batch of batches)for(const ev of batch.events)if(ev.type==='attack'&&ev.key===e.key)ev.resolvedAt=now
    const style=Signature.style(e.styleId||e.id),heavy=['slam','hammer','stone','ram','fire'].includes(style.weapon)||e.splash||e.arc
    if(!reduced&&heavy){const z=pos(e,g.side);groundMark({x:z.x*80+40,y:z.y*80+48,start:now,life:3400,radius:e.splash?55:33,seed:e.uid})}
   }
   if(e.type==='chain'&&sound)cues.play(12,'release')
   if(e.type==='ember'&&sound)cues.play(48,'release')
   if(e.type==='impact'){
    if(sound)cues.play(e.styleId,'attack')
    nativeMessage('pulse','hit')
   }
   if(e.type==='attack'){
    e.styleId=Signature.tower(oldUnits.get(e.uid)||g.units.find(u=>u.uid===e.uid))
    if(sound&&reduced&&!g.free)cues.play(e.styleId,'attack')
   }else if(sound&&['power','spell','deploy'].includes(e.type))cues.play(e.id,e.type)
   if(e.type==='attack')shots.set(e.uid,{event:e,start:now,end:now+(reduced?0:e.visualMs||span)})
   if(!reduced&&e.type==='destroy'&&oldUnits.has(e.uid))fallen.push({...oldUnits.get(e.uid),x:e.x,y:e.y,fallStart:now,end:now+span*(g.free?.82:attacks?.86:.28)})
  }
  if(!reduced){
   for(const [id,points] of incoming){
    const unit=g.units.find(u=>u.uid===id),ms=g.rush?100*Math.max(1,(unit?.stepAt||g.pulse+1)-g.pulse):span*.56
    if(g.free){
     const prior=paths.get(id),previous=prior?.ms&&now<=prior.end+55?prior:null
     const recoil=g.events.some(e=>e.uid===id&&e.type==='recoil')
     const track=BattleMotion.segment(points[0],points.at(-1),now,recoil?130:ms,previous,recoil)
     track.points=points;paths.set(id,track)
    }else paths.set(id,{points,start:now,end:now+ms})
   }
   for(const u of g.units){
    const before=oldUnits.get(u.uid);if(g.free&&before&&!incoming.has(u.uid)&&Math.hypot(u.x-before.x,u.y-before.y)>.001){paths.delete(u.uid);const actor=actors.get(u.uid);if(actor){actor.last=pos(u,g.side);actor.walk=0}presentation.delete(u.uid)}
    if(!before||before.hp===u.hp)continue
    const prior=hpTracks.get(u.uid),from=g.free&&prior?prior.from+(prior.to-prior.from)*ease(clamp((now-prior.start)/Math.max(1,prior.end-prior.start))):before.hp
    hpTracks.set(u.uid,{from,to:u.hp,delta:u.hp-before.hp,start:now+span*(g.free?0:attacks?.76:.06),end:now+span*(g.free?.29:attacks?.95:.3)})
   }
  }
 }
 function travel(points,t){
  const n=points.length-1,v=(game.rush?clamp(t):ease(clamp(t)))*n,i=Math.min(n-1,Math.floor(v)),f=v-i
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(n,i+2)]
  if(game.rush)return {x:b.x+(c.x-b.x)*f,y:b.y+(c.y-b.y)*f}
  const at=k=>b[k]+.5*f*((c[k]-a[k])+f*((2*a[k]-5*b[k]+4*c[k]-d[k])+f*(3*(b[k]-c[k])+d[k]-a[k])))
  return {x:at('x'),y:at('y')}
 }
 function glow(q,x,y,r,color){
  const gradient=q.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent')
  q.fillStyle=gradient;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill()
 }
 function aura(q,c,a,side,color){
  if(game.free){
   const z=pos(a,game.side),x=z.x*80+40,y=z.y*80+40
   q.save();q.fillStyle=color;q.strokeStyle='#e7d0ff';q.lineWidth=2;q.globalAlpha=.48
   q.beginPath()
   const shape=T.rushGeometry.shapes[c.shape],r=80*(shape?.r||0)
   if(shape?.kind==='line'){const dir=side===game.side?-1:1;q.rect(x-80*shape.halfWidth,y-80*(dir<0?shape.front:shape.back),160*shape.halfWidth,80*(shape.front+shape.back))}
   else if(shape?.kind==='square')q.rect(x-r,y-r,r*2,r*2)
   else if(shape?.kind==='diamond'){q.moveTo(x,y-r);q.lineTo(x+r,y);q.lineTo(x,y+r);q.lineTo(x-r,y);q.closePath()}
   else if(shape?.kind==='circle')q.arc(x,y,r,0,Math.PI*2)
   q.globalAlpha*=.55;q.fill();q.globalAlpha*=1.8;q.lineWidth=4;q.strokeStyle=color;q.stroke();q.lineWidth=1.5;q.strokeStyle='#fff4db';q.stroke();q.restore();return
  }
  for(let y=0;y<11;y++)for(let x=0;x<7;x++)if(T.area(c,a,{x,y},side)){
   const z=pos({x,y},game.side);glow(q,z.x*80+40,z.y*80+40,82,color)
  }
 }
 function landscape(cv,riverOnly=false){
  const q=cv.getContext('2d'),palette=colors[game.region],WW=560,HH=880
  if(!riverOnly){q.clearRect(0,0,WW,HH);q.fillStyle=palette[0];q.fillRect(0,0,WW,HH)
  const illustrated=(game.free&&TacticsArt.deluxe(q,game.region,0,0,WW,HH))||TacticsArt.ground(q,game.region,0,0,WW,HH)
  if(!illustrated){for(let i=0;i<80;i++){q.fillStyle=i%2?'#ffffff10':'#061c151a';q.beginPath();q.ellipse((i*127+11)%560,(i*193+37)%880,9+i%9,4+i%5,i%7,0,6.283);q.fill()}}
  const shade=q.createLinearGradient(0,0,0,HH);shade.addColorStop(0,game.free?'#47242328':'#2d12284c');shade.addColorStop(.42,'#25151c0a');shade.addColorStop(.58,'#142d320a');shade.addColorStop(1,game.free?'#0b244926':'#0b24494c');q.fillStyle=shade;q.fillRect(0,0,WW,HH)
  if(game.free){
   // A warm, diorama-style sun patch and soft canopy dapples behind all actors.
   const sunlight=q.createRadialGradient(170,170,15,170,170,320);sunlight.addColorStop(0,'#ffe9a025');sunlight.addColorStop(1,'#ffeeaa00');q.fillStyle=sunlight;q.fillRect(0,0,WW,HH)
   if(game.region===0)for(let i=0;i<14;i++){const x=i%2?480+(i*11%52):32+(i*17%44),y=(i*173+80)%880;
    q.save();q.translate(x,y);q.rotate((i%5-2)*.36);q.scale(1,.48);
    const g=q.createRadialGradient(0,0,4,0,0,45+i%3*9);g.addColorStop(0,'#20361d39');g.addColorStop(1,'#20361d00');q.fillStyle=g;q.fillRect(-65,-65,130,130);q.restore()
   }
  }
  }
  // River Rush draws the original canyon; turn-based tactics retains its river.
  if(!game.free){
  // Meandering banks follow the same invisible river boundary as the rules.
  const bank=(y,reverse=false)=>{const points=[0,75,120,190,255,325,385,440,510,560],wave=[0,5,0,-6,3,-4,5,0,-6,0];const curve=points.map((x,i)=>({x,y:y+wave[i]*(reverse?-1:1)}));if(reverse)curve.reverse();q.lineTo(curve[0].x,curve[0].y);for(let i=1;i<curve.length-1;i++){const a=curve[i],b=curve[i+1];q.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}const end=curve.at(-1);q.lineTo(end.x,end.y)}
  const ribbon=(top,bottom)=>{q.beginPath();q.moveTo(0,top);bank(top);bank(bottom,true);q.closePath()}
  ribbon(392,488);q.fillStyle='#192e297c';q.fill()
  ribbon(398,482);q.fillStyle='#8c9275';q.fill()
  ribbon(403,477);const water=q.createLinearGradient(0,400,0,480);const [deep,bright]=[['#146375','#50e7cf'],['#355495','#b5fcff'],['#a51e13','#ffbd32'],['#17555b','#8cf195'],['#066480','#4ee5ef'],['#692595','#ff72ed']][game.region]
  water.addColorStop(0,'#163749');water.addColorStop(.12,deep);water.addColorStop(.31,deep);water.addColorStop(.53,bright);water.addColorStop(.72,deep);water.addColorStop(.89,deep);water.addColorStop(1,'#143644');q.fillStyle=water;q.fill()
  q.save();q.clip();for(let i=0;i<70;i++){const x=(i*127+27)%WW,y=406+(i*19)%66,len=12+i%27;q.strokeStyle=i%4?'#d8f6e425':'#091d3835';q.lineWidth=1+i%3*.45;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+len*.5,y-3,x+len,y+1);q.stroke()}q.restore()
  for(let i=0;i<42;i++){const x=(i*71+18)%WW,y=(i%2?393:489)+Math.sin(i*1.4)*3;if(Math.abs(x-120)<48||Math.abs(x-440)<48)continue;
   const r=4+i%6,ry=2+i%4,g=q.createLinearGradient(x-r,y-ry,x+r,y+ry);g.addColorStop(0,'#d9d4a2');g.addColorStop(.42,'#7d8970');g.addColorStop(1,'#3b4b42')
   q.fillStyle='#192e2355';q.beginPath();q.ellipse(x+2,y+2,r+1,ry,0,0,6.283);q.fill()
   q.fillStyle=g;q.beginPath();q.ellipse(x,y,r,ry,i%5,0,6.283);q.fill()
  }
  for(const x of [120,440]){const stone=game.region===1||game.region===2||game.region===5;q.save();q.shadowBlur=10;q.shadowColor='#081813ac';q.shadowOffsetY=3;if(!TacticsArt.bridge(q,stone,x-44,375,88,130)){q.fillStyle='#926c45';q.fillRect(x-33,388,66,104);for(let y=393;y<488;y+=11){q.fillStyle='#d5b17c';q.fillRect(x-29,y,58,7)}}q.restore()}
  }else{
   if(!riverOnly){
    const grade=q.createLinearGradient(0,0,500,750);grade.addColorStop(0,"#ffbe582b");grade.addColorStop(.5,"#fafecc03");grade.addColorStop(1,"#12295547");q.fillStyle=grade;q.fillRect(0,0,560,880)
    for(const edge of [0,560]){const shade=q.createLinearGradient(edge,0,edge?431:129,0);shade.addColorStop(0,"#07182c8c");shade.addColorStop(1,"#16232300");q.fillStyle=shade;q.fillRect(edge?431:0,0,129,880)}
   }
   if(!riverOnly)AetherRift.court(q,game.region);AetherRift.banks(q,game.region);AetherRift.crossings(q,game.region)
  }
  if(!game.free)RealmFX.paint(q,game.region)
  const light=q.createRadialGradient(248,410,85,270,440,460)
  light.addColorStop(0,'#fff2c91a');light.addColorStop(.72,'#e1db8210');light.addColorStop(1,'transparent')
  q.fillStyle=light;q.fillRect(0,0,WW,HH)
  const vignette=q.createRadialGradient(280,440,210,280,440,520);vignette.addColorStop(0,'transparent');vignette.addColorStop(1,game.free?'#07152224':'#07152257');q.fillStyle=vignette;q.fillRect(0,0,WW,HH)
 }
 function drawUnit(q,c,x,y,size,tint,side=0,bob=0,facing=1,actor=null){
  if(c.type==='spell'){drawToken(q,c,x,y,size*.36,tint);return}
  q.save();q.translate(x,y)
  const aerial=c.air===true,fort=c.type==='tower',base=fort?size*.34:size*.29
  if(c.type==='troop'||fort){
   q.save();q.translate(10,base+7);q.rotate(-.30);q.scale(1,.51)
   const r=size*(fort?.61:.51),shadow=q.createRadialGradient(0,0,r*.18,0,0,r)
   shadow.addColorStop(0,'#071522ba');shadow.addColorStop(.52,'#0e203c75');shadow.addColorStop(1,'#0c182000')
   q.fillStyle=shadow;q.fillRect(-r,-r,r*2,r*2);q.restore()
  }
  q.fillStyle='#06161078';q.beginPath();q.ellipse(0,base+5,base*.94,base*.35,0,0,Math.PI*2);q.fill()
  q.strokeStyle=tint;q.lineWidth=1.6;q.beginPath();q.ellipse(0,base+3,base*.88,base*.34,0,0,Math.PI*2);q.stroke()
  q.fillStyle=tint+'18';q.fill()
  if(c.type==='building'&&actor){
   const style=BattleStyle[c.id],strength=.26+.12*Math.sin(actor.tijd*(1.6+c.id%5))
   q.save();q.globalAlpha*=strength;glow(q,0,-12,size*.7,style.color);q.restore()
  }
  if(fort&&game.free){
   ArenaFort.draw(q,c.king?0:c.lane==='left'?68:69,game.region,side,size)
   q.restore();return
  }
  if(fort){
   q.save();q.translate(0,base+2);q.scale(1,.48)
   q.fillStyle='#182438';q.beginPath();q.roundRect(-base-5,-base-4,base*2+10,base*2+8,8);q.fill()
   q.strokeStyle=tint;q.lineWidth=3;q.stroke();q.restore()
  }
  if(c.type==='building'&&game.free){ArenaStructure.draw(q,c.id,game.region,side,size);q.restore();return}
  if(BattleRig.styles[c.id]){
   RealmRig3D.draw(q,c.id,size,side,actor||{tijd:0,alive:true,yaw:side?.35:Math.PI-.35,quality:1});q.restore();return
  }
  if(c.type==='building'&&!actor&&Live.keys[c.id]){
   if(!portraits.has(c.id))portraits.set(c.id,Live.figure(c.id,0,0,size))
   actor=portraits.get(c.id)
  }
  const z=aerial?-6:0,h=fort?size*1.05:size,w=fort&&c.king?size*1.13:size
  q.save();if(c.type==='troop')q.scale(facing,1);if(actor?.img.naturalWidth){actor.y=base+2+z;actor.grootte=size;actor.teken(q);q.restore();q.restore();return}const rendered=TacticsArt.sprite(q,c,-w/2,-h/2-5+bob+z,w,h,side);q.restore();if(!rendered){q.restore();drawToken(q,c,x,y,size*.38,tint);return}
  if(c.hero||c.king){q.fillStyle=c.king?tint:'#ffdc8d';q.strokeStyle='#352913';q.lineWidth=2;q.beginPath();q.moveTo(0,-h/2-8);q.lineTo(5,-h/2-3);q.lineTo(0,-h/2+2);q.lineTo(-5,-h/2-3);q.closePath();q.stroke();q.fill()}
  q.restore()
 }
 const ghostCache=new Map()
 function drawGhost(q,c,x,y,size,tint){
  const key=[c.id,game.region,size,tint].join(':')
  if(!ghostCache.has(key)){
   const cv=document.createElement('canvas');cv.width=cv.height=216
   drawUnit(cv.getContext('2d'),c,108,108,size,tint,0)
   ghostCache.set(key,cv);if(ghostCache.size>32)ghostCache.delete(ghostCache.keys().next().value)
  }
  q.drawImage(ghostCache.get(key),x-108,y-108)
 }
 function drawBoard(cv,phase=clamp(1-(fxUntil-timeNow())/duration),withEffects=false){
  const q=cv.getContext('2d'),s=game.side,S=80,hud=[],placed=[],renderedTroops=[],post=[]
  if(!reduced())renderBudget.begin(performance.now(),actors,game.units.length)
  const visualQuality=!reduced()?renderBudget.level():2
  if(!terrain||terrainRegion!==game.region||terrainFree!==!!game.free){
   terrain=document.createElement('canvas');terrain.width=560;terrain.height=880;terrainRegion=game.region;terrainFree=!!game.free;landscape(terrain);if(!game.free){overlay=document.createElement('canvas');overlay.width=560;overlay.height=880;landscape(overlay,true)}
  }
  const stamp=timeNow(),dt=Math.max(0,Math.min(.08,(stamp-previousFrame)/1000));previousFrame=stamp
  if(game.free){
   // Static terrain and decorative animation share one composited layer.
   // Troops, spell effects, aiming and input still render at display cadence.
   const phase=game.round>30?2:game.flux||game.round>=21?1:0
   const staticView=reduced(),key=game.region+':'+phase+':'+visualQuality+':'+staticView
   const interval=staticView?Infinity:visualQuality===0?66:visualQuality===1?45:30
   if(!ambient){ambient=document.createElement('canvas');ambient.width=560;ambient.height=880}
   if(ambientTerrain!==terrain||ambientKey!==key||stamp-ambientStamp>=interval){
    const aq=ambient.getContext('2d')
    const elapsed=ambientTerrain===terrain?Math.min(.15,Math.max(0,(stamp-ambientStamp)/1000)):0
    ambientTerrain=terrain;ambientKey=key;ambientStamp=stamp
    aq.drawImage(terrain,0,0)
    if(!staticView){
     if(!scene||sceneRegion!==game.region){sceneRegion=game.region;scene=Live.arena(sceneRegion)}
     if(scene.img.naturalWidth){aq.save();aq.scale(560/836,880/1254);scene.teken(aq,elapsed,true,visualQuality);aq.restore()}
    }
    AetherRift.current(aq,game.region,stamp*.001,!staticView,visualQuality)
    if(phase)AetherRift.lightField(aq,game.region,staticView?0:stamp*.001,phase)
    AetherRift.draw(aq,game.region,stamp*.001,!staticView,visualQuality,phase)
   }
   q.drawImage(ambient,0,0)
  }else{
   q.drawImage(terrain,0,0)
   if(!reduced()){
    if(!scene||sceneRegion!==game.region){sceneRegion=game.region;scene=Live.arena(sceneRegion)}
    if(scene.img.naturalWidth){
     q.save();q.scale(560/836,880/1254);scene.teken(q,dt,false,visualQuality);q.restore();q.drawImage(overlay,0,0)
    }
    q.save();q.beginPath()
    for(const [x,w] of [[0,72],[168,224],[488,72]])q.rect(x,412,w,56)
    q.clip();q.lineCap='round'
    for(let i=0;i<38;i++){
     const t=stamp*.001,x=(i*173+t*(21+i%17))%600-35,y=415+i*37%49+2*Math.sin(i+t*2)
     q.globalAlpha=.32+.27*Math.sin(i+t*3);q.strokeStyle='#fffde4';q.lineWidth=1+i%3
     q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+7,y-3,x+13+i%15,y);q.stroke()
    }
    q.restore()
   }
  }
  if(game.free&&!reduced()){groundMarks=groundMarks.filter(m=>stamp<m.start+m.life);BattleFX.ground(q,groundMarks,stamp,game.region)}
  if(selected&&C[selected]?.type!=='spell'){
   if(game.free){
    const geo=T.rushGeometry,extra=T.freeTerritory(game,s,pos({x:3,y:4},s)),own=(10-geo.ownMaxY)*80+40,
     farTop=(10-geo.advanceMaxY)*80+40,farBottom=(10-geo.advanceMinY)*80+40,
     left=geo.minX*80+40,right=geo.maxX*80+40,bottom=(10-geo.minY)*80+40
    q.save();q.fillStyle='#270a2040';q.fillRect(0,0,560,extra?farTop:own)
    if(extra)q.fillRect(0,farBottom,560,own-farBottom)
    for(const [a,b] of extra?[[farTop,farBottom],[own,bottom]]:[[own,bottom]]){
     const wash=q.createLinearGradient(0,a,0,b);wash.addColorStop(0,'#82ffd431');wash.addColorStop(1,'#82ffd40a');q.fillStyle=wash;q.fillRect(left,a,right-left,b-a)
     q.strokeStyle='#b4ffdc';q.lineWidth=1.8;q.setLineDash([9,6]);q.strokeRect(left,a,right-left,b-a)
    }
    q.restore()
   }else{const mist=q.createLinearGradient(0,480,0,880);mist.addColorStop(0,'#a8f3bd38');mist.addColorStop(1,'#82e2d009');q.fillStyle=mist;q.fillRect(0,480,560,400)}
  }
  if(game.rush&&targetMode==='destination'){
   const hero=game.units.find(u=>u.uid===firstTarget)
   if(hero&&game.free){
    const p=pos(hero,s),r=C[hero.id].hero==='blink'?320:79.2
    q.save();q.strokeStyle='#ffe296';q.fillStyle='#e8cc5a18';q.lineWidth=2;q.beginPath();q.arc(p.x*80+40,p.y*80+40,r,0,Math.PI*2);if(C[hero.id].hero==='palisade'){q.moveTo(p.x*80+84.8,p.y*80+40);q.arc(p.x*80+40,p.y*80+40,44.8,0,Math.PI*2,true)}q.fill('evenodd');q.stroke();q.restore()
   }
   if(hero&&!game.free)for(let y=0;y<11;y++)for(let x=0;x<7;x++){
    if(Math.abs(x-hero.x)+Math.abs(y-hero.y)>4||T.validate(game,s,{round:game.round,cards:[],power:{uid:firstTarget,x,y}}))continue
    const z=pos({x,y},s)
    glow(q,z.x*80+40,z.y*80+40,26,'#ffe792c9')
   }
  }
  if(game.rush&&buffered){
   const z=pos(buffered,s),x=z.x*80+40,y=z.y*80+40
   q.save();q.globalAlpha=.72;drawUnit(q,C[buffered.id],x,y,74,'#dfafff',0)
   q.lineWidth=5;q.strokeStyle='#ffdc81';q.beginPath();q.arc(x,y,36,-Math.PI/2,Math.PI*(1.5-2*clamp((deadline-performance.now())/450)));q.stroke();q.restore()
  }
  for(const a of orders){
   const p=pos(a,s),c=C[a.id],x=p.x*S+40,y=p.y*S+40
   if(c.type==='spell')aura(q,c,a,s,'#c29dff99')
   glow(q,x,y,58,'#ffde87aa');q.strokeStyle='#ffe1a3';q.lineWidth=2;q.beginPath();q.arc(x,y,33,0,Math.PI*2);q.stroke()
   drawUnit(q,c,x,y,62,'#e5bf74',0)
  }
  if(!reduced()&&visualQuality>0)RealmFX.air(q,game.region,stamp*.001,visualQuality)
  // Spell clouds and bright blasts are behind living fighters; no opaque
  // effect may hide their color, silhouette or health.
  if(withEffects&&game.free)drawEffects(cv,'back',visualQuality)
  const previousVisible=new Map(visible);visible.clear();const now=timeNow(),units=game.units.concat(fallen.filter(u=>now<u.end))
  const ids=new Set(units.map(u=>u.uid)),positions=new Map()
  for(const id of actors.keys())if(!ids.has(id))actors.delete(id)
  for(const id of presentation.keys())if(!ids.has(id))presentation.delete(id)
  for(const u of units){
   const path=paths.get(u.uid),motion=path?clamp((now-path.start)/Math.max(1,path.end-path.start)):1
   const point=path&&motion<1?(game.free&&path.ms?BattleMotion.sample(path,now):travel(path.points,motion)):pos(u,s)
   positions.set(u.uid,{point,motion,path})
  }
  RealmRig3D.begin(q,visualQuality)
  for(const u of units.sort((a,b)=>game.free?(Number(!!b.end)-Number(!!a.end)||Number(a.type==='troop')-Number(b.type==='troop')||Number(a.air)-Number(b.air)||positions.get(a.uid).point.y-positions.get(b.uid).point.y||a.uid-b.uid):pos(a,s).y-pos(b,s).y||Number(a.air)-Number(b.air))){
   if(!u.end&&u.side!==s&&BattleVisibility.concealed(u,C[u.id],game.pulse||0))continue
   const {point:p,motion,path}=positions.get(u.uid)
   if(game.rush&&!reduced()&&u.type==='troop'){
    const a=actors.get(u.uid)
    if(!game.free&&a?.last&&Math.hypot(p.x-a.last.x,p.y-a.last.y)<1.6){
     // Exact critically damped tracking with a moving goal.
     const w=24,decay=Math.exp(-w*dt)
     for(const k of ['x','y']){
      const delta=a.last[k]-p[k],v='velocity'+k,b=(a[v]||0)+w*delta
      p[k]+=(delta+b*dt)*decay
      a[v]=(b-w*b*dt)*decay
     }
    }
   }
   const style=Signature.style(Signature.tower(u)),shot=shots.get(u.uid),mark=game.rush&&shot&&previousVisible.get(shot.event.target),
    aimPoint=shot&&(mark?{x:(mark.x-40)/80,y:(mark.y-40)/80}:pos(shot.event.to,s)),attack=game.free&&!reduced()?BattleMotion.attackFrame(shot,now):{phase:shot&&!reduced()?clamp((now-shot.start)/Math.max(1,shot.end-shot.start)):1,strength:1},attackPhase=attack.phase,tint=u.side===s?'#70c7da':'#e8846f'
   let x=p.x*S+40+(u.air?9:0),y=p.y*S+40-(u.air?10:0)
   if(shot&&attackPhase>.10&&attackPhase<1&&u.type==='troop'){
    const end=aimPoint,angle=Math.atan2(end.y-p.y,end.x-p.x),release=shot.event.releasePhase??style.release
    const curve=BattleMotion.pose(style.weapon,attackPhase,release,shot.event.charge),lunge=style.reach*curve.forward*attack.strength
    x+=Math.cos(angle)*lunge;y+=Math.sin(angle)*lunge
    if(shot.event.melee)y-=style.lift*curve.air*attack.strength
   }
   const hpt=hpTracks.get(u.uid),hpProgress=hpt?clamp((now-hpt.start)/(hpt.end-hpt.start)):1,hp=hpt?hpt.from+(hpt.to-hpt.from)*ease(hpProgress):u.hp
   const c=u.id?C[u.id]:{id:0,type:'tower',king:u.king,lane:u.lane}
   let poseState=presentation.get(u.uid);if(!poseState){poseState={};presentation.set(u.uid,poseState)}
   const compact=game.free&&u.type==='troop'&&units.some(v=>v!==u&&!v.end&&v.type==='troop'&&Math.hypot(u.x-v.x,u.y-v.y)<1.07)?.85:1
   const scaleCrowd=game.free&&!reduced()?(poseState.scale=BattleMotion.easedOffset(poseState.scale??compact,compact,dt,12)):compact
   const size=game.rush&&u.type==='troop'?scaleCrowd*(u.squad?68:c.hero?130:u.max>=19?119:u.max>=13?110:u.air?97:96):u.type==='tower'?(u.king?115:100):u.type==='building'?84:u.air?68:Math.min(76,60+Math.max(0,(c.hp||0)-6)*.65)
   const bob=motion<1?Math.sin(motion*Math.PI*8)*2.5:0
   if(u.type==='tower')y=Math.max(game.free?71:58,Math.min(game.free?812:818,y))
   if(game.free&&u.type==='troop'&&!u.end){
    const shift=BattleVisibility.place(x,y,size,placed,u.uid,reduced()?null:poseState.offset,dt);poseState.offset={dx:shift.x-x,dy:shift.y-y}
    // Keep an unobtrusive ground tether to the true position only when
    // crowd separation visibly displaces a fighter.
    if(Math.hypot(shift.x-x,shift.y-y)>22){
     q.save();q.strokeStyle=tint+'88';q.lineWidth=1.6;q.setLineDash([3,5]);q.beginPath();q.moveTo(x,y+size*.29);q.lineTo(shift.x,shift.y+size*.29);q.stroke();q.restore()
    }
    x=shift.x;y=shift.y
   }
   const aim=shot?aimPoint:path?.points.at(-1),facing=aim&&aim.x<p.x? -1:1;let actor=null
   if(c.id&&Live.keys[c.id]&&!reduced()){
    actor=actors.get(u.uid)
    if(!actor){actor=Live.figure(c.id,0,0,size);actor.tijd=u.uid*.63;actors.set(u.uid,actor)}
    const action=u.end?'verslagen':u.freeze||u.root?'verdedigen':attackPhase>.28&&attackPhase<.98?'aanval':motion<1?(c.speed>=3?'rennen':'lopen'):'rust'
    if(hpt&&hpProgress>0&&hpProgress<1&&hpt.from>hpt.to&&actor.hit!==hpt){actor.hit=hpt;actor.speel('geraakt')}
    if(!['speciaal','geraakt','winnen'].includes(actor.actie)&&actor.actie!==action)actor.speel(action)
    const dx=p.x-(actor.last?.x??p.x),dy=p.y-(actor.last?.y??p.y),dist=Math.hypot(dx,dy)
    const target=shot&&attackPhase<1?aimPoint:null
    const heading=target?Math.atan2(target.x-p.x,target.y-p.y):dist>.001&&!(actor.recoilUntil>now)?Math.atan2(dx,dy):actor.yaw
    actor.yaw??=u.side===s?Math.PI-.3:.3
    if(heading!==undefined)actor.yaw=BattleMotion.turn(actor.yaw,heading,dt,target?17:11)
    // Integrate distance with a short low-pass filter to absorb irregular pulse timing.
    const deltaStride=Math.min(.35,dist)*style.stride
    actor.pendingStride=(actor.pendingStride||0)+deltaStride
    const travelStride=actor.pendingStride*(1-Math.exp(-dt*38))
    actor.pendingStride-=travelStride
    actor.stride=(actor.stride||0)+travelStride
    actor.walk=(actor.walk||0)+(Math.min(1,dist/Math.max(.001,dt)*1.6)-(actor.walk||0))*(1-Math.exp(-dt*12))
    actor.last={...p}
    const release=shot?.event.releasePhase??style.release
    const special=game.free&&actor.specialUntil>now?1-(actor.specialUntil-now)/600:null
    actor.choreo=BattleMotion.pose(style.weapon,special===null?attackPhase:clamp(special),release,shot?.event.charge);if(special===null&&attack.strength<1)for(const key of ['force','forward','twist','roll','air','load','weight'])actor.choreo[key]*=attack.strength;actor.strike=actor.choreo.force
    actor.charge=shot?.event.charge?Math.sin(attackPhase*Math.PI):0
    actor.detail=units.length>20?.035:units.length>12?.015:0;actor.quality=visualQuality;actor.poseBudget=!game.free||renderBudget.allow(u.uid,actor)
    actor.alive=!u.end&&u.hp>0
    actor.update(dt)
    if(actor.alive&&actor.nu)actor.nu.weg=0
   }else if(game.free&&u.type==='troop'&&!u.end&&BattleRig.styles[c.id]){
    actor=actors.get(u.uid)
    if(!actor){actor=Live.figure(c.id,0,0,size);actor.tijd=u.uid*.63;actors.set(u.uid,actor)}
    actor.alive=true;actor.yaw??=u.side===s?Math.PI-.3:.3;actor.quality=2;actor.poseBudget=true
    if(actor.nu)actor.nu.weg=0
   }
   if(game.rush&&!reduced()){
    if(game.free&&u.type==='troop'&&T.combatProfile(c.id)?.stance==='charger'&&u.runDistance>.7&&actor){
     q.save();q.translate(x,y+12);q.rotate(-actor.yaw)
     q.globalAlpha=.6;const trail=q.createLinearGradient(0,0,0,44)
     trail.addColorStop(0,style.color);trail.addColorStop(1,'transparent');q.fillStyle=trail
     for(const sx of [-15,15]){q.beginPath();q.moveTo(sx,4);q.lineTo(sx-3,26+8*Math.sin(now*.013));q.lineTo(sx+4,33);q.closePath();q.fill()}
     q.restore()
    }
    // Two alternating footprints. Each puff remains at its world position.
    if(actor&&!u.air&&u.type==='troop'){
     const beat=Math.floor((actor.stride+Math.PI/2)/Math.PI)
     if(actor.beat!==beat&&actor.walk>.35){
      const offset=beat%2?7:-7
      actor.print={x:x+offset*Math.cos(actor.yaw),y:y+size*.31,t:now};if(game.free&&groundMarks.length<96)groundMark({x:actor.print.x,y:actor.print.y,start:now,life:1200,kind:'step'})
     }
     actor.beat=beat
     if(actor.print){
      const dust=actor.print,f=(now-dust.t)/290
      if(f>=1)actor.print=null
      else{
       q.save();q.fillStyle=game.region===1?'#e7fbff':'#ffe3ab';q.globalAlpha=.48*(1-f)
       for(let i=-1;i<=1;i++){
        q.beginPath();q.ellipse(dust.x+i*(4+9*f),dust.y-f*(i?5:12),3+4*f,2+3*f,0,0,Math.PI*2);q.fill()
       }
       q.restore()
      }
     }
    }
    if(actor)actor.reeling=clamp(((actor.recoilUntil||0)-now)/260)
    const age=now-arrivals.get(u.uid)
    if(age>=0&&age<(c.hero?720:420)){
     const f=age/(c.hero?720:420),land=clamp(f/.42),ring=clamp((f-.32)/.68)
     q.save();q.strokeStyle=tint;q.lineWidth=4-3*ring;q.globalAlpha=.9*(1-ring)
     q.beginPath();q.ellipse(x,y+size*.3,20+34*ring,9+14*ring,0,0,Math.PI*2);q.stroke()
     if(c.hero){
      // A three-dimensional crown of beveled gold facets settles at the feet.
      const facets=[],spin=f*2.2,radius=22+24*f
      for(let j=0;j<10;j++){
       const a=spin+j*Math.PI/5
       const v=(offset,h,r)=>[x+Math.cos(a+offset)*r,y+size*.28+Math.sin(a+offset)*r*.4-h]
       const height=8+Math.sin(f*Math.PI)*29
       facets.push({depth:Math.sin(a),tip:v(0,height,radius),left:v(-.19,7,radius),right:v(.19,7,radius),center:v(0,0,radius+4)})
      }
      q.save();q.globalAlpha=Math.sin(f*Math.PI)
      for(const {tip,left,right,center} of facets.sort((a,b)=>a.depth-b.depth)){
       for(const [mid,color] of [[left,'#fff2ad'],[right,'#cf8025']]){
        q.beginPath();q.moveTo(...tip);q.lineTo(...mid);q.lineTo(...center);q.closePath();q.fillStyle=color;q.fill()
       }
      }
      q.restore()
     }
     if(f>.30){q.globalAlpha=(1-ring)*.46;for(let j=0;j<7;j++){
      const a=j*2.399+u.uid,r=17+ring*36,xx=x+Math.cos(a)*r,yy=y+size*.3+Math.sin(a)*r*.46-7*ring
      glow(q,xx,yy,7+ring*7,game.region===1?'#e0f7ff99':'#e0c49d99')
     }}
     q.restore()
     y-=32*(1-land*land)-5*Math.sin(Math.PI*ring*2)*(1-ring)
    }
    if(hpt&&hpt.from>hpt.to&&hpProgress<1){
     const kick=Math.sin(Math.PI*hpProgress)
     y+=(u.side===s?1:-1)*kick*(u.type==='troop'?6:2)
     if(kick>0){q.save();q.globalAlpha=kick*.72;glow(q,x,y,48,'#ff9048');q.restore()}
    }
   }
   if(!u.end||game.rush)visible.set(u.uid,{x,y})
   if(game.rush&&targetMode==='hero'&&u.side===s&&c.hero&&!u.end){
    q.save();q.lineWidth=3;q.strokeStyle='#ffdc74';q.setLineDash([12,6]);q.lineDashOffset=reduced()?0:-now*.05
    q.beginPath();q.ellipse(x,y+8,40,33,0,0,Math.PI*2);q.stroke();q.restore()
   }
   if(game.rush&&u.type==='tower'&&hp/u.max<.35){
    const flame=reduced()?0:now*.006
    for(let i=0;i<3;i++){
     const xx=x+(i-1)*15,yy=y-17+4*Math.sin(flame+i)
     glow(q,xx,yy,22,'#ff6a1bba')
     q.fillStyle='#ffca55';q.beginPath();q.moveTo(xx-5,yy+4)
     q.quadraticCurveTo(xx-7,yy-3,xx+4*Math.cos(flame+i),yy-13-4*Math.sin(flame))
     q.quadraticCurveTo(xx+8,yy+2,xx-5,yy+4);q.fill()
    }
   }
   // A broken team crest distinguishes a defeat from a stealth ability.
   if(game.rush&&u.end&&u.type==='troop'){
    const f=clamp((now-u.fallStart)/(u.end-u.fallStart))
    q.save();q.translate(x,y-12-f*23);q.globalAlpha=Math.sin(f*Math.PI)
    for(const dir of [-1,1]){
     q.save();q.translate(dir*(1+12*f),0);q.rotate(dir*f*.7)
     q.fillStyle=tint;q.strokeStyle='#16243a';q.lineWidth=2
     q.beginPath();q.moveTo(0,-10);q.lineTo(dir*11,-8);q.lineTo(dir*9,4);q.lineTo(0,12);q.lineTo(dir*3,1);q.lineTo(0,-2);q.closePath();q.fill();q.stroke()
     q.restore()
    }
    q.restore()
   }
   if(game.rush&&u.end){
    const fade=clamp((u.end-now)/(u.end-(u.fallStart??u.end-125))),fall=1-fade
    q.save();q.globalAlpha=fade;q.translate(x,y+20)
    if(u.type==='troop'){q.rotate((u.uid%2?1:-1)*fall*.94);q.scale(1,.68+.32*fade)}else{q.translate(0,fall*16);q.scale(1,.5+.5*fade)}
    q.translate(-x,-y-20)
   }
   if(!u.end&&u.type==='troop'&&u.hp>0){
    // A solid ring, outline and persistent bar identify both factions.
    renderedTroops.push({uid:u.uid,side:u.side,size,id:u.id,x:Math.round(x),y:Math.round(y)})
    if(game.free){
     const foot=y+size*.29+5,r=Math.max(15,size*.24)
     q.save()
     q.save();q.translate(x+5,foot);q.scale(1,.41)
     const contact=q.createRadialGradient(0,0,1,0,0,r*1.65)
     contact.addColorStop(0,'#020613d9');contact.addColorStop(.53,'#03091370');contact.addColorStop(1,'#02071700')
     q.fillStyle=contact;q.fillRect(-2*r,-2*r,4*r,4*r);q.restore()
     q.strokeStyle='#07131d';q.lineWidth=3.5;q.beginPath();q.ellipse(x,foot,r,r*.40,0,0,Math.PI*2);q.stroke()
     q.strokeStyle=tint;q.lineWidth=2;q.stroke()
     if(c.hero){
      q.save();q.translate(x,foot);q.scale(1,.40)
      const beat=reduced()?0:now*.0012
      const color=u.side===s?'#42d9ff':'#ff6238'
      const g=q.createRadialGradient(0,0,r*.5,0,0,r+19)
      g.addColorStop(0,color+'00');g.addColorStop(.52,color+'b0');g.addColorStop(1,color+'00')
      q.fillStyle=g;q.fillRect(-r-20,-r-20,r*2+40,r*2+40)
      q.rotate(beat);q.strokeStyle='#ffecac';q.lineWidth=3
      for(let j=0;j<4;j++){q.rotate(Math.PI/2);q.beginPath();q.arc(0,0,r+10,.11,.86);q.stroke()}
      q.restore();q.strokeStyle='#f8d77f';q.lineWidth=1.65;q.beginPath();q.ellipse(x,foot,r+6,(r+6)*.40,0,0,Math.PI*2);q.stroke()
      for(const sign of [-1,1]){q.fillStyle='#f8d77f';q.beginPath();q.moveTo(x+sign*(r+4),foot);q.lineTo(x+sign*(r+9),foot-3);q.lineTo(x+sign*(r+9),foot+3);q.closePath();q.fill()}
     }
     q.restore()
    }
   }
   drawUnit(q,c,x,y,size,tint,u.side===s?0:1,bob,facing,actor)
   if(u.type==='tower'||u.type==='building'){
    const id=Signature.tower(u),target=attackPhase<1&&aimPoint
    const wanted=target?Math.atan2(target.y-p.y,target.x-p.x):u.side===s?-Math.PI/2:Math.PI/2,bearing=game.free&&!reduced()?(poseState.bearing=BattleMotion.turn(poseState.bearing??wanted,wanted,dt,9)):wanted
    q.save();q.translate(x,y)
    if(game.free&&u.type==='tower'){
     const muzzle=TowerTurrets.draw(q,id,bearing,reduced()?1:attackPhase,size,reduced()?0:now*.001,u.side===s?0:1,shot?.event.releasePhase??style.release)
     const vertex=visible.get(u.uid);if(vertex)vertex.muzzle=muzzle
    }else RealmFX.mount(q,id,reduced()?0:now*.001+u.x*.4,reduced()?1:attackPhase,bearing,tint)
    q.restore()
   }
   if(game.rush&&u.end){q.restore();continue}
   if(game.free&&u.emberAt){const f=reduced()?0:now*.006;q.save();for(let j=0;j<3;j++){const ex=x+(j-1)*11,ey=y-8-7*Math.sin(f+j);glow(q,ex,ey,16,'#ff9b3885');q.fillStyle='#ffcb6b';q.beginPath();q.ellipse(ex,ey,3.8,7.5,Math.sin(f+j)*.5,0,Math.PI*2);q.fill()}q.restore()}
   if(game.free){
    hud.push({uid:u.uid,x,y,size,tint,hp,max:u.max,guard:u.guard,guardMax:u.guardMax,tower:u.type==='tower',king:u.king,hero:!!c.hero,label:c.hero?c.names[lang].split(' ')[0]:'',squad:!!u.squad,friendly:u.side===s,priority:u.king?6:u.type==='tower'?5:c.hero?4:hp<u.max?2:u.squad?0:1})
   }else{post.push(()=>{
   const barY=Math.min(856,y+size*.39),fraction=clamp(hp/u.max),bw=u.king?60:48
   q.fillStyle='#0c1520';q.beginPath();q.roundRect(x-bw/2-2,barY-2,bw+4,10,4);q.fill()
   const health=q.createLinearGradient(0,barY,0,barY+6);health.addColorStop(0,u.side===s?'#b9f4f4':'#ffb19a');health.addColorStop(1,tint);q.fillStyle=health;if(fraction>0){q.beginPath();q.roundRect(x-bw/2,barY,bw*fraction,6,2);q.fill()}
   if(u.guard>0){q.fillStyle='#192637';q.fillRect(x-bw/2,barY-7,bw,4);q.fillStyle='#ffdf86';q.fillRect(x-bw/2,barY-7,bw*u.guard/u.guardMax,4)}
   q.font='bold 14px system-ui';q.textAlign='center';q.strokeStyle='#101923';q.lineWidth=3;q.strokeText(String(Math.round(hp)),x,barY+20);q.fillStyle='#fff7e2';q.fillText(String(Math.round(hp)),x,barY+20)
   })}
   const statusPaint=()=>{
   if(hpt&&hpProgress>0&&hpProgress<1&&hpt.from!==hpt.to){q.save();q.globalAlpha=1-hpProgress;q.font='bold 20px system-ui';q.textAlign='center';q.strokeStyle='#111b23';q.lineWidth=3;const text=(hpt.to>hpt.from?'+':'−')+Math.abs(hpt.delta??(hpt.to-hpt.from));q.strokeText(text,x+23,y-25-hpProgress*20);q.fillStyle=hpt.to>hpt.from?'#a7ffd1':'#ffe6ad';q.fillText(text,x+23,y-25-hpProgress*20);q.restore()}
   if(game.rush&&(u.boost||u.silence||u.root||u.freeze)){
    const key=u.freeze?'freeze':u.root?'root':u.silence?'silence':'boost',color={freeze:'#aaf4ff',root:'#aeff79',silence:'#f68deb',boost:'#ffe181'}[key]
    const total=(key==='root'||key==='freeze')?20*u[key]:20,remain=Math.max(0,(u.untilPulse?.[key]||0)-(game.pulse||0))
    q.save();q.lineWidth=4;q.strokeStyle=color
    q.beginPath();q.arc(x,y,33,-Math.PI/2,Math.PI*(2*clamp(remain/total)-.5));q.stroke()
    q.fillStyle=color;q.font='bold 20px system-ui';q.fillText(u.freeze?'❄':u.root?'⌁':u.silence?'×':'↑',x-24,y-25);q.restore()
   }
   }
   post.push(statusPaint)
   if(!game.rush&&(u.freeze||u.root)){q.strokeStyle='#c7f5ff';q.lineWidth=3;q.beginPath();q.arc(x,y,30,0,Math.PI*2);q.stroke()}
   if(u.king&&!u.awake){q.strokeStyle='#091322';q.fillStyle='#e6d9ac';q.font='bold 19px Georgia';q.strokeText('Z',x+30,y-25);q.fillText('Z',x+30,y-25)}
  }
  RealmRig3D.end(q);const renderer=RealmRig3D.status();cv.dataset.rig3d=renderer.gpu?'gpu':'cpu';cv.dataset.renderer=renderer.backend
  if(game.free&&withEffects)drawEffects(cv,'front',visualQuality)
  for(const paint of post)paint()
  if(game.free){
   const hudRows=BattleHUD.render(q,hud)
   // A final team glyph remains legible above airborne and ground units.
   for(const a of renderedTroops){
    if(a.side===s)continue
    q.save();q.translate(a.x,Math.max(58,a.y-a.size*.72-(C[a.id]?.air?12:0)))
    q.fillStyle='#ff493e';q.lineJoin='round';q.lineWidth=3.5;q.strokeStyle='#331628'
    q.beginPath();q.moveTo(-11,-9);q.lineTo(0,-6);q.lineTo(11,-9);q.lineTo(0,3);q.closePath()
    q.stroke();q.fill();q.strokeStyle='#ffdbab';q.lineWidth=1.3;q.stroke();q.restore()
   }
   const troopPositions=JSON.stringify(renderedTroops);if(cv.dataset.visibleTroops!==troopPositions)cv.dataset.visibleTroops=troopPositions
   const hudIds=JSON.stringify(hudRows.map(a=>a.uid));if(cv.dataset.visibleHud!==hudIds)cv.dataset.visibleHud=hudIds
   if(dropFlash){const f=clamp((stamp-dropFlash.start)/430);if(f>=1)dropFlash=null;else{q.save();q.globalAlpha=1-f;q.strokeStyle='#ff8773';q.lineWidth=4-f*2;q.beginPath();q.ellipse(dropFlash.x,dropFlash.y,18+24*f,10+12*f,0,0,Math.PI*2);q.stroke();q.restore()}}
  }
  if(drag?.active&&drag.preview){
   const {x,y}=drag.preview,c=C[drag.id],a=pos(arenaPoint(x,y),s)
   if(c&&x>=0&&x<560&&y>=0&&y<880){
    const spot=game.rush&&c.type!=='spell'?dropSpot(a,s):a,player=game.players[s],ok=player.hand.includes(c.id)&&(c.cost<=player.mana||almostReady(c))&&(c.type==='spell'||T.placement(game,s,spot))&&(c.effect!=='copy'||game.units.some(u=>u.side===s&&sameSpot(u,spot)&&u.type==='troop'&&!C[u.id]?.hero))&&(!c.hero||!game.units.some(u=>u.side===s&&u.id===c.id))
    if(game.free){
     const key=c.hero&&game.units.some(u=>u.side===s&&u.id===c.id)?'heroError':
      c.type!=='spell'&&!T.placement(game,s,spot)?(T.placementReason(game,s,spot)==='territory'?'dropTerritory':'dropOccupied'):
      c.cost>player.mana?(almostReady(c)?'readySoon':'manaError'):!ok?'target':''
     const info=section.querySelector('.info')
     if(info){const hint=key?tr(key):name(c.id)+' · '+c.cost+' '+tr('mana');if(info.textContent!==hint)info.textContent=hint}
     cv.dataset.drop=ok?(key==='readySoon'?'queued':'valid'):'invalid'
    }
    if(c.type==='spell')aura(q,c,a,s,'#dbadff99')
    if(game.rush&&ok&&c.type!=='spell'){const z=pos(spot,s);q.strokeStyle='#bcffe2';q.lineWidth=3;q.beginPath();q.ellipse(z.x*80+40,z.y*80+55,29,12,0,0,Math.PI*2);q.stroke()}
    const snap=game.rush&&ok&&c.type!=='spell'?pos(spot,s):null
    const ax=snap?snap.x*80+40:x,ay=snap?snap.y*80+40:y
    if(game.free){
     q.save();q.translate(ax,ay);q.strokeStyle=ok?'#afffd7':'#ffb2a1';q.lineWidth=4
     q.shadowColor=ok?'#22e2d5':'#e32211';q.shadowBlur=9
     q.beginPath();q.ellipse(0,9,38,19,0,0,Math.PI*2);q.stroke()
     for(let i=-1;i<=1;i+=2){q.beginPath();q.moveTo(43*i,9);q.lineTo(52*i,9);q.stroke()}
     q.restore()
    }
    glow(q,ax,ay,64,ok?'#89ffe3aa':'#ff675daa')
    if(snap&&game.free&&T.squadSize(c.id)>1){for(const p of T.formation(game,s,c.id,spot).slice(1)){const z=pos(p,s);q.save();q.globalAlpha=.55;drawGhost(q,c,z.x*80+40,z.y*80+40,57,'#84f6d2');q.restore()}}
    q.save();q.globalAlpha=.84;drawGhost(q,c,ax,ay,T.squadSize(c.id)>1&&game.free?57:c.hero?88:72,ok?'#84f6d2':'#ff6554');q.restore()
    if(snap){
     if(c.range&&c.dmg){
      q.save();q.lineWidth=2;q.strokeStyle='#d7fff1aa';q.fillStyle='#a5fff319'
      q.beginPath();q.arc(ax,ay,80*(game.free&&c.range===1?T.attackDistance(c,{type:'troop'}):T.rushRadius(c.range)),0,Math.PI*2);q.fill();q.stroke();q.restore()
     }
     if(!game.free||Math.hypot(ax-x,ay-y)>4){q.save();q.strokeStyle='#cefbe7';q.lineWidth=2;q.setLineDash([4,5])
     q.beginPath();q.moveTo(x,y);q.lineTo(ax,ay+22);q.stroke();q.restore()}
    }
   }
  }
  if(!reduced()){renderBudget.finish(performance.now());if(stamp-(Number(cv.dataset.sampledAt)||0)>500){cv.dataset.sampledAt=String(stamp);cv.dataset.renderQuality=String(visualQuality);cv.dataset.frameRate=String(renderBudget.snapshot().fps)}}
 }
 function drawEffects(cv,layer='all',quality=2){
  const q=cv.getContext('2d'),s=game.side,now=timeNow()
  for(const batch of batches){if(now>=batch.end)continue;const batchTime=clamp((now-batch.start)/(batch.span||batch.end-batch.start))
  if(!game.free&&batchTime>=.77&&!batch.impactPlayed&&batch.attacks){batch.impactPlayed=true;nativeMessage('pulse','hit')}
  q.save()
  for(const [i,e] of batch.events.entries()){
   if(e.type==='move'||e.canceled)continue
   if(game.free&&layer==='back'&&e.type==='attack'||game.free&&layer==='front'&&!['attack','impact'].includes(e.type))continue
   q.globalAlpha=1
   const t=e.visualMs?clamp((now-batch.start)/e.visualMs):batchTime
   if(t>=1&&!(game.free&&e.type==='attack'&&e.firedAt!==undefined&&!e.resolvedAt))continue
   if(e.type==='attack'){
    const style=Signature.style(e.styleId||0),release=e.releasePhase??(game.rush?style.release:.56)
    if(!game.free&&t>=(e.melee?.725:release)&&!batch.heard.has(i)){
     batch.heard.add(i)
     if(sound)cues.play(e.styleId,'attack')
    }
    if(game.free){
     if(e.resolvedAt||e.firedAt===undefined)continue
     const f=clamp((now-e.firedAt)/e.flightMs),to=pos(e.lockedTo||e.to,s),v=e.lockedTo?null:visible.get(e.target),a=e.fromScreen
     const wanted=e.lockedTo?{x:to.x*80+40,y:to.y*80+40}:v?{x:v.x,y:v.y-8}:e.fxEnd||{x:to.x*80+40,y:to.y*80+32}
     const delta=Math.min(.1,Math.max(0,(now-(e.fxStamp??now))/1000)),end=!e.fxEnd||e.lockedTo?wanted:{x:BattleMotion.easedOffset(e.fxEnd.x,wanted.x,delta,24),y:BattleMotion.easedOffset(e.fxEnd.y,wanted.y,delta,24)}
     e.fxEnd=end;e.fxStamp=now
     if(e.lockedTo){q.save();q.strokeStyle=style.color;q.globalAlpha=.49;q.lineWidth=1.6;q.setLineDash([6,5]);q.beginPath();q.ellipse(end.x,end.y,e.arc*80,e.arc*40,0,0,Math.PI*2);q.stroke();q.restore()}
     if(e.melee){const v=visible.get(e.uid);BattleFX.melee(q,v||a,end,f,style,quality)}
     else{BattleFX.projectile(q,a,end,f,style,e.uid,e.splash,quality);if(now-e.firedAt<135)BattleFX.flash(q,a,end,(now-e.firedAt)/135,style,quality)}
     continue
    }
    if(t<release)continue
    if(e.lockedTo&&t<.78){const z=pos(e.lockedTo,s);q.save();q.strokeStyle=style.color;q.globalAlpha=.65;q.setLineDash([6,5]);q.lineWidth=2;q.beginPath();q.ellipse(z.x*80+40,z.y*80+40,e.arc*80,e.arc*40,0,0,Math.PI*2);q.stroke();q.restore()}
    const a=pos(e.lockedFrom||e.from,s),b=pos(e.lockedTo||e.to,s),src=game.rush&&!e.lockedFrom&&visible.get(e.uid),dst=game.rush&&!e.lockedTo&&visible.get(e.target),
     x=src?src.x:a.x*80+40,y=src?src.y:a.y*80+40,dx=(dst?dst.x:b.x*80+40)-x,dy=(dst?dst.y:b.y*80+40)-y
    const source=game.units.find(u=>u.uid===e.uid)
    const trail=style.color
    const f=clamp((t-release)/(.78-release)),arc=game.rush?style.lift:Math.min(65,Math.hypot(dx,dy)*.22)
    if(f<1&&e.melee){
     q.save();q.translate(x,y);q.rotate(Math.atan2(dy,dx));q.globalAlpha=Math.sin(Math.PI*f)
     q.lineCap='round';q.shadowBlur=8;q.shadowColor=trail
     const range=Math.hypot(dx,dy)
     if(['ram','stab','jab','dive','pounce'].includes(style.weapon)){
      for(let j=-1;j<=1;j++){
       q.strokeStyle=j?trail:'#fffbe5';q.lineWidth=j?3:6
       q.beginPath();q.moveTo(12,j*11);q.lineTo(range*f+12,j*5);q.stroke()
      }
     }else if(['slam','hammer'].includes(style.weapon)){
      q.strokeStyle=trail;q.lineWidth=5;q.beginPath();q.ellipse(range,0,8+27*f,5+18*f,0,0,Math.PI*2);q.stroke()
     }else{
     for(let j=0;j<3;j++){
      q.strokeStyle=j?'#fffbdc':q.shadowColor;q.lineWidth=7-j*2
      q.beginPath();q.arc(0,0,Math.max(14,range-14+f*20-j*4),-1.45+f*1.6,-.4+f*1.6);q.stroke()
     }
     }
     q.restore()
    }else if(f<1){
     if(game.rush&&style.weapon==='bolt'){
      q.save();q.strokeStyle=trail;q.lineWidth=4;q.beginPath();q.moveTo(x,y)
      for(let k=1;k<=10;k++){
       const v=k/10*f,w=k===10?0:Math.sin(k*17+f*10)*7
       q.lineTo(x+dx*v+w,y+dy*v-w)
      }
      q.stroke();q.lineWidth=1.6;q.strokeStyle='#fff';q.stroke();q.restore();continue
     }
     if(game.rush){
      const bx=x+dx*f,by=y+dy*f-4*arc*f*(1-f)
      glow(q,bx,by,source?.splash?33:19,trail)
      q.save();q.translate(bx,by);q.rotate(Math.atan2(dy-4*arc*(1-2*f),dx))
      if(style.weapon==='arrow'||style.weapon==='spear'){
       q.fillStyle='#754833';q.fillRect(-24,-2,32,4);q.fillStyle=trail;q.fillRect(-25,-4,8,8)
      }else if(style.weapon==='stone'||style.weapon==='orb'||style.weapon==='fire'){
       q.fillStyle=style.weapon==='stone'?'#66503d':trail;q.beginPath();q.arc(0,0,style.weapon==='stone'?12:9,0,Math.PI*2);q.fill()
       q.fillStyle='#fff7c0';q.beginPath();q.arc(3,-3,3,0,Math.PI*2);q.fill()
       q.restore();continue
      }
      q.fillStyle='#fff9cc';q.beginPath();q.moveTo(12,0);q.lineTo(-7,-5);q.lineTo(-3,0);q.lineTo(-7,5);q.fill();q.restore()
     }
     if(game.rush&&['arrow','spear'].includes(style.weapon))continue
     for(let j=0;j<7;j++){
      const v=Math.max(0,f-j*.025),cx=x+dx*v,cy=y+dy*v-4*arc*v*(1-v)
      q.globalAlpha=1-j/7;q.fillStyle=j?trail:'#fffde0';q.beginPath();q.arc(cx,cy,6-.65*j,0,Math.PI*2);q.fill()
     }
    }else if(!game.free){
     const p=clamp((t-.78)/.22);q.globalAlpha=1-p;glow(q,x+dx,y+dy,35+25*p,'#fff5b8')
     q.strokeStyle='#ffda91';q.lineWidth=2;q.beginPath();q.arc(x+dx,y+dy,12+29*p,0,Math.PI*2);q.stroke()
     q.fillStyle='#fff3c6';for(let j=0;j<7;j++){const a=j*Math.PI*2/7+i,r=8+34*p;q.beginPath();q.arc(x+dx+Math.cos(a)*r,y+dy+Math.sin(a)*r,2.4*(1-p)+.4,0,Math.PI*2);q.fill()}
    }
   }else if(e.type==='chain'){
    const a=pos(e.from,s),b=pos(e.to,s);q.save();q.globalAlpha=1-t;BattleFX.projectile(q,{x:a.x*80+40,y:a.y*80+30},{x:b.x*80+40,y:b.y*80+30},1,Signature.style(12),e.uid);q.restore()
   }else if(e.type==='ember'||e.type==='ignite'||e.type==='quench'||e.type==='brace'){
    const z=pos(e,s),x=z.x*80+40,y=z.y*80+40
    const style=e.type==='quench'?Signature.style(52):e.type==='brace'?Signature.style(28):Signature.style(48)
    BattleFX.burst(q,x,y,t,style,e.uid,false)
   }else if(e.type==='guard'||e.type==='miss'){
    const z=pos(e,s),x=z.x*80+40,y=z.y*80+40,ward=e.type==='guard',r=ward?30+12*t:(e.arc||.6)*80*(.3+.7*t)
    q.save();q.globalAlpha=1-t;q.lineWidth=ward?4:3;q.strokeStyle=ward?'#ffe1a0':'#b8aa9b';q.fillStyle=ward?'#ffe7a3':'#c3a382'
    q.beginPath();q.ellipse(x,y+5,r,r*.62,0,0,Math.PI*2);q.stroke()
    for(let j=0;j<8;j++){const a=j*Math.PI/4;q.beginPath();q.arc(x+Math.cos(a)*r,y+Math.sin(a)*r*.62-t*22,2.4*(1-t)+.4,0,Math.PI*2);q.fill()}
    q.restore()
   }else if(e.type==='restore'){
    const z=pos(e,s),x=z.x*80+40,y=z.y*80+40
    q.save();q.globalAlpha=1-t;glow(q,x,y,40,'#8effc5b0')
    q.fillStyle='#ddffde';q.font='900 17px system-ui';q.textAlign='center';q.fillText('+1',x,y-24-t*23);q.restore()
   }else if(e.type==='impact'){
    const p=clamp(t/.75),at=pos(e,s),x=at.x*80+40,y=at.y*80+40,style=Signature.style(e.styleId),radius=e.splash?68:e.charge?52:34
    if(game.free){if(layer==='front'){const contact=e.contactScreen||{x,y:y-8};BattleFX.contact(q,contact.x,contact.y,clamp((now-batch.start)/235),style,e.uid,e.splash||e.charge,quality)}else BattleFX.burst(q,x,y,p,style,e.uid,e.splash||e.charge,quality);continue}
    q.save();q.globalAlpha=1-p
    glow(q,x,y,radius*(.5+p*.65),style.color+'ce')
    q.strokeStyle=style.color;q.lineWidth=4*(1-p)+.5
    q.beginPath();q.ellipse(x,y+12,12+p*radius,6+p*radius*.5,0,0,Math.PI*2);q.stroke()
    for(let j=0;j<(e.splash?12:7);j++){
     const a=j*2.399+e.uid,dist=9+p*(radius+8),xx=x+Math.cos(a)*dist,yy=y+Math.sin(a)*dist*.65-p*8
     q.fillStyle=j%3===0?'#fff5cf':style.color
     q.beginPath();q.moveTo(xx,yy);q.lineTo(xx-Math.cos(a)*(9-5*p),yy-Math.sin(a)*(9-5*p));q.lineTo(xx+2,yy-3);q.closePath();q.fill()
    }
    q.font='900 16px system-ui';q.textAlign='center';q.lineWidth=3;q.strokeStyle='#1b2038';q.fillStyle=e.charge?'#ffe9a1':'#fff4e6'
    q.strokeText('−'+e.damage,x,y-28-p*22);q.fillText('−'+e.damage,x,y-28-p*22)
    q.restore()
   }else if(e.type==='power'&&game.free){
    const from=pos(e,s),to=pos(e.to||e,s)
    BattleFX.hero(q,e.id,{x:from.x*80+40,y:from.y*80+40},{x:to.x*80+40,y:to.y*80+40},t)
   }else if(['spell','destroy','power','deploy'].includes(e.type)){
    const start=e.type==='destroy'&&batch.attacks&&!game.free ? .78 : 0,p=clamp((t-start)/(start ? .22 : .42))
    if(p===0||p===1)continue
    const z=pos(e,s),x=z.x*80+40,y=z.y*80+40,card=C[e.id]
    const color=e.type==='spell'?BattleStyle[e.id].color:e.type==='destroy'?'#ff9b67':e.type==='deploy'?'#ffdf95':card?.effect==='freeze'?'#afeaff':card?.effect==='heal'?'#7bffc1':'#e5dafd'
    q.globalAlpha=(1-p)*.65
    if(game.free&&e.type==='spell'&&card){q.save();q.globalAlpha=1;BattleFX.burst(q,x,y,p,BattleStyle[e.id],e.id,true);q.restore()}
    if(game.free&&e.type==='destroy'&&e.tower){q.globalAlpha=1;BattleFX.ruin(q,x,y,p,e.uid,e.king);continue}
    if(e.type==='spell'&&card){
     aura(q,card,e,e.side,color)
     q.save();q.translate(x,y);q.strokeStyle=color;q.fillStyle=color;q.lineWidth=3;q.lineCap='round'
     const dir=e.side===s?-1:1
     if(e.id===58){
      q.translate(0,dir*p*240);q.rotate(p*10);q.fillStyle='#805f45'
      q.beginPath();q.arc(0,0,29,0,7);q.fill();q.stroke();q.beginPath();q.moveTo(-20,-12);q.lineTo(3,-2);q.lineTo(16,21);q.stroke()
     }else if(e.id===56||e.id===53){
      for(let j=0;j<(e.id===56?1:4);j++){
       q.save();q.translate(j%2*65,-Math.floor(j/2)*65);q.beginPath();q.moveTo(20,-150)
       for(let k=1;k<=8;k++)q.lineTo(k===8?0:14*Math.sin(k*17+j+p*10),-150+k*18.75)
       q.lineWidth=e.id===56?10:4;q.stroke();q.lineWidth=1.5;q.strokeStyle='#fff';q.stroke();q.restore()
      }
     }else if([54,55,57,62].includes(e.id)){
      for(let j=0;j<(e.id===57?1:13);j++){
       const dx=j?(j*47%160)-80:0,dy=(j?j*57%150-75:0)-170*(1-p)
       if(e.id===55||e.id===57)glow(q,dx,dy,e.id===57?65:26,color)
       q.beginPath();q.moveTo(dx,dy);q.lineTo(dx+14,dy-40);q.stroke()
       if(e.id===54){q.lineTo(dx,dy);q.lineTo(dx+8,dy-5);q.stroke()}
       else{q.beginPath();q.arc(dx,dy,e.id===57?26:e.id===55?9:4,0,7);q.fill()}
      }
     }else{
      for(let j=0;j<8;j++){
       q.rotate(Math.PI/4);q.beginPath()
       if(e.id===60)q.arc(0,0,12+j*10,p*6,p*6+2.6)
       if(e.id===59){q.moveTo(0,0);q.lineTo(88*p,0);q.lineTo(65*p,14);q.moveTo(88*p,0);q.lineTo(65*p,-14)}
       if(e.id===61){q.moveTo(45*p,-15);q.lineTo(80*p,0);q.lineTo(45*p,15)}
       if(e.id===63){q.moveTo(90,0);q.bezierCurveTo(53,42,60,-37,90*(1-p),0)}
       if(e.id===64)q.ellipse(32*p,0,30,9,0,0,7)
       q.stroke()
      }
     }
     q.restore()
    }
    if(e.type==='power'||e.tower){
     q.save();q.translate(x,y);q.rotate(p*1.7)
     q.strokeStyle=color;q.lineWidth=3
     for(let j=0;j<8;j++){
      q.rotate(Math.PI/4);q.beginPath();q.arc(0,0,22+56*p,0,.54);q.stroke()
      q.fillStyle=color;q.beginPath();q.moveTo(26+56*p,0);q.lineTo(36+60*p,-4);q.lineTo(42+62*p,0);q.lineTo(36+60*p,4);q.fill()
     }
     q.restore()
    }
    glow(q,x,y,25+48*p,color);q.fillStyle=color
    for(let j=0;j<9;j++){const angle=j*Math.PI*2/9+i*.8,r=14+46*p;q.beginPath();q.arc(x+Math.cos(angle)*r,y+Math.sin(angle)*r,3-2*p,0,Math.PI*2);q.fill()}
   }
  }
  q.restore()
  }
 }
  function chooseCell(cv,e){
  if((game.rush&&(paused||replaying))||game.state!=='playing'||game.submitted[game.side]||busy)return
  const r=cv.getBoundingClientRect(),scale=Math.min(r.width/560,r.height/880),ox=(r.width-560*scale)/2,oy=(r.height-880*scale)/2
  const xx=game.rush?(e.clientX-r.left)*560/r.width:(e.clientX-r.left-ox)/scale,yy=game.rush?(e.clientY-r.top)*880/r.height:(e.clientY-r.top-oy)/scale
  if(xx<0||xx>=560||yy<0||yy>=880)return
  const {x:px,y:py}=arenaPoint(xx,yy)
  buffered=null
  const s=game.side;let p=s===0?{x:px,y:10-py}:{x:6-px,y:py},u=game.units.find(v=>sameSpot(v,p))
  if(game.rush&&targetMode==='hero'){
   const distance=v=>{
    const point=visible.get(v.uid)
    return point?Math.hypot(point.x-xx,point.y-yy):Infinity
   }
   const hero=game.units.filter(v=>v.side===s&&C[v.id]?.hero).sort((a,b)=>distance(a)-distance(b))[0]
   const spot=visible.get(hero?.uid)
   if(spot&&Math.hypot(spot.x-xx,spot.y-yy)<56)u=hero
  }
  if(game.rush&&selected&&C[selected].type!=='spell')p=dropSpot(p,s)
  if(targetMode==='fallback'){const a=orders.find(a=>a.id===firstTarget);if(a&&Math.abs(a.x-p.x)+Math.abs(a.y-p.y)===1&&T.placement(game,s,p)){a.fallback=p;targetMode='';firstTarget=null;msg=''}else msg=tr('fallbackPrompt')}
  else if(targetMode==='target'){
   if(!firstTarget&&u?.side===s){firstTarget=u.uid;msg=tr('targetPrompt')}
   else if(firstTarget&&u&&u.side!==s){priority[firstTarget]=u.uid;targetMode='';firstTarget=null;msg=''}
  }else if(targetMode==='hero'){
   if(u?.side===s&&C[u.id]?.hero){const h=C[u.id].hero;if(['blink','palisade'].includes(h)){firstTarget=u.uid;targetMode='destination'}else{power={uid:u.uid};targetMode='';msg=''}}
   else msg=tr('powerError')
  }else if(targetMode==='destination'){const h=game.units.find(u=>u.uid===firstTarget),kind=C[h?.id]?.hero,dist=h?Math.abs(h.x-p.x)+Math.abs(h.y-p.y):99;const ok=game.free?!T.validate(game,s,{round:game.round,cards:[],power:{uid:firstTarget,...p}}):kind==='blink'?dist<=4&&!game.units.some(u=>!u.air&&u.x===p.x&&u.y===p.y)&&!(p.y===5&&![1,5].includes(p.x)):kind==='palisade'&&dist===1&&T.placement(game,s,p);if(ok){power={uid:firstTarget,...p};targetMode='';firstTarget=null;msg=''}else msg=tr('powerError')}
  else if(selected){
   const c=C[selected],existing=orders.findIndex(a=>a.id===selected),nextOrders=orders.filter(a=>a.id!==selected)
   if(nextOrders.length>=(game.beginner?1:2))msg=tr('order')
   else if(c.type!=='spell'&&nextOrders.some(a=>C[a.id].type!=='spell'&&a.x===p.x&&a.y===p.y))msg=tr('sameTile')
   else if(c.type!=='spell'&&!T.placement(game,s,p))msg=tr(game.free&&T.placementReason(game,s,p)==='territory'?'dropTerritory':game.free?'dropOccupied':'placement')
   else if(c.hero&&game.units.some(u=>u.id===c.id&&u.side===s))msg=tr('heroError')
   else if(c.effect==='copy'&&!game.units.some(u=>sameSpot(u,p)&&u.side===s&&u.type==='troop'&&!C[u.id]?.hero))msg=tr('target')
   else if(almostReady(c)){
    buffered={id:selected,...p};msg=tr('readySoon')+' · '+name(selected);selectInPlace();return
   }
   else if(nextOrders.reduce((v,a)=>v+C[a.id].cost,0)+c.cost>game.players[s].mana)msg=tr('manaError')
   else{orders=[...nextOrders,{id:selected,...p}];selected=0;msg=''}
  }else if(u&&C[u.id])msg=name(u.id)+' · '+describe(C[u.id])
  if(game.rush&&(orders.length||power)){instant();return}
  if(game.rush){if(selected&&msg){dropFlash={x:xx,y:yy,ok:false,start:timeNow()};nativeMessage('pulse','tap')}selectInPlace();return}
  paint()
 }
 function assisted(state,p,s){
  return T.assistPlacement(state,s,p).point
 }
 function dropSpot(p,s){
  if(game.free)return assisted(local||game,p,s)
  if(T.placement(game,s,p)||p.y===5||!game.units.some(u=>u.x===p.x&&u.y===p.y&&u.side===s))return p
  return [{x:p.x,y:p.y+(s?-1:1)},{x:p.x-1,y:p.y},{x:p.x+1,y:p.y},{x:p.x,y:p.y+(s?1:-1)}].find(a=>T.placement(game,s,a))||p
 }
 function wireDrag(button,id){
  button.onpointerdown=e=>{
   suppressClick=false;if(!e.isPrimary||e.button!==0||button.disabled||paused&&game.rush)return
   if(game.rush){try{button.setPointerCapture(e.pointerId)}catch{}}
   if(buffered){buffered=null;selected=0;msg='';selectInPlace()}
   drag={id,x:e.clientX,y:e.clientY,pointer:e.pointerId,active:false}
  }
 }
 host.addEventListener('pointerdown',()=>{suppressClick=false},true)
 host.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.stopImmediatePropagation();e.preventDefault()}},true)
 host.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return
  if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
  if(!game.rush&&!drag.active&&host.setPointerCapture&&host.hasPointerCapture?.(e.pointerId)===false){
   try{host.setPointerCapture(e.pointerId)}catch{}
  }
  const starting=!drag.active;drag.active=true;selected=drag.id;targetMode='';if(starting&&game.rush){msg='';selectInPlace()}
  const cv=section.querySelector('.board canvas');if(!cv)return
  const r=cv.getBoundingClientRect(),k=Math.min(r.width/560,r.height/880)
  const x=game.rush?(e.clientX-r.left)*560/r.width:(e.clientX-r.left-r.width/2)/k+280,y=game.rush?(e.clientY-r.top)*880/r.height:(e.clientY-r.top-r.height/2)/k+440
  drag.preview={x,y};if(reduced())drawBoard(cv)
 })
 host.addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return
  if(game?.state!=='playing'){drag=null;return}
  const d=drag;drag=null;if(!d.active)return;suppressClick=true;setTimeout(()=>{suppressClick=false},350)
  const cv=section.querySelector('.board canvas');if(!cv)return
  const r=cv.getBoundingClientRect(),k=Math.min(r.width/560,r.height/880)
  if(game.rush&&e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top&&e.clientY<=r.bottom+12){
   selected=d.id;chooseCell(cv,{clientX:Math.max(r.left,Math.min(r.right-1,e.clientX)),clientY:Math.min(r.bottom-1,e.clientY)});return
  }
  if(game.rush?(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom):(Math.abs(e.clientX-r.left-r.width/2)>=280*k||Math.abs(e.clientY-r.top-r.height/2)>=440*k)){selected=game.rush&&e.clientY>=r.bottom?d.id:0;if(game.rush)selectInPlace();else paint();return}
  selected=d.id;chooseCell(cv,e)
 })
 host.addEventListener('pointercancel',()=>{const active=drag?.active;drag=null;if(active){if(game?.rush&&!paused){msg='';selectInPlace()}else{selected=0;paint()}}})
 function renderRack(rack){const p=game.players[game.side];for(const id of p.hand){
   const b=tile(C[id],rack,()=>{buffered=null;selected=selected===id?0:id;targetMode='';msg='';if(game.rush)selectInPlace();else paint()},selected===id||orders.some(a=>a.id===id),game.submitted[game.side]||busy||!!((paused||replaying)&&game.rush))
   if(game.rush){
    const c=C[id],tone=c.hero?['#ffcc6d','#95622b']:c.type==='spell'?['#c995f9','#604895']:c.type==='building'?['#94dca6','#337058']:c.air?['#91eaff','#247795']:['#8dbbe7','#315681']
    b.style.setProperty('--ink',tone[0]);b.style.setProperty('--wash',tone[1])
   }
   wireDrag(b,id);if(C[id].cost>p.mana)b.classList.add('poor')
  }
  const ahead=tile(C[p.next],rack,()=>{},false,true);el('small',tr('next'),ahead)
 }
 function paint(){
  if(!game)return;reset('battle');controls(true);if(game.rush){section.classList.add('rush');if(paused||game.state==='finished')section.classList.add('stopped');section.querySelector('header span').textContent=(tour?'#'+(stageNo+1):tr('rush'))+' · '+Math.max(0,Math.ceil(((game.round>30?36:30)-game.round)*2+(paused?left:Math.max(0,deadline-performance.now()))/1000))+'s'}
  const score=el('div',tr(game.side===0?'sunward':'duskward')+' '+game.crowns[game.side]+'  ◈  '+game.crowns[1-game.side]+' '+tr(game.side===0?'duskward':'sunward')+' · '+T.regions[game.region][lang]);score.className='status'
  if(game.rush){
   score.classList.add('points');score.replaceChildren();el('b','',score);el('em',tr('points'),score);el('b','',score);updateScore(game)
  }
  const board=el('div');board.className='board';const cv=el('canvas','',board);cv.width=560;cv.height=880;cv.setAttribute('aria-label',tr('region'));cv.onclick=e=>chooseCell(cv,e)
  // Mobile Safari may suppress click after a small finger movement.
  // Handle releases originating on the field and eat only their synthetic click.
  if(game.rush){
   let touch=null
   cv.onpointerdown=e=>{
    if(e.isPrimary&&e.pointerType==='touch'&&(selected||targetMode)&&!drag){
     touch=e.pointerId
     try{cv.setPointerCapture(touch)}catch{}
    }
   }
   cv.onpointercancel=()=>{touch=null}
   cv.onpointerup=e=>{
    if(touch!==e.pointerId||drag)return
    touch=null
    const r=cv.getBoundingClientRect()
    if(e.clientY<r.top||e.clientY>=r.bottom||e.clientX<r.left||e.clientX>=r.right)return
    suppressClick=true;setTimeout(()=>{suppressClick=false},350)
    chooseCell(cv,e)
   }
  }
  drawBoard(cv);TacticsArt.ready.then(()=>{if(cv.isConnected)drawBoard(cv)}).catch(()=>{});if(game.free&&game.region===0&&!deluxeRequested){deluxeRequested=true;TacticsArt.deluxeReady(0).then(loaded=>{if(loaded){terrain=null;if(cv.isConnected&&(reduced()||paused))drawBoard(cv)}}).catch(()=>{})}function moving(){return !reduced()&&!(game.rush&&paused)&&cv.isConnected}function animate(){if(!cv.isConnected||closed)return;drawBoard(cv,undefined,true);if(!game.free)drawEffects(cv);if(moving())frame=requestAnimationFrame(animate)}if(moving())frame=requestAnimationFrame(animate)
  const info=el('div',msg||(selected?name(selected)+' · '+describe(C[selected]):game.submitted[game.side]?tr('waiting'):game.events.length?tr('turnLog')+' · '+tr('moves')+' '+game.events.filter(e=>e.type==='move').length+' · '+tr('attacks')+' '+game.events.filter(e=>e.type==='attack').length+' · '+tr('spells')+' '+game.events.filter(e=>e.type==='spell').length+' · '+tr('destroyed')+' '+game.events.filter(e=>e.type==='destroy').length:tr('select')));info.className='info';info.setAttribute('role','status');info.classList.add('voice-warning')
  if(game.state==='finished'){
   el('h2',tr(game.winner===null?'draw':game.winner===game.side?'win':'lose'));if(level!==null&&local){const id=level,points=Campaign.score(id,game);el('p',tr('earned')+' · '+'★'.repeat(points)+'☆'.repeat(3-points));el('small',Campaign.objectives[Campaign.records[id].objective][lang]);el('small',Campaign.bonus(id,game)?tr('bonus'):tr('notBonus'));el('small',Campaign.perfect(game)?tr('perfect'):tr('noPerfect'));if(points){const storyText=id===35?Campaign.finale[lang]:Campaign.victory[lang];el('p',storyText);btn('listen',()=>speakText(storyText));if(id<35)btn('nextChapter',()=>{game=null;local=null;level=null;story(id+1,true)},section,'gold')}btn('retryMission',()=>{game=null;local=null;level=null;story(id)});btn('back',()=>{game=null;local=null;level=null;map()})}else{if(game.rush){award();report();btn('rematch',startRush,section,'gold')}btn('back',()=>{game=null;local=null;menu()},section,game.rush?'':'gold')}return
  }
  const p=game.players[game.side],row=el('div');row.className='row';el('span',tr('mana')+' '+Math.max(0,p.mana-orders.reduce((v,a)=>v+C[a.id].cost,0))+'/10',row);const meter=el('div','',row);meter.className='meter';const bar=el('i','',meter);bar.style.width=(Math.max(0,p.mana-orders.reduce((v,a)=>v+C[a.id].cost,0))*10)+'%';if(!local&&game.until)el('small',Math.max(0,Math.ceil((game.until-Date.now())/1000))+'s',row)
  const rack=el('div');rack.className='rack';renderRack(rack)
  const nav=el('nav');btn(game.rush?'cancelPlacement':'clear',()=>{buffered=null;orders=[];power=null;priority={};selected=0;targetMode=false;msg='';if(game.rush)selectInPlace();else paint()},nav).disabled=game.submitted[game.side]||busy
  btn('power',heroAction,nav,power?'on':'').disabled=p.heroUsed||game.beginner||game.submitted[game.side]||busy
  if(game.rush){
   if(paused||replaying)for(const b of nav.children)b.disabled=true
   else{nav.firstElementChild.disabled=!selected&&!targetMode&&!msg;nav.children[1].disabled=p.heroUsed||!game.units.some(u=>u.side===game.side&&C[u.id]?.hero)}
   if(!msg&&!selected){info.textContent=tr(replaying?'replayRush':'dragHint');info.classList.add('idle-hint')}
   if(!paused)btn('pauseGame',pauseRush,nav).setAttribute('aria-label',tr('pauseGame'))
   if(paused){const cover=el('div','',board);cover.className='rest';btn('resumeGame',pauseRush,cover,'gold')}
   return
  }
  btn('priority',()=>{targetMode='target';firstTarget=null;selected=0;msg=tr('targetPrompt');paint()},nav).disabled=game.submitted[game.side]||busy
  btn('fallback',()=>{const a=orders.find(a=>a.id===selected&&C[a.id].type!=='spell')||orders.find(a=>C[a.id].type!=='spell');if(a){firstTarget=a.id;targetMode='fallback';selected=0;msg=tr('fallbackPrompt');paint()}},nav).disabled=game.submitted[game.side]||busy||!orders.some(a=>C[a.id].type!=='spell')
  const commit=btn(orders.length||power?'commit':'pass',commitOrder,section,'gold');commit.disabled=game.submitted[game.side]||busy
 }
 async function commitOrder(){if(busy||game.submitted[game.side])return;const o={round:game.round,cards:orders.slice(),...(power?{power}:{}),priority}
  busy=true
  try{
   if(local){const err=T.validate(local,0,o);if(err)throw Error(err);T.resolve(local,[o,T.bot(local,1)]);setGame(T.view(local,0))}
   else{const r=await client.request('move','POST',{...o,match:game.match});setGame(r);if(r.submitted[r.side])speak('locked');schedule()}
  }catch(e){msg=tr(e.message==='mana'?'manaError':e.message==='power'?'powerError':e.message==='hero'?'heroError':strings[e.message]?e.message:'connection')}
  finally{busy=false;paint()}
 }
 TacticsArt.ready.catch(()=>{}).then(()=>{
  if(closed)return
  if(initial){receive(initial);return}
  syncSound()
  if(entry==='play'||(!client&&location.pathname.endsWith('/rush.html')))startRush()
  else if(entry==='levels'){tour=true;stageNo=region*8;rushIntro()}
  else if(entry==='rush'||entry==='riverHelp')rushIntro()
  else if(entry==='map')map()
  else if(entry==='train'||entry==='learn')training(entry==='learn')
  else if(entry==='rules')rules()
  else if(entry==='deck'||entry==='heroes')deckEditor(saved.slice())
  else if(entry==='cloud'&&client?.classic)hub()
  else if(entry==='team'&&client?.classic){lineup=client.classic.team();hall()}

  else menu()
 })
}
