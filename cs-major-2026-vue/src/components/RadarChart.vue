<script setup>
import { computed } from 'vue'

/** 六维能力雷达图（纯 SVG，无第三方依赖） */
const props = defineProps({
  items: { type: Array, required: true } // [{ k: '火力', v: 78 }, ...]
})

const CX = 126
const CY = 128
const R = 88

const ang = i => -Math.PI / 2 + i * 2 * Math.PI / props.items.length
const pt = (i, v) => {
  const a = ang(i)
  const rr = R * v / 100
  return [CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]
}

const grids = computed(() => [0.25, 0.5, 0.75, 1].map(f =>
  props.items.map((_, i) => {
    const a = ang(i)
    return `${(CX + Math.cos(a) * R * f).toFixed(1)},${(CY + Math.sin(a) * R * f).toFixed(1)}`
  }).join(' ')
))

const axes = computed(() => props.items.map((_, i) => {
  const a = ang(i)
  return {
    x1: CX,
    y1: CY,
    x2: (CX + Math.cos(a) * R).toFixed(1),
    y2: (CY + Math.sin(a) * R).toFixed(1)
  }
}))

const shape = computed(() => props.items.map((it, i) => {
  const [x, y] = pt(i, it.v)
  return `${x.toFixed(1)},${y.toFixed(1)}`
}).join(' '))

const dots = computed(() => props.items.map((it, i) => {
  const [x, y] = pt(i, it.v)
  return { x: x.toFixed(1), y: y.toFixed(1) }
}))

const labels = computed(() => props.items.map((it, i) => {
  const a = ang(i)
  const dx = Math.cos(a)
  return {
    k: it.k,
    x: (CX + dx * (R + 20)).toFixed(1),
    y: (CY + Math.sin(a) * (R + 20) + 3).toFixed(1),
    anchor: dx > 0.3 ? 'start' : (dx < -0.3 ? 'end' : 'middle')
  }
}))
</script>

<template>
  <svg viewBox="0 0 252 262" class="radar">
    <polygon v-for="(g, i) in grids" :key="'g' + i" :points="g" class="radar-grid" />
    <line
      v-for="(a, i) in axes"
      :key="'a' + i"
      :x1="a.x1" :y1="a.y1" :x2="a.x2" :y2="a.y2"
      class="radar-axis"
    />
    <polygon :points="shape" class="radar-shape" />
    <circle v-for="(d, i) in dots" :key="'d' + i" :cx="d.x" :cy="d.y" r="3" class="radar-dot" />
    <text
      v-for="(l, i) in labels"
      :key="'l' + i"
      :x="l.x" :y="l.y"
      class="radar-lbl"
      :text-anchor="l.anchor"
    >{{ l.k }}</text>
  </svg>
</template>
