/* ============================================================
   后端接口层
   ------------------------------------------------------------
   启动时一次性从 Spring Boot 后端拉取全量赛事数据，并「原位替换」
   本地静态数据模块的内容（数组/对象引用不变，所有组件零改动）。
   后端不可用时静默回退到本地演示数据，页面照常可用。

   后端地址统一指向本机以太网 IPv4：开发默认走 Vite 代理 /api → http://192.168.68.17:8080
   （代理目标见 vite.config.js 的 VITE_BACKEND_ORIGIN，模板见 .env.example）
   如需覆盖可用 .env.local 里的 VITE_API_BASE，例如 http://192.168.68.17:8080/api
   ============================================================ */
import { EVENT, STATS, TEAMS, EXTRA_TEAMS, MATCHES, QUARTERS } from '../data/event'
import { MAP_STATS, SERIES_STATS, SERIES_ROUNDS } from '../data/stats'
import { PLAYERS } from '../utils/players'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'
const TIMEOUT_MS = 4000

async function request(path, options = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const resp = await fetch(API_BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      ...options
    })
    /* 先判 HTTP 状态：Spring 的 4xx/5xx 默认错误体没有 code 字段，
       若不拦在这里会被当成「业务失败」(biz=true)，页面就不走后端不可用的兜底分支。 */
    if (!resp.ok) throw new Error('HTTP ' + resp.status)
    const json = await resp.json()
    if (json.code !== 0) {
      const err = new Error(json.msg || '请求失败')
      err.biz = true // 业务失败（如昵称被占用），区别于网络失败
      throw err
    }
    return json.data
  } finally {
    clearTimeout(timer)
  }
}

const get = path => request(path)
const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) })

/** 原位替换数组内容（保持引用不变，ESM 导入方自动看到新值） */
function replaceArray(arr, next) {
  if (Array.isArray(next) && next.length) arr.splice(0, arr.length, ...next)
}

/** 原位替换对象内容。后端返回空对象（表未初始化/无数据）时保留本地数据，
    否则会先把本地 key 全删光再写入空值，导致逐图战绩整片空白且不会触发回退。 */
function replaceObject(obj, next) {
  if (!next || typeof next !== 'object' || !Object.keys(next).length) return
  for (const k of Object.keys(obj)) delete obj[k]
  Object.assign(obj, next)
}

/**
 * 启动时拉取后端数据并替换本地静态数据。
 * 返回 true 表示已联通后端；false 表示回退到本地演示数据。
 */
export async function initRemoteData() {
  try {
    const [eventData, teams, players, matches, mapStats, series] = await Promise.all([
      get('/event'),
      get('/teams'),
      get('/players'),
      get('/matches'),
      get('/stats/map'),
      get('/stats/series')
    ])

    // 赛事信息 + 头条数据条
    if (eventData.event) Object.assign(EVENT, eventData.event)
    replaceArray(STATS, eventData.stats)

    // 战队：top4=1 为四强，其余为八强补充队伍
    // 后端字段缺失/口径变动时不要清空本地数据，否则四强卡片与选手面板会整片空白
    const top4 = (teams || []).filter(t => Number(t.top4) === 1)
    const rest = (teams || []).filter(t => Number(t.top4) !== 1)
    if (top4.length) {
      replaceArray(TEAMS, top4)
      replaceArray(EXTRA_TEAMS, rest)
    } else {
      console.warn('[api] 后端未返回 top4 战队，保留本地演示数据')
    }

    // 选手（后端已算好六维雷达与外设字段）
    replaceArray(PLAYERS, players)

    // 淘汰赛对阵：半决赛/决赛 与 四分之一决赛
    replaceArray(MATCHES, matches.playoffs)
    replaceArray(QUARTERS, matches.quarters)

    // 逐图战绩 / 系列赛合计 / 系列赛回合数
    replaceObject(MAP_STATS, mapStats)
    replaceObject(SERIES_STATS, series.stats)
    replaceObject(SERIES_ROUNDS, series.rounds)
    return true
  } catch (e) {
    console.warn('[api] 后端未连接，使用本地演示数据：', e.message || e)
    return false
  }
}

/* ---------- 账号 ---------- */

/** 注册（网络失败时抛出的 err.biz 为 false，业务失败为 true） */
export function registerUser(payload) {
  return post('/user/register', payload)
}

/** 昵称占用检查 */
export function checkNick(nick) {
  return get('/user/check-nick?nick=' + encodeURIComponent(nick))
}

/** 登录 */
export function loginUser(payload) {
  return post('/user/login', payload)
}
