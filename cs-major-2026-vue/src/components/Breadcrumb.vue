<script setup>
/* ============================================================
   面包屑
   ------------------------------------------------------------
   由当前路由的 meta 自动生成，新增子页面时只需在路由表里补 meta，
   无需再改本组件。
   ============================================================ */
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const trail = computed(() => {
  const label = route.meta.label || route.meta.title || ''
  // 概览页即首页，不再重复显示「首页 / 赛事概览」
  if (route.name === 'overview') return [{ label }]
  return [
    { label: '首页', to: { name: 'overview' } },
    { label }
  ]
})
</script>

<template>
  <nav class="crumbs" aria-label="面包屑">
    <template v-for="(c, i) in trail" :key="c.label">
      <span v-if="i" class="sep" aria-hidden="true">/</span>
      <RouterLink v-if="c.to" :to="c.to">{{ c.label }}</RouterLink>
      <span v-else class="cur" aria-current="page">{{ c.label }}</span>
    </template>
  </nav>
</template>
