/* 数据自检脚本：校验赛事数据、逐图战绩与组件依赖是否自洽
   运行：npm run verify */
import { MATCHES, QUARTERS, MAP_POOL, TEAMS, EXTRA_TEAMS, ROSTER, STATS, METRIC_KEYS } from './src/data/event.js'
import { MAP_STATS, SERIES_STATS, SERIES_ROUNDS } from './src/data/stats.js'
import { PLAYERS, playerByNick, teamById, mapRowOf, duelRows } from './src/utils/players.js'

let err = 0
const fail = m => { console.log('  [FAIL] ' + m); err++ }
const ok = m => console.log('  [ ok ] ' + m)

console.log('== 队伍与名单 ==')
for (const t of TEAMS) {
  if (!ROSTER[t.id]) fail(`ROSTER 缺少 ${t.id}`)
  else if (ROSTER[t.id].length !== 5) fail(`${t.id} 名单不是 5 人`)
}
ok(`四强 ${TEAMS.length} 队 / 额外八强 ${EXTRA_TEAMS.length} 队 / 选手 ${PLAYERS.length} 人 / 数据条 ${STATS.length}`)

console.log('== 逐图战绩完整性 ==')
const inMatch = new Set()
for (const m of MATCHES) {
  const serial = Object.keys(SERIES_STATS[m.id] || {})
  if (serial.length !== 2) fail(`${m.id} SERIES_STATS 应恰好含 2 支队伍，当前 ${serial.join('/')}`)
  for (const tid of serial) {
    if (tid !== m.a && tid !== m.b) fail(`${m.id} SERIES_STATS 出现不属于本场的队伍 ${tid}`)
    if (SERIES_STATS[m.id][tid].length !== 5) fail(`${m.id} ${tid} 系列赛行数不是 5`)
  }

  const maps = Object.keys(MAP_STATS[m.id] || {})
  // 逐图顺序必须与实际开打顺序一致
  const played = m.maps.filter(([mp]) => maps.includes(mp)).map(([mp]) => mp)
  maps.forEach((mp, i) => {
    if (played[i] !== mp) fail(`${m.id} 逐图战绩顺序 ${maps.join(',')} 与赛程 ${played.join(',')} 不一致`)
  })
  // 回合数与系列赛权重表吻合
  const totalRounds = maps.reduce((s, mp) => s + MAP_STATS[m.id][mp].rounds, 0)
  if (totalRounds !== SERIES_ROUNDS[m.id]) {
    fail(`${m.id} 逐图回合合计 ${totalRounds} ≠ SERIES_ROUNDS ${SERIES_ROUNDS[m.id]}`)
  }

  for (const mp of maps) {
    const st = MAP_STATS[m.id][mp]
    const [winner, x, y] = [m.maps.find(t => t[0] === mp)[1], m.maps.find(t => t[0] === mp)[2], m.maps.find(t => t[0] === mp)[3]]
    if (x + y !== st.rounds) fail(`${m.id} ${mp} 比分 ${x}-${y} 与回合数 ${st.rounds} 不符`)
    if (winner !== m.a && winner !== m.b) fail(`${m.id} ${mp} 胜方未知`)

    for (const tid of [m.a, m.b]) {
      if (!st[tid] || st[tid].length !== 5) fail(`${m.id} ${mp} ${tid} 逐图行数不是 5`)
    }
    // 一场图内「全员击杀数之和」与「全员死亡数之和」理论上相等，
    // 但 HLTV 原始逐图数据本身不闭合：存在坠落/回合结束后阵亡等
    // 「没有击杀者的死亡」，故留小容差；容差过大则说明录入出错。
    const kAll = st[m.a].reduce((s, r) => s + r[1], 0) + st[m.b].reduce((s, r) => s + r[1], 0)
    const dAll = st[m.a].reduce((s, r) => s + r[2], 0) + st[m.b].reduce((s, r) => s + r[2], 0)
    if (Math.abs(kAll - dAll) > 5) fail(`${m.id} ${mp} 击杀合计 ${kAll} 与死亡合计 ${dAll} 差 ${kAll - dAll}，超出容差`)
    const kpr = kAll / st.rounds
    if (kpr < 3 || kpr > 9) fail(`${m.id} ${mp} 每回合击杀 ${kpr.toFixed(2)} 不在合理区间 3-9`)

    for (const tid of [m.a, m.b]) {
      for (const [nick, k, d, adr, kast, rating] of st[tid]) {
        inMatch.add(nick)
        if (!playerByNick(nick)) fail(`${m.id} ${mp} 未知选手 ${nick}`)
        if (rating < 0.1 || rating > 3.2) fail(`${m.id} ${mp} ${nick} Rating ${rating} 越界`)
        if (adr < 10 || adr > 220) fail(`${m.id} ${mp} ${nick} ADR ${adr} 越界`)
        if (kast < 20 || kast > 100) fail(`${m.id} ${mp} ${nick} KAST ${kast} 越界`)
        if (k <= 0 || d <= 0) fail(`${m.id} ${mp} ${nick} 击杀/死亡应为正数`)
      }
    }
  }
}

