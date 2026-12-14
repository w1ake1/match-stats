/* ============================================================
   PGL 新加坡 Major 2026 —— 四强选手数据（查证稿 v2）
   ------------------------------------------------------------
   本文件为独立参考数据，未被现有科隆 Major 页面 import，
   不影响当前站点。字段命名对齐后端 entity/Player.java。

   ★ 数据诚信约定（用户要求：无法确认的标注缺失，不编造）
     1) 直接字段：Rating 3.0 / maps / rounds / KPR / DPR / KAST / ADR
        —— HLTV 选手赛事页（event=8302）原样直读。
     2) 推导字段：kills / deaths / kd
        —— 由 HLTV 官方 KPR、DPR × 该队 rounds 取整推导，
           = round(KPR × rounds)、round(DPR × rounds)、kills/deaths。
           已用「逐图 K-D 累加」与「五人合计 vs 队伍官方合计」双重校验：
             FURIA 推导 1175/983  vs 官方 1173/988  (差 +2 / -5)
             NAVI  推导 1484/1414 vs 官方 1484/1417 (差 +0 / -3)
             G2    推导 1212/1272 vs 官方 1207/1272 (差 +5 / +0)
             1win  推导 1082/1145 vs 官方 1081/1142 (差 +1 / +3)
           相对误差均 < 0.5%，故标注为「推导值」而非官方精确值，
           用于展示/统计无碍，但不应声称为 HLTV 公布的精确击杀数。
     3) 缺失字段：assists / winRate
        —— HLTV 新版 event 统计表逐人不提供助攻(APR)与个人胜率，
           Liquipedia 触发人机验证无法取数，故一律 null，不猜测填充。
     4) 每行的 _source 给出取数地址，_missing 列出缺失字段。

   ★ 来源
     - HLTV coverage hub / event：hltv.org/major ; /events/8302/pgl-major-singapore-2026
     - 逐人 Rating 与比率：hltv.org/stats/players/{id}/{nick}?event=8302
     - 逐人比赛场次(K-D)：hltv.org/stats/players/matches/{id}/{nick}?event=8302
     - 队伍合计：hltv.org/stats/teams/{teamId}?event=8302
     - Liquipedia：liquipedia.net/counterstrike/PGL/Major/2026/Singapore（人机验证，未取数）
     - 真实姓名/国籍：HLTV 选手页为主；NAVI 部分由 5eplay/skinory 转载交叉确认
   ============================================================ */

export const SINGAPORE_EVENT = {
  name: 'PGL Major Singapore 2026',
  cn: 'PGL 新加坡 Major 2026',
  en: 'PGL MAJOR SINGAPORE 2026',
  hltvEventId: 8302,
  date: '2026.11.24 – 12.13',
  location: '新加坡 · 新加坡室内体育馆',
  prize: '$1,250,000',
  format: '32 队 · 三阶段瑞士轮 + 8 强单败（决赛 BO5，本届首设季军赛）',
  champion: 'FURIA · 队史首座 Major',
  mvp: 'molodoy',
  _source: 'https://www.hltv.org/major ; https://www.hltv.org/events/8302/pgl-major-singapore-2026'
}

/** 四强队伍名次与【队伍级】合计（HLTV event=8302 team stats 直读） */
export const SINGAPORE_TEAM_TOTALS = [
  { id: 'furia', name: 'FURIA', place: '冠军', maps: 16, wins: 13, draws: 0, losses: 3,
    totalKills: 1173, totalDeaths: 988, rounds: 330, teamKD: 1.19,
    _scope: '队伍级合计（非选手个人）', _source: 'https://www.hltv.org/stats/teams/8297/furia?event=8302' },
  { id: 'natus-vincere', name: 'Natus Vincere', place: '亚军', maps: 20, wins: 13, draws: 0, losses: 7,
    totalKills: 1484, totalDeaths: 1417, rounds: 435, teamKD: 1.05,
    _scope: '队伍级合计（非选手个人）', _source: 'https://www.hltv.org/stats/teams/4608/natus-vincere?event=8302' },
  { id: 'g2', name: 'G2', place: '季军', maps: 17, wins: 10, draws: 0, losses: 7,
    totalKills: 1207, totalDeaths: 1272, rounds: 374, teamKD: 0.95,
    _scope: '队伍级合计（非选手个人）', _source: 'https://www.hltv.org/stats/teams/5995/g2?event=8302' },
  { id: '1win', name: '1win', place: '殿军', maps: 16, wins: 9, draws: 0, losses: 7,
    totalKills: 1081, totalDeaths: 1142, rounds: 351, teamKD: 0.95,
    _scope: '队伍级合计（非选手个人）', _source: 'https://www.hltv.org/stats/teams/10621/1win?event=8302' }
]

