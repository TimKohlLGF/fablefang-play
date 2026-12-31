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
{
 const {g}=create()
 g.players[0].deck=T.decks[0].slice().sort((a,b)=>(b===16)-(a===16));g.players[0].mana=10
 const p={x:3.15,y:3.55}
 assert.equal(T.formation(g,0,16,p).length,3)
 assert.equal(T.castNow(g,{round:g.round,cards:[{id:16,...p}]}),null)
 const squad=g.units.filter(u=>u.id===16)
 assert.equal(squad.length,3);assert.equal(g.players[0].mana,9);assert.equal(squad.reduce((n,u)=>n+u.hp,0),3)
 assert.equal(g.events.filter(e=>e.type==='deploy').length,1)
 assert(squad.some(u=>u.x===p.x&&u.y===p.y))
}
{
 const {g,add}=create(),a=add(2,0,2,3,{root:99}),v=add(19,1,2.4,3,{root:99,dmg:0,guard:2,guardMax:2})
 const hp=v.hp,ev=run(g,10)
 assert(ev.some(e=>e.type==='guard'&&e.blocked===2));assert.equal(v.hp,hp);assert.equal(v.guard,0)
 run(g,15);assert(v.hp<hp)
}
{
 const {g,add}=create(),a=add(27,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 const hp=v.hp
 T.pulse(g)
 const ev=run(g,T.combatProfile(27).wind)
 assert(ev.some(e=>e.type==='release'&&e.aim))
 v.x=4.5
 const after=run(g,6);assert(after.some(e=>e.type==='miss'));assert.equal(v.hp,hp)
}
{
 const {g,add}=create(),a=add(4,0,2,3,{root:99}),v=add(2,1,2.5,3,{root:99,dmg:0})
 const ev=run(g,10);assert(ev.some(e=>e.type==='recoil'&&e.uid===v.uid));assert(v.x>2.5)
}
console.log('PASS: squad formation, one payment, shields, aimed projectile dodge and heavy knockback')
{
 const {g,add}=create(),a=add(10,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 const hp=v.hp,ev=run(g,10)
 assert(ev.some(e=>e.type==='ignite'&&e.uid===v.uid))
 g.units=g.units.filter(u=>u.uid!==a.uid)
 run(g,9);assert.equal(v.hp,hp-a.dmg-1)
}
{
 const {g,add}=create(),a=add(10,0,2,3,{root:99}),v=add(4,1,2,4.4,{root:99,dmg:0})
 run(g,10);g.units=g.units.filter(u=>u.uid!==a.uid);const hp=v.hp;v.freeze=1
 assert(run(g,10).some(e=>e.type==='quench'));assert.equal(v.hp,hp)
}
{
 const {g,add}=create(),a=add(12,0,2,3,{root:99}),v=add(4,1,2,4.1,{root:99,dmg:0}),b=add(4,1,2,5.1,{root:99,dmg:0})
 const hp=b.hp,ev=run(g,10)
 assert(ev.some(e=>e.type==='chain'&&e.target===b.uid));assert.equal(b.hp,hp-1)
}
{
 const {g,add}=create(),a=add(28,0,2,3,{root:99}),v=add(21,1,2,4.2,{root:99,dmg:0,runDistance:1.6})
 assert(run(g,10).some(e=>e.type==='brace'&&e.uid===v.uid));assert.equal(v.runDistance,0)
}
{
 const {g,add}=create(),a=add(11,0,2,3,{hitAt:10}),v=add(4,1,2,4.4,{root:99,dmg:0})
 T.pulse(g);assert(g.events.some(e=>e.type==='move'&&e.strafe&&e.uid===a.uid));assert.notEqual(a.x,2)
}
console.log('PASS: ember, freeze extinguishing, chain lightning, brace and skirmisher sidestep')
{
 const {g,add}=create(),hero=add(5,0,2,3,{root:99})
 assert.equal(T.castNow(g,{round:g.round,cards:[],power:{uid:hero.uid,x:3.1,y:3.4}}),null)
 const power=g.events.find(e=>e.type==='power')
 assert.equal(power.power,'blink');assert.deepEqual(power.to,{x:3.1,y:3.4})
 assert.equal(hero.x,3.1);assert.equal(hero.y,3.4)
}
console.log('PASS: hero power FX receives the true destination')
