import { reactive } from 'vue'
import { PLAYERS, playerByNick, allTeams } from '../utils/players'
import { TEAMS } from '../data/event'
import { scrollToEl } from '../utils/random'

/** 本机保存登录态用的 key（后端注册/登录成功后写入，后端不可用时用本机兜底账号） */
const LS_KEY = 'cs-major-2026-user'
/** 主题偏好 key。只有用户手动切换明暗时才写入；key 不存在代表用户从未
    手动选择过主题，此时按页面采用默认明暗（登录页深色，其他页浅色）。 */
const THEME_KEY = 'cs-major-2026-theme'
/** 未手动选择时的页面默认明暗：登录页深色，其他页面浅色 */
const THEME_DEFAULT = 'light'
const THEME_AUTH_DEFAULT = 'dark'
/** 配色风格偏好（未设置过则用默认的竞技橙） */
const PALETTE_KEY = 'cs-major-2026-palette'

/** 三种配色风格。orange 为默认（呼应开屏动画的 CS 官方橙），
    default 不写任何覆盖规则，等价于改造前的原始视觉。 */
export const PALETTES = [
  { id: 'orange',  label: '竞技橙',       hint: 'CS 官方橙 · 熔岩', swatch: 'linear-gradient(135deg,#f7a525,#ffd27a)' },
  { id: 'default', label: '电竞青',       hint: '电竞青 · 近黑', swatch: 'linear-gradient(135deg,#05acad,#28e5e0)' },
  { id: 'violet',  label: '暗紫色',       hint: '深紫 · 薰衣草', swatch: 'linear-gradient(135deg,#9270e8,#b9a3f7)' },
  { id: 'amber',   label: '黄橙色',       hint: '暖棕 · 琥珀金', swatch: 'linear-gradient(135deg,#d98416,#ffc85a)' }
]

function loadPalette() {
  try {
    const v = localStorage.getItem(PALETTE_KEY)
    return PALETTES.some(p => p.id === v) ? v : 'orange'
  } catch (_) {
    return 'orange'
  }
}

function loadUser() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    const u = JSON.parse(raw)
    /* 旧版本或手改过的 localStorage 可能缺 nick：直接放行会让守卫误判为已登录，
       顶栏再读 nick.slice 就会抛错导致整页白屏。这里做一次结构校验。 */
    return u && typeof u === 'object' && typeof u.nick === 'string' && u.nick.trim()
      ? u
      : null
  } catch (_) {
    return null
  }
}

/** 读取用户保存过的明暗偏好；从未保存或值非法时返回 null（表示跟随页面默认） */
function loadThemePref() {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch (_) {
    return null
  }
}

/** 全局应用状态（轻量 store，无需引入 Pinia） */
export const state = reactive({
  /** 用户手动保存过的明暗偏好：'dark' | 'light' | null（null = 未手动选择，跟随页面默认） */
  themePref: loadThemePref(),
  /** 当前实际生效的明暗：'dark' | 'light'，由 themePref 与当前路由解析而来 */
  theme: 'light',
  /** 'orange' | 'default' | 'violet' | 'amber' —— 配色风格 */
  palette: loadPalette(),
  /** 当前子页面（与路由同步，由 router.afterEach 写入，只读语义） */
  tab: 'overview',
  /** 查询框内容 */
  query: '',
  /** 选手雷达页面的队伍筛选 */
  playerFilter: 'all',
  /** 外设页面的队伍筛选 */
  gearFilter: 'all',
  /** 选图对位页面选中的比赛 */
  draftMatchId: 'sf1',
  /** 需要高亮的选手昵称（小写） */
  highlight: [],
  /** 查询按钮 loading */
  searching: false,
  /** Toast 文案 */
  toastMsg: '',
  /** 已注册用户：{ nick, email, team, topics } | null */
  user: loadUser()
})

/** 合法子页面（与路由 name 一一对应） */
export const TABS = ['overview', 'players', 'stars', 'gear', 'draft']

/* ---------- 路由桥接 ----------
   store 需要在「查询命中」后跳到对应子页面；直接 import router 会与
   router → store 形成循环依赖，故由 router 初始化时注入实例。 */
let _router = null
export function bindRouter(r) { _router = r }

/**
 * 把查询词同步到地址栏（replace 不产生历史记录、不触发重新挂载）。
 * 这样「复制分享链接」分享出去的才是可还原的现场，例如 #/players?q=NiKo
 */
export function syncUrl() {
  const r = _router
  if (!r) return
  const q = state.query.trim()
  const query = { ...r.currentRoute.value.query }
  if (q) query.q = q
  else delete query.q
  const cur = r.currentRoute.value.query.q
  if ((cur || '') === q) return // 无变化则不打扰地址栏
  r.replace({ query })
}

/** 跳到某个子页面；游客访问受限页面会被拦截并返回 false */
export async function navigateTo(name) {
  if (!TABS.includes(name)) return false
  // 游客限制：选图对位（涉及 BP 订阅）需要正式账号
  if (name === 'draft' && !requireLogin('选图对位')) return false
  const r = _router
  if (r && r.currentRoute.value.name !== name) await r.push({ name })
  return true
}

/* ---------- 交互动作 ---------- */

/** 是否为游客（游客可浏览公开内容，但受限功能会被拦截） */
export function isGuest() {
  return !!(state.user && state.user.guest)
}

