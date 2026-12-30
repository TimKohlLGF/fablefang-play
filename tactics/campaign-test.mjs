import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {roster,chapterDeck} from './cards.mjs'
import {Tactics} from './engine.mjs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const ctx=vm.createContext({})
const campaign=vm.runInContext(read('campaign.js')+'\nCampaign',ctx);
const extra=vm.runInContext(read('strings-extra.js')+'\nTacticsExtraStrings',ctx);
assert.equal(campaign.records.length,48)
assert.equal(new Set(campaign.records.map(r=>r.title[0])).size,48)
assert.equal(new Set(campaign.records.map(r=>r.story[0])).size,48)
for(let i=0;i<48;i++){
 const c=campaign.records[i];assert.equal(c.id,i)
 for(const a of [c.title,c.story,campaign.objectives[c.objective]]){assert.equal(a.length,4);assert(a.every(x=>typeof x==='string'&&x.trim().length>0))}
 for(let l=0;l<4;l++)assert(c.story[l].length<1000)
}
for(const [key,v] of Object.entries(extra))assert(v.length===4&&v.every(s=>s.trim()),key)
for(const name of ['realms','troops','remaining','terrain','units-a','units-b','units-c','structures','premium-realms']){
 const b=readFileSync(new URL('art/'+name+'.webp',import.meta.url))
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length>100000)
}
const fake={winner:0,side:0,crowns:[2,0],round:10,reason:'king',units:[{side:0,king:true,type:'tower',hp:28},{side:0,type:'tower'},{side:0,type:'tower'}]}
for(let i=0;i<48;i++){assert.equal(campaign.score(i,fake),3);assert.equal(campaign.score(i,{...fake,winner:1}),0)}
assert.equal(campaign.score(1,{...fake,units:fake.units.slice(0,2)}),1)
assert.equal(campaign.score(5,{...fake,reason:'crowns'}),3)
assert.equal(campaign.score(5,{...fake,reason:'crowns',crowns:[1,0]}),2)
assert.equal(campaign.score(5,{...fake,reason:'crowns',units:fake.units.slice(0,2)}),1)
assert.equal(campaign.score(5,{...fake,crowns:[0,0]}),3)
assert.equal(roster.length-1,67)
const formations=Array.from({length:48},(_,i)=>chapterDeck(i));assert(formations.every(d=>Tactics.validDeck(d)));assert.equal(new Set(formations.map(d=>d.slice().sort((a,b)=>a-b).join(','))).size,48);
console.log('PASS: 48 distinct chapter/vault stories, four locale variants, 48 mission scores, 67 cards and all nine original art atlases')

// One reproducible legal three-star run per mission. No state edits or special player bonuses.
const runs=[
[0,1,[1,2,3,16,41,53,54,8]],
[1,1,[1,2,3,16,41,53,54,8]],
[2,6,[67,8,25,30,48,58,62,53]],
[3,1,[1,2,3,16,41,53,54,8]],
[4,148,[16,50,21,14,29,31,4,40]],
[5,246,[30,43,45,17,21,40,11,32]],
[6,6,[67,8,25,30,48,58,62,53]],
[7,1,[1,2,3,16,41,53,54,8]],
[8,18,[67,8,25,30,48,58,62,53]],
[9,4,[65,4,27,45,41,60,54,16]],
[10,45,[5,13,17,23,44,53,55,61]],
[11,13,[1,2,3,16,41,53,54,8]],
[12,2,[7,11,20,21,43,59,62,16]],
[13,6,[67,8,25,30,48,58,62,53]],
[14,17,[66,10,18,34,47,63,54,56]],
[15,1,[1,2,3,16,41,53,54,8]],
[16,359,[25,22,20,37,51,39,2,44]],
[17,66,[28,26,48,14,3,6,17,40]],
[18,2,[7,11,20,21,43,59,62,16]],
[19,5,[66,10,18,34,47,63,54,56]],
[20,18,[67,8,25,30,48,58,62,53]],
[21,1,[1,2,3,16,41,53,54,8]],
[22,82,[9,34,8,25,51,42,17,29]],
[23,139,[46,41,30,20,15,28,37,40]],
[24,6,[67,8,25,30,48,58,62,53]],
[25,6,[67,8,25,30,48,58,62,53]],
[26,24,[67,8,25,30,48,58,62,53]],
[27,1,[1,2,3,16,41,53,54,8]],
[28,232,[39,29,24,41,32,25,40,50]],
[29,193,[4,33,19,25,46,43,36,9]],
[30,2,[7,11,20,21,43,59,62,16]],
[31,1,[1,2,3,16,41,53,54,8]],
[32,4,[65,4,27,45,41,60,54,16]],
[33,1,[1,2,3,16,41,53,54,8]],
[34,6,[67,8,25,30,48,58,62,53]],
[35,93,[8,40,45,20,41,23,29,22]],
[36,1,[1,2,3,16,41,53,54,8]],
[37,1,[1,2,3,16,41,53,54,8]],
[38,4,[65,4,27,45,41,60,54,16]],
[39,1,[1,2,3,16,41,53,54,8]],
[40,5,[66,10,18,34,47,63,54,56]],
[41,6,[67,8,25,30,48,58,62,53]],
[42,1,[1,2,3,16,41,53,54,8]],
[43,5,[66,10,18,34,47,63,54,56]],
[44,1,[1,2,3,16,41,53,54,8]],
[45,5,[66,10,18,34,47,63,54,56]],
[46,1,[1,2,3,16,41,53,54,8]],
[47,5,[66,10,18,34,47,63,54,56]]
]
assert.equal(runs.length,48)
let total=0
for(const [index,[id,seed,deck]] of runs.entries()){
 assert.equal(id,index)
 const g=Tactics.make(deck,chapterDeck(id),campaign.records[id].region,seed)
 while(g.state==='playing'){
  assert(g.round<=15)
  Tactics.resolve(g,[Tactics.bot(g,0),Tactics.bot(g,1)])
 }
 const stars=campaign.score(id,Tactics.view(g,0))
 assert.equal(stars,3,'Mission '+id+' seed '+seed)
 total+=stars
}
assert.equal(total,144)
console.log('PASS: all 144 stars earned in 48 simulated matches')
