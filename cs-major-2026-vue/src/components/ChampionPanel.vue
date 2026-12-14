<script setup>
/* ============================================================
   总冠军 · 专属夺冠宣传板块
   ------------------------------------------------------------
   - 不再硬绑定某一支战队：冠军由 TEAMS 中 place === '冠军' 的队决定，
     换一届赛事只改 data/event.js 即可，无需再动组件
   - 金色主题（复用全局 --gold 变量），与整站风格一致
   - 战队数据来自本地 data/event（后端在线时会被接口原位替换，
     因此数据始终与首页四强一致）
   - 视觉：流金标题 shimmer、奖杯光晕脉冲、纸屑海报渐显
   ============================================================ */
import { computed } from 'vue'
import { EVENT, TEAMS } from '../data/event'
import { navigateTo, settle } from '../store/app'
import { scrollToEl } from '../utils/random'

import poster6 from '../assets/posters/poster6.webp'
import poster5 from '../assets/posters/poster5.webp'

const champ = computed(() => TEAMS.find(t => t.place === '冠军') || TEAMS[0] || null)
const runnerUp = computed(() => TEAMS.find(t => t.place === '亚军') || null)
const champs = computed(() => TEAMS.filter(t => t.top4 === 1))

/* 决赛比分从冠军战队的晋级之路里解析，不写死 */
const finalScore = computed(() => {
  const m = /决赛\s*(\d)\D?(\d)/.exec((champ.value && champ.value.path) || '')
  return m ? `${m[1]} : ${m[2]}` : ''
})

async function goOverview() {
  await navigateTo('overview')
  await settle()
  const el = document.querySelector('#teamGrid')
  if (el) scrollToEl(el, 'start')
}
</script>

