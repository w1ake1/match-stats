<script setup>
import { computed } from 'vue'
import { MATCHES } from '../data/event'
import { MAP_STATS } from '../data/stats'
import { mapStats, teamById } from '../utils/players'

/** 逐图选手战绩（HLTV 逐图统计页） */
const props = defineProps({ matchId: { type: String, required: true } })

/* 兜底：后端数据缺队时给占位对象 */
const stub = id => ({ id, name: id, color: 'var(--accent2)' })

const match = computed(() => MATCHES.find(m => m.id === props.matchId) || { a: '', b: '', maps: [] })
const A = computed(() => teamById(match.value.a) || stub(match.value.a))
const B = computed(() => teamById(match.value.b) || stub(match.value.b))

const maps = computed(() => {
  const played = Object.keys(MAP_STATS[props.matchId] || {})
  return match.value.maps
    // 只渲染逐图数据齐全的地图：既要有该图的统计，也要两边队伍都有 5 行
    .filter(([map]) => {
      if (!played.includes(map)) return false
      const st = mapStats(props.matchId, map)
      const teams = [match.value.a, match.value.b]
      return st && teams.every(tid => Array.isArray(st[tid]) && st[tid].length)
    })
    .map(([map, winner, x, y, halves]) => {
      const st = mapStats(props.matchId, map)
      const aWon = winner === match.value.a
      const teams = [match.value.a, match.value.b]
      const allRows = teams.flatMap(tid => st[tid])
      const bestRating = Math.max(...allRows.map(r => r[5]))
      const bestKills = Math.max(...allRows.map(r => r[1]))

      const sides = teams.map(tid => ({
        team: teamById(tid) || stub(tid),
        rows: st[tid]
          .map(([nick, k, d, adr, kast, rating]) => ({
            nick, k, d, adr, kast, rating,
            best: rating === bestRating,
            topKills: k === bestKills
          }))
          .sort((p, q) => q.rating - p.rating)
      }))

      return {
        map,
        left: aWon ? x : y,
        right: aWon ? y : x,
        winner: (teamById(winner) || stub(winner)).name,
        rounds: st.rounds,
        half: halves || null,
        ot: x + y > 24,
        star: sides.flatMap(s => s.rows).find(r => r.best),
        sides
      }
    })
})
</script>

<template>
  <div class="mapboard">
    <div v-for="m in maps" :key="m.map" class="mbx">
      <div class="mbx-h">
        <span class="mbx-map">{{ m.map }}</span>
        <span class="mbx-sc">
          <b :class="{ w: m.winner === A.name }">{{ m.left }}</b>
          <i>:</i>
          <b :class="{ w: m.winner === B.name }">{{ m.right }}</b>
        </span>
        <span class="mbx-meta">
          {{ m.rounds }} 回合
          <template v-if="m.half"> · 半场 {{ m.half[0] }}-{{ m.half[1] }}</template>
          <template v-if="m.ot"> · 加时</template>
        </span>
        <span v-if="m.star" class="mbx-star">本图最佳 {{ m.star.nick }} · {{ m.star.rating.toFixed(2) }}</span>
      </div>

      <div class="mbx-cols">
        <div
          v-for="s in m.sides"
          :key="s.team.id"
          class="mbx-tm"
          :style="{ '--c': s.team.color }"
        >
          <div class="mbx-th">
            <span class="pn">
              <i class="dot"></i>{{ s.team.name }}
            </span>
            <span>K-D</span>
            <span>ADR</span>
            <span>KAST</span>
            <span>Rating</span>
          </div>
          <div
            v-for="p in s.rows"
            :key="p.nick"
            class="mbx-tr"
            :class="{ best: p.best }"
          >
            <span class="pn" :title="p.nick">
              {{ p.nick }}
              <i v-if="p.topKills" class="crown">最多击杀</i>
            </span>
            <span>{{ p.k }}-{{ p.d }}</span>
            <span>{{ p.adr.toFixed(1) }}</span>
            <span>{{ p.kast.toFixed(1) }}%</span>
            <b>{{ p.rating.toFixed(2) }}</b>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
