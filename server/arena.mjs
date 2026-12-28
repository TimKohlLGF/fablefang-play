// A short simultaneous-turn duel for testing. No client-supplied scores or decks.
const cost=[2,3,4,4,3,4,5,2], power=[20,18,19,25,22,24,26,15]
const respond=(obj,status=200)=>Response.json(obj,{status})
const inactive={state:'idle'}
const ttl=60000
export class Arena {
  constructor(ctx,env){this.ctx=ctx;this.store=ctx.storage;this.db=env.DB}
  async fetch(req){
    const {id,data}=await req.json()
    return this.ctx.blockConcurrencyWhile(()=>this.handle(id,new URL(req.url).pathname.slice(1),data))
  }
  async save(game){
    if(await this.store.getAlarm()==null) await this.store.setAlarm(game.until)
    await this.store.put(Object.fromEntries(game.ids.map(id=>['p:'+id,game])))
  }
  async finish(game){
    // Retrying a failed storage write cannot create duplicate victories.
    await this.db.batch(game.ids.map((id,i)=>this.db.prepare(
      'INSERT OR IGNORE INTO results(player,match,outcome) SELECT id,?,? FROM players WHERE id=?'
    ).bind(game.match,Math.sign(game.hp[i]-game.hp[1-i]),id)))
    game.state='finished'
    game.until=Date.now()+ttl
    game.moves=[null,null]
    await this.save(game)
  }
  async expire(game){
    if(game&&game.until<=Date.now()){
      if(game.state==='playing'&&game.moves.some(Boolean)){
        game.hp[game.moves.indexOf(null)]=0
        await this.finish(game)
      }else{
        await this.store.delete('p:'+game.ids[0])
        if(game.state==='waiting'&&await this.store.get('waiting')===game.ids[0]) await this.store.delete('waiting')
        if(game.state==='playing') await this.store.delete('p:'+game.ids[1])
        return null
      }
    }
    return game
  }
  async alarm(){
    await this.ctx.blockConcurrencyWhile(async()=>{
      let next=Infinity
      for(const key of (await this.store.list({prefix:'p:'})).keys()){
        const g=await this.expire(await this.store.get(key))
        if(g) next=Math.min(next,g.until)
      }
      if(next<Infinity) await this.store.setAlarm(next)
    })
  }
  async handle(id,op,data){
    const key='p:'+id
    let g=await this.expire(await this.store.get(key))
    if(op==='leave'){
      if(g?.state==='playing'){g.hp[g.ids.indexOf(id)]=0;await this.finish(g)}
      await this.store.delete(key)
      if(await this.store.get('waiting')===id) await this.store.delete('waiting')
      return respond(inactive)
    }
    if(op==='join'&&(!g||g.state==='finished')){
      const other=await this.store.get('waiting')
      const pending=other&&other!==id&&await this.store.get('p:'+other)
      if(pending?.state==='waiting'&&pending.until>Date.now()){
        await this.store.delete("waiting")
        g={state:'playing',match:crypto.randomUUID(),ids:[other,id],hp:[100,100],moves:[null,null],turn:1,until:Date.now()+ttl}
      }else{
        g={state:'waiting',ids:[id],until:Date.now()+ttl}
        await this.store.put('waiting',id)
      }
      await this.save(g)
    }
    if(op==='move'){
      const i=g?.ids.indexOf(id),{hero,lane,turn,match}=data
      if(g?.state!=='playing'||match!==g.match||turn!==g.turn||g.moves[i]) return respond({error:'Zet verlopen of al gespeeld.'},409)
      if(!Number.isInteger(hero)||hero<0||hero>=cost.length||cost[hero]>Math.min(5,turn+1)||![0,1,2].includes(lane)) return respond({error:'Ongeldige held of baan.'},400)
      g.moves[i]={hero,lane}
      if(g.moves.every(Boolean)){
        const [a,b]=g.moves,same=a.lane===b.lane
        const hits=[a,b].map((m,j)=>Math.max(0,power[m.hero]-(same?power[g.moves[1-j].hero]:0)))
        g.hp=g.hp.map((n,j)=>Math.max(0,n-hits[1-j]))
        g.last=g.moves
        g.moves=[null,null]
        if(g.hp.includes(0)||g.turn===10) await this.finish(g)
        else {g.turn++;g.until=Date.now()+ttl;await this.save(g)}
      }else await this.save(g)
    }
    if(!g) return respond(inactive)
    if(g.state==='waiting') return respond({state:g.state,until:g.until})
    const i=g.ids.indexOf(id)
    return respond({state:g.state,match:g.match,turn:g.turn,hp:g.hp[i],enemy:g.hp[1-i],submitted:!!g.moves[i],last:g.last?[g.last[i],g.last[1-i]]:null,until:g.until})
  }
}
