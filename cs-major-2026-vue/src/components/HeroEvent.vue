<script setup>
import { computed, ref } from 'vue'
import { EVENT, TEAMS } from '../data/event'
import { state, navigateTo, submitSearch, doSearch, toast, settle } from '../store/app'
import { scrollToEl } from '../utils/random'

import poster1 from '../assets/posters/poster1.webp'

/* 标题拆成两段，突出 “Major” 渐变字 */
const nameParts = computed(() => {
  const i = EVENT.name.indexOf('Major')
  return i < 0
    ? { before: EVENT.name, after: '' }
    : { before: EVENT.name.slice(0, i), after: EVENT.name.slice(i + 5) }
})

const META = computed(() => [
  ['举办地', EVENT.location],
  ['赛程', EVENT.date],
  ['奖金池', EVENT.prize],
  ['赛制', EVENT.format],
  ['冠军', EVENT.champion],
  ['观赛', EVENT.peak]
])

const QUICK_NICKS = [
  ['molodoy', '#22d3a5'],
  ['FalleN', '#4ea8de'],
  ['w0nderful', '#f5c518']
]

const shaking = ref(false)

function onSubmit() {
  if (!state.query.trim()) {
    shaking.value = false
    requestAnimationFrame(() => { shaking.value = true })
    setTimeout(() => { shaking.value = false }, 520)
    toast('请输入选手昵称或战队名')
    return
  }
  submitSearch()
}

async function onTeamChip(t) {
  await navigateTo('overview')
  await settle()
  scrollToEl(document.querySelector('#teamGrid'), 'start')
  toast('战队：' + t.name)
}

function onNickChip(nick) {
  state.query = nick
  doSearch(nick)
}
</script>

<template>
  <section class="hero">
    <div class="wrap">
      <!-- 顶部海报：CS2 游戏主题主视觉，底部渐变蒙层过渡到页面背景 -->
      <figure class="hero-poster">
        <img
          :src="poster1"
          alt="Counter-Strike 2 主视觉：两名特战队员剪影与 CS2 标识"
          fetchpriority="high"
        >
      </figure>

      <span class="kicker">
        <span class="tier">{{ EVENT.tier }}</span>2026 收官 Major · 12.13 落幕
      </span>

      <div class="event">
        <div>
          <h1>{{ nameParts.before }}<em>Major</em>{{ nameParts.after }}</h1>
          <div class="en">{{ EVENT.en }}</div>
        </div>
        <div class="meta">
          <div v-for="m in META" :key="m[0]">{{ m[0] }}<b>{{ m[1] }}</b></div>
        </div>
      </div>

      <form class="searchbar" :class="{ shake: shaking }" autocomplete="off" @submit.prevent="onSubmit">
        <div class="field">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" /></svg>
          <input v-model="state.query" placeholder="查询选手或战队，例如：molodoy / FURIA / w0nderful" maxlength="24">
        </div>
        <button class="btn-go sheen" type="submit" :class="{ loading: state.searching }">
          <span class="sp"></span>
          <svg class="ic-search" viewBox="0 0 24 24"><path d="M3 12h15M12 6l6 6-6 6" /></svg>
          <span class="go-txt">{{ state.searching ? '查询中' : '查询' }}</span>
        </button>
      </form>

      <div class="chips">
        <span>快捷入口</span>
        <button
          v-for="t in TEAMS"
          :key="t.id"
          class="chip sheen"
          @click="onTeamChip(t)"
        ><i :style="{ background: t.color }"></i>{{ t.name }}</button>
        <button
          v-for="n in QUICK_NICKS"
          :key="n[0]"
          class="chip sheen"
          @click="onNickChip(n[0])"
        ><i :style="{ background: n[1] }"></i>{{ n[0] }}</button>
      </div>
    </div>
  </section>
</template>
