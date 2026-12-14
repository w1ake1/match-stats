<script setup>
/* ============================================================
   开屏动画（源自 CSGO 官网「武库通行证上线」页的开屏）
   - 第一段「加载屏」：灰白背景 + CS logo + LOADING 进度条 + 进入按钮
   - 第二段「视频开屏」：点击进入后播放全屏视频，约 2.5s 后淡出进主页
   - 主页面内切子页不重播（sessionStorage 记忆）；每次从登录页进入主页面会清标记并重播
   ============================================================ */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import csLogo from '../assets/splash/cs_logo_white.svg'
import splashVideo from '../assets/splash/splash-video.mp4'
import splashPoster from '../assets/splash/splash-poster.jpg'

const SESSION_KEY = 'cs-major-2026-splash-done'

/* 开屏结束后的淡出时长：与 finish() 里的 setTimeout 保持一致 */
const FADE_OUT_MS = 1400

/* 是否展示开屏（默认展示，除非本次会话已播放过） */
const show = ref(false)
const phase = ref('loading')   // loading -> video -> done
const progress = ref(0)
const entered = ref(false)     // 是否已点过「进入」（防止重复触发视频）

let timer = null
let progressTimer = null
let leaveTimer = null

/* 模拟资源加载进度（原官网用 resLoader 预加载真实资源；
   这里资源已本地化，用平滑递增还原进度条动画） */
function startProgress() {
  progressTimer = setInterval(() => {
    if (progress.value < 100) {
      progress.value = Math.min(100, progress.value + Math.ceil(Math.random() * 14))
      if (progress.value >= 100) {
        clearInterval(progressTimer)
        progressTimer = null
      }
    }
  }, 220)
}

/** 点击「进入」→ 播放开屏视频，约 2.5s 后淡出并结束开屏 */
function enter() {
  if (entered.value) return
  entered.value = true
  phase.value = 'video'
  timer = setTimeout(finish, 2500)
}

/** 视频播放结束（或超时）→ 结束开屏 */
function onVideoEnded() {
  if (phase.value === 'video') finish()
}

/** 结束开屏：标记已播放，淡出整层 */
function finish() {
  if (timer) { clearTimeout(timer); timer = null }
  phase.value = 'done'
  try { sessionStorage.setItem(SESSION_KEY, '1') } catch (_) {}
  // 等淡出动画走完再真正卸载，避免闪现（时长需 ≥ 过渡 duration）
  leaveTimer = setTimeout(() => { show.value = false }, FADE_OUT_MS)
}

onMounted(() => {
  let played = false
  try { played = sessionStorage.getItem(SESSION_KEY) === '1' } catch (_) {}
  if (!played) {
    show.value = true
    startProgress()
  }
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  if (progressTimer) clearInterval(progressTimer)
  if (leaveTimer) clearTimeout(leaveTimer)
})
</script>

<template>
  <Transition name="splash">
    <div v-if="show" class="splash-root" :class="'phase-' + phase">
      <!-- 第一段：加载屏 -->
      <div v-if="phase === 'loading'" class="loading-box">
        <div class="src_logo">
          <img :src="csLogo" alt="CS logo">
        </div>
        <div class="loading">
          <p>LOADING</p>
          <div class="loading_bar">
            <span :style="{ width: progress + '%' }"></span>
          </div>
        </div>
        <a href="javascript:;" class="enter" @click="enter">
          <span>进入赛事系统</span>
        </a>
      </div>

      <!-- 第二段：全屏视频开屏 -->
      <div v-else-if="phase === 'video'" class="cs-enter">
        <video
          ref="videoRef"
          :src="splashVideo"
          :poster="splashPoster"
          autoplay
          muted
          playsinline
          preload="auto"
          @ended="onVideoEnded"
        ></video>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* ---------- 根层：覆盖全屏，置于一切之上 ---------- */
.splash-root {
  position: fixed;
  inset: 0;
  z-index: 100000;
}

/* ---------- 第一段：加载屏（还原官网灰白 + logo + 进度条 + 进入按钮） ---------- */
.loading-box {
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  background: #d9d9d9;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-box .src_logo {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -60%);
  width: min(320px, 60vw);
  opacity: 0.2;
  pointer-events: none;
}
.loading-box .src_logo img {
  width: 100%;
  display: block;
}

.loading-box .loading {
  position: absolute;
  left: 50%;
  bottom: 50%;
  transform: translateX(-50%);
  width: 210px;
  height: 31px;
  margin-bottom: -42px;
  font-weight: 700;
  color: #333;
  text-align: center;
}
.loading-box .loading p {
  width: 100%;
  height: 50px;
  line-height: 50px;
  color: #333;
  margin: 0;
  letter-spacing: 3px;
  font-size: 15px;
}
.loading-box .loading .loading_bar {
  width: 100%;
  height: 4px;
  background-color: #aeaeae;
}
.loading-box .loading .loading_bar span {
  width: 0%;
  height: 3px;
  display: block;
  background: #606060;
  transition: width 0.22s ease-out;
}

.loading-box .enter {
  position: absolute;
  left: 50%;
  bottom: 100px;
  transform: translateX(-50%);
  width: 200px;
  height: 50px;
  text-align: center;
  line-height: 32px;
  padding-bottom: 3px;
  font-weight: 700;
  color: #606060;
  font-size: 24px;
  border: 1px solid #eee;
  text-decoration: none;
  display: inline-block;
}
.loading-box .enter span {
  background-color: #fff;
  line-height: 48px;
  width: 100%;
  display: inline-block;
}
.loading-box .enter:hover {
  color: #000;
}

/* ---------- 第二段：全屏视频 ---------- */
.cs-enter {
  position: fixed;
  inset: 0;
  background-color: #000;
  display: flex;
}
.cs-enter video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ---------- 过渡：进入淡入，结束淡出 ----------
   淡出用较长时长 + 缓出曲线，让开屏缓缓隐去、主页面自然浮现。
   cubic-bezier(0.4, 0, 0.2, 1)：前段较快隐去、后段放缓收尾，
   视觉上「先退场、再安稳落在主页面上」，避免生硬的线性淡出。 */
.splash-enter-active { transition: opacity 0.5s ease; }
.splash-leave-active {
  transition: opacity 1.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.splash-enter-from, .splash-leave-to { opacity: 0; }

/* 淡出过程中给视频层一个极轻的推进，制造「镜头远离」的收束感。
   只作用于视频阶段，加载屏淡出保持纯透明度，避免多余动效。 */
.phase-done .cs-enter {
  transition: opacity 1.4s cubic-bezier(0.4, 0, 0.2, 1),
              transform 1.4s cubic-bezier(0.4, 0, 0.2, 1);
  transform: scale(1.04);
}
</style>
