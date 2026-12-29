// Staging. All clocks, damage, membership and attempt counters live on the server.
export const setup = [
  'CREATE TABLE IF NOT EXISTS members (player TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, clan TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS member_invite ON members(clan)',
  'CREATE TABLE IF NOT EXISTS strikes (player TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, day TEXT NOT NULL, clan TEXT NOT NULL, attempts INTEGER NOT NULL, damage INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS raid_totals ON strikes(day,clan)'
]
const bosses = ['Bramtor','Kaldur','Obsidian','Yuna','Khepra','Orion']
const heroPower = [20,18,19,25,22,24,26,15]
const ok = data => Response.json(data)
const fail = (error,status=409) => Response.json({error},{status})
const count = '(SELECT COUNT(*) FROM members WHERE clan=?)'
const total = '(SELECT COALESCE(SUM(damage),0) FROM strikes WHERE day=? AND clan=?)'
const target = 160
const limit = 3
const capacity = 20

export async function quests(db, id, action, data) {
  const q = (sql,...args) => db.prepare(sql).bind(...args)
  const day = new Date(Date.now()).toISOString().slice(0,10)
  const rotation = Date.parse(day)/86400000
  const getClan = async () => (await q('SELECT clan FROM members WHERE player=?',id).first())?.clan || ''
  const attacks = async () => await q('SELECT clan,attempts,damage FROM strikes WHERE player=? AND day=?',id,day).first()
  const lane = turn => (rotation + turn * 2) % 3
  const strong = turn => (rotation + turn * 3) % heroPower.length
  if (action==='POST /v1/clan') {
    const make = data.create === true
    const code = make ? crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase() : data.code
    if (typeof code!=='string' || !/^[A-F0-9]{10}$/.test(code)) return fail('Controleer de clancode.',400)
    // The last member leaving dissolves the group. No orphaned owner records.
    const exists = make ? '=0' : 'BETWEEN 1 AND '+(capacity-1)
    const result = await q('INSERT OR IGNORE INTO members(player,clan) SELECT id,? FROM players WHERE id=? AND '+count+' '+exists,code,id,code).run()
    if (!result.meta.changes) return fail('Clan vol, code onbekend of je bent al lid.')
  }
  if (action==='DELETE /v1/clan') await q('DELETE FROM members WHERE player=?',id).run()
  const clan = await getClan()
  if (action==='POST /v1/strike') {
    const {turn,hero,path} = data
    if (!Number.isInteger(turn) || turn<0 || turn>=limit || !Number.isInteger(hero) || hero<0 || hero>=heroPower.length || ![0,1,2].includes(path)) return fail('Ongeldige aanval.',400)
    if (data.day!==day || data.clan!==clan) return fail('De dag of de clan is gewijzigd.')
    const hit = heroPower[hero] + (path===lane(turn)?12:0) + (hero===strong(turn)?16:0)
    // One atomic statement for first strike, rollover, repeated clicks and concurrent devices.
    const write = await q(`INSERT INTO strikes(player,day,clan,attempts,damage)
      SELECT id,?,?,1,? FROM players WHERE id=?
      AND COALESCE((SELECT clan FROM members WHERE player=?),'')=?
      AND COALESCE((SELECT attempts FROM strikes WHERE player=? AND day=? AND clan=?),0)=?
      AND (?='' OR ${total} < ?)
      ON CONFLICT(player) DO UPDATE SET day=excluded.day, clan=excluded.clan,
        attempts=CASE WHEN strikes.day=excluded.day THEN strikes.attempts+1 ELSE 1 END,
        damage=CASE WHEN strikes.day=excluded.day THEN strikes.damage+excluded.damage ELSE excluded.damage END
      WHERE strikes.day<excluded.day OR (strikes.clan=excluded.clan AND strikes.day=excluded.day AND strikes.attempts=? AND strikes.attempts<?)`,
      day,clan,hit,id,id,clan,id,day,clan,turn,clan,day,clan,target,turn,limit).run()
    if (!write.meta.changes) return fail('Beurt al gespeeld, baas verslagen of vandaag al voor een ander team gestreden.')
  }
  const mine = await attacks()
  const attempts = mine?.attempts || 0
  const damage = mine?.damage || 0
  const team = clan ? await q('SELECT '+count+' AS size, '+total+' AS damage',clan,day,clan).first() : null
  return ok({day,clan,capacity,members:team?.size||0,boss:bosses[rotation%bosses.length],
    attempts,limit,damage,locked:!!mine && mine.clan!==clan,
    total:team?.damage ?? (mine?.clan ? 0 : damage), target:clan?target:100,
    path:lane(attempts),hero:strong(attempts)})
}
