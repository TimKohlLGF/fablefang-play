import assert from 'node:assert/strict'
import {Tactics as T} from './engine.mjs'
const create=()=>{
 const g=T.make(T.decks[0],T.decks[1],0,123)
 T.openRush(g);g.units=[];g.uid=0
 const add=(id,side,x,y,extra={})=>{
  const c=T.roster[id],u={uid:++g.uid,id,side,x,y,type:c.type,air:!!c.air,king:false,awake:true,hp:c.hp,max:c.hp,dmg:c.dmg,range:c.range,speed:c.speed,target:c.target,splash:!!c.splash,cross:!!c.cross,life:c.life??null,born:1,root:0,freeze:0,silence:0,boost:0,speedBoost:0,...extra};g.units.push(u);return u
 }
 // No tower attacks or game-over interference in the isolated scenarios.
 for(let s=0;s<2;s++)g.units.push({uid:++g.uid,id:0,side:s,x:s?6:0,y:s?10:0,type:'tower',king:true,awake:false,max:28,hp:28,range:4,dmg:0})
 return {g,add}
}
const run=(g,n)=>{const a=[];for(let i=0;i<n;i++){T.pulse(g);a.push(...g.events)}return a}
{
 const {g,add}=create(),a=add(3,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 const hp=v.hp,n=T.combatProfile(3).wind
 T.pulse(g);const strike=g.events.find(e=>e.type==='attack'&&e.uid===a.uid)
 assert(strike&&strike.releaseAt>g.pulse);assert.equal(v.hp,hp)
 run(g,n-1);assert.equal(v.hp,hp)
 const events=run(g,5);assert(events.some(e=>e.type==='impact'&&e.target===v.uid));assert.equal(v.hp,hp-a.dmg)
}
{
 const {g,add}=create(),a=add(20,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 T.pulse(g);const before=v.hp;a.freeze=3
 const events=run(g,8);assert(events.some(e=>e.type==='cancelStrike'&&e.uid===a.uid));assert.equal(v.hp,before)
}
{
 const {g,add}=create(),a=add(27,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 T.pulse(g);const before=v.hp,wind=T.combatProfile(27).wind
 run(g,wind)
 g.units=g.units.filter(u=>u.uid!==a.uid)
 const events=run(g,5);assert(events.some(e=>e.type==='impact'&&e.target===v.uid));assert.equal(v.hp,before-a.dmg)
}
{
 const {g,add}=create(),a=add(21,0,2,3,{root:99,runDistance:1.6}),v=add(43,1,2.7,3,{root:99,dmg:0})
 const before=v.hp
 const ev=run(g,9);assert(ev.some(e=>e.type==='attack'&&e.charge));assert.equal(v.hp,before-a.dmg-1)
}
{
 const {g,add}=create(),a=add(20,0,2,3),v=add(4,1,2,3.7,{root:99,dmg:0})
 T.pulse(g);assert(g.events.some(e=>e.type==='move'&&e.uid===a.uid&&e.retreat))
}
const profiles=T.roster.filter(c=>c&&c.type!=='spell')
assert(profiles.every(c=>T.combatProfile(c.id)))
const fighters=profiles.filter(c=>c.dmg)
assert.equal(new Set(fighters.map(c=>JSON.stringify(T.combatProfile(c.id)))).size,fighters.length)
console.log('PASS: individual combat disciplines, delayed damage, interrupted windup, fired projectile survival, charge and ranged retreat')
