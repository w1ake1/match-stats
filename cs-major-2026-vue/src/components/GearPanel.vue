<script setup>
import { computed } from 'vue'
import { TEAMS } from '../data/event'
import { playersOfTeam } from '../utils/players'
import { state, setGearFilter } from '../store/app'
import FiltersBar from './FiltersBar.vue'

const options = [
  { id: 'all', name: '全部队伍', color: 'var(--accent2)' },
  ...TEAMS.map(t => ({ id: t.id, name: t.name, color: t.color }))
]

const list = computed(() => playersOfTeam(state.gearFilter))

const grad = c => `linear-gradient(135deg,${c},color-mix(in srgb,${c} 55%,#000))`
</script>

<template>
  <div class="panel">
    <div class="hint">外设为演示数据（按选手角色随机生成），非选手真实配置</div>

    <FiltersBar
      :model-value="state.gearFilter"
      :options="options"
      @change="setGearFilter"
    />

    <div class="card">
      <div class="card-b gear-wrap">
        <table class="gear">
          <thead>
            <tr>
              <th>选手</th><th>战队</th><th>鼠标</th><th>键盘</th>
              <th>耳机</th><th>显示器</th><th>鼠标垫</th><th>eDPI</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in list" :key="p.nick">
              <td>
                <span class="g-player">
                  <i :style="{ background: grad(p.color) }">{{ p.nick.slice(0, 2) }}</i>{{ p.nick }}
                </span>
              </td>
              <td><span class="g-team">{{ p.team.name }}</span></td>
              <td>{{ p.gear.mouse }}</td>
              <td>{{ p.gear.keyboard }}</td>
              <td>{{ p.gear.headset }}</td>
              <td>{{ p.gear.monitor }}</td>
              <td>{{ p.gear.pad }}</td>
              <td>
                <span class="edpi">{{ p.edpi }}</span> <span class="g-team">({{ p.dpi }} × {{ p.sens }})</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
