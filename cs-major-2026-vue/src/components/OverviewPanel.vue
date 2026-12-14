<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { STATS, TEAMS, MATCHES, QUARTERS } from '../data/event'
import TeamCard from './TeamCard.vue'
import MatchCard from './MatchCard.vue'

import poster2 from '../assets/posters/poster2.jpg'
import poster3 from '../assets/posters/poster3.webp'
import poster4 from '../assets/posters/poster4.webp'

const sf = MATCHES.filter(m => m.bo === 'BO3')
const finals = MATCHES.filter(m => m.bo === 'BO5')
/* 季军赛从 QUARTERS 里单列（新加坡站在八强之外多打了一场季军赛） */
const thirdPlace = QUARTERS.filter(m => m.round === '季军赛')
const quarters = QUARTERS.filter(m => m.round !== '季军赛')

/* 赛事视觉的三张海报，同时供正文与全屏查看复用 */
const posters = [
  { src: poster2, alt: 'PGL Major Singapore 2026 主视觉：新加坡室内体育馆夜景与 PGL 标识' },
  { src: poster3, alt: 'Singapore 2026 Major 奖杯海报' },
  { src: poster4, alt: 'PGL Major Singapore 2026 参赛队伍名单（Stage 1 / 2 / 3）' }
]

/* ---------- 全屏图片查看 ----------
   用 Teleport 挂到 body：正文容器带 animation/transform，
   若把 fixed 元素留在其中会被当成包含块，导致全屏尺寸与缩放异常。
   图片的 contain 约束详见 styles/themes.css 的 .lb-stage img。 */
const lbIndex = ref(-1)
function openLb(i) { lbIndex.value = i }
function closeLb() { lbIndex.value = -1 }
function step(d) {
  if (lbIndex.value < 0) return
  lbIndex.value = (lbIndex.value + d + posters.length) % posters.length
}
function onKey(e) {
  if (lbIndex.value < 0) return
  if (e.key === 'Escape') closeLb()
  else if (e.key === 'ArrowLeft') step(-1)
  else if (e.key === 'ArrowRight') step(1)
}
/* 全屏时锁住背景滚动，关闭后还原 */
watch(lbIndex, v => { document.body.style.overflow = v >= 0 ? 'hidden' : '' })
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="panel">
    <div class="grid4">
      <div
        v-for="(s, i) in STATS"
        :key="s[1]"
        class="statcard"
        :style="{ animationDelay: (i * 60) + 'ms' }"
      >
        <div class="sv">{{ s[0] }}</div>
        <div class="sl">{{ s[1] }}</div>
      </div>
    </div>

    <div class="sec-title"><i></i>赛事视觉<small>PGL Major Singapore 2026 主视觉 · 参赛阵容一览</small></div>
    <!-- 比赛海报（正文图片）：主视觉通栏 + 奖杯 / 参赛名单两栏，引出下方参赛队伍 -->
    <figure
      class="ov-poster main"
      role="button"
      tabindex="0"
      aria-label="全屏查看主视觉海报"
      :style="{ '--poster-bg': 'url(' + posters[0].src + ')' }"
      @click="openLb(0)"
      @keydown.enter="openLb(0)"
      @keydown.space.prevent="openLb(0)"
    >
      <img :src="posters[0].src" :alt="posters[0].alt" loading="lazy">
    </figure>
    <div class="grid2">
      <figure
        class="ov-poster"
        role="button"
        tabindex="0"
        aria-label="全屏查看奖杯海报"
        :style="{ '--poster-bg': 'url(' + posters[1].src + ')' }"
        @click="openLb(1)"
        @keydown.enter="openLb(1)"
        @keydown.space.prevent="openLb(1)"
      >
        <img :src="posters[1].src" :alt="posters[1].alt" loading="lazy">
      </figure>
      <figure
        class="ov-poster"
        role="button"
        tabindex="0"
        aria-label="全屏查看直邀名单海报"
        :style="{ '--poster-bg': 'url(' + posters[2].src + ')' }"
        @click="openLb(2)"
        @keydown.enter="openLb(2)"
        @keydown.space.prevent="openLb(2)"
      >
        <img :src="posters[2].src" :alt="posters[2].alt" loading="lazy">
      </figure>
    </div>

    <div class="sec-title"><i></i>四强队伍<small>半决赛四队 · 冠军 / 亚军 / 四强</small></div>
    <div id="teamGrid" class="grid4">
      <TeamCard v-for="(t, i) in TEAMS" :key="t.id" :team="t" :delay="i * 70" />
    </div>

    <div class="sec-title"><i></i>四分之一决赛<small>BO3 · 2026.12.10 – 12.11 · 八强单败</small></div>
    <div class="grid2">
      <MatchCard v-for="(m, i) in quarters" :key="m.id" :match="m" :delay="i * 90" />
    </div>

    <div class="sec-title"><i></i>季军赛<small>BO3 · 2026.12.13 · Major 史上首场季军赛</small></div>
    <div class="grid2">
      <MatchCard v-for="(m, i) in thirdPlace" :key="m.id" :match="m" :delay="i * 90" />
    </div>

    <div class="sec-title"><i></i>半决赛对阵<small>BO3 · 2026.12.12</small></div>
    <div class="grid2">
      <MatchCard v-for="(m, i) in sf" :key="m.id" :match="m" :delay="i * 90" />
    </div>

    <div class="sec-title"><i></i>总决赛<small>BO5 · 2026.12.13 · 新加坡室内体育馆</small></div>
    <div>
      <MatchCard v-for="(m, i) in finals" :key="m.id" :match="m" :delay="i * 90" />
    </div>

    <!-- 全屏查看：Teleport 到 body，图片以原始宽高比完整适配视口 -->
    <Teleport to="body">
      <div v-if="lbIndex >= 0" class="lightbox" @click.self="closeLb">
        <div class="lb-bar">
          <span class="lb-title">{{ posters[lbIndex].alt }}</span>
          <button class="lb-close" type="button" aria-label="关闭全屏" @click="closeLb">✕</button>
        </div>
        <div class="lb-stage" @click.self="closeLb">
          <button class="lb-nav prev" type="button" aria-label="上一张" @click="step(-1)">‹</button>
          <img :src="posters[lbIndex].src" :alt="posters[lbIndex].alt">
          <button class="lb-nav next" type="button" aria-label="下一张" @click="step(1)">›</button>
        </div>
        <div class="lb-foot">{{ lbIndex + 1 }} / {{ posters.length }} · ESC 关闭 · ← → 切换 · 点击空白处退出</div>
      </div>
    </Teleport>
  </div>
</template>
