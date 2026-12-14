/* ============================================================
   选手数据
   ------------------------------------------------------------
   真实数据（来自 HLTV，见 src/data/stats.js）：
     淘汰赛 Rating 3.0 / ADR / KAST / K-D、逐图战绩、六维雷达
   演示数据：
     外设、DPI、灵敏度（HLTV 不提供，赛事也未统一公布）
   ============================================================ */
import {
  TEAMS, EXTRA_TEAMS, ROSTER, ROLE_W, METRIC_KEYS,
  MOUSES, KEYBOARDS, HEADSETS, MONITORS, PADS
} from '../data/event.js'
import { MAP_STATS, SERIES_STATS, SERIES_ROUNDS } from '../data/stats.js'
import { hashStr, mulberry32, pick, clamp } from './random.js'

/* ---------- 线性归一化到 0-100 ---------- */
const norm = (v, lo, hi) => clamp(Math.round((v - lo) / (hi - lo) * 100), 5, 99)

/* ---------- 把「战队 → 参赛系列赛」索引出来，便于按回合加权 ---------- */
const SERIES_BY_TEAM = {}
for (const sid of Object.keys(SERIES_STATS)) {
  for (const tid of Object.keys(SERIES_STATS[sid])) {
    ;(SERIES_BY_TEAM[tid] ||= []).push({
      sid,
      rounds: SERIES_ROUNDS[sid],
      rows: SERIES_STATS[sid][tid]
    })
  }
}

/**
 * 淘汰赛汇总：把该选手参加过的所有系列赛，按回合数加权
 * 权重用回合数而非场次数，避免长图被短图稀释
 */
function playoffTotals(nick, teamId) {
  const series = SERIES_BY_TEAM[teamId] || []
  let rounds = 0, k = 0, d = 0, adr = 0, kast = 0, rating = 0, maps = 0
  for (const s of series) {
    const row = s.rows.find(r => r[0] === nick)
    if (!row) continue
    const [, rk, rd, radr, rkast, rrating] = row
    rounds += s.rounds
    maps += MAP_STATS[s.sid] ? Object.keys(MAP_STATS[s.sid]).length : 0
    k += rk
    d += rd
    adr += radr * s.rounds
    kast += rkast * s.rounds
    rating += rrating * s.rounds
  }
  if (!rounds) return null
  return {
    rounds, maps, k, d,
    adr: +(adr / rounds).toFixed(1),
    kast: +(kast / rounds).toFixed(1),
    rating: +(rating / rounds).toFixed(2),
    kd: +(k / d).toFixed(2),
    kpr: +(k / rounds).toFixed(3),
    dpr: +(d / rounds).toFixed(3)
  }
}

/**
 * 六维雷达 —— 按 METRIC_KEYS 顺序输出
 * 每一维的取数逻辑见 data/event.js 顶部的定义注释
 */
function buildRadar(t, role) {
  const w = ROLE_W[role] || ROLE_W['步枪手']
  const impact = norm(t.rating, 0.70, 1.55)   // 战局影响力 ← Rating 3.0
  const damage = norm(t.adr, 45, 105)         // 场伤       ← ADR
  const entryBase = norm(t.kpr, 0.45, 0.95)   // 突破       ← KPR
  const kdAxis = norm(t.kd, 0.70, 1.60)       // 换人优势
  const utilityBase = norm(t.kast, 55, 90)    // 道具       ← KAST

  const value = {
    impact,
    damage,
    entry: Math.round(entryBase * 0.5 + kdAxis * 0.5),
    sniper: Math.round(w.sniper * 0.75 + impact * 0.25),
    utility: Math.round(w.utility * 0.6 + utilityBase * 0.4),
    clutch: Math.round(w.clutch * 0.5 + impact * 0.3 + kdAxis * 0.2)
  }
  return METRIC_KEYS.map(([key, label]) => ({ k: label, v: value[key], key }))
}