/** 需要正式账号的功能：未登录或游客都拦下，避免白跑一次导航 */
export function requireLogin(featureName) {
  if (!state.user) {
    toast('请先登录后再使用「' + featureName + '」')
    return false
  }
  if (isGuest()) {
    toast('「' + featureName + '」需要登录后使用，可在右上角注册或退出游客模式')
    return false
  }
  return true
}

export function setPlayerFilter(id) {
  state.playerFilter = id
  state.highlight = []
}

export function setGearFilter(id) {
  state.gearFilter = id
}

export function setDraftMatch(id) {
  state.draftMatchId = id
}

/** 依据当前路由解析应生效的明暗：用户偏好优先；无偏好时登录页深色、其他页浅色 */
export function resolveTheme(routeName) {
  if (state.themePref) return state.themePref
  return routeName === 'auth' ? THEME_AUTH_DEFAULT : THEME_DEFAULT
}

/** 把解析结果写入 state.theme（不落盘）。供首次加载与路由切换时调用 */
export function applyTheme(routeName) {
  state.theme = resolveTheme(routeName)
  return state.theme
}

/** 手动切换明暗：视为用户明确选择，立即写入 localStorage 长期保存 */
export function toggleTheme() {
  const next = state.theme === 'dark' ? 'light' : 'dark'
  state.themePref = next
  state.theme = next
  try { localStorage.setItem(THEME_KEY, next) } catch (_) {}
}

/** 切换配色风格，立即写入 localStorage；DOM 同步由 App.vue 的 watch 完成 */
export function setPalette(id) {
  if (!PALETTES.some(p => p.id === id)) return false
  state.palette = id
  try { localStorage.setItem(PALETTE_KEY, id) } catch (_) {}
  return true
}

/* ---------- 登录态（后端注册/登录成功后写入本机；后端不可用时由页面回退兜底） ---------- */
export function saveUser(u) {
  state.user = u
  try { localStorage.setItem(LS_KEY, JSON.stringify(u)) } catch (_) {}
}

export function logout() {
  state.user = null
  try { localStorage.removeItem(LS_KEY) } catch (_) {}
}

let toastTimer = null
export function toast(msg) {
  state.toastMsg = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { state.toastMsg = '' }, 2200)
}

/** 等待 DOM 更新 + 一帧绘制，保证测量/滚动准确 */
export function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

function findByNick(nick) {
  const key = nick.toLowerCase()
  return document.querySelector(`[data-pnick="${key}"]`)
}

/* ---------- 查询 ---------- */
/**
 * 执行一次查询。命中后会跳到对应子页面（选手 → 选手雷达，战队 → 赛事概览），
 * 因此每个子页面都能被单独访问与分享。
 */
export async function doSearch(raw) {
  const q = (raw || '').trim()
  if (!q) return false
  state.query = q
  // 每次查询先清掉上一轮高亮：否则「搜 molodoy → 搜 FURIA → 切回选手雷达」仍会高亮旧选手
  state.highlight = []

  // 1) 精确命中选手
  const p = playerByNick(q)
  if (p) {
    await navigateTo('players')
    setPlayerFilter(p.team.id)
    state.highlight = [p.nick.toLowerCase()]
    syncUrl()
    await settle()
    scrollToEl(findByNick(p.nick), 'center')
    toast('已定位选手：' + p.nick + '（' + p.team.name + '）')
    return true
  }

  // 2) 命中战队（八强队伍也收录在 allTeams() 里，不能只查四强）
  const t = allTeams().find(x => x.name.toLowerCase() === q.toLowerCase() || x.cn === q)
  if (t) {
    await navigateTo('overview')
    syncUrl()
    // 四强有独立卡片区，可直接滚过去；八强队伍只出现在对阵卡里，仅提示战绩
    if (TEAMS.some(x => x.id === t.id)) {
      await settle()
      scrollToEl(document.querySelector('#teamGrid'), 'start')
      toast('已定位战队：' + t.name + '（' + t.place + '）')
    } else {
      toast(t.name + ' · ' + t.place + '，战绩见「四分之一决赛」对阵卡')
    }
    return true
  }

  // 3) 模糊匹配
  const fuzzy = PLAYERS.filter(x => x.nick.toLowerCase().includes(q.toLowerCase()))
  if (fuzzy.length) {
    await navigateTo('players')
    state.playerFilter = 'all'
    state.highlight = fuzzy.map(f => f.nick.toLowerCase())
    syncUrl()
    await settle()
    scrollToEl(findByNick(fuzzy[0].nick), 'center')
    toast('找到 ' + fuzzy.length + ' 名匹配选手')
    return true
  }

  syncUrl()
  toast('未找到「' + q + '」，可试试 molodoy / w0nderful / FURIA')
  return false
}

/** 带 loading 动画的提交（对应原型的 520ms 查询动效） */
let searchTimer = null
let searchSeq = 0
export function submitSearch() {
  if (!state.query.trim()) return false
  state.searching = true
  const seq = ++searchSeq
  // 520ms 内重复提交只保留最后一次：否则 loading 会被首个定时器提前关掉，
  // 并产生多次跳转/滚动/Toast
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (seq !== searchSeq) return
    state.searching = false
    doSearch(state.query) // 用触发时刻的输入框内容，避免用户边等边改词却搜了旧词
  }, 520)
  return true
}
