import { chromium, webkit } from 'playwright'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {bundle} from './build.mjs'
const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><body><script>'+bundle()+'\nffTactics(null,null,undefined,undefined,"archive")</script>'
const server=createServer((req,res)=>{res.setHeader('content-type','text/html');res.end(req.url==='/embedded'?readFileSync(new URL('../index.html',import.meta.url)):html)})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
const type=process.argv[2]==='webkit'?webkit:chromium
const browser=await type.launch(process.env.FF_CHROMIUM&&type===chromium?{executablePath:process.env.FF_CHROMIUM,args:['--no-sandbox']}:{});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const failures=[];page.on('pageerror',e=>{failures.push(e.message);console.error(e.stack||e.message)})
 page.on('dialog',d=>d.accept());await page.goto(url);await page.getByRole('button',{name:'World map',exact:true}).waitFor();await page.evaluate(()=>TacticsArt.ready);
 // Every original deployable miniature must decode into both visible and transparent pixels.
 const atlasQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),out=[]
  for(const c of Tactics.roster.filter(c=>c&&c.type!=='spell')){
   q.clearRect(0,0,128,128);if(!TacticsArt.sprite(q,c,0,0,128,128,0))throw Error('Missing arena miniature '+c.id);
   const p=q.getImageData(0,0,128,128).data;let visible=0,clear=0;for(let i=3;i<p.length;i+=4){if(p[i]>170)visible++;if(p[i]<20)clear++}out.push([c.id,visible,clear])
  }
  for(const king of [true,false])for(const side of [0,1])if(!TacticsArt.sprite(q,{id:0,king},0,0,128,128,side))throw Error('Missing fortress')
  for(let i=0;i<6;i++){if(!TacticsArt.ground(q,i,0,0,128,128)||!TacticsArt.premium(q,i,0,0,128,128))throw Error('Missing arena ground '+i)}
  for(const stone of [true,false])if(!TacticsArt.bridge(q,stone,0,0,128,128))throw Error('Missing bridge')
  return out
 });assert.equal(atlasQA.length,55);assert(atlasQA.every(([id,visible,clear])=>visible>1200&&clear>350),JSON.stringify(atlasQA))
 await page.screenshot({path:'tactics-menu-'+process.argv[2]+'.png'});await page.getByRole('button',{name:'Training',exact:true}).click();await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 const board=page.locator('.board canvas');await board.waitFor()
 // Compare the rendered pixels, not browser-dependent PNG compression or transient frames.
 async function snapshot(){
  await page.evaluate(async()=>{await TacticsArt.ready;await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
  return Buffer.from(await board.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,a=[];for(let y=0;y<c.height;y+=4)for(let x=0;x<c.width;x+=4){const i=(y*c.width+x)*4;a.push(d[i],d[i+1],d[i+2])}return a}))
 }
 function sameArena(expected,actual,label){assert.equal(actual.length,expected.length);let error=0,different=0;for(let i=0;i<actual.length;i++){const d=Math.abs(actual[i]-expected[i]);error+=d;if(d>12)different++}assert(error/actual.length<0.25&&different/actual.length<0.005,label+': mean pixel difference '+(error/actual.length).toFixed(4)+'; changed samples '+(different/actual.length).toFixed(4))}
 const offline=await snapshot()
 const bounds=await board.boundingBox();assert(bounds.width>200&&bounds.height>300)
 const frame=await page.locator('.board').boundingBox();assert(bounds.y>=frame.y-1&&bounds.y+bounds.height<=frame.y+frame.height+1,'The full arena canvas, including both keeps, must be inside its frame')
 const viewport=page.viewportSize();assert(frame.y+frame.height<=viewport.height,'Arena must fit inside the viewport')
 // Both the north and south keep must be rendered and tappable in the fitted canvas.
 const fitted=await board.evaluate(c=>{const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return {top:(r.height-c.height*s)/2+40*s,bottom:(r.height-c.height*s)/2+840*s,height:r.height}});assert(fitted.top>0&&fitted.bottom<fitted.height,'Both keep centers fit the canvas')

 // Language persists in the same game, and does not change board state.
 assert.equal(await page.getByRole('combobox').evaluate(e=>getComputedStyle(e).appearance),'none','Custom language selector must not use a light native background');
 await page.getByRole('combobox').selectOption('1');await page.getByText('Runde 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('2');await page.getByText('Manche 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('3');await page.getByText('回合 1',{exact:true}).waitFor()
 await page.getByRole('combobox').selectOption('0')
 sameArena(offline,await snapshot(),'Arena matches initial offline view')
 await page.getByRole('button',{name:'Pass',exact:true}).click();await page.getByText('Round 2',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Exit',exact:true}).click()
 await page.getByRole('button',{name:'World map',exact:true}).click()
 assert.equal(await page.locator('.map button').count(),48)
 assert.equal(await page.locator('.map button:enabled').count(),1)
 await page.locator('.map button:enabled').first().click();await page.getByRole('heading',{name:'The broken seal'}).waitFor();await page.screenshot({path:'tactics-story-'+process.argv[2]+'.png'});await page.getByRole('combobox').selectOption('1');await page.getByRole('heading',{name:'Das gebrochene Siegel'}).waitFor();await page.getByRole('combobox').selectOption('2');await page.getByRole('heading',{name:'Le sceau brisé'}).waitFor();await page.getByRole('combobox').selectOption('3');await page.getByRole('heading',{name:'破碎封印'}).waitFor();await page.getByRole('combobox').selectOption('0');await page.getByRole('button',{name:'Back',exact:true}).first().click();await page.getByRole('button',{name:'Back',exact:true}).first().click()
 await page.getByRole('button',{name:'Build deck',exact:true}).click()
 assert.equal(await page.locator('.rack button').count(),67)
 assert.equal(await page.locator('.slotPicker option').count(),12)
 await page.locator('.slotPicker select').selectOption('11')
 assert.equal(await page.locator('.slotPicker select').inputValue(),'11')
 assert.equal(await page.locator('.slotPicker select').evaluate(e=>getComputedStyle(e).appearance),'none')
 const matches=await page.evaluate(()=>{
  const root=document.querySelector('#ffTacticsHost').shadowRoot
  const troops=Tactics.roster.filter(c=>c?.type==='troop')
  const seen=new Set()
  for(const c of troops){
   const face=root.querySelector('canvas[data-rig="'+c.id+'"]')
   if(!face||face.toDataURL()!==BattlePortrait(c.id).toDataURL())throw Error('Portrait mismatch '+c.id)
   seen.add(face.toDataURL())
  }
  return [troops.length,seen.size]
 })
 assert.deepEqual(matches,[43,43])
 assert(await page.locator('.deck .rack button').evaluateAll(cards=>cards.every(card=>{
  const bounds=card.getBoundingClientRect(),face=card.querySelector('canvas').getBoundingClientRect(),title=card.querySelector('.card-label').getBoundingClientRect()
  return face.top>=bounds.top&&face.bottom<=title.top+1&&title.bottom<=bounds.bottom+1
 })), 'Each portrait and its name must fit inside the card')
 const pick=page.locator('.rack button.on').first(),saveDeck=page.locator('section.deck > button.gold')
 await pick.click();assert(await saveDeck.isDisabled());await page.locator('.rack button').first().click();assert(await saveDeck.isEnabled())
 await page.locator('.rack button').last().click();assert.match(await page.locator('.deck .info').innerText(),/Remove a card first/)
 await page.getByRole('button',{name:'View battle animation',exact:true}).click()
 const preview=page.locator('.inspect canvas');await preview.waitFor()
 const idle=await preview.evaluate(c=>c.toDataURL());await page.getByRole('button',{name:'Attack',exact:true}).click()
 assert.notEqual(await preview.evaluate(c=>c.toDataURL()),idle,'Card inspector depicts attack pose')
 await page.screenshot({path:'tactics-inspector-'+process.argv[2]+'.png'})
 await page.locator('section.inspect > button.gold').click()
 await page.locator('.rack button').first().scrollIntoViewIfNeeded();await page.screenshot({path:'tactics-deck-'+process.argv[2]+'.png'})
 await page.getByRole('button',{name:'Back',exact:true}).first().click()
 await page.getByRole('button',{name:'Back',exact:true}).click()
 await page.evaluate(()=>{
  const g=Tactics.make(Tactics.decks[0],Tactics.decks[1],0,123)
  const v={...Tactics.view(g,0),liveVersion:4,live:true,match:'test',until:Date.now()+60000}
  ffTactics({request:async()=>v},v)
 })
 await board.waitFor();sameArena(offline,await snapshot(),'Arena matches initial offline view')
 await page.screenshot({path:'tactics-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 const compact=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 await compact.goto(url);await compact.getByRole('button',{name:'River rush',exact:true}).waitFor();await compact.evaluate(()=>TacticsArt.ready);await compact.screenshot({path:'tactics-home-small-'+process.argv[2]+'.png'});await compact.getByRole('button',{name:'Training',exact:true}).click();await compact.getByRole('button',{name:'Begin battle',exact:true}).click();
 const c=await compact.locator('.board canvas').boundingBox(),f=await compact.locator('.board').boundingBox(),pass=await compact.getByRole('button',{name:'Pass',exact:true}).boundingBox();
 assert(c.height>200&&c.y>=f.y-1&&c.y+c.height<=f.y+f.height+1,'Small display: full canvas fits');assert(pass.y+pass.height<=667,'Small display: Pass remains visible')
 await compact.screenshot({path:'tactics-compact-'+process.argv[2]+'.png'});await compact.close()
 await page.goto(url)
 await page.getByRole('button',{name:'River rush',exact:true}).click()
 await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.locator('.rush .board canvas').waitFor()
 const dockQA=await page.locator('.rush .rack').evaluate(r=>{
  const cards=[...r.children].map(c=>c.getBoundingClientRect()),field=r.parentNode.querySelector('.board canvas').getBoundingClientRect(),meter=r.parentNode.querySelector('.meter').getBoundingClientRect()
  return field.width>=innerWidth-1&&field.top<=1&&cards.length===5&&cards[4].left<cards[0].left&&meter.top>=cards[0].bottom-1&&meter.bottom<=innerHeight+1
 })
 assert(dockQA,'Edge-to-edge arena and left preview with energy below four cards')
 const source=page.locator('.rush .rack button:not(.poor):not(:disabled)').first()
 const origin=await source.boundingBox(),arena=await page.locator('.rush .board canvas').boundingBox()
 // A changing mana counter can also mean passive regeneration. Check the actual card rotation.
 const beforeHand=await page.locator('.rush .rack').innerText()
 await board.evaluate(c=>window.stableBattleCanvas=c)
 await page.mouse.move(origin.x+12,origin.y+15);await page.mouse.down()
 await page.mouse.move(arena.x+arena.width/2,arena.y+arena.height*.64,{steps:5});await page.mouse.up()
 await page.waitForFunction(old=>document.querySelector('#ffTacticsHost').shadowRoot.querySelector('.rush .rack').innerText!==old,beforeHand,{timeout:8000})
 assert(await board.evaluate(c=>c===window.stableBattleCanvas),'Playing a card must preserve the live arena canvas')
 await page.locator('.rush .rack button:enabled').first().tap()
 await page.getByRole('button',{name:'Cancel',exact:true}).click()
 assert(await board.evaluate(c=>c===window.stableBattleCanvas),'Cancelling placement cannot rebuild the arena')
 await page.getByRole('button',{name:'Pause',exact:true}).click()
 await page.getByRole('button',{name:'Exit',exact:true}).waitFor()
 await page.screenshot({path:'tactics-pause-'+process.argv[2]+'.png'})
 await page.locator('.rest button').click()
 await page.getByRole('button',{name:'Pause',exact:true}).waitFor()
 await page.screenshot({path:'tactics-rush-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(url+'/rush.html');await page.locator('.rush .board canvas').waitFor();assert.equal(await page.getByRole('button',{name:'Pass',exact:true}).count(),0);await page.waitForTimeout(1400);await page.screenshot({path:'tactics-bridge-'+process.argv[2]+'.png'});assert.deepEqual(failures,[])
 // Actual touchscreen taps: reject enemy land, keep selection and
 // deploy alongside the occupied keep without moving it or spending twice.
 const testLion=page.locator('.rush .rack button').filter({hasText:'Aldric'}).first()
 const testField=await board.boundingBox()
 await page.evaluate(()=>{const cast=Tactics.castNow;window.touchCasts=0;Tactics.castNow=(g,o)=>{const err=cast(g,o);if(!err&&o.cards.length)window.touchCasts++;return err}})
 await testLion.tap()
 await page.touchscreen.tap(testField.x+testField.width*.5,testField.y+testField.height*.25)
 assert.equal(await testLion.getAttribute('aria-pressed'),'true')
 assert.equal(await page.evaluate(()=>window.touchCasts),0)
 await page.touchscreen.tap(testField.x+testField.width*.5,testField.y+testField.height*.95)
 await page.waitForFunction(()=>document.querySelector('#ffTacticsHost').shadowRoot.querySelector('.rush .rack button[aria-pressed=true]')===null,null,{timeout:6000})
 assert(await page.getByRole('button',{name:'Hero power',exact:true}).isEnabled())
 assert.equal(await page.evaluate(()=>window.touchCasts),1,'A field tap must cast exactly once')
 await page.goto(url+'/rush.html');await page.locator('.rush .board canvas').waitFor()
 // A finger can remain down across a resource tick without losing its card or canvas.
 await page.evaluate(()=>{
  const cast=Tactics.castNow
  window.freeQA=null
  Tactics.castNow=(g,order)=>{
   const result=cast(g,order)
   if(order.cards.length)window.freeQA={free:g.free,card:order.cards[0],result,placed:g.units.some(u=>u.id===order.cards[0].id&&u.side===0&&u.x===order.cards[0].x&&u.y===order.cards[0].y)}
   return result
  }
 })
 const lion=page.locator('.rush .rack button').filter({hasText:'Aldric'}).first()
 const finger=await lion.boundingBox(),field=await board.boundingBox()
 await page.mouse.move(finger.x+finger.width/2,finger.y+finger.height/2);await page.mouse.down()
 await page.mouse.move(field.x+field.width*.438,field.y+field.height*.68,{steps:5})
 await page.waitForFunction(()=>document.querySelector('#ffTacticsHost').shadowRoot.querySelector('.board canvas').dataset.drop==='valid',null,{timeout:5000})
 await page.screenshot({path:'tactics-aim-'+process.argv[2]+'.png'})
 await page.waitForTimeout(2100);await page.mouse.up()
 await page.getByRole('button',{name:'Hero power',exact:true}).isEnabled().then(ok=>assert(ok,'Held hero drag survived resource refresh'))
 const freeQA=await page.evaluate(()=>window.freeQA)
 assert(freeQA?.free&&freeQA.placed&&!freeQA.result&&!Number.isInteger(freeQA.card.x)&&!Number.isInteger(freeQA.card.y),JSON.stringify(freeQA))
 await page.waitForTimeout(300);await page.screenshot({path:'tactics-hero-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 const ability=page.getByRole('button',{name:'Hero power',exact:true})
 await ability.click()
 assert(await ability.isDisabled(),'Single press activates the hero power')
 const profiles=await page.evaluate(()=>Tactics.roster.slice(1).map(c=>JSON.stringify(BattleStyle[c.id])))
 assert.equal(new Set(profiles).size,67)
 const rigs=await page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=120
  const q=canvas.getContext('2d')
  return Tactics.roster.filter(c=>c?.type==='troop').every(c=>{
   const pose=(stride)=>{
    q.clearRect(0,0,120,120);q.save();q.translate(60,60)
    BattleRig.render(q,c.id,84,0,{tijd:stride,walk:1,stride,yaw:stride})
    q.restore();return canvas.toDataURL()
   }
   return pose(.4)!==pose(2)&&window.ffSharedPortrait(c.names[0]).src===BattlePortrait(c.id).toDataURL()
  })
 })
 assert(rigs,'Every troop has animated geometry')
 // Every card's live render must have real opaque pixels, even if a stale
 // defeated animation contains full transparency. Inspect both team colors.
 const visibilityQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=216;const q=cv.getContext('2d')
  const count=()=>{const p=q.getImageData(0,0,216,216).data;let n=0;for(let i=3;i<p.length;i+=4)if(p[i]>170)n++;return n}
  const bad=[]
  for(const c of Tactics.roster.filter(c=>c?.type==='troop'))for(const side of [0,1]){
   q.clearRect(0,0,216,216);q.save();q.translate(108,105)
   BattleRig.render(q,c.id,104,side,{tijd:.5,yaw:side?0:Math.PI,strike:.3,alive:true,actie:'verslagen',nu:{weg:1,rot:1.4}},true)
   q.restore();if(count()<200)bad.push([c.id,side,count()])
   q.clearRect(0,0,216,216);q.save();q.translate(108,105)
   PaintedArmy.draw(q,c.id,104,side,{tijd:.5,yaw:side?0:Math.PI,strike:.3,alive:true,nu:{weg:1}})
   q.restore();if(count()<200)bad.push([c.id,side,count(),'painted'])
  }
  const crowded=Array.from({length:36},(_,uid)=>({uid,x:280,y:440,size:100,tint:uid%2?'#e8846f':'#70c7da',hp:5,max:7,priority:1}))
  const hud=BattleHUD.layout(crowded),offsets=[],positions=Array.from({length:4},(_,uid)=>BattleVisibility.place(280,440,108,offsets,uid))
  return {bad,hud:hud.length,unique:new Set(hud.map(a=>[a.x,a.y].join(','))).size,positions:new Set(positions.map(a=>[a.x,a.y].join(','))).size,
   normal:BattleVisibility.concealed({invisibleUntilPulse:100},Tactics.roster[5],1),
   active:BattleVisibility.concealed({invisibleUntilPulse:10},{invisibility:true},1),
   expired:BattleVisibility.concealed({invisibleUntilPulse:10},{invisibility:true},10)}
 })
 assert.deepEqual(visibilityQA.bad,[]);assert.equal(visibilityQA.hud,36);assert(visibilityQA.unique>=30);assert.equal(visibilityQA.positions,4)
 assert(!visibilityQA.normal&&visibilityQA.active&&!visibilityQA.expired,JSON.stringify(visibilityQA))
 console.log('Both factions: opaque living models, no hidden ordinary fighters, dense crowd labels',visibilityQA)
 const perfQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=216
  const q=cv.getContext('2d'),a={tijd:0,walk:1,stride:0,yaw:0,alive:true,quality:0,poseBudget:false}
  q.save();q.translate(108,105);PaintedArmy.draw(q,1,104,0,a);q.restore()
  const before=RushRelief.stats()
  for(let i=0;i<60;i++){
   a.tijd=i/60;a.yaw=Math.sin(i*.27)*2;a.stride=i*.4
   q.clearRect(0,0,216,216);q.save();q.translate(108,105);PaintedArmy.draw(q,1,104,0,a);q.restore()
  }
  const after=RushRelief.stats(),visible=q.getImageData(0,0,216,216).data.some((v,i)=>i%4===3&&v>170)
  const budget=BattleBudget.create(),actors=new Map(Array.from({length:40},(_,i)=>[i,{relief:{},tijd:1,poseTime:0,actie:'lopen'}]))
  for(let i=0;i<32;i++){const t=1000+i*50;budget.begin(t,actors,40);budget.finish(t+35)}
  return {generated:after.generated-before.generated,visible,quality:budget.level(),allowed:[...actors].filter(([id,a])=>budget.allow(id,a)).length}
 })
 assert.equal(perfQA.generated,0,'Rendering a budgeted actor across frames must reuse its shaded relief')
 assert(perfQA.visible&&perfQA.quality===0&&perfQA.allowed<=2,JSON.stringify(perfQA))
 console.log('Adaptive render budget',perfQA)

 const premiumQA=await page.evaluate(async()=>{
  if(!await TacticsArt.deluxeReady(0))throw Error('Sunwood deluxe image unavailable')
  const cv=document.createElement('canvas');cv.width=cv.height=216;const q=cv.getContext('2d')
  const forts=new Set(),arenas=new Set(),deluxe=new Set()
  for(let i=0;i<6;i++){
   q.clearRect(0,0,216,216);q.save();q.translate(108,105);ArenaFort.render(q,0,i,0,105);q.restore()
   const pixels=q.getImageData(0,0,216,216).data
   if(!pixels.some((v,i)=>i%4===3&&v>170))throw Error('Blank 3D fortress '+i)
   forts.add(cv.toDataURL())
   q.clearRect(0,0,216,216);TacticsArt.premium(q,i,0,0,216,216);const base=cv.toDataURL();arenas.add(base)
   q.clearRect(0,0,216,216);if(!TacticsArt.deluxe(q,i,0,0,216,216))throw Error('Missing deluxe field '+i)
   const high=cv.toDataURL();deluxe.add(high);if(i===0&&high===base)throw Error('The original Sunwood landscape did not load')
  }
  const buildings=new Set()
  for(let id=41;id<=52;id++){
   q.clearRect(0,0,216,216);q.save();q.translate(108,105);ArenaStructure.render(q,id,0,0,110);q.restore()
   if(!q.getImageData(0,0,216,216).data.some((v,i)=>i%4===3&&v>170))throw Error('Blank card building '+id)
   buildings.add(cv.toDataURL())
  }
  const turretTypes=new Set()
  for(const id of [0,68,69]){
   q.clearRect(0,0,216,216);q.save();q.translate(108,105)
   const a=TowerTurrets.render(q,id,0,3,0);q.restore()
   const first=cv.toDataURL();turretTypes.add(first)
   q.clearRect(0,0,216,216);q.save();q.translate(108,105)
   const b=TowerTurrets.render(q,id,Math.PI/2,4,0);q.restore()
   if(first===cv.toDataURL()||!a.every(Number.isFinite)||!b.every(Number.isFinite))throw Error('Stationary turret '+id)
  }
  return {forts:forts.size,arenas:arenas.size,deluxe:deluxe.size,buildings:buildings.size,turrets:turretTypes.size,lighting:BattleLight.status()}
 })
 assert.equal(premiumQA.forts,6);assert.equal(premiumQA.arenas,6);assert.equal(premiumQA.deluxe,6);assert.equal(premiumQA.buildings,12);assert.equal(premiumQA.turrets,3)
 console.log('Premium arenas and shared lighting',premiumQA)
 // The rift is a visible independent landmark in every realm; its opaque
 // island is strictly between the two traversable bridge openings.
 const riftQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=560;cv.height=880;const q=cv.getContext('2d')
  const regions=new Set(),canyons=new Set();let crossesBridge=false,opaque=0,animated=false,walkways=true,energyMoves=true,reducedStable=true
  for(let i=0;i<6;i++){
   q.clearRect(0,0,560,880);AetherRift.draw(q,i,0,false,2);const a=q.getImageData(0,0,560,880).data
   for(let y=350;y<500;y++)for(let x=0;x<560;x++){const alpha=a[(y*560+x)*4+3];if((Math.abs(x-120)<44||Math.abs(x-440)<44)&&alpha>5)crossesBridge=true;if(x>228&&x<332&&alpha>180)opaque++}
   const still=cv.toDataURL();regions.add(still)
   q.clearRect(0,0,560,880);AetherRift.draw(q,i,2,true,2);animated=animated||still!==cv.toDataURL()
   q.clearRect(0,0,560,880);AetherRift.court(q,i);AetherRift.banks(q,i);AetherRift.crossings(q,i)
   const canyon=cv.toDataURL();canyons.add(canyon)
   for(const x of [120,440])for(const y of [400,440,480])walkways=walkways&&q.getImageData(x,y,1,1).data[3]>240
   AetherRift.current(q,i,5,false,2);reducedStable=reducedStable&&canyon===cv.toDataURL()
   AetherRift.current(q,i,5,true,2);energyMoves=energyMoves&&canyon!==cv.toDataURL()
  }
  return {regions:regions.size,canyons:canyons.size,crossesBridge,opaque,animated,walkways,energyMoves,reducedStable}
 })
 assert.equal(riftQA.regions,6);assert.equal(riftQA.canyons,6);assert(!riftQA.crossesBridge&&riftQA.opaque>5000&&riftQA.animated&&riftQA.walkways&&riftQA.energyMoves&&riftQA.reducedStable,JSON.stringify(riftQA))
 console.log('Aether Rift: six illuminated canyons, two clear causeways, reduced motion and court scenery',riftQA)
 // The same mesh renderer used in battle, at a larger inspection scale.
 const showcase=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=720;cv.height=7*226;const q=cv.getContext('2d')
  q.fillStyle='#111f2a';q.fillRect(0,0,cv.width,cv.height)
  const ids=[1,2,5,7,65,66,67]
  const available=RealmRig3D.available()
  RealmRig3D.begin(q,1)
  ids.forEach((id,i)=>{
   const y=i*226
   q.fillStyle='#ffe0a6';q.font='700 18px Georgia';q.textAlign='left';q.fillText(Tactics.roster[id].names[0],13,y+20)
   for(let j=0;j<3;j++){
    const x=j*240,bg=q.createRadialGradient(x+120,y+92,12,x+120,y+115,136);bg.addColorStop(0,'#52645e');bg.addColorStop(1,'#14212c')
    q.fillStyle=bg;q.beginPath();q.roundRect(x+6,y+27,228,190,12);q.fill();q.strokeStyle='#b89f72';q.lineWidth=1.5;q.stroke()
    if(j===0){const img=PaintedArmy.get(id);q.drawImage(img,x+35,y+31,170,170)}
    else{q.save();q.translate(x+120,y+156);q.fillStyle='#081720a0';q.beginPath();q.ellipse(0,39,67,13,0,0,7);q.fill()
     RealmRig3D.draw(q,id,id===7?146:152,0,{tijd:1.04,yaw:j===1?-.30:Math.PI-.3,strike:0,walk:0,alive:true});q.restore()}
   }
  })
  RealmRig3D.end(q)
  return cv.toDataURL('image/png').split(',')[1]
 })
 writeFileSync('tactics-hero-showcase-'+process.argv[2]+'.png',Buffer.from(showcase,'base64'))
 const sculptQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=224;cv.height=240;const q=cv.getContext('2d'),out=[]
  for(const id of [1,2,5,7,65,66,67]){
   const mesh=RealmRig3D.model(id),frames=new Set(),a={alive:true,walk:1,quality:1,tijd:0,stride:0,yaw:0}
   for(let k=0;k<4;k++){
    a.tijd=k*.24;a.stride=k*1.41;a.yaw=k*Math.PI/2;a.choreo=BattleMotion.pose(BattleStyle[id].weapon,k*.23,BattleStyle[id].release);a.strike=a.choreo.force
    q.clearRect(0,0,224,240);q.save();q.translate(112,164);RealmRig3D.draw(q,id,142,0,a);q.restore()
    const pix=q.getImageData(0,0,224,240).data;let opaque=0;for(let i=3;i<pix.length;i+=4)if(pix[i]>170)opaque++
    if(opaque<700)throw Error('Missing hero silhouette '+id+' direction '+k)
    frames.add(cv.toDataURL())
   }
   out.push({id,triangles:mesh.count/3,vertices:mesh.vertices,poses:frames.size,indexed:!!mesh.indices})
  }
  return out
 })
 assert(sculptQA.every(a=>a.poses===4&&a.indexed&&a.vertices<a.triangles*3*.62),JSON.stringify(sculptQA))
 console.log('Seven card-specific 3D sculptures, indexed geometry and four animated directions',sculptQA)
 const motionQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=256;cv.height=180;const q=cv.getContext('2d')
  const poses=new Set(),projectiles=new Set(),contacts=new Set(),slashes=new Set(),bodyFrames=new Set()
  for(const [w] of Object.entries(BattleMotion.profiles)){
   const a=BattleMotion.pose(w,.45,.5),b=BattleMotion.pose(w,.77,.5),c=BattleMotion.pose(w,1,.5)
   if(!Object.values(a).filter(x=>typeof x==='number').every(Number.isFinite)||Math.abs(c.force)>1e-8||Math.abs(c.forward)>1e-8)throw Error('Invalid pose '+w)
   poses.add(JSON.stringify([a,b]))
  }
  for(const w of ['arrow','spear','bolt','fire','orb','shard','stone']){
   q.clearRect(0,0,256,180);BattleFX.projectile(q,{x:40,y:100},{x:220,y:95},.67,{weapon:w,lift:20,color:'#ffe6ad'},7)
   if(!q.getImageData(0,0,256,180).data.some((v,i)=>i%4===3&&v>170))throw Error('Blank '+w)
   projectiles.add(cv.toDataURL())
   q.clearRect(0,0,256,180);BattleFX.flash(q,{x:90,y:95},{x:180,y:80},.25,{weapon:w,color:'#ffe6ad'},2)
   BattleFX.contact(q,180,80,.23,{weapon:w,color:'#ffe6ad'},7,true,2)
   if(!q.getImageData(0,0,256,180).data.some((v,i)=>i%4===3&&v>170))throw Error('Missing contact '+w)
   contacts.add(cv.toDataURL())
  }
  for(const w of ['cleave','stab','hammer']){
   q.clearRect(0,0,256,180);BattleFX.melee(q,{x:85,y:95},{x:170,y:102},.53,{weapon:w,color:'#ffc780'},2)
   slashes.add(cv.toDataURL())
  }
  const actor={alive:true,walk:1,stride:0,yaw:.55,tijd:0,quality:2}
  for(let i=0;i<8;i++){
   actor.tijd=i*.11;actor.stride=i*.7;actor.choreo=BattleMotion.pose('cleave',i/8,.43);actor.strike=actor.choreo.force
   q.clearRect(0,0,256,180);q.save();q.translate(128,115);PaintedArmy.draw(q,1,112,0,actor);q.restore()
   const pixels=q.getImageData(0,0,256,180).data;if(!pixels.some((v,k)=>k%4===3&&v>170))throw Error('Animated body disappeared')
   bodyFrames.add(cv.toDataURL())
  }
  const powers=new Set()
  for(const id of [1,5,7,65,66,67]){
   q.clearRect(0,0,256,180);BattleFX.hero(q,id,{x:90,y:95},{x:180,y:80},.55)
   if(!q.getImageData(0,0,256,180).data.some((v,i)=>i%4===3&&v>170))throw Error('Blank hero effect '+id)
   powers.add(cv.toDataURL())
  }
  return {poses:poses.size,projectiles:projectiles.size,powers:powers.size,contacts:contacts.size,slashes:slashes.size,bodyFrames:bodyFrames.size}
 })
 assert.equal(motionQA.poses,15);assert.equal(motionQA.projectiles,7);assert.equal(motionQA.powers,6);assert(motionQA.contacts>0&&motionQA.slashes===3&&motionQA.bodyFrames===8)
 console.log('Distinct body movement, projectile, slash and contact families',motionQA)
 // Exercise legacy and software paths independently of the main page.
 for(const limit of ['webgl','cpu']){
  const probe=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  await probe.addInitScript(limit=>{
   const original=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(api,...args){
    if(api==='webgl2'||(limit==='cpu'&&api==='webgl'))return null
    return original.call(this,api,...args)
   }
  },limit)
  await probe.goto(url)
  const result=await probe.evaluate(async()=>{
   await TacticsArt.ready
   const c=document.createElement('canvas');c.width=c.height=160
   const q=c.getContext('2d');q.translate(80,90)
   RealmRig3D.draw(q,1,110,0,{tijd:1,alive:true,yaw:.3})
   return {...RealmRig3D.status(),visible:q.getImageData(0,0,160,160).data.some((v,i)=>i%4===3&&v>150)}
  })
  assert(result.visible,JSON.stringify(result))
  assert(result.backend===limit||result.backend==='cpu'&&!result.lastError,JSON.stringify(result))
  console.log('Mobile fallback',limit,result.backend)
  await probe.close()
 }
 const gpuQA=await page.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=360;cv.height=260;const q=cv.getContext('2d'),poses=new Set()
  const supported=RealmRig3D.available(),before=RealmRig3D.status()
  for(let k=0;k<8;k++){
   q.clearRect(0,0,360,260)
   RealmRig3D.begin(q,1)
   for(const [i,id] of [1,2,7].entries()){
    const style=BattleStyle[id];q.save();q.translate(60+i*120,160)
    const a={tijd:k*.13,stride:k*.72,walk:1,yaw:k*Math.PI/4,alive:true,choreo:BattleMotion.pose(style.weapon,k/8,style.release)}
    a.strike=a.choreo.force;RealmRig3D.draw(q,id,105,i%2,a);q.restore()
    if(!a.muzzle||!Number.isFinite(a.muzzle.x+a.muzzle.y))throw Error('Missing 3D weapon anchor')
   }
   RealmRig3D.end(q)
   const p=q.getImageData(0,0,360,260).data
   for(let col=0;col<3;col++){let opaque=0;for(let y=0;y<260;y++)for(let x=col*120;x<(col+1)*120;x++)if(p[(y*360+x)*4+3]>170)opaque++;if(opaque<240)throw Error('Blank 3D model '+col+' at '+k)}
   poses.add(cv.toDataURL())
  }
  const after=RealmRig3D.status()
  return {supported,backend:after.backend,poses:poses.size,frames:after.frames-before.frames,draws:after.draws-before.draws,error:after.lastError,gpu:after.gpu}
 })
 assert.equal(gpuQA.poses,8)
 if(gpuQA.supported){assert(gpuQA.gpu,JSON.stringify(gpuQA));assert.equal(gpuQA.frames,8);assert.equal(gpuQA.draws,24)}
 console.log('3D meshes, full yaw, animation and one composited GPU surface',gpuQA)


 // Run the deployed hero match to completion, then replay its inputs.
 const fastForward=()=>page.evaluate(()=>{
  const t=performance.now.bind(performance)
  Object.defineProperty(performance,'now',{configurable:true,value:()=>t()+75000})
 })
 await fastForward()
 const report=page.locator('.rushReport')
 await report.waitFor({timeout:18000})
 const firstReport=await report.innerText()
 const totals=await page.locator('.status.points b').evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.value)))
 assert.equal(totals.length,2)
 assert.deepEqual((await report.locator('div').last().locator('strong').allTextContents()).map(Number),totals)
 assert(await page.locator('.performance canvas').count()>0)
 await page.screenshot({path:'tactics-results-'+process.argv[2]+'.png'})
 assert.equal(await report.locator('strong').first().innerText(),'1')
 await page.getByRole('button',{name:'Watch replay',exact:true}).click()
 await page.locator('.rush .rack').waitFor()
 assert.equal(await page.locator('.rush .rack button:enabled').count(),0)
 await fastForward()
 await report.waitFor({timeout:18000})
 assert.equal(await report.innerText(),firstReport)
 assert.deepEqual(failures,[])
 // Sample actual moving portraits and projectile trails with motion enabled.
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url);await page.getByRole('button',{name:'World map',exact:true}).waitFor()
 await page.getByRole('button',{name:'Back',exact:true}).click()
 await page.evaluate(async()=>{
  await TacticsArt.ready
  const g=Tactics.make(Tactics.decks[0],Tactics.decks[1],0,123)
  const v={...Tactics.view(g,0),liveVersion:4,live:true,match:'flow',until:Date.now()+60000}
  v.units.push({uid:88,id:2,side:0,type:'troop',x:2,y:6,hp:5,max:5})
  v.events=[{type:'move',uid:88,from:{x:1,y:5},to:{x:1,y:6}},{type:'move',uid:88,from:{x:1,y:6},to:{x:2,y:6}},{type:'attack',uid:88,from:{x:2,y:6},to:{x:1,y:8}}]
  window.motionQA={frames:0,bolts:0,terrain:0}
  const proto=CanvasRenderingContext2D.prototype
  for(const key of ['translate','arc','ellipse']){
   const original=proto[key]
   proto[key]=function(...args){
    if(this.canvas.width===560){
     if(key==='translate'&&args[1]>360&&args[1]<440)motionQA.frames++
     if(key==='arc'&&args[2]===6)motionQA.bolts++
     if(key==='ellipse'&&!this.canvas.isConnected&&args[2]===8)motionQA.terrain++
    }
    return original.apply(this,args)
   }
  }
  ffTactics({request:async()=>v},v)
 })
 await page.waitForFunction(()=>motionQA.bolts>0,null,{timeout:5000})
 const qa=await page.evaluate(()=>motionQA)
 assert(qa.frames>1&&qa.terrain<120,JSON.stringify(qa));assert.deepEqual(failures,[])
 console.log('Motion and miniature coverage',qa,atlasQA.length);await page.screenshot({path:'tactics-motion-'+process.argv[2]+'.png'})
 // Render a deliberately crowded battle view with fighters from BOTH
 // factions. This is a fixed rendering fixture, not altered match rules.
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);await page.getByRole('button',{name:'World map',exact:true}).waitFor()
 await page.getByRole('button',{name:'Back',exact:true}).click()
 const crowd=await page.evaluate(async()=>{
  await TacticsArt.ready
  const g=Tactics.make(Tactics.decks[0],Tactics.decks[1],0,123);Tactics.openRush(g)
  const base=g.units.find(u=>u.type==='troop')
  for(const [id,side,x,y] of [[1,0,1.1,3.6],[5,1,1.15,6.1],[7,1,3,7.2],[65,0,3.7,3.5],[10,1,1.2,6.15],[23,0,1.15,3.67],[3,0,3.3,4.2],[8,1,3.2,5.9],[16,1,5,6.4],[22,0,5,3.6]]){
   const c=Tactics.roster[id];g.units.push({...base,uid:++g.uid,id,side,x,y,type:'troop',air:!!c.air,hp:c.hp,max:c.hp,dmg:c.dmg,range:c.range,speed:c.speed,target:c.target,invisibleUntilPulse:99})
  }
  const ids=g.units.filter(u=>u.type==='troop').map(u=>u.uid).sort((a,b)=>a-b)
  const v={...Tactics.view(g,0),liveVersion:4,live:true,match:'visibility',until:Date.now()+60000}
  ffTactics({request:async()=>v},v)
  return ids
 })
 const visibleCrowd=await board.evaluate(c=>({troops:JSON.parse(c.dataset.visibleTroops),hud:JSON.parse(c.dataset.visibleHud)}))
 assert.deepEqual(visibleCrowd.troops.map(u=>u.uid).sort((a,b)=>a-b),crowd,'Every fighter from both armies is drawn, regardless of fake invisibility timer')
 assert(visibleCrowd.troops.some(u=>u.side===0)&&visibleCrowd.troops.some(u=>u.side===1))
 assert(crowd.every(id=>visibleCrowd.hud.includes(id)),'Every fighter has a persistent HUD marker')
 await page.screenshot({path:'tactics-two-armies-'+process.argv[2]+'.png'})
 assert.deepEqual(failures,[])
 // Actual River Rush event flow: drawing a projectile must follow an
 // engine release, and foreground contact sparks must follow a real impact.
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(url)
 await page.getByRole('button',{name:'River rush',exact:true}).click()
 await page.evaluate(()=>{
  window.fxQA={released:new Set(),impacted:new Set(),projectiles:0,contacts:0,wrong:0,origins:new Map()}
  const pulse=Tactics.pulse
  Tactics.pulse=g=>{const r=pulse(g);for(const e of g.events){if(e.type==='release'){fxQA.released.add(e.uid);fxQA.origins.delete(e.uid)}if(e.type==='impact')fxQA.impacted.add(e.uid)}return r}
  const projectile=BattleFX.projectile
  BattleFX.projectile=(q,a,b,f,style,seed,...rest)=>{
   if(fxQA.released.has(seed)){fxQA.projectiles++;const prior=fxQA.origins.get(seed);if(prior&&f>=prior.f&&f<1&&Math.hypot(a.x-prior.x,a.y-prior.y)>.01)fxQA.wrong++;fxQA.origins.set(seed,{x:a.x,y:a.y,f})}
   return projectile(q,a,b,f,style,seed,...rest)
  }
  const contact=BattleFX.contact
  BattleFX.contact=(q,x,y,t,style,seed,...rest)=>{if(!fxQA.impacted.has(seed))fxQA.wrong++;else if(t<1)fxQA.contacts++;return contact(q,x,y,t,style,seed,...rest)}
 })
 await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.waitForFunction(()=>window.fxQA?.projectiles>1&&window.fxQA?.contacts>0,null,{timeout:22000})
 assert(['gpu','cpu'].includes(await board.getAttribute('data-rig3d')),'The live board uses the 3D renderer')
 const fxQA=await page.evaluate(()=>({projectiles:fxQA.projectiles,contacts:fxQA.contacts,wrong:fxQA.wrong}))
 assert.equal(fxQA.wrong,0,JSON.stringify(fxQA))
 await page.screenshot({path:'tactics-contact-'+process.argv[2]+'.png'})
 console.log('Live strike release/contact alignment',fxQA)
 // Integrated game must boot and expose the same new route.
 // Mirror duel uses the real opening hand and the same deterministic opponent.
 await page.goto(url)
 await page.getByRole('button',{name:'River rush',exact:true}).click()
 await page.locator('.riverLobby > select').selectOption('3')
 await page.evaluate(()=>{
  const view=Tactics.view
  Tactics.view=(g,...args)=>{
   if(g.rush&&!window.opening)window.opening=g.players.map(p=>p.deck.slice())
   return view(g,...args)
  }
 })
 await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.locator('.rush .board canvas').waitFor()
 const hands=await page.evaluate(()=>window.opening)
 assert.deepEqual(hands[0],hands[1])
 assert.equal(hands[0].length,8)
 // Isolate progression persistence from the AI. End level 1 with the enemy
 // keep down and a single intact friendly side tower, then reload the client.
 await page.goto(url)
 await page.getByRole('button',{name:'River rush',exact:true}).click()
 await page.locator('[data-tour]').click()
 await page.evaluate(()=>{
  const pulse=Tactics.pulse
  Tactics.pulse=g=>{
   g.units=g.units.filter(u=>u.type!=='tower'||(u.side? !u.king : u.king||u.lane!=='left'))
   Tactics.pulse=pulse
   pulse(g)
  }
 })
 await page.getByRole('button',{name:'Begin battle',exact:true}).click()
 await page.locator('.starResult').waitFor({timeout:8000})
 assert.match(await page.locator('.starResult').innerText(),/★★☆/)
 assert.equal(await page.locator('.status.points b').first().getAttribute('data-value'),'580')
 await page.getByRole('button',{name:'Next level',exact:true}).click()
 assert.equal(await page.locator('[data-level="2"]').getAttribute('aria-pressed'),'true')
 await page.reload()
 await page.getByRole('button',{name:'River rush',exact:true}).click()
 await page.locator('[data-tour]').click()
 assert.match(await page.locator('[data-level="1"]').innerText(),/★★☆/)
 assert.deepEqual(failures,[])
 if(!process.env.FF_STANDALONE_ONLY){
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(url+'/embedded',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>typeof window.ffTacticsMenu==='function',{timeout:20000})
 const home=page.locator('#home').locator('main')
 await home.getByText('River Rush',{exact:true}).waitFor();await page.waitForFunction(()=>document.querySelector('#loading').hidden);assert.equal(await page.locator('#ffLogoIntro').count(),0);assert(!await page.getByText('Level 0',{exact:true}).isVisible());await page.waitForFunction(()=>[...document.querySelector('#home').shadowRoot.querySelectorAll('canvas')].filter(c=>c.width===128&&c.getContext('2d')?.getImageData(64,64,1,1).data[3]>0).length>=5,{},{timeout:8000});await page.screenshot({path:'tactics-embedded-home-'+process.argv[2]+'.png'})
 await home.getByText('River Rush',{exact:true}).click();await page.getByRole('button',{name:'Begin battle',exact:true}).click();await page.locator('.rush .board canvas').waitFor()
  await page.goto(url+'/embedded',{waitUntil:'domcontentloaded'})
  await home.getByText('Kaartendeck',{exact:true}).click()
  await page.locator('.deck .rack canvas[data-rig]').first().waitFor()
  assert.equal(await page.locator('.deck .rack canvas[data-rig]').count(),43)
  assert.equal(await home.getByText(/Kasteelduel|Kristalsprint|Arena trainen|Sterfang/).count(),0)
  await page.goto(url+'/embedded',{waitUntil:'domcontentloaded'})
  await home.getByText('Hulp',{exact:true}).click()
  await page.locator('.riverGuide[open]').waitFor()
  await page.locator('[data-tour]').click()
  const regions=page.locator('.riverLobby label select')
  const seenLevels=new Set()
  for(let i=0;i<6;i++){
   await regions.selectOption(String(i))
   const group=await page.locator('[data-level]').evaluateAll(nodes=>nodes.map(b=>+b.dataset.level))
   assert.equal(group.length,8);group.forEach(n=>seenLevels.add(n))
   assert.equal(await page.locator('.rivalHand canvas').count(),8)
  }
  assert.equal(seenLevels.size,48)
  await page.locator('[data-level="48"]').click()
  await page.screenshot({path:'tactics-levels-'+process.argv[2]+'.png'})
  await page.getByRole('button',{name:'Begin battle',exact:true}).click()
  await page.locator('.rush .board canvas').waitFor()
  assert.match(await page.locator('.rush header span').first().textContent(),/#48/)
  await page.screenshot({path:'tactics-level48-'+process.argv[2]+'.png'})
  assert.deepEqual(failures,[])


 }
 console.log('PASS: offline/online'+(process.env.FF_STANDALONE_ONLY?'':'/embedded')+' visually equivalent battle canvas, four languages, 67 cards, 48 map levels, localized chapter story and round progression')
}finally{await browser.close();await new Promise(r=>server.close(r))}
