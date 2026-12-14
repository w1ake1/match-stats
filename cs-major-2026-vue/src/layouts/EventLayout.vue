<script setup>
/* ============================================================
   赛事子页面共享布局
   ------------------------------------------------------------
   赛事概览 / 选手雷达 / 外设装备 / 选图对位 四个子页面共用，
   各自只写自己的内容（见 views/ 下的四个 View）。

   公共部分（赛事头条页头、面包屑、子页面导航）只在这里出现一次，
   子页面切换时它们不重新挂载，因此切换是「内容区换页」而不是整页跳转，
   视觉与交互保持连续。

   直达链接：#/players?q=NiKo —— 进入时自动执行一次查询并定位选手。
   ============================================================ */
import { watch } from 'vue'
import { useRoute } from 'vue-router'

import HeroEvent from '../components/HeroEvent.vue'
import Breadcrumb from '../components/Breadcrumb.vue'
import PageNav from '../components/PageNav.vue'
import SplashScreen from '../components/SplashScreen.vue'
import { state, doSearch } from '../store/app'

const route = useRoute()

/**
 * 直达链接：#/players?q=NiKo —— 进入页面时自动执行一次查询并定位。
 * 用 watch 而非 onMounted：本布局在四个子页面间共享、只挂载一次，
 * 用户直接改地址栏 hash 时不会重新触发 onMounted。
 * lastQ 用于避免「doSearch → syncUrl 写回 ?q」再次触发本逻辑。
 */
let lastQ = null
watch(
  () => route.query.q,
  async q => {
    if (typeof q !== 'string' || !q.trim()) { lastQ = null; return }
    if (q === lastQ) return
    lastQ = q
    state.query = q
    await doSearch(q)
  },
  { immediate: true }
)
</script>

<template>
  <HeroEvent v-if="route.name !== 'stars'" />

  <main class="wrap">
    <Breadcrumb />
    <PageNav />
    <RouterView />
  </main>

  <!-- 开屏动画：仅主页面（赛事子页面）播放，登录/注册页不播；每次从登录页进入都会重播 -->
  <SplashScreen />
</template>
