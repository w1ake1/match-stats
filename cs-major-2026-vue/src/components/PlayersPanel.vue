<script setup>
import { computed } from 'vue'
import { TEAMS, METRIC_KEYS } from '../data/event'
import { playersOfTeam } from '../utils/players'
import { state, setPlayerFilter } from '../store/app'
import FiltersBar from './FiltersBar.vue'
import PlayerCard from './PlayerCard.vue'

const options = [
  { id: 'all', name: '全部队伍', color: 'var(--accent2)' },
  ...TEAMS.map(t => ({ id: t.id, name: t.name, color: t.color }))
]

const list = computed(() => playersOfTeam(state.playerFilter))
const isHl = nick => state.highlight.includes(nick.toLowerCase())

/* 淘汰赛战绩总表，按 Rating 3.0 排序（表头即 HLTV 选手页列名） */
const table = computed(() => [...list.value].sort((a, b) => b.rating - a.rating))

/* 六维口径说明 */
const METRIC_SRC = {
  impact: 'HLTV Rating 3.0',
  damage: 'HLTV ADR',
  entry: '真实 KPR + K/D',
  sniper: '位置加权',
  utility: '位置 + KAST',
  clutch: '位置 + Rating/K-D'
}
</script>

<template>
  <div class="panel">
    <div class="hint">
      名单、赛果、Rating 3.0 / ADR / KAST / 逐图战绩均取自赛事逐图记分板（淘汰赛阶段）；外设为演示数据
    </div>
    <div class="hint" style="margin-top:-8px">
      口径提醒：淘汰赛每人只有 4–6 张图的样本，会放大单场波动 —— molodoy 以 1.54 居首并当选赛事 MVP，
      huNter-（0.35）与 nafany（0.57）则被半决赛/季军赛的低迷拉低；此处不含瑞士轮，故与全赛事 Rating 不可直接比较
    </div>

    <FiltersBar
      :model-value="state.playerFilter"
      :options="options"
      @change="setPlayerFilter"
    />

    <div class="legend">
      <span class="legend-t">六维口径</span>
      <span v-for="[key, label] in METRIC_KEYS" :key="key" class="legend-i">
        <b>{{ label }}</b><i>{{ METRIC_SRC[key] }}</i>
      </span>
    </div>

    <div class="sec-title"><i></i>淘汰赛战绩总表<small>按 Rating 3.0 排序 · 含半决赛、季军赛与决赛</small></div>
    <div class="card">
      <div class="card-b" style="padding:0">
        <div class="ptable">
          <div class="pt-tr pt-th">
            <span class="pt-rk">#</span>
            <span class="pt-nm">选手</span>
            <span>战队</span>
            <span>图数</span>
            <span>K-D</span>
            <span>K/D</span>
            <span>ADR</span>
            <span>KAST</span>
            <span>Rating</span>
          </div>
          <div
            v-for="(p, i) in table"
            :key="p.nick"
            class="pt-tr"
            :style="{ '--c': p.color }"
          >
            <span class="pt-rk">{{ i + 1 }}</span>
            <span class="pt-nm">
              <i class="dot"></i>{{ p.nick }}
              <em v-if="p.badge" class="pt-badge">{{ p.badge }}</em>
            </span>
            <span>{{ p.team.name }}</span>
            <span>{{ p.maps }}</span>
            <span>{{ p.kills }}-{{ p.deaths }}</span>
            <span>{{ p.kd.toFixed(2) }}</span>
            <span>{{ p.adr.toFixed(1) }}</span>
            <span>{{ p.kast.toFixed(1) }}%</span>
            <b>{{ p.rating.toFixed(2) }}</b>
          </div>
        </div>
      </div>
    </div>

    <div class="sec-title"><i></i>选手雷达<small>六维：战局影响力 / 场伤 / 突破 / 狙击 / 道具 / 残局</small></div>
    <div class="pgrid">
      <PlayerCard
        v-for="(p, i) in list"
        :key="p.nick"
        :player="p"
        :highlighted="isHl(p.nick)"
        :delay="i * 40"
      />
      <div v-if="!list.length" class="empty-hint">该筛选下暂无选手</div>
    </div>
  </div>
</template>
