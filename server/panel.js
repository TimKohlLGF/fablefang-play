(()=>{
 const origin='' // Set only after the staging endpoint has passed its smoke test.
 if(!origin||!window.crypto?.subtle)return
 const client=ffClient(origin),heroes=['Voss','Quill','Granite','Luma','Raja','Boreas','Cinder','Fern'],cost=[2,3,4,4,3,4,5,2]
 let active=false,code='',busy=false
 function screen(title,info){
  panel('cloud','<h2></h2><p></p><div id="ffCloud" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding-bottom:12px"></div>')
  dlg.querySelector('h2').textContent=title
  dlg.querySelector('p').textContent=info
 }
 function add(label,fn){
  const button=document.createElement('button')
  button.textContent=label
  button.style.cssText='white-space:normal;height:auto;min-height:44px;overflow-wrap:anywhere;width:100%'
  button.onclick=async()=>{
   if(busy)return
   busy=button.disabled=true
   try{await fn()}catch(err){
    screen('Actie niet bevestigd',err.message)
    add('Terug',openCloud)
   }finally{busy=button.disabled=false}
  }
  dlg.querySelector('#ffCloud').appendChild(button)
 }
 function field(value){
  const el=document.createElement('textarea')
  el.autocomplete='off';el.spellcheck=false;el.value=value;el.readOnly=!!value
  el.placeholder='Plak je herstelcode'
  el.style.cssText='width:100%;box-sizing:border-box;min-height:90px;font-size:16px;overflow-wrap:anywhere'
  dlg.querySelector('#ffCloud').appendChild(el)
  return el
 }
 function openCloud(){
  screen('Testserver','Alleen voor testers. Bewaar je code privé. Wie de code heeft, kan je testprofiel openen en verwijderen. Je lokale spel blijft apart.')
  if(active){add('Mijn testprofiel',account);add('Testduel',duel);add('Afmelden',logout);return}
  const input=field('')
  add('Aanmelden met code',async()=>{
   await client.login(input.value)
   await client.request('me')
   code=input.value.trim();active=true;openCloud()
  })
  add('Nieuw testprofiel',async()=>{
   code=await client.create();active=true;showCode()
  })
 }
 function showCode(){
  screen('Herstelcode','Bewaar deze code in je wachtwoordmanager. Na het sluiten van het spel heb je hem opnieuw nodig.')
  field(code);add('Terug',openCloud)
 }
 function logout(){active=false;code='';client.clear();openCloud()}
 async function account(){
  const p=await client.request('me')
  screen('Testprofiel',p.wins+' gewonnen van '+p.games+' duels. '+(p.version?'Kopie '+p.version+' · '+new Date(p.updated).toLocaleString('nl-NL'):'Nog geen kopie.'))
  add('Herstelcode bekijken',showCode)
  add('Reservekopie beheren',async()=>{
   const saved=await client.read()
   if(saved.profile&&!validProgress(saved.profile))throw Error('Onbekende spelstand.')
   screen('Versleutelde kopie',(saved.profile?'Op de server staat '+saved.profile.xp+' XP. ':'')+'Je huidige spelstand met '+profile.xp+' XP wordt versleuteld verstuurd. Dit vervangt de serverkopie. Terugzetten is in deze test nog uitgeschakeld.')
   add('Huidige spelstand opslaan',async()=>{await client.upload(saved.version,profile);await account()})
   add('Annuleren',account)
  })
  add('Testprofiel verwijderen',()=>{
   screen('Definitief verwijderen?','Je online uitslagen en reservekopie worden verwijderd. Je lokale spelstand blijft behouden.')
   add('Annuleren',account)
   add('Ja, definitief verwijderen',async()=>{await client.request('me','DELETE');logout()})
  })
  add('Terug',openCloud)
 }
 async function duel(state){
  const g=state||await client.request('duel')
  if(g.state==='idle'||g.state==='finished'){
   screen('Testduel',g.state==='finished'?(g.hp===g.enemy?'Gelijkspel':g.hp>g.enemy?'Gewonnen':'Verloren')+' · '+g.hp+' tegen '+g.enemy:'Kies tegelijk een held en baan. Op dezelfde baan telt alleen het verschil in kracht. Na tien beurten wint het sterkste kasteel. Geen lokale beloningen.')
   add('Zoek tegenstander',async()=>duel(await client.request('queue','POST')))
   add('Terug',openCloud);return
  }
  const mana=Math.min(5,g.turn+1)
  screen(g.state==='waiting'?'Zoeken…':'Beurt '+g.turn+' · '+g.hp+' tegen '+g.enemy,(g.state==='waiting'?'Wacht op een speler.':g.submitted?'Zet verstuurd. Wacht op je tegenstander.':'Kies een held · '+mana+' mana.')+' Nog '+Math.max(0,Math.ceil((g.until-Date.now())/1000))+' s bij verversen.')
  if(g.state==='playing'&&!g.submitted)heroes.forEach((name,hero)=>{
   if(cost[hero]<=mana)add(name+' · '+[20,18,19,25,22,24,26,15][hero]+' kracht',()=>{
    screen(name,'Kies je baan.')
    ;['Links','Midden','Rechts'].forEach((label,lane)=>add(label,async()=>duel(await client.request('move','POST',{match:g.match,turn:g.turn,hero,lane}))))
    add('Terug',()=>duel())
   })
  })
  add('Verversen',()=>duel())
  add(g.state==='waiting'?'Zoeken stoppen':'Opgeven',async()=>duel(await client.request('queue','DELETE')))
 }
 window.ffTestServer=openCloud
})()
