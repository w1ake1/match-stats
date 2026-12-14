/* 读取 seed.json，生成：
 *   1) sql/wakes_major.sql            —— 完整建库建表 + 数据（可独立导入）
 *   2) src/main/resources/db/schema.sql / data.sql —— 后端启动时自动初始化（幂等）
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const seed = JSON.parse(readFileSync('D:/workSpace/springBootTest/tools/seed.json', 'utf8'))
const { EVENT, STATS, TEAMS, EXTRA_TEAMS, METRIC_KEYS, MATCHES, QUARTERS, MAP_STATS, SERIES_STATS, SERIES_ROUNDS, PLAYERS } = seed

const q = v => v === null || v === undefined ? 'NULL' : "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
const n = v => v === null || v === undefined || v === '' ? 'NULL' : Number(v)

/* ---------- DDL ---------- */
const DDL = `
DROP TABLE IF EXISTS event_info;
CREATE TABLE event_info (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '赛事中文名',
  en VARCHAR(200) COMMENT '赛事英文名',
  tier VARCHAR(20) COMMENT '级别',
  location VARCHAR(200) COMMENT '举办地',
  date_range VARCHAR(50) COMMENT '举办时间',
  prize VARCHAR(100) COMMENT '奖金',
  format VARCHAR(200) COMMENT '赛制',
  champion VARCHAR(200) COMMENT '冠军',
  peak VARCHAR(100) COMMENT '峰值观赛'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS stat_item;
CREATE TABLE stat_item (
  id INT PRIMARY KEY AUTO_INCREMENT,
  value VARCHAR(50) NOT NULL COMMENT '数值',
  label VARCHAR(200) NOT NULL COMMENT '说明',
  sort INT NOT NULL UNIQUE COMMENT '展示顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS team;
CREATE TABLE team (
  id VARCHAR(20) PRIMARY KEY COMMENT '战队标识',
  name VARCHAR(50) NOT NULL COMMENT '英文名',
  cn VARCHAR(50) COMMENT '中文名',
  region VARCHAR(100) COMMENT '赛区',
  place VARCHAR(20) COMMENT '名次',
  color VARCHAR(10) COMMENT '主题色',
  tag VARCHAR(200) COMMENT '标签',
  seed VARCHAR(50) COMMENT '阶段战绩',
  path VARCHAR(300) COMMENT '晋级之路',
  top4 TINYINT NOT NULL DEFAULT 0 COMMENT '是否四强'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS player;
CREATE TABLE player (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nick VARCHAR(50) NOT NULL UNIQUE COMMENT '昵称',
  role VARCHAR(50) COMMENT '位置',
  country VARCHAR(10) COMMENT '国籍',
  badge VARCHAR(100) COMMENT '荣誉',
  team_id VARCHAR(20) NOT NULL COMMENT '所属战队',
  rating DECIMAL(4,2) DEFAULT 0 COMMENT 'Rating 3.0',
  adr DECIMAL(5,1) DEFAULT 0 COMMENT '场均伤害',
  kast DECIMAL(5,1) DEFAULT 0 COMMENT 'KAST',
  kd DECIMAL(4,2) DEFAULT 0 COMMENT 'K/D',
  kpr DECIMAL(5,3) DEFAULT 0 COMMENT '每回合击杀',
  dpr DECIMAL(5,3) DEFAULT 0 COMMENT '每回合死亡',
  kills INT DEFAULT 0, deaths INT DEFAULT 0, rounds INT DEFAULT 0, maps INT DEFAULT 0,
  mouse VARCHAR(100), keyboard VARCHAR(100), headset VARCHAR(100), monitor VARCHAR(100), pad VARCHAR(100),
  dpi INT, sens DECIMAL(4,2), edpi INT,
  radar_impact INT DEFAULT 0, radar_damage INT DEFAULT 0, radar_entry INT DEFAULT 0,
  radar_sniper INT DEFAULT 0, radar_utility INT DEFAULT 0, radar_clutch INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_info;
CREATE TABLE match_info (
  id VARCHAR(10) PRIMARY KEY COMMENT '比赛标识',
  round VARCHAR(50) COMMENT '轮次',
  date VARCHAR(20) COMMENT '日期',
  bo VARCHAR(10) COMMENT '赛制',
  team_a VARCHAR(20) COMMENT '战队A',
  team_b VARCHAR(20) COMMENT '战队B',
  score_a INT DEFAULT 0, score_b INT DEFAULT 0,
  tag VARCHAR(50) COMMENT '标签',
  head VARCHAR(300) COMMENT '头条',
  facts VARCHAR(500) COMMENT '战报',
  stage VARCHAR(20) COMMENT 'playoff/quarter',
  sort INT DEFAULT 0,
  rounds_total INT DEFAULT 0 COMMENT '系列赛总回合'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_map;
CREATE TABLE match_map (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  map_name VARCHAR(30) NOT NULL, winner_id VARCHAR(20),
  win_score INT, lose_score INT, half_a INT, half_b INT, rounds INT DEFAULT 0,
  UNIQUE KEY uq_match_map (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_veto;
CREATE TABLE match_veto (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  team_id VARCHAR(20), action VARCHAR(10) NOT NULL, map_name VARCHAR(30) NOT NULL,
  UNIQUE KEY uq_match_veto (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_duel;
CREATE TABLE match_duel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  tag VARCHAR(50), map_name VARCHAR(30), nick_a VARCHAR(50), nick_b VARCHAR(50),
  UNIQUE KEY uq_match_duel (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS map_stat;
CREATE TABLE map_stat (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, map_name VARCHAR(30) NOT NULL,
  team_id VARCHAR(20) NOT NULL, nick VARCHAR(50) NOT NULL,
  kills INT, deaths INT, adr DECIMAL(5,1), kast DECIMAL(5,1), rating DECIMAL(4,2),
  UNIQUE KEY uq_map_stat (match_id, map_name, nick)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS series_stat;
CREATE TABLE series_stat (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, team_id VARCHAR(20) NOT NULL, nick VARCHAR(50) NOT NULL,
  kills INT, deaths INT, adr DECIMAL(5,1), kast DECIMAL(5,1), rating DECIMAL(4,2),
  UNIQUE KEY uq_series_stat (match_id, nick)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS user;
CREATE TABLE user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nick VARCHAR(50) NOT NULL UNIQUE COMMENT '昵称',
  email VARCHAR(100) NOT NULL COMMENT '邮箱',
  password VARCHAR(100) NOT NULL COMMENT '密码（演示明文）',
  team_id VARCHAR(20) COMMENT '主队',
  topics VARCHAR(200) COMMENT '订阅内容',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`

