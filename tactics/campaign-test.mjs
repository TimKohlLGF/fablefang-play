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
for(const name of ['realms','troops','remaining']){
 const b=readFileSync(new URL('art/'+name+'.webp',import.meta.url))
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length>100000)
}
const fake={winner:0,side:0,crowns:[2,0],round:10,reason:'king',units:[{side:0,king:true,type:'tower',hp:28},{side:0,type:'tower'},{side:0,type:'tower'}]}
for(let i=0;i<48;i++){assert.equal(campaign.score(i,fake),3);assert.equal(campaign.score(i,{...fake,winner:1}),0)}
assert.equal(campaign.score(1,{...fake,units:fake.units.slice(0,2)}),1)
assert.equal(campaign.score(5,{...fake,reason:'crowns'}),2)
assert.equal(roster.length-1,67)
const formations=Array.from({length:48},(_,i)=>chapterDeck(i));assert(formations.every(d=>Tactics.validDeck(d)));assert.equal(new Set(formations.map(d=>d.slice().sort((a,b)=>a-b).join(','))).size,48);
console.log('PASS: 48 distinct chapter/vault stories, four locale variants, 48 mission scores, 67 cards and all three original art atlases')
