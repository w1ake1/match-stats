<script setup>
import { computed } from 'vue'
import { MATCHES, MAP_POOL } from '../data/event'
import { teamById } from '../utils/players'
import { state, setDraftMatch } from '../store/app'
import FiltersBar from './FiltersBar.vue'
import MapCompare from './MapCompare.vue'
import DuelCard from './DuelCard.vue'
import MapBoard from './MapBoard.vue'

/* 比赛选择器（队伍名缺失时退回 id，避免因后端数据不全导致渲染中断） */
const pickOptions = computed(() => MATCHES.map(m => ({
  id: m.id,
  name: `${m.round}：${teamById(m.a)?.name || m.a} vs ${teamById(m.b)?.name || m.b}`
})))

const match = computed(() => MATCHES.find(x => x.id === state.draftMatchId) || MATCHES[0])
/* 兜底：后端数据缺队时给一个占位对象，模板只取 name/color */
const stub = id => ({ id, name: id, color: 'var(--accent2)' })
const A = computed(() => teamById(match.value.a) || stub(match.value.a))
const B = computed(() => teamById(match.value.b) || stub(match.value.b))

/* 选图流程 */
const vetoSteps = computed(() => match.value.veto.map(([tid, act, map], i) => {
  if (!tid) {
    return {
      no: i + 1, team: '决胜图', color: 'var(--accent2)',
      actLabel: '剩余', actClass: 'pick', map, delay: i * 50
    }
  }
  const t = teamById(tid)
  return {
    no: i + 1, team: t ? t.name : tid, color: t ? t.color : 'var(--accent2)',
    actLabel: act === 'ban' ? '禁用' : '选图', actClass: act, map, delay: i * 50
  }
}))

const usedMaps = computed(() => new Set(match.value.veto.filter(v => v[2]).map(v => v[2])))
</script>

<template>
  <div class="panel">
    <div class="hint">选图流程、逐图选手战绩与关键对位均取自 HLTV 逐图统计页；地图胜率对比为演示数据</div>

    <FiltersBar
      :model-value="state.draftMatchId"
      :options="pickOptions"
      :dots="false"
      @change="setDraftMatch"
    />

    <div class="grid2" style="align-items:start">
      <div class="card">
        <div class="card-t">
          <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          选图流程 (Veto)<small>{{ match.round }} · {{ match.bo }}</small>
        </div>
        <div class="card-b">
          <div class="veto">
            <div
              v-for="s in vetoSteps"
              :key="s.no"
              class="vstep"
              :style="{ '--c': s.color, animationDelay: s.delay + 'ms' }"
            >
              <span class="no">{{ s.no }}</span>
              <span class="tm">{{ s.team }}</span>
              <span class="act" :class="s.actClass">{{ s.actLabel }}</span>
              <span class="mp">{{ s.map }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-t">
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></svg>
          地图池<small>本场使用</small>
        </div>
        <div class="card-b">
          <div class="mapchip">
            <span
              v-for="map in MAP_POOL"
              :key="map"
              :class="{ used: usedMaps.has(map) }"
            >{{ map }}</span>
          </div>

          <div class="sec-title" style="margin:20px 0 12px"><i></i>地图胜率对比<small></small></div>
          <MapCompare :match-id="match.id" :a="A" :b="B" />
        </div>
      </div>
    </div>

    <div class="sec-title"><i></i>逐图选手战绩<small>HLTV Rating 3.0 · 按 Rating 排序</small></div>
    <MapBoard :match-id="match.id" />

    <div class="sec-title"><i></i>关键对位<small>头对头数据取该图真实战绩（击杀 / ADR / Rating）</small></div>
    <div>
      <DuelCard
        v-for="(d, i) in match.duels"
        :key="d.tag"
        :duel="d"
        :match-id="match.id"
        :delay="i * 70"
      />
    </div>
  </div>
</template>
