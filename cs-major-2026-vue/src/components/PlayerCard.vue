<script setup>
import RadarChart from './RadarChart.vue'

const props = defineProps({
  player: { type: Object, required: true },
  highlighted: { type: Boolean, default: false },
  delay: { type: Number, default: 0 }
})

const grad = c => `linear-gradient(135deg,${c},color-mix(in srgb,${c} 55%,#000))`
</script>

<template>
  <div
    class="pcard"
    :class="{ hl: highlighted }"
    :data-pnick="player.nick.toLowerCase()"
    :data-team="player.team.id"
    :style="{ '--c': player.color, animationDelay: delay + 'ms' }"
  >
    <div class="pc-head">
      <div class="pc-ava" :style="{ background: grad(player.color) }">{{ player.nick.slice(0, 2) }}</div>
      <div>
        <div class="pc-nick">
          {{ player.nick }}
          <span class="pc-flag">{{ player.country }}</span>
          <span v-if="player.badge" class="pc-badge">{{ player.badge }}</span>
        </div>
        <div class="pc-role">{{ player.role }} · 淘汰赛 {{ player.maps }} 图</div>
      </div>
      <div class="pc-team"><b>{{ player.team.name }}</b>{{ player.team.cn }}</div>
    </div>

    <div class="radar-wrap">
      <RadarChart :items="player.radar" />
    </div>

    <div class="pc-stats">
      <div><b class="pc-rating-b">{{ player.rating.toFixed(2) }}</b><span>Rating 3.0</span></div>
      <div><b>{{ player.kills }}-{{ player.deaths }}</b><span>K-D</span></div>
      <div><b>{{ player.adr.toFixed(1) }}</b><span>ADR</span></div>
      <div><b>{{ player.kast.toFixed(1) }}%</b><span>KAST</span></div>
    </div>
  </div>
</template>
