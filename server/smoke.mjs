import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const origin='https://fablefang-test.tim-kohl.workers.dev'
const expected=createHash('sha256').update(readFileSync(new URL('../index.html',import.meta.url))).digest('hex')
const make=runInNewContext(readFileSync(new URL('./client.js',import.meta.url),'utf8')+';ffClient',
  {fetch,crypto,btoa,atob,TextEncoder,TextDecoder,AbortController,setTimeout,clearTimeout})
const http=await fetch(origin+'/health',{redirect:'error',signal:AbortSignal.timeout(10000)})
const health=await http.json()
assert.ok(http.ok&&health.service==='fablefang-test'&&health.version===2&&health.database==='ok')
// Workers Builds can still be uploading the game when the Actions job starts.
async function page(path) {
  const r=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(18000),cache:'no-store'})
  assert.ok(r.ok,path+' returned '+r.status)
  return r.text()
}
for(let n=0;;n++){
  try {
    const latest=JSON.parse(await page('/health'));assert.ok(latest.features.includes('private-levels'),'Waiting for online v2')
    const policy=await page('/privacy')
    assert.ok(policy.includes('mailto:privacy@timsapp.nl')&&policy.includes('Timsapp'),'Waiting for privacy page')
    for(const key of ['terms','support']){
      const text=await page('/'+key)
      assert.ok(text.includes('mailto:support@timsapp.nl')&&text.includes('href="/spel/"'),key)
    }
    const manifest=JSON.parse(await page('/spel/voices/manifest.json'))
    assert.ok(Object.keys(manifest.lines).length>=327)
    const sw=await page('/spel/sw.js')
    assert.ok(sw.includes('ff-play-')&&!sw.includes('FF_REVISION'),'Missing offline version')
    const html=await page('/spel/')
    assert.ok(html.includes('window.ffStarRoute={stars:')&&html.includes('window.ffSter=starMenu')&&html.includes('ffWelcome')&&html.includes('Op je iPhone en offline spelen')&&html.includes('Bewaarde code beheren')&&html.includes('mailto:privacy@timsapp.nl')&&html.includes('mailto:support@timsapp.nl'),'Waiting for published game')
    const actual=createHash('sha256').update(html).digest('hex')
    assert.equal(actual,expected,'Waiting for exact new game version')
    console.log('Staging web game, offline worker, voice manifest, Timsapp privacy, rules and support links OK. SHA-256:',actual)
    break
  } catch(e) {
    if(n===15)throw e
    console.log('Waiting for staging deployment',n+1)
    await new Promise(resolve=>setTimeout(resolve,12000))
  }
}
const created=[]
try{
  const a=make(origin),b=make(origin),device=make(origin)
  const code=await a.create()
  created.push(a)
  await b.create()
  created.push(b)
  await a.upload(0,{xp:17})
  assert.equal((await device.login(code)).profile.xp,17)
  await assert.rejects(device.upload(0,{xp:999}),e=>e.status===409)
  assert.equal((await b.read()).version,0)
  const clan=await a.request('clan','POST',{create:true})
  const joined=await b.request('clan','POST',{code:clan.clan})
  assert.equal(joined.members,2)
  const shot={turn:0,hero:0,path:0,clan:clan.clan,day:clan.day}
  const hit=await a.request('strike','POST',shot)
  assert.ok(hit.total>0)
  await assert.rejects(a.request('strike','POST',shot),e=>e.status===409)
  assert.equal((await b.request('event')).total,hit.total)
  const invite=await a.request('queue','POST',{create:true})
  const game=await b.request('queue','POST',{room:invite.room})
  assert.equal(game.state,'playing')
  const move={match:game.match,turn:1,hero:0,lane:1}
  await a.request('move','POST',move)
  await assert.rejects(a.request('move','POST',move),e=>e.status===409)
  assert.equal((await b.request('move','POST',{...move,lane:2})).hp,80)
  console.log('Staging DB, encrypted backup, conflicts, clan, daily strike and private duel OK.')
  // Finish the first room and exercise a real four-player private turn.
  await a.request('queue','DELETE')
  const c=make(origin),d=make(origin)
  for(const player of [c,d]){
    await player.create()
    created.push(player)
  }
  const group=await a.request('queue','POST',{create:true,size:4})
  let last
  for(const player of [b,c,d])last=await player.request('queue','POST',{room:group.room})
  assert.equal(last.state,'playing')
  assert.equal(last.size,4)
  const actions=await Promise.allSettled(created.map((player,i)=>player.request('move','POST',{match:last.match,turn:1,hero:0,lane:i%2})))
  assert.ok(actions.every(x=>x.status==='fulfilled'))
  const status=await a.request('duel')
  assert.equal(status.turn,2)
  assert.equal(status.hp,120)
  assert.equal(status.enemy,120)
  await b.request('queue','DELETE')
  assert.equal((await c.request('duel')).state,'finished')
  assert.equal((await c.request('me')).wins,1)
  console.log('Private 2v2, concurrent moves, server damage, surrender and results OK.')
  for(const p of created)await p.request('queue','DELETE')
  const deck=[46,1,2,3,4,5,6,7],modern={live:true,liveVersion:2,deck,arena:5}
  const lobby=await a.request('queue','POST',{...modern,create:true})
  const online=await b.request('queue','POST',{...modern,room:lobby.room})
  assert.equal(online.arena,5);assert.equal(online.liveVersion,2)
  const blue=await a.request('duel')
  const deployed=await a.request('move','POST',{match:blue.match,seq:blue.seq+1,hero:46,lane:1})
  assert.equal(deployed.units[0].id,46)
  assert.equal((await b.request('duel')).units[0].side,1)
  await b.request('move','POST',{match:blue.match,seq:online.seq+1,kind:'spell',spell:1,lane:2})
  assert.ok((await a.request('duel')).towers.some(t=>t.kind==='wall'&&t.side===1))
  await b.request('queue','DELETE')
  assert.equal((await a.request('duel')).state,'finished')
  const friendly={...modern,custom:true,intro:true,levels:[5,1,1,1,1,1,1,1],gear:[7,1,1,1,1,1,1,1]}
  const open=await a.request('queue','POST',{...friendly,create:true})
  const duel=await b.request('queue','POST',{...friendly,room:open.room})
  assert.equal(duel.custom,true);assert.equal(duel.handLevels[0],5)
  await new Promise(resolve=>setTimeout(resolve,3300))
  const played=await b.request('move','POST',{match:duel.match,seq:1,hero:46,lane:1})
  assert.equal(played.units[0].gear,7);assert.equal(played.units[0].max,260)
  assert.equal((await a.request('duel')).units[0].lv,5)
  await a.request('queue','DELETE')
  console.log('Private level-5 hero and level-7 weapon confirmed after shared intro.')
  console.log('Staging online v2: 47-hero roster, arena, mirrored deployment, spells and surrender OK.')
  const config={live:true,liveVersion:3,deck:[1,5,2,13,16,21,14,20],arena:20}
  const invite3=await a.request('queue','POST',{...config,create:true})
  const duel3=await b.request('queue','POST',{...config,room:invite3.room})
  assert.equal(duel3.liveVersion,3);assert.equal(duel3.arena,20)
  assert.equal(duel3.side,1)
  assert.equal(duel3.players[0].deck,undefined)
  await new Promise(resolve=>setTimeout(resolve,3300))
  const command={match:duel3.match,seq:1,id:1,x:9,y:13,leaf:true}
  await assert.rejects(a.request('move','POST',{...command,y:17}),e=>e.status===400)
  const left=await a.request('move','POST',command)
  assert.equal(left.players[0].deck[0],16)
  const right=await b.request('move','POST',{...command,id:5,y:17,x:15,leaf:false})
  assert.equal(right.players[1].deck[1],16)
  const snapshot=await a.request('duel')
  assert(snapshot.units.some(u=>u.id===5&&u.s===1))
  assert(right.units.some(u=>u.id===1&&u.s===0))
  await b.request('queue','DELETE')
  assert.deepEqual((await a.request('duel')).crowns,[3,0])
  console.log('Sterfang staging OK: web client, two players, legal placement, private hands, rotation and final score.')
}finally{
  const statuses=await Promise.allSettled(created.map(async c=>{
    assert.equal((await c.request('me','DELETE')).deleted,true)
    await assert.rejects(c.request('me'),e=>e.status===401)
  }))
  if(statuses.some(s=>s.status==='rejected'))throw Error('Staging cleanup was not confirmed')
  console.log('Removed staging profiles and confirmed invalid credentials:',statuses.length)
}