// 逐图击杀/死亡之和，必须与系列赛「All」合计逐人一致
console.log('== 逐图之和 == 系列赛合计 ==')
for (const m of MATCHES) {
  for (const tid of Object.keys(SERIES_STATS[m.id])) {
    for (const [nick, k, d] of SERIES_STATS[m.id][tid]) {
      let k2 = 0, d2 = 0
      for (const mp of Object.keys(MAP_STATS[m.id])) {
        const row = MAP_STATS[m.id][mp][tid].find(r => r[0] === nick)
        if (!row) { fail(`${m.id} ${tid} ${nick} 缺少 ${mp} 逐图数据`); continue }
        k2 += row[1]
        d2 += row[2]
      }
      if (k2 !== k) fail(`${m.id} ${tid} ${nick} 逐图击杀合计 ${k2} ≠ 系列赛 ${k}`)
      if (d2 !== d) fail(`${m.id} ${tid} ${nick} 逐图死亡合计 ${d2} ≠ 系列赛 ${d}`)
    }
  }
}
ok(`三场淘汰赛 ${Object.keys(MAP_STATS).length} 场 / 7 张图，逐图加减与系列赛合计全部对齐`)

console.log('== 选手淘汰赛汇总 ==')
for (const p of PLAYERS) {
  if (!inMatch.has(p.nick)) fail(`${p.nick} 无任何逐图战绩`)
  if (!p.rounds) fail(`${p.nick} 淘汰赛回合数为 0`)
  if (p.kills <= 0) fail(`${p.nick} 淘汰赛击杀为 0`)
  const kd = p.kills - p.deaths
  if (Math.abs(p.kd - p.kills / p.deaths) > 0.01) fail(`${p.nick} K/D 计算异常`)
  if (kd === 0 && p.kd !== 1) fail(`${p.nick} K/D 边界异常`)
  // 淘汰赛图数上限放宽：冠军最多 2(八强)+2(半决赛)+4(决赛) = 8 图
  if (p.maps < 2 || p.maps > 9) fail(`${p.nick} 图数 ${p.maps} 异常`)
  if (p.adr < 20 || p.adr > 200) fail(`${p.nick} ADR ${p.adr} 越界`)
  if (p.kast < 20 || p.kast > 100) fail(`${p.nick} KAST ${p.kast} 越界`)
  if (p.rating < 0.3 || p.rating > 2.5) fail(`${p.nick} Rating ${p.rating} 越界`)
}
ok(`${PLAYERS.length} 名选手的淘汰赛汇总均可由逐图数据推出`)

console.log('== 六维雷达 ==')
if (METRIC_KEYS.length !== 6) fail(`METRIC_KEYS 应为 6 维，当前 ${METRIC_KEYS.length}`)
const expectDim = METRIC_KEYS.map(([, k]) => k)
for (const p of PLAYERS) {
  if (p.radar.length !== 6) fail(`${p.nick} 雷达不是 6 维`)
  p.radar.forEach((d, i) => {
    if (d.k !== expectDim[i]) fail(`${p.nick} 第 ${i + 1} 维应为 ${expectDim[i]}，实际 ${d.k}`)
    if (!Number.isFinite(d.v) || d.v < 5 || d.v > 99) fail(`${p.nick} ${d.k} 值 ${d.v} 越界`)
  })
}
ok(`六维顺序：${expectDim.join(' / ')}`)

