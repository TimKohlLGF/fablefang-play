import {Tactics} from '../tactics/engine.mjs'
import {Ster} from './ster.mjs'
import {startLive,advanceLive,placeLive,liveView} from './live.mjs'
import {equipment,startLive2,advanceLive2,placeLive2,liveView2,validateLoadout} from './live2.mjs'
const modern=g=>g.liveVersion===2
const star=g=>g.liveVersion===3
const tactical=g=>g.liveVersion===4
const tacticalView=(g,i)=>({...Tactics.view(g.tactics,i,g.moves),live:true,liveVersion:4,match:g.match,arena:g.arena,until:g.until})
const viewOf=(g,i)=>tactical(g)?tacticalView(g,i):star(g)?Ster.view(g,i):modern(g)?liveView2(g,i):liveView(g,i)
// The Worker supplies the authenticated player ID. Only the server scores a round.
const cost=[2,3,4,4,3,4,5,2], power=[20,18,19,25,22,24,26,15]
const respond=(obj,status=200)=>Response.json(obj,{status})
const inactive={state:'idle'}
const ttl=60000
const lobby=g=>g.room?'room:'+g.room:g.live?(tactical(g)?'waiting:tactics:'+g.arena:star(g)?'waiting:ster:'+g.arena:modern(g)?'waiting:live:2':'waiting:live'):'waiting'
const team=i=>i%2

