import assert from 'node:assert/strict'
import {Tactics as T} from './engine.mjs'
const deckFor=id=>[id,...[2,3,4,8,11,16,41,53,54].filter(c=>c!==id)].slice(0,8)
const init=(id,other=2)=>{
 const a=deckFor(id),b=deckFor(other),g=T.make(a,b,0,17)
 g.players[0].deck=a;g.players[1].deck=b;g.players.forEach(p=>p.mana=10);g.round=2;return g
}
// Inject explicit scenario fixtures, independent of random hands.
function unit(g,id,side,x,y,extra={}){
 const c=T.roster[id],u={uid:++g.uid,id,side,x,y,type:c.type,air:!!c.air,king:false,awake:true,hp:c.hp,max:c.hp,dmg:c.dmg,range:c.range,speed:c.speed,target:c.target,splash:!!c.splash,cross:!!c.cross,life:c.life??null,born:g.round,root:0,freeze:0,silence:0,boost:0,speedBoost:0,...extra};g.units.push(u);return u
}
const pass=g=>({round:g.round,cards:[]})
function spell(g,id,x,y){T.resolve(g,[{round:g.round,cards:[{id,x,y}]},pass(g)])}
function power(g,u,extra={}){T.resolve(g,[{round:g.round,cards:[],power:{uid:u.uid,...extra}},pass(g)]);assert(g.players[0].heroUsed);assert.equal(T.validate(g,0,{round:g.round,cards:[],power:{uid:u.uid}}),'power')}
let g=init(59),u=unit(g,2,1,0,7,{born:1});spell(g,59,0,7);assert.equal(u.y,7);assert.equal(u.freeze,0)
g=init(63);u=unit(g,2,1,0,7,{born:1});spell(g,63,0,7);assert.equal(u.root,1);const before=[u.x,u.y];T.resolve(g,[pass(g),pass(g)]);assert.deepEqual([u.x,u.y],before);assert.equal(u.root,0)
g=init(62);u=unit(g,4,0,3,3,{hp:2});spell(g,62,3,3);assert.equal(u.hp,7)
g=init(60);u=unit(g,4,1,2,7);spell(g,60,2,7);assert.equal(Math.abs(u.x-2)+Math.abs(u.y-7),2)
g=init(64);u=unit(g,4,0,3,1);spell(g,64,3,1);assert.equal(g.units.filter(v=>v.id===4).length,2);assert(g.units.some(v=>v.id===4&&v.hp===1&&v.max===1))
g=init(61);u=unit(g,2,0,1,4);let e=unit(g,4,1,1,5);spell(g,61,1,4);assert(e.hp<=11) // Voss boosted damage 4, plus tower if in range.
g=init(1);u=unit(g,1,0,2,4);let ally=unit(g,2,0,1,4);e=unit(g,4,1,1,5);power(g,u);assert(e.hp<=11)
g=init(5);u=unit(g,5,0,3,3);power(g,u,{x:3,y:7});assert.equal(u.y,7)
g=init(7);u=unit(g,7,0,2,4);e=unit(g,4,1,1,4);power(g,u);assert(Math.abs(e.x-u.x)+Math.abs(e.y-u.y)>=2)
g=init(65);u=unit(g,65,0,3,3,{root:10});power(g,u,{x:2,y:3});const wall=g.units.find(v=>v.id===41);assert(wall&&wall.life===4)
g=init(66);u=unit(g,66,0,2,4);e=unit(g,4,1,3,4);power(g,u);assert.equal(u.hp,7)
g=init(67);u=unit(g,67,0,3,3);power(g,u);assert(g.units.filter(v=>v.type==='tower').every(v=>Math.abs(v.x-u.x)+Math.abs(v.y-u.y)>1));assert(!g.events.some(e=>e.type==='attack'&&e.uid===u.uid))
g=init(53,66);u=unit(g,66,1,3,7);spell(g,53,3,7);assert.equal(u.hp,6)
console.log('PASS: freeze, root, heal, wind, mirror, battlecry, six hero powers, resistance and single-use rule')
