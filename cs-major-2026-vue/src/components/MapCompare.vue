<script setup>
import { computed } from 'vue'
import { MAP_POOL } from '../data/event'
import { mulberry32, hashStr } from '../utils/random'

/** 地图胜率对比（演示数据，按比赛 id 确定性生成） */
const props = defineProps({
  matchId: { type: String, required: true },
  a: { type: Object, required: true },
  b: { type: Object, required: true }
})

const rows = computed(() => {
  const rr = mulberry32(hashStr(props.matchId + '|map'))
  return MAP_POOL.map(map => {
    const wa = 38 + Math.floor(rr() * 40)
    return { map, wa, wb: 100 - wa }
  })
})
</script>

<template>
  <div class="mmap-grid">
    <div
      v-for="r in rows"
      :key="r.map"
      class="mmap"
      :style="{ '--a': a.color, '--b': b.color }"
    >
      <span class="pc a">{{ a.name }} {{ r.wa }}%</span>
      <div class="bar">
        <i :style="{ width: r.wa + '%', background: a.color }"></i>
        <i :style="{ width: r.wb + '%', background: b.color }"></i>
      </div>
      <span class="pc b">{{ r.wb }}% {{ b.name }}</span>
      <div class="nm" style="grid-column:1/4;margin-top:2px;color:var(--muted2);font-size:11px">{{ r.map }}</div>
    </div>
  </div>
</template>
