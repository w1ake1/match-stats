<script setup>
/* ============================================================
   登录页动态背景
   移植自完美世界竞技平台首页首屏的 .video-full 实现：
   - 全屏 <video autoplay loop> + object-fit:cover，带 poster 兜底
   - 上方叠一层与源站一致的半透明遮罩（rgba(0,0,0,.55)），
     保证前景登录表单的文字对比度
   改造点：
   - 资源本地化（不再依赖外部 CDN），只保留体积小得多的 mp4
   - 原生 autoplay + muted + playsinline：自动播放必须由浏览器原生属性驱动，
     只靠 JS play() 在部分浏览器会被策略拦截，只剩静止封面
   - preload="auto"：autoplay 需要数据就绪，metadata 只载元数据容易卡住
   - 三重播放兜底：原生 autoplay → onMounted play() → canplay 重试；
     若仍被拦截，则等首次用户交互（点击/按键/触摸）后恢复播放
   - 系统开启「减少动态效果」时默认仍播放：项目所有者明确要求登录页背景
     保持动态。如需恢复「减少动态时暂停」，把 RESPECT_REDUCED_MOTION 改为 true
   - 页面切到后台时暂停播放，回到前台再恢复（省电，不影响观感）
   - pointer-events:none：整层背景不拦截表单点击/输入
   ============================================================ */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import heroMp4 from '../assets/login-bg/hero.mp4'
import heroPoster from '../assets/login-bg/hero-poster.jpg'

/* 是否尊重系统「减少动态效果」。
   通用可访问性实践会在该偏好下只显示封面，但本项目要求背景始终动态，
   因此默认 false。改为 true 即可恢复「减少动态时暂停」。 */
const RESPECT_REDUCED_MOTION = false

const videoEl = ref(null)
const reduceMotion = ref(
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
)
let motionQuery = null
let interactionArmed = false

function blockedByMotionPref() {
  return RESPECT_REDUCED_MOTION && reduceMotion.value
}

function play() {
  const v = videoEl.value
  if (!v || blockedByMotionPref()) return
  const p = v.play()
  if (p && typeof p.catch === 'function') {
    // 自动播放被浏览器策略拦截：等首次用户交互再播
    p.catch(() => armInteractionPlayback())
  }
}

/* 首次交互恢复播放：解决浏览器禁止自动播放导致的静止封面。
   监听 pointerdown/click/keydown/touchstart，命中一次即解绑。 */
function armInteractionPlayback() {
  if (interactionArmed) return
  interactionArmed = true
  const events = ['pointerdown', 'click', 'keydown', 'touchstart']
  const resume = () => {
    events.forEach(e => document.removeEventListener(e, resume))
    interactionArmed = false
    play()
  }
  events.forEach(e => document.addEventListener(e, resume, { passive: true }))
}

function onVisibility() {
  const v = videoEl.value
  if (!v) return
  if (document.hidden) {
    v.pause()
  } else {
    play()
  }
}

function onMotionChange(e) {
  reduceMotion.value = e.matches
  if (!RESPECT_REDUCED_MOTION) return
  const v = videoEl.value
  if (!v) return
  if (e.matches) {
    v.pause()
  } else {
    play()
  }
}

onMounted(() => {
  if (window.matchMedia) {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduceMotion.value = motionQuery.matches
    // 兼容旧版 Safari 的 addListener
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange)
    else motionQuery.addListener(onMotionChange)
  }
  document.addEventListener('visibilitychange', onVisibility)
  play()
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibility)
  if (motionQuery) {
    if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotionChange)
    else motionQuery.removeListener(onMotionChange)
  }
  if (videoEl.value) videoEl.value.pause()
})
</script>

<template>
  <div class="login-video-bg" aria-hidden="true">
    <video
      ref="videoEl"
      class="lvb-video"
      :poster="heroPoster"
      autoplay
      muted
      loop
      playsinline
      webkit-playsinline
      preload="auto"
      @canplay="play"
    >
      <source :src="heroMp4" type="video/mp4">
    </video>
    <div class="lvb-veil"></div>
  </div>
</template>

<style scoped>
/* 覆盖整个登录区块；不接收指针事件，绝不挡住表单交互 */
.login-video-bg{position:absolute;inset:0;overflow:hidden;z-index:0;pointer-events:none;
  background:#0b0d10}
/* 源站 .video-full 的核心：铺满 + cover；>1920 的宽屏仍保持 cover，
   作为背景比源站的 contain 更自然（不会留黑边） */
.lvb-video{width:100%;height:100%;object-fit:cover;object-position:center;display:block}
/* 源站遮罩：让前景文字在任意视频帧上都清晰可读 */
.lvb-veil{position:absolute;inset:0;background:rgba(0,0,0,.55)}
@media (max-width:640px){
  /* 小屏降低遮罩略提亮，避免视频细节丢失过多 */
  .lvb-veil{background:rgba(0,0,0,.5)}
}
</style>