export function buildPlayer(team, def) {
  const [nick, role, country, badge] = def
  const r = mulberry32(hashStr(team.id + '|' + nick))
  const t = playoffTotals(nick, team.id)

  // 外设 / 灵敏度：HLTV 无此数据，仍为确定性演示值
  const gear = {
    mouse: pick(r, MOUSES),
    keyboard: pick(r, KEYBOARDS),
    headset: pick(r, HEADSETS),
    monitor: pick(r, MONITORS),
    pad: pick(r, PADS)
  }
  const dpi = pick(r, [400, 800, 1600])
  const sens = +(1.15 + r() * 1.5).toFixed(2)

  return {
    nick, role, country, badge, team, color: team.color, gear, dpi, sens,
    edpi: Math.round(dpi * sens),
    // 以下全部为 HLTV 淘汰赛真实数据
    rating: t ? t.rating : 0,
    adr: t ? t.adr : 0,
    kast: t ? t.kast : 0,
    kd: t ? t.kd : 0,
    kpr: t ? t.kpr : 0,
    dpr: t ? t.dpr : 0,
    kills: t ? t.k : 0,
    deaths: t ? t.d : 0,
    rounds: t ? t.rounds : 0,
    maps: t ? t.maps : 0,
    radar: t ? buildRadar(t, role) : METRIC_KEYS.map(([key, k]) => ({ key, k, v: 0 }))
  }
}

export const PLAYERS = TEAMS.flatMap(t => ROSTER[t.id].map(d => buildPlayer(t, d)))

/** 四强 + 八强中未进四强的队伍，用于对阵展示；TEAMS 本身仍只表示四强。
    api 层会用 splice 原位替换 TEAMS/EXTRA_TEAMS 的内容，所以必须实时拼接，
    否则模块加载时固化的数组快照会一直指向被替换前的旧战队对象。 */
export const allTeams = () => [...TEAMS, ...EXTRA_TEAMS]

export const teamById = id => allTeams().find(t => t.id === id)

export const playersOfTeam = id => (id && id !== 'all' ? PLAYERS.filter(p => p.team.id === id) : PLAYERS)

export const playerByNick = n => PLAYERS.find(p => p.nick.toLowerCase() === String(n).toLowerCase())

/* ============================================================
   逐图战绩查询
   ============================================================ */

/** 某场比赛某张图的全部选手行：{ rounds, [teamId]: rows } */
export const mapStats = (matchId, map) => (MAP_STATS[matchId] || {})[map] || null

/** 某场比赛打了哪些图（按实际开打顺序） */
export const mapsOfMatch = matchId => Object.keys(MAP_STATS[matchId] || {})

/** 取某场比赛某张图里某位选手的行 → { k, d, adr, kast, rating } */
export function mapRowOf(matchId, map, nick) {
  const m = mapStats(matchId, map)
  if (!m) return null
  for (const tid of Object.keys(m)) {
    if (tid === 'rounds') continue
    const row = m[tid].find(r => r[0] === nick)
    if (row) {
      const [, k, d, adr, kast, rating] = row
      return { teamId: tid, k, d, adr, kast, rating, kd: +(k / d).toFixed(2) }
    }
  }
  return null
}

/** 系列赛合计里某位选手的行 */
export function seriesRowOf(matchId, nick) {
  const all = SERIES_STATS[matchId] || {}
  for (const tid of Object.keys(all)) {
    const row = all[tid].find(r => r[0] === nick)
    if (row) {
      const [, k, d, adr, kast, rating] = row
      return { teamId: tid, k, d, adr, kast, rating, kd: +(k / d).toFixed(2) }
    }
  }
  return null
}

/**
 * 对位数据行（供 DuelCard 使用）
 * 全部取自逐图真实战绩：击杀 / ADR / Rating 3.0
 * Rating 沿用 ×100 整数约定（DuelCard 会还原成两位小数）
 */
export function duelRows(matchId, map, nickA, nickB) {
  const a = mapRowOf(matchId, map, nickA)
  const b = mapRowOf(matchId, map, nickB)
  if (!a || !b) return []
  return [
    ['击杀', a.k, b.k],
    ['ADR', a.adr, b.adr],
    ['Rating', Math.round(a.rating * 100), Math.round(b.rating * 100)]
  ]
}

/** 某张图的回合数 */
export const roundsOf = (matchId, map) => {
  const m = mapStats(matchId, map)
  return m ? m.rounds : 0
}