const DERIVED = 'kills/deaths/kd 由 HLTV KPR/DPR×rounds 推导（误差<0.5%），非官方精确值'

/**
 * 四强 20 名选手。
 * 字段：event, nick, name, teamId, team, country, place, maps, rounds,
 *       rating, kd, kills, deaths, assists, winRate, adr, kast, kpr, dpr,
 *       _derive, _missing, _source
 */
export const SINGAPORE_PLAYERS = [
  /* ---------- 冠军 FURIA（16 图 / 330 回合 / 13-0-3）---------- */
  {
    event: 'PGL Major Singapore 2026', nick: 'molodoy', name: 'Danil Golubenko',
    teamId: 'furia', team: 'FURIA', country: 'KZ', place: '冠军', maps: 16, rounds: 330,
    rating: 1.44, kd: 1.74, kills: 310, deaths: 178, assists: null, winRate: null,
    adr: 89.7, kast: 77.0, kpr: 0.94, dpr: 0.54,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/24144/molodoy?event=8302 ; 逐图累加核验 310-179'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'KSCERATO', name: 'Kaike Cerato',
    teamId: 'furia', team: 'FURIA', country: 'BR', place: '冠军', maps: 16, rounds: 330,
    rating: 1.34, kd: 1.39, kills: 248, deaths: 178, assists: null, winRate: null,
    adr: 80.4, kast: 79.4, kpr: 0.75, dpr: 0.54,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/15631/kscerato?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'FalleN', name: 'Gabriel Toledo',
    teamId: 'furia', team: 'FURIA', country: 'BR', place: '冠军', maps: 16, rounds: 330,
    rating: 1.07, kd: 1.03, kills: 221, deaths: 214, assists: null, winRate: null,
    adr: 69.6, kast: 73.6, kpr: 0.67, dpr: 0.65,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/2023/fallen?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'yuurih', name: 'Yuri Santos',
    teamId: 'furia', team: 'FURIA', country: 'BR', place: '冠军', maps: 16, rounds: 330,
    rating: 0.98, kd: 1.09, kills: 191, deaths: 175, assists: null, winRate: null,
    adr: 64.0, kast: 76.7, kpr: 0.58, dpr: 0.53,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/12553/yuurih?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'YEKINDAR', name: 'Mareks Gaļinskis',
    teamId: 'furia', team: 'FURIA', country: 'LV', place: '冠军', maps: 16, rounds: 330,
    rating: 0.94, kd: 0.86, kills: 205, deaths: 238, assists: null, winRate: null,
    adr: 77.4, kast: 71.2, kpr: 0.62, dpr: 0.72,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/13915/yekindar?event=8302'
  },

  /* ---------- 亚军 NAVI（20 图 / 435 回合 / 13-0-7）---------- */
  {
    event: 'PGL Major Singapore 2026', nick: 'b1t', name: 'Valerii Vakhovskyi',
    teamId: 'natus-vincere', team: 'Natus Vincere', country: 'UA', place: '亚军', maps: 20, rounds: 435,
    rating: 1.16, kd: 1.13, kills: 309, deaths: 274, assists: null, winRate: null,
    adr: 80.1, kast: 76.3, kpr: 0.71, dpr: 0.63,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/18987/b1t?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'makazze', name: 'Drin Shaqiri',
    teamId: 'natus-vincere', team: 'Natus Vincere', country: 'XK', place: '亚军', maps: 20, rounds: 435,
    rating: 1.14, kd: 1.04, kills: 313, deaths: 300, assists: null, winRate: null,
    adr: 80.9, kast: 76.3, kpr: 0.72, dpr: 0.69,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/22673/makazze?event=8302（XK=科索沃）'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'iM', name: 'Mihai Ivan',
    teamId: 'natus-vincere', team: 'Natus Vincere', country: 'RO', place: '亚军', maps: 20, rounds: 435,
    rating: 1.02, kd: 0.96, kills: 296, deaths: 309, assists: null, winRate: null,
    adr: 75.7, kast: 74.0, kpr: 0.68, dpr: 0.71,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/14759/im?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'w0nderful', name: 'Ihor Zhdanov',
    teamId: 'natus-vincere', team: 'Natus Vincere', country: 'UA', place: '亚军', maps: 20, rounds: 435,
    rating: 1.18, kd: 1.28, kills: 335, deaths: 261, assists: null, winRate: null,
    adr: 74.3, kast: 76.6, kpr: 0.77, dpr: 0.60,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/20127/w0nderful?event=8302（Rating 1.18 已补齐）'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'Aleksib', name: 'Aleksi Virolainen',
    teamId: 'natus-vincere', team: 'Natus Vincere', country: 'FI', place: '亚军', maps: 20, rounds: 435,
    rating: 0.88, kd: 0.86, kills: 231, deaths: 270, assists: null, winRate: null,
    adr: 59.6, kast: 71.7, kpr: 0.53, dpr: 0.62,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/9816/aleksib?event=8302'
  },

  /* ---------- 季军 G2（17 图 / 374 回合 / 10-0-7）---------- */
  {
    event: 'PGL Major Singapore 2026', nick: 'HeavyGod', name: 'Nikita Martynenko',
    teamId: 'g2', team: 'G2', country: 'IL', place: '季军', maps: 17, rounds: 374,
    rating: 1.23, kd: 1.11, kills: 273, deaths: 247, assists: null, winRate: null,
    adr: 81.5, kast: 74.6, kpr: 0.73, dpr: 0.66,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/20447/heavygod?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'MATYS', name: 'Matúš Šimko',
    teamId: 'g2', team: 'G2', country: 'SK', place: '季军', maps: 17, rounds: 374,
    rating: 1.05, kd: 0.96, kills: 243, deaths: 254, assists: null, winRate: null,
    adr: 72.0, kast: 69.0, kpr: 0.65, dpr: 0.68,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/21062/matys?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'r1nkle', name: 'Artem Moroz',
    teamId: 'g2', team: 'G2', country: 'UA', place: '季军', maps: 17, rounds: 374,
    rating: 1.02, kd: 1.05, kills: 247, deaths: 236, assists: null, winRate: null,
    adr: 66.1, kast: 69.3, kpr: 0.66, dpr: 0.63,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/20425/r1nkle?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'huNter-', name: 'Nemanja Kovač',
    teamId: 'g2', team: 'G2', country: 'BA', place: '季军', maps: 17, rounds: 374,
    rating: 0.97, kd: 0.88, kills: 236, deaths: 269, assists: null, winRate: null,
    adr: 72.8, kast: 67.9, kpr: 0.63, dpr: 0.72,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/3972/hunter?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'NertZ', name: 'Guy Iluz',
    teamId: 'g2', team: 'G2', country: 'IL', place: '季军', maps: 17, rounds: 374,
    rating: 0.88, kd: 0.80, kills: 213, deaths: 266, assists: null, winRate: null,
    adr: 67.6, kast: 65.5, kpr: 0.57, dpr: 0.71,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/9436/nertz?event=8302'
  },

  /* ---------- 殿军 1win（16 图 / 351 回合 / 9-0-7）---------- */
  {
    event: 'PGL Major Singapore 2026', nick: 'ArtFr0st', name: 'Artem Kharitonov',
    teamId: '1win', team: '1win', country: 'RU', place: '殿军', maps: 16, rounds: 351,
    rating: 1.04, kd: 1.26, kills: 221, deaths: 176, assists: null, winRate: null,
    adr: 61.9, kast: 74.4, kpr: 0.63, dpr: 0.50,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/21348/artfr0st?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'Ax1Le', name: 'Sergey Rykhtorov',
    teamId: '1win', team: '1win', country: 'RU', place: '殿军', maps: 16, rounds: 351,
    rating: 1.04, kd: 0.97, kills: 232, deaths: 239, assists: null, winRate: null,
    adr: 76.9, kast: 72.1, kpr: 0.66, dpr: 0.68,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/16555/ax1le?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'fame', name: 'Petr Bolyshev',
    teamId: '1win', team: '1win', country: 'RU', place: '殿军', maps: 16, rounds: 351,
    rating: 1.03, kd: 0.97, kills: 225, deaths: 232, assists: null, winRate: null,
    adr: 67.9, kast: 69.8, kpr: 0.64, dpr: 0.66,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/20101/fame?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'BELCHONOKK', name: 'Andrey Yasinskiy',
    teamId: '1win', team: '1win', country: 'RU', place: '殿军', maps: 16, rounds: 351,
    rating: 0.89, kd: 0.85, kills: 211, deaths: 249, assists: null, winRate: null,
    adr: 68.3, kast: 67.0, kpr: 0.60, dpr: 0.71,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/19235/belchonokk?event=8302'
  },
  {
    event: 'PGL Major Singapore 2026', nick: 'nafany', name: 'Vladislav Gorshkov',
    teamId: '1win', team: '1win', country: 'RU', place: '殿军', maps: 16, rounds: 351,
    rating: 0.89, kd: 0.78, kills: 193, deaths: 249, assists: null, winRate: null,
    adr: 62.3, kast: 68.4, kpr: 0.55, dpr: 0.71,
    _derive: DERIVED, _missing: ['assists', 'winRate'],
    _source: 'hltv.org/stats/players/16921/nafany?event=8302'
  }
]

/* 便捷查询：与项目现有 utils 风格保持一致 */
export const spByTeam = id => SINGAPORE_PLAYERS.filter(p => p.teamId === id)
export const spByNick = nick => SINGAPORE_PLAYERS.find(p => p.nick.toLowerCase() === String(nick).toLowerCase())
