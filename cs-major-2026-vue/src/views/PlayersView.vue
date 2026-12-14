<script setup>
/* ============================================================
   选手雷达（/players）
   ------------------------------------------------------------
   四强 20 名选手的六维能力雷达与淘汰赛战绩总表。
   支持 ?q=molodoy 直达定位。
   ============================================================ */
import PageHeader from '../components/PageHeader.vue'
import PlayersPanel from '../components/PlayersPanel.vue'
</script>

<template>
  <section class="page">
    <PageHeader
      title="选手雷达"
      desc="按队伍筛选查看四强 20 名选手的六维能力雷达与淘汰赛汇总战绩，全部指标由赛事逐图记分板推导。"
    />
    <PlayersPanel />
  </section>
</template>
