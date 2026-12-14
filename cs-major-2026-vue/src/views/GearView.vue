<script setup>
/* ============================================================
   外设装备（/gear）
   ------------------------------------------------------------
   选手鼠标 / 键盘 / 耳机 / 显示器 / 鼠标垫与 eDPI。
   ============================================================ */
import PageHeader from '../components/PageHeader.vue'
import GearPanel from '../components/GearPanel.vue'
</script>

<template>
  <section class="page">
    <PageHeader
      title="外设装备"
      desc="四强选手的外设清单与 DPI / eDPI 手感设置。本页数据为演示数据，非选手真实配置。"
    />
    <GearPanel />
  </section>
</template>
