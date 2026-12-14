import { createRouter, createWebHashHistory } from 'vue-router'

import EventLayout from '../layouts/EventLayout.vue'
import OverviewView from '../views/OverviewView.vue'
import PlayersView from '../views/PlayersView.vue'
import PlayerSpotlightView from '../views/PlayerSpotlightView.vue'
import GearView from '../views/GearView.vue'
import DraftView from '../views/DraftView.vue'
import RegisterView from '../views/RegisterView.vue'
import AuthView from '../views/AuthView.vue'

import { state, TABS, bindRouter, isGuest, toast } from '../store/app'
import { SPOTLIGHT_PLAYERS } from '../data/playerSpotlight'

/**
 * 路由表
 * 采用 hash 模式：打包后放到任意静态服务器（甚至直接本地打开）都不会 404。
 *
 * 赛事的四个模块各自是独立子页面（概览 / 选手雷达 / 外设装备 / 选图对位），
 * 共享 EventLayout —— 页头、面包屑与子页面导航只在父级渲染一次，
 * 切页时只有内容区换页，视觉与交互连续。
 */
const routes = [
  {
    path: '/',
    component: EventLayout,
    children: [
      // 四个模块各自一条清晰的 URL，可单独访问 / 刷新 / 分享
      { path: '', redirect: { name: 'overview' } },
      { path: 'overview', name: 'overview', component: OverviewView,
        meta: { label: '赛事概览', title: '赛事概览 · PGL 新加坡 Major 2026' } },
      { path: 'players', name: 'players', component: PlayersView,
        meta: { label: '选手雷达', title: '选手雷达 · PGL 新加坡 Major 2026' } },
      { path: 'stars/:player?', name: 'stars', component: PlayerSpotlightView,
        meta: { label: '明星选手', title: '明星选手 · PGL 新加坡 Major 2026' } },
      { path: 'gear', name: 'gear', component: GearView,
        meta: { label: '外设装备', title: '外设装备 · PGL 新加坡 Major 2026' } },
      { path: 'draft', name: 'draft', component: DraftView,
        meta: { label: '选图对位', title: '选图对位 · PGL 新加坡 Major 2026' } }
    ]
  },
  { path: '/auth', name: 'auth', component: AuthView, meta: { title: '登录 · CS 赛事查询' } },
  { path: '/register', name: 'register', component: RegisterView, meta: { title: '注册账号 · CS 赛事查询' } },
  { path: '/:pathMatch(.*)*', redirect: '/overview' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    // 带查询词的直达链接不自动置顶，交给 doSearch 滚动到命中位置
    if (to.query.q) return false
    return { top: 0 }
  }
})

/* store 需要在查询命中后跳转到对应子页面，这里把实例注入进去
   （store 反向 import router 会形成循环依赖，故用注入） */
bindRouter(router)

/**
 * 兼容旧的分享链接：/?q=NiKo&tab=players#/  →  #/players?q=NiKo
 * 旧链接把参数放在 hash 之前的 location.search 里，迁移后统一放进路由 query。
 */
function legacyRedirect(to) {
  if (!to.path.startsWith('/') || to.query.q) return null
  const sp = new URLSearchParams(location.search || '')
  const tab = sp.get('tab')
  const q = sp.get('q')
  if (!tab && !q) return null
  // 清掉旧式 search，避免下次导航重复触发
  try {
    history.replaceState(history.state, '', location.pathname + location.hash)
  } catch (_) { /* 忽略 */ }
  return {
    name: TABS.includes(tab) ? tab : 'players',
    query: q ? { q } : {}
  }
}

/* ---------- 登录守卫 ----------
   未登录（且非游客）时，任何页面都会被送回登录首屏；
   已登录后访问 /auth 自动进入首页。 */
router.beforeEach(to => {
  const legacy = legacyRedirect(to)
  if (legacy) return legacy

  if (!state.user && to.name !== 'auth' && to.name !== 'register') {
    // 记住原目标：否则 #/players?q=NiKo、#/draft 这类直达/分享链接
    // 被登录首屏拦下后，登录完成只会回概览，原地址和查询词都丢了
    return { name: 'auth', query: { redirect: to.fullPath } }
  }
  if (state.user && to.name === 'auth') {
    return { name: 'overview' }
  }
  // 选图对位涉及 BP 订阅，游客不可用。
  // 统一回概览：原先「有 from 就 return false」会让游客从登录页回跳 /draft 时卡在登录页。
  if (to.name === 'draft' && isGuest()) {
    toast('「选图对位」需要登录后使用，可在右上角注册或退出游客模式')
    return { name: 'overview' }
  }
  return true
})

router.afterEach(to => {
  /* 标题统一在这里写。原先明星选手页组件里也 watch 了一次 document.title，
     但 afterEach 在其后执行又覆盖掉，那段代码实际从未生效。 */
  if (to.name === 'stars') {
    const id = String(to.params.player || '').toLowerCase()
    const p = SPOTLIGHT_PLAYERS.find(x => x.id === id) || SPOTLIGHT_PLAYERS[0]
    document.title = p.name + ' · 明星选手 · PGL 新加坡 Major 2026'
  } else if (to.meta && to.meta.title) {
    document.title = to.meta.title
  }
  // 当前子页面回写到 store，供筛选墨块、搜索定位等复用
  if (TABS.includes(to.name)) state.tab = to.name
})

export default router
