 const sc=Ster.cards,fields=['Zonnewoud','IJsoever','Nachtvloed']
 let team=Ster.decks[0].order.slice(),fieldId=0
 try{
  const a=JSON.parse(localStorage.getItem('ster.team'))
  if(Ster.valid(a?.team)&&fields[a.fieldId]){team=a.team;fieldId=a.fieldId}
 }catch{}
 function persist(){try{localStorage.setItem('ster.team',JSON.stringify({team,fieldId}))}catch{}}
 function starPicker(back=starMenu){
  screen('Sterfang · team')
  const select=el('select');select.add(new Option('Voorbeeldteam kiezen',''))
  Ster.decks.forEach((v,i)=>select.add(new Option(v.name,String(i))))
  let draft=team.slice(),mastery={}
  try{mastery=JSON.parse(localStorage.getItem('ster.mastery')||'{}')}catch{}
  const plan=note('Tik een kaart om haar te bekijken en toe te voegen of weg te halen. De eerste vier vormen je openingshand.')
  const rack=el('div'),detail=note(''),summary=note('')
  add('Team bewaren',()=>{if(!Ster.valid(draft)){summary.textContent='Kies acht kaarten, minstens drie troepen en maximaal twee gebouwen.';return}team=draft.slice();persist();back() },'gold')
  add('Annuleren',back)
  function paint(){
   rack.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:7px'
   rack.replaceChildren()
   for(const c of sc.slice(1)){
    const b=document.createElement('button'),i=draft.indexOf(c.id)
    b.dataset.star=c.id;b.style.cssText='padding:2px!important;min-width:0;font:700 10px system-ui!important;color:white;border:2px solid '+(i<0?'#476f9d':'#ffd773')+';background:'+(i<0?'#132c49':'#155487')
    const im=new Image();im.src=sterIcon(c.id);im.style.cssText='display:block;width:100%;height:44px;object-fit:contain'
    b.append((i<0?'':'#'+(i+1)+' · ')+c.cost+' ◆',im,c.name.replace('Vonkenregen','Vonken'))
    if(mastery[c.id]>=10)b.style.boxShadow='0 0 7px 2px #dd86ff'
    b.style.setProperty('font-size','clamp(8px,2.25vw,12px)','important')
    b.onclick=()=>{
     if(i>=0)draft.splice(i,1);else if(draft.length<8)draft.push(c.id)
     detail.textContent=c.name+' · '+c.role+' · '+(c.hp?c.hp+' leven · ':'')+c.effect+' Antwoord: '+c.counter+' · Meesterschap '+Math.min(10,mastery[c.id]||0)+'/10'
     plan.textContent=detail.textContent;paint()
    }
    rack.append(b)
   }
   summary.textContent=draft.length+'/8 · '+draft.map(i=>sc[i].name).join(' → ')+(draft.some(i=>sc[i].mask.includes('L')&&sc[i].dmg)?'':' · Let op, geen luchtafweer.')
  }
  select.onchange=()=>{if(select.value!==''){const d=Ster.decks[select.value];draft=d.order.slice();plan.textContent=d.plan+' '+d.risk;paint()}}
  paint()
 }
 function starPreview(index){
  const banner=el('div');banner.className='ffArenaPreview'
  const img=el('canvas');img.width=720;img.height=240;const label=document.createElement('strong')
  banner.append(img,label)
  for(const id of team){const a=new Image();a.src=sterIcon(id);a.alt=sc[id].name;banner.append(a)}
  const paint=id=>{
   label.textContent=fields[id]||((id>=39?'Geheim '+(id-38):'Hfd. '+(id-2))+' · '+Ster.boards[id].title);img.getContext('2d').drawImage(bg[Ster.boards[id].skin],0,240,1536,512,0,0,720,240)
  }
  paint(index);return paint
 }
 function starMenu(){
  screen('Slag om de Sterfang')
  const paint=starPreview(fieldId)
  const fieldChoice=el('select');fields.forEach((n,i)=>fieldChoice.add(new Option(n+(i===2?' · 20 s · oefenevent':' · 30 s'),String(i))))
  fieldChoice.value=String(fieldId);fieldChoice.onchange=()=>{
   fieldId=Number(fieldChoice.value);persist()
   paint(fieldId)
  };fieldChoice.onchange()
  const enemy=el('select');enemy.setAttribute('aria-label','Oefentegenstander')
  Ster.decks.forEach((v,i)=>enemy.add(new Option('Bot · '+v.name,String(i))))
  enemy.value='1'
  add('Wereldkaart · '+starPath().slice(0,36).filter(Boolean).length+'/36',()=>showRoute(starCurrent()))
  add('Offline oefenen',()=>sterPlay(null,Ster.make(team,Ster.decks[Number(enemy.value)].order,fieldId),starMenu),'gold')
  add('Online 1 tegen 1',()=>code?starOnline():openCloud())
  add('Team kiezen · '+(team.reduce((v,i)=>v+sc[i].cost,0)/8).toFixed(2).replace('.',',')+' mana',starPicker)
  add('Spelregels',()=>{
   screen('Slag om de Sterfang','Verover meer bakens dan je tegenstander of vernietig het Hart voor directe winst. Bij gelijke stand na drie minuten volgt één minuut met dubbele mana. Het volgende beslissende zegel wint.')
   note('Tik een kaart en dan een vak, of sleep rechtstreeks. Troepen en gebouwen horen op je eigen helft. Spreuken mogen overal. Voor een snelle zet kies je met de onderste knoppen een diepte en een pad.')
   note('Kies Blad en stuur een grondtroep door het midden. De pijl bij aankomst bepaalt de oversteek. Elke 30 seconden draait de stroom, bij Nachtvloed elke 20 seconden.')
   note('Je begint met 5 mana en krijgt er elke 2,8 seconden één bij tot 10. De gespeelde kaart komt na vier andere zetten terug. Houd een kaart over voor de tegenaanval.')
   add('Terug',starMenu)
  })
  note('Tik of sleep. Twee bakens, drie bruggen en één Hart. Offline kun je pauzeren en een zet opnieuw oefenen.')
 }
 async function starOnline(arena=fieldId){
  const rev=revision,g=await client.request('duel')
  if(!showing(rev))return
  if(g.state==='playing'||g.state==='waiting')return duel(g)
  screen('Sterfang · online',(fields[arena]||Ster.boards[arena].title)+' · Speel in dezelfde arena om elkaar te vinden. Een privékamer gebruikt de arena van de maker. Kies allebei dezelfde niveauregel.')
  starPreview(arena)
  if(arena>=3)note('Deze regel geldt voor beide spelers. '+Ster.boards[arena].rule+' Online vervangt de andere speler de wachter.')
  const join=async data=>{
   const r=revision
   const next=await client.request('queue','POST',{live:true,liveVersion:3,deck:team,arena,levels:team.map(i=>Math.max(1,Math.min(10,profile.lv[sterHero(i)]||1))),...data})
   if(showing(r))return duel(next)
  }
  add('Zoek Sterfang-speler',()=>join({}),'gold')
  const levels=el('select');levels.add(new Option('Privé · gelijk niveau',''));levels.add(new Option('Privé · eigen niveaus · oefenduel','own'))
  add('Maak Sterfang-kamer',()=>join({create:true,custom:levels.value==='own'}))
  const f=field('Kamercode')
  add('Sluit aan',()=>join({room:f.value.trim().toUpperCase()||'!',acceptCustom:levels.value==='own'}))
  add('Terug',arena>=3?()=>openChapter(arena-3):starMenu)
 }
 window.ffSter=starMenu
 // A parallel path on the existing two-book map. Classic stars and rewards stay intact.
 const starPath=()=>Array.from({length:48},(_,i)=>Math.min(3,num(realm.ster?.[i])))
 const starCurrent=()=>{const n=starPath().slice(0,36).indexOf(0);return n<0?35:n}
 const secretReady=i=>starPath().slice(3*i,3*i+3).reduce((a,b)=>a+b,0)>=5
 const chapterOpen=i=>i>=36?secretReady(i-36):i<=Math.max(starCurrent(),current())
 const showRoute=i=>window.showProgressMap(i>=36?Number(i>=42):Number(i>=18),true)
 function mission(i){
  const b=Ster.boards[i+3]
  if(b.vault)return 'Win met minstens één eigen baken.'
  return ['Behoud beide bakens.','Verover twee zegels of meer.','Win voor de verlenging.','Houd het Hart boven 1.650 leven.','Raak beide vijandelijke bakens.','Vernietig het Hart.'][i%6]
 }
 function openChapter(i){
  if(!Number.isInteger(i)||i<0||i>=48)return
  const b=Ster.boards[3+i],st=starPath()[i],back=()=>showRoute(i)
  if(!chapterOpen(i)){
   screen('Verborgen spoor','Verzamel vijf Sterfang-sterren in '+regionName(b.region*3)+' om dit geheime duel te openen.')
   add('Terug naar wereldkaart',back);return
  }
  screen((b.vault?'✦ ':String(i+1)+' · ')+(b.vault?vaults[b.region][0]:stages[i]))
  starPreview(i+3)
  note((b.boss?'♛ '+bossName(b.region)+' · ':'')+regionName(b.region*3)+' · '+b.title+' · '+b.period/20+' s · '+b.rule)
  note('★'.repeat(st)+'☆'.repeat(3-st)+' · Win het duel. '+mission(i)+' Verspil hoogstens 3 mana.')
  const enemy=el('div');enemy.className='ffArenaPreview'
  const viewImage=document.createElement('canvas');viewImage.width=720;viewImage.height=240
  const gc=viewImage.getContext('2d');gc.drawImage(bg[b.skin],0,550,1536,470,0,0,720,240);gc.fillStyle='#28082666';gc.fillRect(0,0,720,240)
  enemy.append(viewImage)
  const title=document.createElement('strong');title.textContent=(b.vault?'Wachter':b.boss?bossName(b.region):'Rivaal')+' · '+Ster.decks[b.deck].name
  enemy.append(title)
  for(const id of b.order){const a=new Image();a.src=sterIcon(id);a.alt=sc[id].name;enemy.append(a)}
  add('Speel dit level',()=>sterPlay(null,Ster.make(team,b.order,i+3),back),'gold')
  add('Online op deze kaart',()=>{if(code)return starOnline(i+3);pendingLevel=i;openCloud()})
  add('Team aanpassen',()=>starPicker(()=>openChapter(i)))
  add('Terug naar wereldkaart',back)
 }
 function settle(g,s,online){
  const b=Ster.boards[g.arena],i=b.index,p=g.players[s],winner=g.crowns[s]>g.crowns[1-s]
  if(g.practice||g.custom||!chapterOpen(i))return 'Oefenduel · geen sterren\n'
  if(!winner)return 'Volgende poging · '+mission(i)+'\n'
  const bonus=b.vault?g.crowns[1-s]<2:[!g.crowns[1-s],g.crowns[s]>=2,!g.extra,g.hp[s]>1650,p.damage[0]>0&&p.damage[2]>0,g.hp[1-s]===0][i%6]
  const n=1+Number(bonus)+Number(p.loss<=168)
  const record=starPath()
  if(record[i]<n){record[i]=n;realm.ster=record;save()}
  return '★'.repeat(n)+'☆'.repeat(3-n)+' · Beste '+record[i]+'/3\n'
 }
 let pendingLevel=null
 window.ffStarRoute={stars:starPath,current:starCurrent,unlocked:chapterOpen,secret:secretReady,open:openChapter,settle,back:showRoute,
  campaign(){
   const b=document.createElement('button');b.textContent='Speel als Sterfang';b.onclick=()=>openChapter(current())
   document.getElementById('goStage')?.after(b)
  }}
