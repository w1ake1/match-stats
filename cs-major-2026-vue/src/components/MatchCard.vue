<script setup>
import { computed } from 'vue'
import { EVENT } from '../data/event'
import { teamById } from '../utils/players'
import { logoOf, GF_POSTER } from '../data/logos'

const props = defineProps({
  match: { type: Object, required: true },
  delay: { type: Number, default: 0 }
})

/* 兜底：后端数据缺队时给占位对象，避免模板取不到 name/place 报错 */
const stub = id => ({ id, name: id, cn: '', place: '', color: 'var(--accent2)' })

const A = computed(() => teamById(props.match.a) || stub(props.match.a))
const B = computed(() => teamById(props.match.b) || stub(props.match.b))
const isFinal = computed(() => props.match.bo === 'BO5')

const rows = computed(() => props.match.maps.map(([map, winner, x, y, halves]) => {
  const aWon = winner === props.match.a
  const winScore = aWon ? x : y
  return {
    map, aWon,
    left: aWon ? x : y,
    right: aWon ? y : x,
    // 第 5 项为该图上半场比分 [A 分, B 分]，四分之一决赛未采集，留空则不显示
    half: halves ? `${halves[0]} - ${halves[1]}` : '',
    ot: winScore > 13 ? (winScore > 24 ? '4OT' : 'OT') : ''
  }
}))
</script>

<template>
  <div class="match" :class="{ final: isFinal }" :style="{ animationDelay: delay + 'ms' }">
    <figure v-if="isFinal" class="m-poster">
      <img :src="GF_POSTER" :alt="A.name + ' vs ' + B.name + ' · ' + EVENT.name + ' 总决赛'" loading="lazy">
    </figure>

    <div class="m-head">
      <div class="side">
        <img v-if="logoOf(A.id)" class="lg" :style="{ '--c': A.color }" :src="logoOf(A.id)" :alt="A.name + ' 队徽'">
        <span v-else class="lg-ph" :style="{ '--c': A.color }">{{ A.name.slice(0, 2) }}</span>
        <div><b>{{ A.name }}</b><span>{{ A.cn }} · {{ A.place }}</span></div>
      </div>

      <div class="score"><em>{{ match.score[0] }}</em> : {{ match.score[1] }}</div>

      <div class="side r">
        <img v-if="logoOf(B.id)" class="lg" :style="{ '--c': B.color }" :src="logoOf(B.id)" :alt="B.name + ' 队徽'">
        <span v-else class="lg-ph" :style="{ '--c': B.color }">{{ B.name.slice(0, 2) }}</span>
        <div><b>{{ B.name }}</b><span>{{ B.cn }} · {{ B.place }}</span></div>
      </div>
    </div>

    <div class="m-maps">
      <div v-for="r in rows" :key="r.map" class="mrow" :class="{ win: r.aWon }">
        <span class="mapl" :class="r.aWon ? 'mw' : 'ml'">{{ A.name }} {{ r.left }}</span>
        <span class="mid">
          <span>{{ r.map }}</span>
          <em v-if="r.ot" class="ot-tag">{{ r.ot }}</em>
          <em v-if="r.half" class="mhalf">半场 {{ r.half }}</em>
        </span>
        <span style="text-align:right" :class="r.aWon ? 'ml' : 'mw'">{{ B.name }} {{ r.right }}</span>
      </div>

      <div class="mvp-line">
        <span class="tag">{{ match.tag }}</span><b>{{ match.head }}</b>
        <span style="margin-left:auto">{{ match.round }} · {{ match.bo }} · {{ match.date }}</span>
      </div>
      <div class="m-facts">{{ match.facts }}</div>
    </div>
  </div>
</template>