<template>
  <section class="fc-sec wrap" aria-label="总冠军宣传">
    <div class="fc-card sheen">
      <!-- 左侧文案区 -->
      <div class="fc-copy">
        <span class="fc-kicker">
          <svg viewBox="0 0 24 24" class="cup"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3a2 2 0 0 1-2 4M7 5H4a2 2 0 0 0 2 4"/></svg>
          {{ EVENT.name }} · 总冠军
        </span>

        <h2 class="fc-title">
          <span class="fc-cn">黑豹加冕</span>
          <span class="fc-en">{{ champ ? champ.name : '' }}</span>
        </h2>

        <p class="fc-slogan">
          新加坡室内体育馆的最后一夜属于巴西——追逐多年的队史首座 Major 奖杯，
          以一场 <b>{{ finalScore }}</b> 写进历史。
          从 2017 年至今的重建，FalleN 时隔十年再度捧杯、molodoy 一战成名，
          黑豹终于站上了最高处。
        </p>

        <!-- 荣誉数据区 -->
        <div class="fc-stats">
          <div class="fc-stat">
            <b>冠军</b>
            <span>决赛 {{ finalScore }}{{ runnerUp ? ' ' + runnerUp.name : '' }}</span>
          </div>
          <div class="fc-stat">
            <b>队史首冠</b>
            <span>Major 级别首座奖杯</span>
          </div>
          <div class="fc-stat">
            <b>molodoy</b>
            <span>赛事 MVP · 决赛 1.56 Rating</span>
          </div>
          <div class="fc-stat">
            <b>FalleN</b>
            <span>Major 三冠王 · 时隔 3808 天</span>
          </div>
        </div>

        <!-- 晋级之路 -->
        <p v-if="champ" class="fc-path">
          <b>晋级之路</b>{{ champ.path }}
        </p>

        <button class="fc-btn sheen" type="button" @click="goOverview">
          查看夺冠战队全数据
          <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>
      </div>

      <!-- 右侧视觉区：金色纸屑选手特写 -->
      <div class="fc-visual" aria-hidden="true">
        <img :src="poster6" alt="FURIA 夺冠瞬间" loading="lazy">
        <div class="fc-glow"></div>
        <div class="fc-badge">
          <svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3a2 2 0 0 1-2 4M7 5H4a2 2 0 0 0 2 4"/></svg>
          <span>CHAMPIONS</span>
        </div>
      </div>
    </div>

    <!-- 夺冠海报（正文图片）：全宽捧杯瞬间，金色描边与卡片同风格 -->
    <figure class="fc-photo" :style="{ '--poster-bg': 'url(' + poster5 + ')' }">
      <img :src="poster5" alt="FURIA 战队在新加坡室内体育馆捧起 Major 奖杯的瞬间" loading="lazy">
      <figcaption class="fc-photo-cap">CHAMPIONS · SINGAPORE INDOOR STADIUM</figcaption>
    </figure>

    <!-- 四强速览小条 -->
    <div v-if="champs.length" class="fc-strip">
      <span class="fc-strip-t">四强巡礼</span>
      <button
        v-for="t in champs"
        :key="t.id"
        class="fc-strip-item"
        type="button"
        :style="{ '--tc': t.color }"
        @click="goOverview"
      >
        <i :style="{ background: t.color }"></i>
        <b>{{ t.name }}</b>
        <span>{{ t.place }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.fc-sec{margin:8px 0 4px;animation:rise .6s ease both}

.fc-card{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:0;overflow:hidden;
  border-radius:14px;border:1px solid rgba(232,189,92,.35);
  background:linear-gradient(120deg,rgba(18,20,22,.92),rgba(24,18,8,.88) 55%,rgba(24,18,8,.82));
  box-shadow:0 24px 60px -24px rgba(232,189,92,.35),var(--shadow)}
:root[data-theme="light"] .fc-card{
  background:linear-gradient(120deg,rgba(249,246,255,.92),rgba(255,255,255,.9) 55%,rgba(255,255,255,.86));
  border-color:rgba(184,134,11,.4)}

/* 左侧文案 */
.fc-copy{padding:34px 36px 30px}
.fc-kicker{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:.5px;
  color:#e8bd5c;background:rgba(232,189,92,.12);border:1px solid rgba(232,189,92,.4);
  padding:7px 14px;border-radius:999px}
.fc-kicker .cup{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

.fc-title{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-top:16px;line-height:1.05}
.fc-cn{font-size:clamp(30px,4vw,44px);font-weight:900;letter-spacing:1px;
  background:linear-gradient(100deg,#f5e2ae,#e8bd5c 40%,#fff3cf 55%,#e8bd5c 70%,#c9993f);
  background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  animation:fcShimmer 3.2s linear infinite}
@keyframes fcShimmer{from{background-position:200% 0}to{background-position:-20% 0}}
.fc-en{font-size:clamp(15px,1.7vw,19px);font-weight:800;letter-spacing:5px;color:#e8bd5c;opacity:.9}

.fc-slogan{margin-top:14px;color:var(--muted);font-size:14.5px;max-width:52ch}
.fc-slogan b{color:#e8bd5c;font-weight:900}

.fc-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:20px}
.fc-stat{padding:12px 12px 10px;border-radius:10px;text-align:center;
  background:rgba(232,189,92,.08);border:1px solid rgba(232,189,92,.22);
  transition:transform .25s,box-shadow .25s,border-color .25s}
.fc-stat:hover{transform:translateY(-3px);border-color:rgba(232,189,92,.55);
  box-shadow:0 10px 26px -10px rgba(232,189,92,.45)}
.fc-stat b{display:block;font-size:19px;font-weight:900;color:#e8bd5c}
.fc-stat span{display:block;margin-top:3px;font-size:11.5px;color:var(--muted)}

.fc-path{margin-top:16px;font-size:12.5px;color:var(--muted)}
.fc-path b{display:inline-block;margin-right:10px;padding:2px 9px;border-radius:999px;font-size:11px;
  color:#e8bd5c;border:1px solid rgba(232,189,92,.4);background:rgba(232,189,92,.1)}

.fc-btn{margin-top:20px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;
  padding:12px 22px;border-radius:9px;border:1px solid rgba(232,189,92,.55);
  font-weight:800;font-size:14px;color:#1d1608;
  background:linear-gradient(120deg,#f0cf87,#e8bd5c 50%,#d9a640);
  box-shadow:0 10px 28px -10px rgba(232,189,92,.7);transition:transform .2s,box-shadow .2s}
.fc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 34px -10px rgba(232,189,92,.85)}
.fc-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}

/* 右侧视觉 */
.fc-visual{position:relative;min-height:300px;overflow:hidden}
.fc-visual img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  animation:fcFade 1.2s ease both}
@keyframes fcFade{from{opacity:0;transform:scale(1.05)}to{opacity:1;transform:scale(1)}}
/* 图片左缘与卡片底色的柔和过渡 */
.fc-visual::before{content:"";position:absolute;inset:0;z-index:1;
  background:linear-gradient(90deg,rgba(20,16,8,.85),transparent 34%,transparent 70%,rgba(20,16,8,.45))}
:root[data-theme="light"] .fc-visual::before{
  background:linear-gradient(90deg,rgba(249,246,255,.85),transparent 34%,transparent 70%,rgba(249,246,255,.4))}
/* 金色氛围光晕，脉冲动效 */
.fc-glow{position:absolute;inset:0;z-index:2;pointer-events:none;
  background:radial-gradient(60% 55% at 72% 40%,rgba(232,189,92,.32),transparent 70%);
  animation:fcPulse 2.8s ease-in-out infinite}
@keyframes fcPulse{0%,100%{opacity:.55}50%{opacity:1}}
.fc-badge{position:absolute;z-index:3;right:16px;bottom:16px;display:flex;align-items:center;gap:7px;
  padding:8px 14px;border-radius:999px;font-size:11px;font-weight:900;letter-spacing:2.5px;color:#1d1608;
  background:linear-gradient(120deg,#f0cf87,#e8bd5c 55%,#d9a640);
  box-shadow:0 8px 24px -6px rgba(232,189,92,.8)}
.fc-badge svg{width:15px;height:15px;stroke:#1d1608;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

/* 夺冠海报（正文 img，非背景）：与 fc-card 同款金描边/圆角/阴影
   ------------------------------------------------------------
   全屏/大屏修复：原来 width:100% + aspect-ratio:3/2 + object-fit:cover
   再叠加 max-height，会把盒高压成超宽扁盒，cover 把捧杯图下半截裁掉。
   现在高度由图片自身比例决定，contain 保证任意视口都完整显示；
   仅在视口偏矮时用 max-height 兜底，并保留兜底时的模糊同源填充。
   整卡限宽居中以缩小展示比例；图片 width:100% + height:auto 保持原始宽高比，不失真。 */
.fc-photo{position:relative;margin-top:12px;margin-inline:auto;max-width:720px;line-height:0;
  border-radius:14px;overflow:hidden;
  display:flex;align-items:center;justify-content:center;background:var(--panel-solid);
  border:1px solid rgba(232,189,92,.35);
  box-shadow:0 24px 60px -24px rgba(232,189,92,.35),var(--shadow)}
.fc-photo::before{content:"";position:absolute;inset:-12%;z-index:0;
  background-image:var(--poster-bg,none);background-size:cover;background-position:center;
  filter:blur(30px) saturate(.75) brightness(.55);opacity:.7;pointer-events:none}
.fc-photo img{position:relative;z-index:1;display:block;width:100%;height:auto;aspect-ratio:auto;
  max-width:100%;max-height:min(82vh,820px);object-fit:contain;object-position:center}
.fc-photo-cap{position:absolute;z-index:2;left:16px;bottom:16px;line-height:1.4;padding:8px 14px;border-radius:999px;
  font-size:11px;font-weight:900;letter-spacing:2.5px;color:#1d1608;
  background:linear-gradient(120deg,#f0cf87,#e8bd5c 55%,#d9a640);
  box-shadow:0 8px 24px -6px rgba(232,189,92,.8)}

/* 四强速览条 */
.fc-strip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}
.fc-strip-t{font-size:12px;font-weight:800;letter-spacing:1px;color:var(--muted2)}
.fc-strip-item{display:inline-flex;align-items:center;gap:8px;cursor:pointer;
  padding:8px 14px;border-radius:999px;border:1px solid var(--border);background:var(--panel);
  font-size:13px;transition:transform .2s,border-color .2s}
.fc-strip-item:hover{transform:translateY(-2px);border-color:var(--tc)}
.fc-strip-item i{width:9px;height:9px;border-radius:50%;box-shadow:0 0 10px var(--tc)}
.fc-strip-item b{font-weight:800}
.fc-strip-item span{color:var(--muted);font-size:12px}

/* 完美电竞视觉重构：保留冠军金色，但统一为紧凑、直角的数据头条 */
.fc-sec{margin:0 0 4px}
.fc-card{border-radius:3px;border-color:rgba(232,189,92,.28);
  background:linear-gradient(110deg,#151718 0%,#1d1c18 68%,#242014 100%);
  box-shadow:none}
:root[data-theme="light"] .fc-card{background:linear-gradient(110deg,#fff,#faf6ea);border-color:rgba(184,134,11,.3)}
.fc-copy{padding:26px 28px 24px}
.fc-kicker{padding:5px 10px;border-radius:2px;font-size:11px}
.fc-title{margin-top:13px}
.fc-cn{font-size:clamp(28px,3.4vw,40px)}
.fc-en{font-size:15px;letter-spacing:4px}
.fc-slogan{margin-top:12px;font-size:13px}
.fc-stats{gap:1px;margin-top:17px;padding:1px;background:rgba(232,189,92,.16)}
.fc-stat{padding:10px 8px;border:0;border-radius:0;background:rgba(21,23,24,.9)}
:root[data-theme="light"] .fc-stat{background:rgba(255,255,255,.92)}
.fc-stat:hover{transform:none;box-shadow:none;background:rgba(35,33,25,.95)}
.fc-stat b{font-size:17px}
.fc-stat span{font-size:10px}
.fc-path{font-size:11px}
.fc-path b{border-radius:2px}
.fc-btn{margin-top:16px;padding:10px 18px;border-radius:2px;font-size:12px;
  background:#e8bd5c;box-shadow:none;clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))}
.fc-btn:hover{transform:none;box-shadow:none;filter:brightness(1.08)}
.fc-visual{min-height:280px}
.fc-badge,.fc-photo-cap{border-radius:2px;background:#e8bd5c;box-shadow:none;font-size:10px}
.fc-photo{margin-top:10px;border-radius:3px;box-shadow:none}
/* 不再用固定 340px 上限裁图：高度交给 82vh/820px 兜底，完整显示优先 */
.fc-strip{gap:1px;margin-top:10px;padding:1px;background:var(--border)}
.fc-strip-t{padding:0 12px;background:var(--panel);align-self:stretch;display:flex;align-items:center}
.fc-strip-item{flex:1;justify-content:center;padding:8px 12px;border:0;border-radius:2px;background:var(--panel);font-size:12px}
.fc-strip-item:hover{transform:none;background:var(--panel-solid)}
.fc-strip-item i{border-radius:0;box-shadow:none;transform:skewX(-12deg)}

/* 响应式 */
@media (max-width:880px){
  .fc-card{grid-template-columns:1fr}
  .fc-visual{min-height:220px;order:-1}
  .fc-visual::before{background:linear-gradient(180deg,rgba(20,16,8,.5),transparent 40%,rgba(20,16,8,.75))}
  :root[data-theme="light"] .fc-visual::before{
    background:linear-gradient(180deg,rgba(249,246,255,.5),transparent 40%,rgba(249,246,255,.75))}
  .fc-stats{grid-template-columns:repeat(2,1fr)}
  .fc-copy{padding:26px 22px}
}
</style>
