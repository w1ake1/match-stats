// 从已迁移的前端项目导入真实数据模块，导出种子 JSON
import { EVENT, STATS, MAP_POOL, TEAMS, EXTRA_TEAMS, ROSTER, METRIC_KEYS, MATCHES, QUARTERS } from 'file:///D:/workSpace/cs-major-2026-vue/src/data/event.js'
import { MAP_STATS, SERIES_STATS, SERIES_ROUNDS } from 'file:///D:/workSpace/cs-major-2026-vue/src/data/stats.js'
import { PLAYERS } from 'file:///D:/workSpace/cs-major-2026-vue/src/utils/players.js'
import { writeFileSync } from 'node:fs'

const seed = { EVENT, STATS, MAP_POOL, TEAMS, EXTRA_TEAMS, ROSTER, METRIC_KEYS, MATCHES, QUARTERS, MAP_STATS, SERIES_STATS, SERIES_ROUNDS, PLAYERS }
writeFileSync('D:/workSpace/springBootTest/tools/seed.json', JSON.stringify(seed, null, 1), 'utf8')
console.log('players=', PLAYERS.length, 'teams=', TEAMS.length + EXTRA_TEAMS.length)
console.log(JSON.stringify(PLAYERS[0], null, 1))
