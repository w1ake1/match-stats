<script setup>
/* ============================================================
   子页面导航
   ------------------------------------------------------------
   赛事四个子页面的统一入口：每个入口都是真实 URL（可右键复制链接、
   可单独刷新/收藏），高亮跟随 vue-router 的当前路由而非本地状态，
   因此「刷新页面」「直接粘链接进入」都能正确高亮。
   沿用原 TabBar 的滑动墨块动效，保证与拆分前的视觉完全一致。
   ============================================================ */
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { navigateTo } from '../store/app'
import { useInk } from '../composables/useInk'

const NAV = [
  { name: 'overview', label: '赛事概览', hint: '赛果 · 四强 · 对阵',
    d: 'M4 6h16M4 12h16M4 18h10' },
  { name: 'players', label: '选手雷达', hint: '六维 · Rating 3.0',
    d: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8.5l4 2.2M12 8.5L8 10.7' },
  { name: 'stars', label: '明星选手', hint: '主图 · 生涯荣誉',
    d: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z' },
  { name: 'gear', label: '外设装备', hint: '鼠标 · eDPI',
    d: 'M6 3h12v10H6zM9 13v4M15 13v4M4 21h16' },
  { name: 'draft', label: '选图对位', hint: 'Veto · 逐图战绩',
    d: 'M3 6h18M3 12h18M3 18h12' }
]

const route = useRoute()
const box = ref(null)

/* 墨块跟随当前路由滑动；选择器要指向 <a> 而非默认的 <button> */
const { inkStyle } = useInk(box, () => route.name, 'a.active')
</script>

<template>
  <nav ref="box" class="tabs pagenav" aria-label="赛事子页面导航">
    <i class="ink" :style="inkStyle"></i>
    <RouterLink
      v-for="n in NAV"
      :key="n.name"
      v-slot="{ href }"
      custom
      :to="{ name: n.name }"
    >
      <a
        class="pn-link"
        :class="{ active: route.name === n.name }"
        :href="href"
        :aria-current="route.name === n.name ? 'page' : undefined"
        @click.prevent="navigateTo(n.name)"
      >
        <svg viewBox="0 0 24 24"><path :d="n.d" /></svg>
        <span class="pn-txt">
          <span class="pn-t">{{ n.label }}</span>
          <small>{{ n.hint }}</small>
        </span>
      </a>
    </RouterLink>
  </nav>
</template>
