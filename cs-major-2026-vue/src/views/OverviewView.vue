<script setup>
/* ============================================================
   赛事概览（/）
   ------------------------------------------------------------
   赛事头条数据条、冠军板块、四强队伍、四分之一决赛 / 季军赛 / 半决赛 / 决赛对阵。
   ============================================================ */
import PageHeader from '../components/PageHeader.vue'
import ChampionPanel from '../components/ChampionPanel.vue'
import OverviewPanel from '../components/OverviewPanel.vue'
</script>

<template>
  <section class="page">
    <PageHeader
      title="赛事概览"
      desc="PGL 新加坡 Major 2026 完整赛果：四强队伍、八强到决赛的全部对阵，以及 Major 史上首场季军赛。赛果与名单取自 HLTV 与赛事官方记分板。"
    />

    <!-- 总冠军 · 专属夺冠宣传板块（冠军队由 data/event 动态决定） -->
    <ChampionPanel />

    <OverviewPanel />
  </section>
</template>
