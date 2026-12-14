<script setup>
/* ============================================================
   子页面统一标题区
   ------------------------------------------------------------
   四个子页面共用同一套标题/描述排版，保证切换时不产生割裂感。
   ============================================================ */
defineProps({
  title: { type: String, required: true },
  desc: { type: String, default: '' }
})
</script>

<template>
  <header class="page-head">
    <h1>{{ title }}</h1>
    <p v-if="desc">{{ desc }}</p>
    <slot />
  </header>
</template>
