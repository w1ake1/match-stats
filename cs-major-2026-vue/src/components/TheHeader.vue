<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { state, toast, navigateTo, logout, toggleTheme, setPalette, PALETTES } from '../store/app'

const NAV = [
  { key: 'overview', label: '概览' },
  { key: 'players', label: '选手雷达' },
  { key: 'stars', label: '明星选手' },
  { key: 'gear', label: '外设装备' },
  { key: 'draft', label: '选图对位' }
]

const route = useRoute()
const router = useRouter()

const spinning = ref(false)
const menuOpen = ref(false)
const userWrap = ref(null)
const paletteOpen = ref(false)
const paletteWrap = ref(null)

const isRegister = computed(() => route.name === 'register')
const initial = computed(() => String(state.user?.nick ?? '').slice(0, 1).toUpperCase())
const currentPalette = computed(() => PALETTES.find(p => p.id === state.palette) || PALETTES[0])

/** 选择配色风格：store 变更后 App.vue 立即写入 data-palette，样式同步生效 */
function choosePalette(id) {
  const p = PALETTES.find(x => x.id === id)
  if (!p || !setPalette(id)) return
  paletteOpen.value = false
  toast('已切换主题风格：' + p.label)
}

/** 顶栏导航：四个入口分别对应四个独立子页面，高亮跟随当前路由 */
function onNav(key) {
  navigateTo(key)
}

function onTheme() {
  spinning.value = false
  // 重新触发旋转动画
  requestAnimationFrame(() => { spinning.value = true })
  setTimeout(() => { spinning.value = false }, 650)
  toggleTheme()
}

function copyLink() {
  const url = location.href
  const done = () => toast('链接已复制，可分享给队友')
  const fallback = () => {
    const ta = document.createElement('textarea')
    ta.value = url
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try {
      document.execCommand('copy')
      done()
    } catch (_) {
      toast('复制失败，请手动复制地址栏')
    }
    ta.remove()
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback)
    } else {
      fallback()
    }
  } catch (_) {
    fallback()
  }
}

function onDocClick(e) {
  if (menuOpen.value && userWrap.value && !userWrap.value.contains(e.target)) menuOpen.value = false
  if (paletteOpen.value && paletteWrap.value && !paletteWrap.value.contains(e.target)) paletteOpen.value = false
}
function onKey(e) {
  if (e.key === 'Escape') { paletteOpen.value = false; menuOpen.value = false }
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

function doLogout() {
  menuOpen.value = false
  logout()
  toast('已退出登录')
  // 登出后当前页（首页/注册页）已不满足访问权限，主动回到登录首屏，
  // 否则路由守卫只在下次跳转时才生效，会出现「已登出但仍停留在首页」
  router.replace({ name: 'auth' })
}
</script>

<template>
  <header class="topbar">
    <div class="wrap">
      <RouterLink class="brand" to="/" title="返回赛事首页">
        <span class="logo">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="7" stroke="#fff" stroke-width="2.4" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </span>
        <span class="txt"><b>CS 赛事查询</b><span>COLOGNE MAJOR 2026</span></span>
      </RouterLink>

      <nav class="nav">
        <a
          v-for="n in NAV"
          :key="n.key"
          href="#"
          :class="{ active: route.name === n.key }"
          :aria-current="route.name === n.key ? 'page' : undefined"
          @click.prevent="onNav(n.key)"
        >{{ n.label }}</a>
      </nav>

      <div class="top-actions">
        <button class="icon-btn sheen" title="复制本页链接" aria-label="分享" @click="copyLink">
          <svg viewBox="0 0 24 24">
            <path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 3l-1 1" />
            <path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21l1-1" />
          </svg>
        </button>
        <button
          class="icon-btn sheen"
          :class="{ spin: spinning }"
          title="切换主题"
          aria-label="切换主题"
          @click="onTheme"
        >
          <svg class="i-sun" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
          </svg>
          <svg class="i-moon" viewBox="0 0 24 24">
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
          </svg>
        </button>

        <!-- 配色风格切换：三个选项带色块预览，点击即时生效 -->
        <div ref="paletteWrap" class="palette-wrap" :class="{ open: paletteOpen }">
          <button
            class="icon-btn palette-trigger"
            type="button"
            title="切换主题风格"
            aria-label="切换主题风格"
            :aria-expanded="paletteOpen ? 'true' : 'false'"
            @click="paletteOpen = !paletteOpen"
          >
            <svg viewBox="0 0 24 24">
              <path d="M12 3a9 9 0 1 0 0 18c1.05 0 1.8-.85 1.8-1.9 0-.5-.2-.95-.52-1.28-.3-.3-.48-.7-.48-1.12 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-6.9-9-6.9z" />
              <circle cx="7.5" cy="11.6" r="1.05" />
              <circle cx="10" cy="7.6" r="1.05" />
              <circle cx="15" cy="7.6" r="1.05" />
            </svg>
            <i class="palette-dot" :style="{ background: currentPalette.swatch }"></i>
          </button>
          <div v-if="paletteOpen" class="palette-menu" role="menu" aria-label="主题风格">
            <div class="pm-title">主题风格</div>
            <button
              v-for="p in PALETTES"
              :key="p.id"
              type="button"
              class="pm-item"
              :class="{ on: state.palette === p.id }"
              role="menuitemradio"
              :aria-checked="state.palette === p.id ? 'true' : 'false'"
              @click="choosePalette(p.id)"
            >
              <span class="pm-swatch" :style="{ background: p.swatch }"></span>
              <span class="pm-txt"><b>{{ p.label }}</b><small>{{ p.hint }}</small></span>
              <svg class="pm-check" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
            </button>
          </div>
        </div>

        <!-- 未注册：入口按钮 -->
        <RouterLink v-if="!state.user" class="nav-cta sheen" to="/register" :class="{ active: isRegister }">
          <svg viewBox="0 0 24 24">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6M22 11h-6" />
          </svg>
          注册
        </RouterLink>

        <!-- 已注册：账号菜单 -->
        <div v-else ref="userWrap" class="user-wrap" :class="{ open: menuOpen }">
          <button class="user-chip" type="button" :title="state.user.nick" @click="menuOpen = !menuOpen">
            <span class="ua">{{ initial }}</span>
            <span class="un">{{ state.user.nick }}</span>
            <svg class="car" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <div v-if="menuOpen" class="user-menu">
            <div class="um-head">
              <b>{{ state.user.nick }}</b>
              <span>{{ state.user.email }}</span>
            </div>
            <button type="button" @click="doLogout">退出登录</button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
