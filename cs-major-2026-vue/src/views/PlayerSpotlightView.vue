<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SPOTLIGHT_PLAYERS } from '../data/playerSpotlight'

const route = useRoute()
const router = useRouter()

const player = computed(() => {
  const id = String(route.params.player || '').toLowerCase()
  return SPOTLIGHT_PLAYERS.find(item => item.id === id) || SPOTLIGHT_PLAYERS[0]
})

const playerIndex = computed(() => SPOTLIGHT_PLAYERS.findIndex(item => item.id === player.value.id))

watch(
  () => route.params.player,
  id => {
    const normalized = String(id || '').toLowerCase()
    if (!SPOTLIGHT_PLAYERS.some(item => item.id === normalized)) {
      // 补齐默认选手时保留 query，否则从查询带 ?q= 进来会把参数丢掉
      router.replace({ name: 'stars', params: { player: 'niko' }, query: route.query })
    }
  },
  { immediate: true }
)

/* 页面标题由 router.afterEach 统一写入（会随选手切换更新），此处不再重复写，
   避免两个地方互相覆盖。 */
</script>

<template>
  <section class="player-spotlight" :aria-label="`${player.name} 选手详情`">
    <nav class="player-switcher" aria-label="切换明星选手">
      <RouterLink
        v-for="(item, index) in SPOTLIGHT_PLAYERS"
        :key="item.id"
        class="player-tab"
        :class="{ active: player.id === item.id }"
        :to="{ name: 'stars', params: { player: item.id } }"
        :aria-current="player.id === item.id ? 'page' : undefined"
      >
        <img :src="item.main" alt="" loading="lazy" />
        <span class="tab-copy">
          <small>0{{ index + 1 }}</small>
          <b>{{ item.name }}</b>
        </span>
      </RouterLink>
    </nav>

    <article class="player-hero" :key="player.id">
      <img class="player-background" :src="player.background" alt="" fetchpriority="high" />

      <div class="player-copy">
        <p class="player-kicker">PLAYER PROFILE <span>0{{ playerIndex + 1 }} / 04</span></p>
        <h1>{{ player.name }}</h1>
        <p class="player-label">明星选手</p>

        <div class="career-grid">
          <section class="career-item" aria-label="生涯荣誉">
            <span class="career-label">生涯荣誉</span>
            <div v-if="player.honors.length" class="career-value honors">
              <strong v-for="honor in player.honors" :key="honor">{{ honor }}</strong>
            </div>
            <strong v-else class="career-value">—</strong>
            <small v-if="!player.honors.length">素材未提供</small>
          </section>

          <section class="career-item" aria-label="生涯 Rating">
            <span class="career-label">生涯 RATING</span>
            <strong class="career-value rating">
              {{ player.careerRating === null ? '—' : player.careerRating.toFixed(2) }}
            </strong>
            <small v-if="player.careerRating === null">素材未提供</small>
          </section>
        </div>
      </div>

      <figure class="player-main">
        <div class="main-frame">
          <img :src="player.main" :alt="`${player.name} 主展示图`" fetchpriority="high" />
        </div>
        <figcaption><span>MAIN VISUAL</span><b>{{ player.name }}</b></figcaption>
      </figure>

      <h2 class="hero-verse">
        <span class="verse-rule" aria-hidden="true"></span>
        <span class="verse-text">{{ player.verse }}</span>
      </h2>
    </article>

    <footer class="asset-strip">
      <div class="asset-pair" aria-label="当前选手图片配置">
        <span><b>背景图</b>{{ player.backgroundAsset }}</span>
        <span><b>主展示图</b>{{ player.mainAsset }}</span>
      </div>
      <p>仅展示所给名称与素材；「—」表示素材中未提供对应生涯数据。</p>
    </footer>
  </section>
</template>

<style scoped>
/* dev-expert · anti-slop: P5 H5 E5 S5 R5 V4
   宏观结构：Display-Heavy 选手海报 + Catalogue 编号切换。 */
