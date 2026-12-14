<script setup>
import { computed } from 'vue'
import { playerByNick, duelRows } from '../utils/players'

const props = defineProps({
  duel: { type: Object, required: true },
  matchId: { type: String, required: true },
  delay: { type: Number, default: 0 }
})

/* 后端数据未收录该选手时的占位，避免模板取不到 nick/color 而整块渲染失败 */
const stub = nick => ({ nick, color: '#2a7dc4', team: { name: '—' } })

const pa = computed(() => playerByNick(props.duel.a) || stub(props.duel.a))
const pb = computed(() => playerByNick(props.duel.b) || stub(props.duel.b))

/* 行数据取自 HLTV 该图真实战绩：击杀 / ADR / Rating 3.0 */
const rows = computed(() => duelRows(props.matchId, props.duel.map, props.duel.a, props.duel.b).map(([label, x, y]) => {
  const total = x + y || 1
  const ap = x / total * 100
  const big = label === 'Rating' || label === 'K/D'
  return {
    label,
    ap: ap.toFixed(0),
    bp: (100 - ap).toFixed(0),
    xt: big ? (x > 10 ? (x / 100).toFixed(2) : x) : x,
    yt: big ? (y > 10 ? (y / 100).toFixed(2) : y) : y
  }
}))

const grad = c => `linear-gradient(135deg,${c},color-mix(in srgb,${c} 55%,#000))`
</script>

<template>
  <div class="duel" :style="{ animationDelay: delay + 'ms' }">
    <div class="dh">
      <span class="tag">{{ duel.tag }}</span>
      <span class="mp">对位地图 · {{ duel.map }}</span>
    </div>

    <div class="dvs">
      <div class="dside">
        <div class="da" :style="{ background: grad(pa.color) }">{{ pa.nick.slice(0, 2) }}</div>
        <div><b>{{ pa.nick }}</b><span>{{ pa.team.name }}</span></div>
      </div>

      <div class="dbars">
        <div v-for="r in rows" :key="r.label" class="dbar">
          <span class="dv a">{{ r.xt }}</span>
          <div class="dtrack">
            <i class="l" :style="{ width: r.ap + '%' }"></i>
            <i class="r" :style="{ width: r.bp + '%' }"></i>
          </div>
          <span class="dv b">{{ r.yt }}</span>
          <small class="dlbl">{{ r.label }}</small>
        </div>
      </div>

      <div class="dside r">
        <div class="da" :style="{ background: grad(pb.color) }">{{ pb.nick.slice(0, 2) }}</div>
        <div><b>{{ pb.nick }}</b><span>{{ pb.team.name }}</span></div>
      </div>
    </div>
  </div>
</template>
