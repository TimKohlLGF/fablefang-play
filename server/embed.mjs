import {bundle as tacticsBundle} from '../tactics/build.mjs'
import {patchClassic} from './classic-patch.mjs'
import {patchMap} from './ster-map.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const root=new URL('../index.html',import.meta.url)
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').trim()
const before=readFileSync(root,'utf8')
const start='<!-- ff-cloud-start -->',end='<!-- ff-cloud-end -->'
if(before.split(start).length!==2||before.split(end).length!==2)throw Error('Missing cloud block')
const info=read('info.mjs').split('export function infoPage')[0].replace('export const info=', 'const ffInfo=')
const block=[start,'<script>',info,read('client.js'),read('live-ui.js'),read('ster.mjs').replace('export const Ster','const Ster'),read('ster-ui.js'),tacticsBundle(),read('panel.js').replace('/* ster-menu */',()=>read('ster-menu.js')),'</script>',end].join('\n')
let after=before.slice(0,before.indexOf(start))+block+before.slice(before.indexOf(end)+end.length)
const oldHome=after.indexOf('  // ff-rush-home-start')
if(oldHome>=0)after=after.slice(0,oldHome)+after.slice(after.indexOf('  // ff-rush-home-end\n',oldHome)+'  // ff-rush-home-end\n'.length)
const bridgeStart='// ff-live-render-start',bridgeEnd='// ff-live-render-end'
const bridge=[bridgeStart,read('renderer-bridge.js'),read('classic-field.js'),bridgeEnd].join('\n')
if(after.includes(bridgeStart))after=after.slice(0,after.indexOf(bridgeStart))+bridge+after.slice(after.indexOf(bridgeEnd)+bridgeEnd.length)
else {
 const anchor='window.ffMuted=function(){ return mode2>1 }'
 if(!after.includes(anchor))throw Error('Missing renderer anchor')
 after=after.replace(anchor,bridge+'\n'+anchor)
}
for(const [a,b] of [
 ['let realm=profile.realm={gems:', 'let realm=profile.realm={ster:old.ster,gems:'],
 ["$('#goStage').onclick=()=>launch('campaign')","$('#goStage').onclick=()=>launch('campaign');window.ffStarRoute?.campaign()"],
 ["group('Tegen spelers',[['Online duel'", "group('Tegen spelers',[['Sterfang',()=>window.ffSter(),'Offline of online'],['Online duel'"],
 ['const lvOf=u=>u.side||sprint||sandbox||drafting?1:up().lv[u.id]','const lvOf=u=>window.ffLivePlaying?(u.gear||1):u.side||sprint||sandbox||drafting?1:up().lv[u.id]'],
 ['function runestones(u){return u.side||','function runestones(u){if(window.ffLivePlaying)return u.id>=BASE?1:u.lv||1;return u.side||'],
 ['}else if(!document.hidden){wake();syncMenu()}',"}else if(!document.hidden){wake();syncMenu();window.dispatchEvent(new Event('ffforeground'))}"],
 ['live||pointer||now-rendered>=50','live||window.ffLivePlaying||pointer||now-rendered>=50'],
 ['late=fight&&active&&matchDuration-elapsed<=20','late=fight&&(active||window.ffLivePlaying)&&matchDuration-elapsed<=20'],
 ['function pollGamepad(){\n  try{','function pollGamepad(){\n  if(window.ffLivePlaying)return;\n  try{']
]){
 if(!after.includes(b)&&after.includes(a))after=after.replace(a,b)
 else if(a.startsWith("group('Tegen spelers'")&&after.includes("group('Tegen spelers',[['Sterfang'"))continue
 else if(!after.includes(b))throw Error('Missing renderer integration: '+a)
}
after=patchClassic(after)
after=patchMap(after)
for(const [a,b] of [
 ['if(live||window.ffLivePlaying||pointer||now-rendered>=50)','if(!window.ffSterActive&&(live||window.ffLivePlaying||pointer||now-rendered>=50))'],
 ['.ffPortraitMap .ffMagicScroll{min-height:0;max-height:none!important}', '.ffPortraitMap .ffMagicScroll{min-height:0;height:0!important;flex:1 1 0!important;max-height:none!important}'],
 ['#ffMapClose{margin:4px 0!important;min-height:40px}', '#ffMapClose{margin:4px 0!important;min-height:40px;height:40px;flex:none;transform:none!important;animation:none!important;transition:none!important}']
]){
 if(!after.includes(b)){if(!after.includes(a))throw Error('Missing layout anchor '+a);after=after.replace(a,b)}
}
// Keep one landing screen in the embedded web and native game.
if(!after.includes('window.ffOpenMode("rush")')){
 const anchor="button(main,'Kasteelduel',press('classic'),'gold')"
 if(!after.includes(anchor))throw Error('Missing battle menu')
 after=after.replace(anchor,`button(main,'River Rush',()=>window.ffOpenMode("rush"),'gold','Realtime · 3D-helden')
    group('Arena',[['Kasteelduel',press('classic')],['Tactische campagne',()=>window.ffOpenMode('map'),'48 missies'],['Kaartendeck',()=>window.ffOpenMode('deck')],['Arena trainen',()=>window.ffOpenMode('train')],['Eerste gevecht',()=>window.ffOpenMode('learn')],['Arenaregels',()=>window.ffOpenMode('rules')]])`)
 .replace("['Online duel',()=>window.ffDuel(),'1 tegen 1 of 2 tegen 2']", "['Online spelen',()=>window.ffOpenMode('cloud'),'Duels en clans'],['Online team',()=>window.ffOpenMode('heroes'),'47 helden']")
 .replace("if(page==='fight'){","if(page==='heroes'){group('Helden',[['Verzameling',press('collection')],['Online team',()=>window.ffOpenMode('heroes')],['Kaartendeck',()=>window.ffOpenMode('deck')],['Smederij',press('ffSmith')]])}else if(page==='fight'){")
 .replace("['Helden',press('collection'),'cardsArt']","['Helden',()=>render('heroes'),'cardsArt']")
 .replace("window.ffLandingHome=()=>render('start')","window.ffLandingHome=()=>render('start');window.ffLandingFight=()=>render('fight')")
}
if(!after.includes('window.ffClaimWelcome=')){
 after=after.replace('setTimeout(showWelcomeChest, 1600);','window.ffClaimWelcome=()=>{if(!profile.meta?.welcomeLoot&&!profile.meta?.welcomeDone&&!document.getElementById("ffWelcome"))showWelcomeChest()};')
 .replace("const key=[page,profile.xp","const key=[page,!!window.ffClaimWelcome,!!profile.meta?.welcomeLoot,!!profile.meta?.welcomeDone,profile.xp")
 .replace("const story=button(main,null,campaign,'story')",`if(window.ffClaimWelcome&&!profile.meta?.welcomeLoot&&!profile.meta?.welcomeDone)button(main,'Open je sterrenkist',window.ffClaimWelcome,'gold','Je eerste legendarische held')
   const story=button(main,null,campaign,'story')`)
}
// River Rush is the main game; keep turn-based and legacy battles independently accessible.
for(const [a,b] of [
 [`const play=el(main,'div',null,'pair')
   button(play,'Strijd',()=>render('fight'),'gold')
   button(play,'Wereldkaart',()=>window.showProgressMap())`,`button(main,'River Rush',()=>window.ffOpenMode("rush"),'gold','Realtime · vrij plaatsen · 3D-helden')
   const play=el(main,'div',null,'pair')
   button(play,'Strijd',()=>render('fight'))
   button(play,'Wereldkaart',()=>window.showProgressMap())`],
 ["group('Arena',[['Kasteelduel',press('classic')],['Tactische campagne',()=>window.ffOpenMode('map'),'48 missies'],['Kaartendeck',()=>window.ffOpenMode('deck')],['Arena trainen',()=>window.ffOpenMode('train')],['Eerste gevecht',()=>window.ffOpenMode('learn')],['Arenaregels',()=>window.ffOpenMode('rules')]])",
 "group('Klassieke realtime arena',[['Kasteelduel',press('classic'),'Vrij plaatsen · kristallen']]);group('Tactiek · per ronde',[['Tactische campagne',()=>window.ffOpenMode('map'),'48 missies'],['Kaartendeck',()=>window.ffOpenMode('deck')],['Arena trainen',()=>window.ffOpenMode('train')],['Eerste gevecht',()=>window.ffOpenMode('learn')],['Arenaregels',()=>window.ffOpenMode('rules')]])"]
]){
 if(!after.includes(b)){if(!after.includes(a))throw Error('Missing River Rush menu anchor '+a);after=after.replace(a,()=>b)}
}
after=after.replace('const heroArt=i=>i>=18?window.ffArt(i):art[i<16?i:i+15]', 'const heroArt=i=>window.ffSharedPortrait?.(titleList[i])??(i>=18?window.ffArt(i):art[i<16?i:i+15])')
// Restore the full landing navigation. River Rush remains the primary action,
// but the original story, heroes, modes, rewards and settings remain reachable.
// Replace the previous generated block, which returned before the real menu.
const rushHome=`  // ff-rush-home-start
   const squad=el(main,'div')
   squad.style.cssText='display:flex;justify-content:center;gap:6px;max-width:100%'
   for(const id of [1,2,6,9,18]){
    const face=el(squad,'canvas');face.width=face.height=128
    face.style.cssText='visibility:hidden;width:16%;height:auto;aspect-ratio:1;border:1px solid #efc786;border-radius:14px;box-shadow:0 3px 8px #08162688'
    face.setAttribute('aria-hidden','true')
    const paint=()=>window.ffRushFace?.(face,id)?.then(()=>{face.style.visibility='visible'})
    if(window.ffRushFace)paint()
    else window.addEventListener('DOMContentLoaded',paint,{once:true})
   }
   title.after(squad)
   title.querySelector('small').textContent='RIVER RUSH'
   const spacer=main.querySelector('.space');if(spacer)spacer.style.display='none'
   const quick=el(main,'div',null,'pair')
   button(quick,'Levels',()=>window.ffOpenMode('levels'),'','48 River Rush-levels')
   button(quick,'Kaartendeck',()=>window.ffOpenMode('deck'),'','67 kaarten')
   const shortcuts=el(main,'nav')
   button(shortcuts,'Instellingen',press('prefs'))
   button(shortcuts,'Hulp',()=>window.ffOpenMode('riverHelp'))
   // Keep all key navigation above the story and event cards on phones.
   const primary=story.nextElementSibling
   squad.after(primary)
   primary.after(quick);quick.after(play);play.after(nav);nav.after(shortcuts)
  // ff-rush-home-end
`
const anchorHome=after.lastIndexOf("  if(page==='start'){",after.indexOf('window.ffRefreshLanding=()=>render()'))
if(anchorHome<0)throw Error('Missing landing renderer')
const anchorQuick=after.indexOf("  }else{\n   button(main,'‹ Hoofdmenu'",anchorHome)
if(anchorQuick<0)throw Error('Missing primary home controls')
after=after.slice(0,anchorQuick)+rushHome+after.slice(anchorQuick)
// Send the restored online-team menu to its own existing 47-hero editor.
after=after.replaceAll("['Online team',()=>window.ffOpenMode('heroes')", "['Online team',()=>window.ffOpenMode('team')")
// A reset at boot has stage -1. Only real campaign levels get a transition.
after=after.replace('if(clanRun||drill||expedition>=0)return _origReset.apply(this,arguments);var title = "Level "', 'if(typeof stage!=="number"||stage<0||!fight||clanRun||drill||expedition>=0)return _origReset.apply(this,arguments);var title = "Level "')
 .replace('if (!sawIntro()) setTimeout(premiumIntro, 200);','// River Rush opens directly on the landing screen.')
if(process.argv.includes('--check')){
 if(before!==after)throw Error('Embedded client outdated. Run node server/embed.mjs')
}else writeFileSync(root,after)
