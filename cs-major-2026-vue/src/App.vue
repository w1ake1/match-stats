<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { state, applyTheme } from './store/app'
import { useRipple } from './composables/useRipple'

import TheHeader from './components/TheHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ToastHost from './components/ToastHost.vue'

/* 全局点击涟漪 */
useRipple()

/* 明暗主题同步到 <html data-theme>。
   规则：用户手动保存过偏好就始终用偏好；否则登录页(auth)深色、其他页面浅色。
   依赖 route.name 让首次加载、刷新、路由切换都重新解析；偏好本身只在
   toggleTheme（用户手动切换）时落盘，默认值不写入 localStorage，以免
   “从未选择”的状态被 immediate 执行瞬间抹掉。 */
const route = useRoute()
watch(
  () => [state.themePref, route.name],
  () => { document.documentElement.dataset.theme = applyTheme(route.name) },
  { immediate: true }
)

/* 配色风格同步到 <html data-palette>，与明暗正交、互不干扰。
   只改 CSS 变量，不动 DOM 结构，因此不影响既有布局。 */
watch(
  () => state.palette,
  p => { document.documentElement.dataset.palette = p },
  { immediate: true }
)
</script>

<template>
  <div class="bg-deco"></div>
  <div class="bg-grid"></div>

  <TheHeader />
  <RouterView />

  <AppFooter />
  <ToastHost />
</template>
