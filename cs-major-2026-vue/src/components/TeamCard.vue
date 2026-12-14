<script setup>
import { computed } from 'vue'
import { PLAYERS } from '../utils/players'
import { logoOf } from '../data/logos'

const props = defineProps({
  team: { type: Object, required: true },
  delay: { type: Number, default: 0 }
})

const roster = computed(() => PLAYERS.filter(p => p.team.id === props.team.id))

const grad = c => `linear-gradient(135deg,${c},color-mix(in srgb,${c} 55%,#000))`
</script>

<template>
  <div class="team" :style="{ '--c': team.color, animationDelay: delay + 'ms' }">
    <div class="t-top">
      <img v-if="logoOf(team.id)" class="tlogo" :src="logoOf(team.id)" :alt="team.name + ' 队徽'">
      <span v-else class="tlogo tlogo-ph" :style="{ '--c': team.color }">{{ team.name.slice(0, 2) }}</span>
      <div class="t-name">
        <b>{{ team.name }}</b>
        <span>{{ team.cn }} · {{ team.region }}</span>
      </div>
      <div class="rk">
        <b>{{ team.place }}</b>
        <span>{{ team.seed }}</span>
      </div>
    </div>

    <div class="roster">
      <div
        v-for="p in roster"
        :key="p.nick"
        class="ravatar"
        :style="{ background: grad(team.color) }"
        :title="p.nick + ' · ' + p.role"
      >
        {{ p.nick.slice(0, 2) }}
        <small>{{ p.role.split(' ')[0] }}</small>
      </div>
    </div>

    <div class="t-tag">{{ team.tag }}</div>
    <div class="t-path" style="margin-top:11px">晋级之路：<b>{{ team.path }}</b></div>
  </div>
</template>