.player-spotlight {
  --ps-white: #fff;
  --ps-muted: rgba(255, 255, 255, .72);
  --ps-faint: rgba(255, 255, 255, .52);
  --ps-line: rgba(255, 255, 255, .2);
  --ps-frame: rgba(5, 8, 12, .52);
  --ps-shade: linear-gradient(90deg, rgba(4, 8, 12, .94) 0%, rgba(4, 8, 12, .79) 39%, rgba(4, 8, 12, .34) 72%, rgba(4, 8, 12, .58) 100%), linear-gradient(0deg, rgba(4, 8, 12, .72), transparent 48%);
  --ps-name-shadow: 0 8px 36px rgba(0, 0, 0, .4);
  --ps-font-display: "Arial Black", "Noto Sans SC", sans-serif;
  color: var(--ps-white);
}

.player-switcher {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.player-tab {
  min-width: 0;
  min-height: 76px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 9px 14px;
  color: var(--text);
  background: var(--panel-solid);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: inset 0 -3px transparent;
  transition: border-color .18s ease-out, box-shadow .18s ease-out, transform .18s ease-out;
}

.player-tab:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.player-tab:focus-visible {
  outline: 3px solid var(--accent2);
  outline-offset: 3px;
}

.player-tab.active {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 14%, var(--panel-solid));
  box-shadow: inset 0 -3px var(--accent);
}

.player-tab img {
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  object-fit: cover;
  object-position: center 24%;
  border-radius: 5px;
  background: var(--bg2);
}

.tab-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.tab-copy small {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: .16em;
}

.tab-copy b {
  overflow: hidden;
  font-family: var(--ps-font-display);
  font-size: 19px;
  letter-spacing: -.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.player-hero {
  position: relative;
  isolation: isolate;
  min-height: 620px;
  display: grid;
  /* 左列放文案，右列留给右上角的主图；主图下方空出的区域即背景露出区 */
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: 30px;
  align-items: stretch;
  overflow: hidden;
  background: var(--ps-frame);
  border: 1px solid var(--ps-line);
  border-radius: 18px;
  box-shadow: var(--shadow);
}

.player-hero::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: var(--ps-shade);
}

.player-background {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.player-copy {
  position: relative;
  z-index: 2;
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 58px 24px 58px 52px;
}

.player-kicker {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--ps-muted);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .24em;
}

.player-kicker::before {
  content: "";
  width: 32px;
  height: 3px;
  background: var(--accent2);
}

.player-kicker span {
  color: var(--accent2);
  letter-spacing: .1em;
}

.player-copy h1 {
  margin: 25px 0 8px;
  color: var(--ps-white);
  font-family: var(--ps-font-display);
  font-size: clamp(64px, 7vw, 120px);
  font-style: normal;
  font-weight: 900;
  letter-spacing: -.065em;
  line-height: .9;
  text-shadow: var(--ps-name-shadow);
  overflow-wrap: anywhere;
}

.player-label {
  color: var(--ps-muted);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: .48em;
}

.career-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 54px;
}

.career-item {
  min-width: 0;
  min-height: 132px;
  display: flex;
  flex-direction: column;
  padding: 17px 18px;
  background: var(--ps-frame);
  border-top: 2px solid var(--accent2);
  backdrop-filter: blur(8px);
}

.career-label {
  color: var(--ps-muted);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .12em;
}

.career-value {
  margin-top: 12px;
  color: var(--ps-white);
  font-size: 30px;
  line-height: 1.15;
}

.career-value.honors {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 17px;
}

.career-value.rating {
  font-family: var(--ps-font-display);
  font-size: 38px;
}

.career-item small {
  margin-top: auto;
  padding-top: 8px;
  color: var(--ps-faint);
  font-size: 11px;
}

.player-main {
  position: relative;
  z-index: 2;
  grid-column: 2;
  grid-row: 1;
  align-self: start;
  justify-self: end;
  width: clamp(230px, 24vw, 320px);
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin: 26px 26px 0 0;
  overflow: hidden;
  background: var(--ps-frame);
  border: 1px solid var(--ps-line);
  border-radius: 12px;
  backdrop-filter: blur(6px);
}

