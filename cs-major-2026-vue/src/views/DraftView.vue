<script setup>
/* ============================================================
   选图对位（/draft）
   ------------------------------------------------------------
   选图 Veto 流程、逐图选手战绩与关键对位。
   涉及 BP 订阅，游客会被路由守卫拦截（见 router/index.js）。
   ============================================================ */
import PageHeader from '../components/PageHeader.vue'
import DraftPanel from '../components/DraftPanel.vue'
</script>

<template>
  <section class="page">
    <PageHeader
      title="选图对位"
      desc="逐场比赛的 Ban/Pick 流程、地图池使用情况、逐图选手战绩与关键对位，数据取自赛事逐图记分板与官方 veto 序列。"
    />
    <DraftPanel />
  </section>
</template>