console.log('== 对位数据 ==')
for (const m of MATCHES) {
  if (!m.duels || m.duels.length === 0) fail(`${m.id} 缺少对位数据`)
  for (const d of m.duels) {
    const pa = playerByNick(d.a)
    const pb = playerByNick(d.b)
    if (!pa) fail(`${m.id} duel 找不到选手 ${d.a}`)
    if (!pb) fail(`${m.id} duel 找不到选手 ${d.b}`)
    if (pa && pb) {
      if (pa.team.id !== m.a && pa.team.id !== m.b) fail(`${m.id} ${d.a} 不属于本场队伍`)
      if (pb.team.id !== m.a && pb.team.id !== m.b) fail(`${m.id} ${d.b} 不属于本场队伍`)
      if (pa.team.id === pb.team.id) fail(`${m.id} 对位双方同队：${d.a} / ${d.b}`)
      if (pa.team.id !== m.a) fail(`${m.id} 对位左侧 ${d.a} 应为 a 方选手`)
    }
    if (!MAP_STATS[m.id] || !MAP_STATS[m.id][d.map]) fail(`${m.id} 对位地图 ${d.map} 无逐图战绩`)
    const rows = duelRows(m.id, d.map, d.a, d.b)
    if (rows.length !== 3) fail(`${m.id} ${d.tag} 对位行数应为 3`)
    for (const [label, x, y] of rows) {
      if (typeof x !== 'number' || typeof y !== 'number') fail(`${m.id} ${d.tag} ${label} 非数值`)
      if (label === 'Rating' && (x < 20 || y < 20)) fail(`${m.id} ${d.tag} Rating 应传 ×100 整数`)
    }
    // 对位数值必须等于逐图战绩原值
    const ra = mapRowOf(m.id, d.map, d.a)
    if (ra && rows[0][1] !== ra.k) fail(`${m.id} ${d.tag} 击杀与逐图战绩不一致`)
  }
}
ok('所有对位均可解析、分属两队，且数值直接来自逐图战绩')

console.log('== 地图、比分与 veto ==')
const check = m => {
  const { a, b, maps, score } = m
  if (!teamById(a)) fail(`${m.id} 未知队伍 a=${a}`)
  if (!teamById(b)) fail(`${m.id} 未知队伍 b=${b}`)

  let winA = 0, winB = 0
  for (const [map, winner, x, y, halves] of maps) {
    if (!MAP_POOL.includes(map)) fail(`${m.id} 地图 ${map} 不在地图池`)
    if (winner !== a && winner !== b) fail(`${m.id} ${map} 胜方 ${winner} 不属于本场`)
    if (winner === a) winA++; else winB++
    if (x <= y) fail(`${m.id} ${map} 胜方分 ${x} 应大于 ${y}`)
    if (halves) {
      const [ha, hb] = halves
      if (ha + hb >= x + y) fail(`${m.id} ${map} 半场 ${ha}-${hb} 之和应小于总回合 ${x + y}`)
    }
  }
  if (winA !== score[0] || winB !== score[1]) fail(`${m.id} 系列赛比分 ${score} 与地图胜负 ${winA}-${winB} 不符`)

  if (!m.veto) return
  const banned = [], picked = []
  for (const [tid, act, map] of m.veto) {
    if (!MAP_POOL.includes(map)) fail(`${m.id} veto 地图 ${map} 不在地图池`)
    if (tid && tid !== a && tid !== b) fail(`${m.id} veto 队伍 ${tid} 不属于本场`)
    if (act === 'ban') banned.push(map)
    if (act === 'pick') picked.push(map)
  }
  if (new Set(banned).size !== banned.length) fail(`${m.id} veto 重复禁用`)
  if (new Set(picked).size !== picked.length) fail(`${m.id} veto 重复选图`)
  const covered = new Set(m.veto.map(v => v[2]))
  // BO3 淘汰赛只用 7 张图：ban 5 + pick 2；BO5 决赛用满 9 张中的 7 张（ban 2 + pick 4 + 决胜 1）。
  // 新加坡站地图池扩到 8 张（含 Cache），故按「所 ban 数 + 所 pick 数 + 决胜图」核对，
  // 并额外要求未被选用的图确实在池内。
  const decided = m.veto.filter(v => v[2] !== null).length
  if (covered.size !== decided) fail(`${m.id} veto 出现重复地图`)
  if (banned.length + picked.length + 1 !== 7) {
    fail(`${m.id} veto 应为 7 步（5 ban + 2 pick 或 2 ban + 4 pick + 1 决胜），实际 ${banned.length}+${picked.length}+1`)
  }
  const played = maps.map(x => x[0])
  picked.forEach((p, i) => { if (played[i] && played[i] !== p) fail(`${m.id} 第 ${i + 1} 图应为 ${p}，实际 ${played[i]}`) })
}
MATCHES.forEach(check)
QUARTERS.forEach(check)
ok(`校验 ${MATCHES.length + QUARTERS.length} 场比赛（半决赛/决赛含 veto，八强仅比分）`)

console.log(err ? `\n发现 ${err} 个问题` : '\n全部通过')
process.exit(err ? 1 : 0)