.main-frame {
  min-height: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  /* 固定展示框高度：主图按自身比例缩放填入，既不裁切也不变形 */
  height: clamp(150px, 15vw, 205px);
}

.main-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.player-main figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 16px;
  border-top: 1px solid var(--ps-line);
}

.player-main figcaption span {
  color: var(--ps-muted);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .2em;
}

.player-main figcaption b {
  font-family: var(--ps-font-display);
  font-size: 16px;
}

/* 主图下方背景露出区的题字：竖排，随选手切换淡入 */
.hero-verse {
  position: absolute;
  right: 26px;
  bottom: 30px;
  z-index: 2;
  display: flex;
  align-items: stretch;
  gap: 14px;
  margin: 0;
  color: var(--ps-white);
  font-family: "STSong", "SimSun", "Noto Serif SC", serif;
  font-size: clamp(22px, 2.1vw, 32px);
  font-weight: 700;
  line-height: 1;
  text-shadow: 0 2px 16px rgba(0, 0, 0, .7);
  animation: verse-in .55s ease-out both;
}

.hero-verse .verse-text {
  writing-mode: vertical-rl;
  letter-spacing: .14em;
}

.verse-rule {
  width: 2px;
  background: linear-gradient(180deg, var(--accent2), rgba(255, 255, 255, .05));
}

@keyframes verse-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}

.asset-strip {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 4px 28px;
  color: var(--muted);
  font-size: 11px;
}

.asset-pair {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
}

.asset-pair span {
  display: flex;
  gap: 7px;
}

.asset-pair b {
  color: var(--text);
}

.asset-strip p {
  max-width: 420px;
  text-align: right;
}

@media (max-width: 960px) {
  .player-hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .player-copy {
    padding: 44px 36px 20px;
  }

  .player-copy h1 {
    font-size: clamp(64px, 13vw, 108px);
  }

  .career-grid {
    max-width: 560px;
    margin-top: 34px;
  }

  .player-main {
    min-height: 480px;
    margin: 18px 36px 36px;
  }

  .hero-verse {
    position: static;
    grid-column: 1;
    justify-self: start;
    margin: 0 36px 36px;
  }

  .hero-verse .verse-text {
    writing-mode: horizontal-tb;
  }
}

@media (max-width: 680px) {
  .player-switcher {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .player-tab {
    min-height: 66px;
    padding: 7px 10px;
  }

  .player-tab img {
    width: 44px;
    height: 44px;
    flex-basis: 44px;
  }

  .tab-copy b {
    font-size: 16px;
  }

  .player-hero {
    border-radius: 12px;
  }

  .player-copy {
    padding: 32px 20px 14px;
  }

  .player-copy h1 {
    margin-top: 20px;
    font-size: clamp(54px, 18vw, 88px);
  }

  .player-label {
    font-size: 13px;
  }

  .career-grid {
    gap: 8px;
    margin-top: 28px;
  }

  .career-item {
    min-height: 122px;
    padding: 14px 12px;
  }

  .career-value.honors {
    font-size: 14px;
  }

  .player-main {
    min-height: 330px;
    margin: 14px 20px 20px;
  }

  .hero-verse {
    margin: 0 20px 20px;
    font-size: clamp(19px, 5vw, 26px);
  }

  .main-frame img {
    max-height: 410px;
  }

  .asset-strip {
    flex-direction: column;
    gap: 10px;
  }

  .asset-pair {
    flex-direction: column;
    gap: 6px;
  }

  .asset-strip p {
    text-align: left;
  }
}

@media (max-width: 380px) {
  .player-tab {
    gap: 8px;
    padding-inline: 8px;
  }

  .player-tab img {
    width: 38px;
    height: 38px;
    flex-basis: 38px;
  }

  .tab-copy b {
    font-size: 14px;
  }

  .player-kicker {
    font-size: 9px;
  }

  .career-item {
    padding-inline: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .player-tab {
    transition: none;
  }

  .hero-verse {
    animation: none;
  }
}
</style>