/* ---------- DML ---------- */
const ins = []
ins.push(`INSERT INTO event_info (id, name, en, tier, location, date_range, prize, format, champion, peak) VALUES (1, ${q(EVENT.name)}, ${q(EVENT.en)}, ${q(EVENT.tier)}, ${q(EVENT.location)}, ${q(EVENT.date)}, ${q(EVENT.prize)}, ${q(EVENT.format)}, ${q(EVENT.champion)}, ${q(EVENT.peak)})`)
STATS.forEach(([v, l], i) => ins.push(`INSERT INTO stat_item (id, value, label, sort) VALUES (${i + 1}, ${q(v)}, ${q(l)}, ${i})`))

for (const t of TEAMS) ins.push(`INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES (${q(t.id)}, ${q(t.name)}, ${q(t.cn)}, ${q(t.region)}, ${q(t.place)}, ${q(t.color)}, ${q(t.tag)}, ${q(t.seed)}, ${q(t.path)}, 1)`)
for (const t of EXTRA_TEAMS) ins.push(`INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES (${q(t.id)}, ${q(t.name)}, ${q(t.cn)}, ${q(t.region)}, ${q(t.place)}, ${q(t.color)}, NULL, NULL, NULL, 0)`)

let pid = 1
for (const p of PLAYERS) {
  const r = {}
  for (const item of p.radar) r[item.key] = item.v
  ins.push(`INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (${pid++}, ${q(p.nick)}, ${q(p.role)}, ${q(p.country)}, ${q(p.badge)}, ${q(p.team.id)}, ${n(p.rating)}, ${n(p.adr)}, ${n(p.kast)}, ${n(p.kd)}, ${n(p.kpr)}, ${n(p.dpr)}, ${n(p.kills)}, ${n(p.deaths)}, ${n(p.rounds)}, ${n(p.maps)}, ${q(p.gear.mouse)}, ${q(p.gear.keyboard)}, ${q(p.gear.headset)}, ${q(p.gear.monitor)}, ${q(p.gear.pad)}, ${n(p.dpi)}, ${n(p.sens)}, ${n(p.edpi)}, ${n(r.impact)}, ${n(r.damage)}, ${n(r.entry)}, ${n(r.sniper)}, ${n(r.utility)}, ${n(r.clutch)})`)
}

