 const sc=Ster.cards,fields=['Zonnewoud','IJsoever','Nachtvloed']
 let team=Ster.decks[0].order.slice(),fieldId=0
 try{
  const a=JSON.parse(localStorage.getItem('ster.team'))
  if(Ster.valid(a?.team)&&fields[a.fieldId]){team=a.team;fieldId=a.fieldId}
 }catch{}
 function persist(){try{localStorage.setItem('ster.team',JSON.stringify({team,fieldId}))}catch{}}
 function starPicker(){
  screen('Sterfang · team')
  const select=el('select');select.add(new Option('Voorbeeldteam kiezen',''))
  Ster.decks.forEach((v,i)=>select.add(new Option(v.name,String(i))))
  let draft=team.slice(),mastery={}
  try{mastery=JSON.parse(localStorage.getItem('ster.mastery')||'{}')}catch{}
  const plan=note('Tik een kaart om haar te bekijken en toe te voegen of weg te halen. De eerste vier vormen je openingshand.')
  const rack=el('div'),detail=note(''),summary=note('')
  add('Team bewaren',()=>{if(!Ster.valid(draft)){summary.textContent='Kies acht kaarten, minstens drie troepen en maximaal twee gebouwen.';return}team=draft.slice();persist();starMenu() },'gold')
  add('Annuleren',starMenu)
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
   label.textContent=fields[id];img.getContext('2d').drawImage(bg[[0,1,3][id]],0,240,1536,512,0,0,720,240)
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
 async function starOnline(){
  const rev=revision,g=await client.request('duel')
  if(!showing(rev))return
  if(g.state==='playing'||g.state==='waiting')return duel(g)
  screen('Sterfang · online',fields[fieldId]+' · Speel in dezelfde arena om elkaar te vinden. Een privékamer gebruikt de arena van de maker. Kies allebei dezelfde niveauregel.')
  starPreview(fieldId)
  const join=async data=>{
   const r=revision
   const next=await client.request('queue','POST',{live:true,liveVersion:3,deck:team,arena:fieldId,levels:team.map(i=>Math.max(1,Math.min(10,profile.lv[sterHero(i)]||1))),...data})
   if(showing(r))return duel(next)
  }
  add('Zoek Sterfang-speler',()=>join({}),'gold')
  const levels=el('select');levels.add(new Option('Privé · gelijk niveau',''));levels.add(new Option('Privé · eigen niveaus · oefenduel','own'))
  add('Maak Sterfang-kamer',()=>join({create:true,custom:levels.value==='own'}))
  const f=field('Kamercode')
  add('Sluit aan',()=>join({room:f.value.trim().toUpperCase()||'!',acceptCustom:levels.value==='own'}))
  add('Terug',starMenu)
 }
 window.ffSter=starMenu