export class Arena {
  constructor(ctx,env){this.ctx=ctx;this.store=ctx.storage;this.db=env.DB}
  async fetch(req){
    const {id,data}=await req.json()
    return this.ctx.blockConcurrencyWhile(async()=>{
      // A request authenticated just before erasure must not recreate its queue entry.
      if(!await this.db.prepare('SELECT id FROM players WHERE id=?').bind(id).first())
        return respond({error:'Onbekende spelerssleutel.'},401)
      return this.handle(id,new URL(req.url).pathname.slice(1),data)
    })
  }
  async save(g){
    const alarm=await this.store.getAlarm()
    if(alarm==null||alarm>g.until)await this.store.setAlarm(g.until)
    const entries={}
    for(const [i,id] of g.ids.entries()){
      // Finished records are private, with no remaining link to an opponent.
      entries['p:'+id]=g.state==='finished'
        ?{state:'finished',ids:[id],until:g.until,match:g.match,turn:g.turn,hp:[g.hp[team(i)],g.hp[1-team(i)]],moves:[null],...(g.live?{live:true,final:{...viewOf(g,i),state:'finished',until:g.until}}:{})}
        :g
    }
    if(g.state==='waiting') entries[lobby(g)]=g.ids[0]
    await this.store.put(entries)
  }
  async finish(g){
    if(tactical(g)){g.hp=[0,1].map(s=>g.tactics.units.find(u=>u.king&&u.side===s)?.hp||0);g.crowns=g.tactics.crowns.slice()}
    if(star(g))for(const i of [0,1])if(!g.hp[i])g.crowns[1-i]=3
    if(!g.custom&&!(star(g)&&g.arena===2))await this.db.batch(g.ids.map((id,i)=>this.db.prepare(
      'INSERT OR IGNORE INTO results(player,match,outcome) SELECT id,?,? FROM players WHERE id=?'
    ).bind(g.match,tactical(g)?(g.tactics.winner===null?0:g.tactics.winner===i?1:-1):star(g)?Math.sign(g.crowns[i]-g.crowns[1-i]):(g.live&&!g.hp.includes(0)&&g.crowns[0]!==g.crowns[1]?Math.sign(g.crowns[team(i)]-g.crowns[1-team(i)]):Math.sign(g.hp[team(i)]-g.hp[1-team(i)])),id)))
    g.state='finished'
    g.until=Date.now()+ttl
    g.moves=g.ids.map(()=>null)
    await this.save(g)
  }
  async remove(g){
    if(g.state==='waiting'&&await this.store.get(lobby(g))===g.ids[0]) await this.store.delete(lobby(g))
    for(const id of g.ids) await this.store.delete('p:'+id)
  }
  async expire(g,id){
    if(!g)return g
    if(g.state==='playing'&&tactical(g)){
      if(g.until>Date.now())return g
      const pass=()=>({round:g.tactics.round,cards:[]})
      Tactics.resolve(g.tactics,g.moves.map(m=>m||pass()))
      if(g.tactics.state==='finished'){await this.finish(g);return this.store.get('p:'+id)}
      g.turn=g.tactics.round;g.moves=[null,null];g.until=Date.now()+ttl;await this.save(g);return g
    }
    if(g.state==='playing'&&g.live){
      const before=g.sim,until=g.until,done=star(g)?Ster.advance(g,Date.now()):modern(g)?advanceLive2(g,Date.now()):advanceLive(g,Date.now())
      if(done){await this.finish(g);return this.store.get('p:'+id)}
      if(g.sim!==before||g.until!==until)await this.save(g);return g
    }
    if(g.until>Date.now())return g
    if(g.state==='finished'){await this.store.delete('p:'+id);return null}
    if(g.state==='playing'&&g.moves.some(Boolean)){
      const late=[false,false]
      g.moves.forEach((move,i)=>{if(!move)late[team(i)]=true})
      if(late[0]!==late[1]){
        g.hp[late.indexOf(true)]=0
        await this.finish(g)
        return g
      }
    }
    await this.remove(g)
    return null
  }
  async alarm(){
    await this.ctx.blockConcurrencyWhile(async()=>{
      let next=Infinity
      for(const key of (await this.store.list({prefix:'p:'})).keys()){
        const g=await this.expire(await this.store.get(key),key.slice(2))
        if(g) next=Math.min(next,g.until)
      }
      if(next<Infinity) await this.store.setAlarm(next)
    })
  }
  async handle(id,op,data){
    const key='p:'+id
    let g=await this.expire(await this.store.get(key),id)
    if(op==='leave'||op==='erase'){
      if(g?.state==='playing'){g.hp[team(g.ids.indexOf(id))]=0;if(tactical(g)){g.tactics.state='finished';g.tactics.winner=1-g.ids.indexOf(id);g.tactics.reason='resign'}await this.finish(g)}
      if(g?.state==='waiting')await this.remove(g)
      await this.store.delete(key)
      if(op==='erase'){
        await this.db.prepare('DELETE FROM players WHERE id=?').bind(id).run()
        return respond({deleted:true})
      }
      return respond(inactive)
    }
    if(op==='join'&&(!g||g.state==='finished')){
      const room=data.create===true?crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase():data.room??''
      if(typeof room!=='string'||(room&&!/^[A-F0-9]{10}$/.test(room)))return respond({error:'Controleer de kamercode.'},400)
      const live=data.live===true,liveVersion=live&&[2,3,4].includes(data.liveVersion)?data.liveVersion:1
      if(live&&data.liveVersion!==undefined&&![1,2,3,4].includes(data.liveVersion))return respond({error:'Onbekende spelversie.'},400)
      if(liveVersion===3&&(!Ster.valid(data.deck)||!Number.isInteger(data.arena)||!Ster.boards[data.arena]||data.size===4))return respond({error:'Controleer je Sterfang-team en arena.'},400)
      if(liveVersion===4&&(!Tactics.validDeck(data.deck)||!Number.isInteger(data.arena)||!Tactics.regions[data.arena]||data.size===4||data.custom))return respond({error:'deck'},400)
      const gear=liveVersion===3?equipment(data.levels):liveVersion===2?equipment(data.levels,data.gear):null
      if([2,3].includes(liveVersion)&&!gear)return respond({error:'Ongeldige helden- of wapenniveaus.'},400)
      if(liveVersion===3)gear.levels=gear.levels.map(l=>Math.min(l,10))
      const loadout=[3,4].includes(liveVersion)?data.deck:liveVersion===2?validateLoadout(data.deck):null
      if(liveVersion===2&&(!loadout||data.arena!==undefined&&(!Number.isInteger(data.arena)||data.arena<0||data.arena>5)))return respond({error:'Kies acht verschillende helden en een arena.'},400)
      const other=await this.store.get(lobby({room,live,liveVersion,arena:data.arena}))
      const pending=other&&other!==id&&await this.expire(await this.store.get('p:'+other),other)
      if(pending?.state==='waiting'&&(pending.room||'')===room){
        if(data.create)return respond({error:'Maak een nieuwe kamer.'},409)
        if(!!pending.live!==live||live&&(pending.liveVersion||1)!==liveVersion)return respond({error:'Deze kamer gebruikt een andere spelversie.'},409)
        if(liveVersion===3&&room&&!!pending.custom!==(data.acceptCustom===true))return respond({error:'Kies allebei dezelfde niveauregel voor dit privéduel.'},409)
        g=pending
        g.ids.push(id)
        if(tactical(g)||star(g)||modern(g)){
          g.loadouts.push(loadout)
          if(g.custom)g.equipment.push(gear)
          g.intro=!!g.intro&&data.intro===true
        }
        if(g.ids.length===(g.size||2)){
          await this.store.delete(lobby(g))
          const hp=g.size===4?160:100
          Object.assign(g,{state:'playing',match:crypto.randomUUID(),hp:[hp,hp],moves:g.ids.map(()=>null),turn:1,until:Date.now()+ttl})
          if(g.live){if(tactical(g)){g.tactics=Tactics.make(g.loadouts[0],g.loadouts[1],g.arena,crypto.getRandomValues(new Uint32Array(1))[0]);g.crowns=[0,0]}else if(star(g))Ster.start(g,Date.now());else if(modern(g))startLive2(g,Date.now());else startLive(g,Date.now())}
        }
      }else{
        if(room&&!data.create)return respond({error:'Kamer gesloten of onbekend.'},404)
        g={state:'waiting',ids:[id],room,live,...(liveVersion>=2?{liveVersion,loadouts:[loadout],arena:data.arena??0,intro:data.intro===true,...(room&&data.custom===true?{custom:true,equipment:[gear]}:{})}:{}),size:room&&data.size===4?4:2,until:Date.now()+(room?180000:ttl)}
      }
      await this.save(g)
    }
    if(op==='move'&&g?.state==='playing'&&tactical(g)){
      const i=g.ids.indexOf(id)
      if(data.match!==g.match||g.moves[i])return respond({error:'order'},409)
      const err=Tactics.validate(g.tactics,i,data)
      if(err)return respond({error:err},400)
      g.moves[i]={round:data.round,cards:data.cards,power:data.power,priority:data.priority}
      if(g.moves.every(Boolean)){
        Tactics.resolve(g.tactics,g.moves)
        if(g.tactics.state==='finished'){await this.finish(g);return respond((await this.store.get(key)).final)}
        g.turn=g.tactics.round;g.moves=[null,null];g.until=Date.now()+ttl
      }
      await this.save(g);return respond(tacticalView(g,i))
    }
    if(op==='move'&&g?.state==='playing'&&g.live){
      const err=star(g)?Ster.place(g,g.ids.indexOf(id),data):modern(g)?placeLive2(g,g.ids.indexOf(id),data):placeLive(g,g.ids.indexOf(id),data)
      if(err)return respond({error:err.error},err.status)
      await this.save(g)
      return respond(viewOf(g,g.ids.indexOf(id)))
    }
    if(op==='move'){
      const i=g?.ids.indexOf(id),{hero,lane,turn,match}=data
      if(g?.state!=='playing'||match!==g.match||turn!==g.turn||g.moves[i]) return respond({error:'Zet verlopen of al gespeeld.'},409)
      if(!Number.isInteger(hero)||hero<0||hero>=cost.length||cost[hero]>Math.min(5,turn+1)||![0,1,2].includes(lane)) return respond({error:'Ongeldige held of baan.'},400)
      g.moves[i]={hero,lane}
      if(g.moves.every(Boolean)){
        const lanes=[0,0,0]
        g.moves.forEach((m,j)=>lanes[m.lane]+=(team(j)?-1:1)*power[m.hero])
        for(const n of lanes){
          const victim=n>0?1:0
          g.hp[victim]=Math.max(0,g.hp[victim]-Math.abs(n))
        }
        g.moves=g.ids.map(()=>null)
        if(g.hp.includes(0)||g.turn===10) await this.finish(g)
        else {g.turn++;g.until=Date.now()+ttl;await this.save(g)}
      }else await this.save(g)
    }
    if(!g) return respond(inactive)
    const i=g.ids.indexOf(id)
    if(g.state==='waiting') return respond({state:g.state,until:g.until,room:g.room||'',size:g.size||2,joined:g.ids.length,team:team(i)+1,...(g.live?{live:true,...(tactical(g)||star(g)||modern(g)?{liveVersion:g.liveVersion,arena:g.arena,custom:!!g.custom}:{})}:{})})
    if(g.final)return respond(g.final)
    if(g.live&&g.state==='playing')return respond(viewOf(g,i))
    return respond({state:g.state,match:g.match,turn:g.turn,hp:g.hp[team(i)],enemy:g.hp[1-team(i)],submitted:!!g.moves[i],until:g.until,size:g.size||2,team:team(i)+1})
  }
}