const allMatches = [...MATCHES.map(m => ({ ...m, stage: 'playoff' })), ...QUARTERS.map(m => ({ ...m, stage: 'quarter' }))]
allMatches.forEach((m, i) => {
  ins.push(`INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES (${q(m.id)}, ${q(m.round)}, ${q(m.date)}, ${q(m.bo)}, ${q(m.a)}, ${q(m.b)}, ${n(m.score[0])}, ${n(m.score[1])}, ${q(m.tag)}, ${q(m.head)}, ${q(m.facts)}, ${q(m.stage)}, ${i}, ${n(SERIES_ROUNDS[m.id] || 0)})`)
  ;(m.maps || []).forEach((row, j) => {
    const [map, winner, w, l, half] = row
    const rounds = (MAP_STATS[m.id] && MAP_STATS[m.id][map]) ? MAP_STATS[m.id][map].rounds : (w + l)
    ins.push(`INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES (${q(m.id)}, ${j}, ${q(map)}, ${q(winner)}, ${n(w)}, ${n(l)}, ${half ? n(half[0]) : 'NULL'}, ${half ? n(half[1]) : 'NULL'}, ${n(rounds)})`)
  })
  ;(m.veto || []).forEach((row, j) => {
    const [tid, action, map] = row
    ins.push(`INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES (${q(m.id)}, ${j}, ${q(tid)}, ${q(action)}, ${q(map)})`)
  })
  ;(m.duels || []).forEach((d, j) => {
    ins.push(`INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES (${q(m.id)}, ${j}, ${q(d.tag)}, ${q(d.map)}, ${q(d.a)}, ${q(d.b)})`)
  })
})

for (const mid of Object.keys(MAP_STATS)) {
  for (const map of Object.keys(MAP_STATS[mid])) {
    const bucket = MAP_STATS[mid][map]
    for (const tid of Object.keys(bucket)) {
      if (tid === 'rounds') continue
      for (const row of bucket[tid]) {
        const [nick, k, d, adr, kast, rating] = row
        ins.push(`INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES (${q(mid)}, ${q(map)}, ${q(tid)}, ${q(nick)}, ${n(k)}, ${n(d)}, ${n(adr)}, ${n(kast)}, ${n(rating)})`)
      }
    }
  }
}
for (const mid of Object.keys(SERIES_STATS)) {
  for (const tid of Object.keys(SERIES_STATS[mid])) {
    for (const row of SERIES_STATS[mid][tid]) {
      const [nick, k, d, adr, kast, rating] = row
      ins.push(`INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES (${q(mid)}, ${q(tid)}, ${q(nick)}, ${n(k)}, ${n(d)}, ${n(adr)}, ${n(kast)}, ${n(rating)})`)
    }
  }
}

/* ---------- 输出 ---------- */
const header = `-- ============================================================
-- wakes_major 数据库初始化脚本（IEM 科隆 Major 2026 赛事查询系统）
-- 生成时间: ${new Date().toISOString()}
-- 使用方式: mysql -uroot -p123456 < wakes_major.sql
-- ============================================================
CREATE DATABASE IF NOT EXISTS wakes_major DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wakes_major;
`
mkdirSync('D:/workSpace/springBootTest/sql', { recursive: true })
mkdirSync('D:/workSpace/springBootTest/src/main/resources/db', { recursive: true })

writeFileSync('D:/workSpace/springBootTest/sql/wakes_major.sql', header + DDL + '\n' + ins.join(';\n') + ';\n', 'utf8')

// 后端启动自动初始化：幂等版本（不 DROP，INSERT IGNORE）
const idemDDL = DDL.replace(/DROP TABLE IF EXISTS \w+;\n/g, '').replace(/CREATE TABLE /g, 'CREATE TABLE IF NOT EXISTS ')
const idemDML = ins.map(s => s.replace(/^INSERT INTO /, 'INSERT IGNORE INTO '))
writeFileSync('D:/workSpace/springBootTest/src/main/resources/db/schema.sql', idemDDL, 'utf8')
writeFileSync('D:/workSpace/springBootTest/src/main/resources/db/data.sql', idemDML.join(';\n') + ';\n', 'utf8')

console.log('insert statements:', ins.length)
console.log('done')
