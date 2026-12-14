/* ============================================================
   赛事数据（真实数据）
   ------------------------------------------------------------
   赛事：PGL Major Singapore 2026
   赛程：2026.11.24 – 12.13 · 新加坡室内体育馆 · 总奖金 $1,250,000
   名次：FURIA 冠军 / NAVI 亚军 / G2 季军 / 1win 殿军
   数据源：HLTV 赛事页 + 逐图统计页、dfrag.gg 逐图记分板、
           PGL / HLTV 官方战报（比分、对阵、转会与荣誉）
   ============================================================ */

export const EVENT = {
  name: 'PGL 新加坡 Major 2026',
  en: 'PGL MAJOR SINGAPORE 2026 · COUNTER-STRIKE 2',
  tier: 'S 级',
  location: '新加坡 · 新加坡室内体育馆',
  date: '2026.11.24 – 12.13',
  prize: '$1,250,000（冠军 $500,000 / 亚军 $170,000）',
  format: '32 队 · 两阶段瑞士轮 + 8 强单败（BO3 / 决赛 BO5）',
  champion: 'FURIA · 队史首座 Major',
  peak: 'Major 史上首次季军赛'
}

/**
 * 头条数据条：[数值, 说明]
 * 本页只列可从赛制与赛果核实的口径，不引用未核实的观赛人数。
 */
export const STATS = [
  ['32 支', '参赛队伍 · 两阶段瑞士轮'],
  ['$1,250,000', '总奖金 · 冠军独得 $500,000'],
  ['5 张', '冠军队 FURIA 淘汰赛连胜图数（未失一图）'],
  ['13.13', '决赛日 · Major 史上首个季军赛']
]

/** 地图池（新加坡 Major 启用 Cache，Overpass 仍在池内、淘汰赛未被选用） */
export const MAP_POOL = ['Ancient', 'Anubis', 'Cache', 'Dust2', 'Inferno', 'Mirage', 'Nuke', 'Overpass']

/**
 * 四强战队
 * top4 为与后端 /api/teams 对齐的标记（1 = 四强，0 = 八强），
 * 前端 ChampionPanel 的四强巡礼与接口的分组逻辑都依赖它。
 */
export const TEAMS = [
  { id: 'furia', top4: 1, name: 'FURIA', cn: '黑豹', region: '美洲赛区（巴西）', place: '冠军', color: '#22d3a5',
    tag: '队史首座 Major · 二度打进决赛终登顶', seed: 'Stage 3 · 2-0',
    path: '八强 2-1 Spirit → 半决赛 2-0 1win → 决赛 3-1 NAVI' },
  { id: 'natus-vincere', top4: 1, name: 'NAVI', cn: '天生赢家', region: '欧洲赛区（独联体）', place: '亚军', color: '#f5c518',
    tag: 'Major 三冠王冲击失利 · 队史第五个亚军', seed: 'Stage 3 · 2-2',
    path: '八强 2-0 FUT → 半决赛 2-0 G2 → 决赛 1-3 FURIA' },
  { id: 'g2', top4: 1, name: 'G2', cn: 'G2 Esports', region: '欧洲赛区', place: '季军', color: '#e0455e',
    tag: 'Major 史上首支季军 · 2024 上海后重返四强', seed: 'Stage 3 · 3-0',
    path: '八强 2-0 NiP → 半决赛 0-2 NAVI → 季军赛 2-1 1win' },
  { id: '1win', top4: 1, name: '1WIN', cn: 'The One', region: '独联体赛区', place: '殿军', color: '#4ea8de',
    tag: '赛事黑马 · 八强爆冷横扫 Vitality', seed: 'Stage 3 · 2-0',
    path: '八强 2-0 Vitality → 半决赛 0-2 FURIA → 季军赛 1-2 G2' }
]

/**
 * 八强中未进四强的队伍（仅用于对阵展示，不进「四强队伍」卡片）
 * 名次与奖金：5-8 名各 $60,000
 */
export const EXTRA_TEAMS = [
  { id: 'spirit', top4: 0, name: 'SPIRIT', cn: '绿龙', region: '独联体赛区', place: '八强', color: '#8b5cf6' },
  { id: 'vitality', top4: 0, name: 'VITALITY', cn: '活力', region: '欧洲赛区', place: '八强', color: '#f5c518' },
  { id: 'nip', top4: 0, name: 'NIP', cn: '忍者', region: '欧洲赛区', place: '八强', color: '#9ae6b4' },
  { id: 'fut', top4: 0, name: 'FUT', cn: 'FUT Esports', region: '欧洲赛区', place: '八强', color: '#c084fc' }
]

/**
 * 各队名单：[昵称, 位置, 国家, 荣誉?]
 * Rating / ADR / KAST 不写死在此，全部由淘汰赛逐图真实战绩推导（src/data/stats.js）
 * 位置按 HLTV 登记角色 + 本届实际分工
 */
export const ROSTER = {
  furia: [
    // FalleN 本届夺冠后成为 Major 三冠王（2016 科隆 / 2017 克拉科夫 / 2026 新加坡）
    ['FalleN', 'AWP / IGL', 'BR', 'Major 三冠王'],
    ['KSCERATO', '自由人', 'BR', '队史首座 Major'],
    ['yuurih', '突破手', 'BR', '队史首座 Major'],
    // molodoy 为哈萨克斯坦选手（HLTV 登记国籍 KZ），本届赛事 MVP
    ['molodoy', 'AWP 狙击手', 'KZ', '赛事 MVP'],
    ['YEKINDAR', '突破手', 'LV']
  ],
  'natus-vincere': [
    ['Aleksib', 'IGL 指挥', 'FI'],
    ['b1t', '步枪手', 'UA', '2021 斯德哥尔摩 Major 冠军'],
    ['iM', '突破手', 'RO'],
    // w0nderful 为 NAVI 主狙
    ['w0nderful', 'AWP 狙击手', 'UA', '半决赛 MVP'],
    ['makazze', '步枪手', 'XK']
  ],
  g2: [
    ['huNter-', '自由人', 'BA'],
    // HeavyGod 为 G2 队内最高 Rating 选手
    ['HeavyGod', '突破手', 'IL', '队内最高 Rating'],
    ['MATYS', '步枪手', 'SK'],
    ['NertZ', '辅助', 'IL'],
    ['r1nkle', 'AWP 狙击手', 'UA']
  ],
  '1win': [
    ['nafany', 'IGL 指挥', 'RU'],
    ['Ax1Le', '步枪手', 'RU'],
    ['fame', '突破手', 'RU'],
    // BELCHONOKK 在八强对 Vitality 的 Cache 上砍下单图 1.81 Rating
    ['BELCHONOKK', '辅助', 'RU', '八强单图 1.81'],
    ['ArtFr0st', 'AWP 狙击手', 'RU']
  ]
}

/**
 * 六维雷达定义
 *
 * 每维的数据来源：
 *  战局影响力  Rating 3.0                 线性映射 [0.70, 1.55]      —— 直接字段
 *  场伤        ADR                       线性映射 [45, 105]         —— 直接字段
 *  突破        KPR 与 K/D 各占一半        [0.45,0.95] / [0.70,1.60] —— 由真实击杀/回合/死亡推导
 *  狙击        角色权重 + Rating 调制    —— 未公开逐人 AWP 击杀数，按比赛位置加权
 *  道具        角色权重 + KAST 调制       KAST 映射 [55, 90]        —— KAST 为直接字段
 *  残局        角色权重 + Rating + K/D   —— 角色权重为主，两项真实字段调制
 *
 * 说明：逐图统计页只公布每张图「AWP 击杀最多 / 首杀最多 / 残局最多」的领跑者，
 *      不提供逐选手的道具伤害与残局次数，故这两项无法逐人取真实值。
 */
export const METRIC_KEYS = [
  ['impact', '战局影响力'],
  ['damage', '场伤'],
  ['entry', '突破'],
  ['sniper', '狙击'],
  ['utility', '道具'],
  ['clutch', '残局']
]

/** 角色基准权重：狙击 / 道具 / 残局 三维的角色先验（0-100） */
export const ROLE_W = {
  'AWP 狙击手': { sniper: 88, utility: 46, clutch: 78 },
  'AWP / IGL': { sniper: 62, utility: 84, clutch: 68 },
  'IGL 指挥': { sniper: 38, utility: 88, clutch: 54 },
  '突破手': { sniper: 36, utility: 48, clutch: 46 },
  '辅助': { sniper: 32, utility: 82, clutch: 44 },
  '自由人': { sniper: 50, utility: 58, clutch: 84 },
  '步枪手': { sniper: 40, utility: 52, clutch: 56 }
}

/**
 * 淘汰赛对阵（真实比分 / 真实 veto 序列）
 * ------------------------------------------------------------------
 * maps 元组：[地图, 胜方 id, 胜方分, 负方分, [上半场 A 分, 上半场 B 分]]
 * veto 元组：[战队 id | null(决胜图), 'ban' | 'pick' | 'decider', 地图]
 * duels 为对应系列赛的真实对位（击杀 / ADR / Rating ×100 取自逐图战绩）
 */
export const MATCHES = [
  {
    id: 'sf1', round: '半决赛 1', date: '2026.12.12', bo: 'BO3', a: 'natus-vincere', b: 'g2', score: [2, 0],
    tag: '系列赛 MVP', head: 'w0nderful 1.76 Rating · 44-20 · 106.6 ADR｜NAVI 零封 G2 晋级决赛',
    facts: 'NAVI 两图直落：Mirage 13-9（半场 6-6，iM 单图 24 杀 1.76）、Dust2 13-4（半场 9-3，w0nderful 23 杀 2.03）；G2 自 2024 上海 Major 后重返四强，队内 huNter- 两图仅 0.35 Rating',
    veto: [['natus-vincere', 'ban', 'Inferno'], ['g2', 'ban', 'Cache'], ['natus-vincere', 'pick', 'Mirage'], ['g2', 'pick', 'Dust2'],
           ['g2', 'ban', 'Nuke'], ['natus-vincere', 'ban', 'Anubis'], [null, 'decider', 'Ancient']],
    maps: [['Mirage', 'natus-vincere', 13, 9, [6, 6]], ['Dust2', 'natus-vincere', 13, 4, [9, 3]]],
    duels: [
      { tag: '狙击对位', map: 'Dust2', a: 'w0nderful', b: 'r1nkle' },
      { tag: '突破手对位', map: 'Mirage', a: 'iM', b: 'HeavyGod' },
      { tag: '自由人对位', map: 'Dust2', a: 'Aleksib', b: 'NertZ' }
    ]
  },
  {
    id: 'sf2', round: '半决赛 2', date: '2026.12.12', bo: 'BO3', a: 'furia', b: '1win', score: [2, 0],
    tag: '系列赛 MVP', head: 'yuurih 1.35 Rating · 22-17 · Dust2 逆转｜FURIA 淘汰黑马 1win',
    facts: 'FURIA 两图过关：Cache 13-2（半场 10-2，KSCERATO 手枪局 1v3 残局）、Dust2 13-9（1win 曾 4-0 开局、FURIA 半场 7-5，9-9 后连拿四回合）；KSCERATO 系列赛 1.71 Rating 为全场最高，1win 黑马之旅止步殿军',
    veto: [['1win', 'ban', 'Mirage'], ['furia', 'ban', 'Ancient'], ['1win', 'pick', 'Cache'], ['furia', 'pick', 'Dust2'],
           ['furia', 'ban', 'Overpass'], ['1win', 'ban', 'Nuke'], [null, 'decider', 'Anubis']],
    maps: [['Cache', 'furia', 13, 2, [10, 2]], ['Dust2', 'furia', 13, 9, [7, 5]]],
    duels: [
      { tag: '狙击对位', map: 'Dust2', a: 'molodoy', b: 'ArtFr0st' },
      { tag: '突破手对位', map: 'Dust2', a: 'YEKINDAR', b: 'fame' },
      { tag: '核心对位', map: 'Cache', a: 'KSCERATO', b: 'nafany' }
    ]
  },
  {
    id: 'gf', round: '总决赛', date: '2026.12.13', bo: 'BO5', a: 'furia', b: 'natus-vincere', score: [3, 1],
    tag: '决赛 MVP', head: 'molodoy · 1.56 Rating · 77-40 · 98.1 ADR｜决赛四图全场最高',
    facts: 'FURIA 3-1 NAVI，队史首座 Major：Dust2 13-5（半场 10-2，molodoy 单图 21 杀 1.94）、Ancient 13-7（半场 9-3）、Inferno 8-13（makazze 单图 23 杀 1.83，NAVI 在半场 8-4 后扳回一图）、Cache 13-4（FalleN 18-8、1.68 收尾）；molodoy 当选赛事 MVP，FalleN 时隔 3808 天再夺 Major 成三冠王',
    veto: [['natus-vincere', 'ban', 'Nuke'], ['furia', 'ban', 'Anubis'], ['furia', 'pick', 'Dust2'], ['furia', 'pick', 'Ancient'],
           ['natus-vincere', 'pick', 'Inferno'], ['natus-vincere', 'pick', 'Cache'], [null, 'decider', 'Mirage']],
    maps: [['Dust2', 'furia', 13, 5, [10, 2]], ['Ancient', 'furia', 13, 7, [9, 3]], ['Inferno', 'natus-vincere', 13, 8, [8, 4]], ['Cache', 'furia', 13, 4, [9, 3]]],
    duels: [
      { tag: '狙击对位', map: 'Dust2', a: 'molodoy', b: 'w0nderful' },
      { tag: '突破手对位', map: 'Ancient', a: 'YEKINDAR', b: 'iM' },
      { tag: '核心对位', map: 'Cache', a: 'FalleN', b: 'Aleksib' }
    ]
  }
]

/**
 * 四分之一决赛（真实比分）
 * 说明：这四场已采集逐图比分与半场，但逐图选手数据只纳入四强内部的五场系列赛，
 *      故 maps 只带比分，不带第 5 项半场以外的新增字段。
 */
export const QUARTERS = [
  {
    id: 'qf1', round: '四分之一决赛 1', date: '2026.12.10', bo: 'BO3', a: 'g2', b: 'nip', score: [2, 0],
    tag: '晋级', head: 'G2 → 半决赛',
    facts: 'G2 两图横扫 NiP：Nuke 13-10（半场 7-5）、Anubis 13-9（半场 8-4）；HeavyGod 全场 40-27、90.1 ADR、1.54 Rating（Anubis 单图 1.91），NiP 从第一阶段一路突围的黑马之旅止步八强',
    maps: [['Nuke', 'g2', 13, 10, [7, 5]], ['Anubis', 'g2', 13, 9, [8, 4]]]
  },
  {
    id: 'qf2', round: '四分之一决赛 2', date: '2026.12.10', bo: 'BO3', a: 'natus-vincere', b: 'fut', score: [2, 0],
    tag: '晋级', head: 'NAVI → 半决赛',
    facts: '「NAVI 青训内战」：Ancient 13-10 与 Dust2 13-11，两图 NAVI 均以 8-4 领先半场；b1t 系列赛 1.41（Dust2 单图 1.73），FUT 两阶段全胜的不败金身就此终结',
    maps: [['Ancient', 'natus-vincere', 13, 10, [8, 4]], ['Dust2', 'natus-vincere', 13, 11, [8, 4]]]
  },
  {
    id: 'qf3', round: '四分之一决赛 3', date: '2026.12.11', bo: 'BO3', a: '1win', b: 'vitality', score: [2, 0],
    tag: '晋级', head: '1WIN → 半决赛',
    facts: '淘汰赛最大冷门：1win 两图都是上半场 5-7 落后、下半场 CT 方翻盘——Cache 13-11（BELCHONOKK 单图 1.81）、Inferno 13-7（fame 系列赛 1.27），Vitality 继科隆后连续两届 Major 止步八强',
    maps: [['Cache', '1win', 13, 11, [5, 7]], ['Inferno', '1win', 13, 7, [5, 7]]]
  },
  {
    id: 'qf4', round: '四分之一决赛 4', date: '2026.12.11', bo: 'BO3', a: 'furia', b: 'spirit', score: [2, 1],
    tag: '晋级', head: 'FURIA → 半决赛',
    facts: '三图鏖战：Spirit 先取 Ancient 13-10（半场 7-5），FURIA 在 Dust2 打满加时 16-14 扳平（半场 9-3 后被追平），决胜图 Mirage 13-8；molodoy 系列赛 1.69 Rating 领跑',
    maps: [['Ancient', 'spirit', 13, 10, [7, 5]], ['Dust2', 'furia', 16, 14, [9, 3]], ['Mirage', 'furia', 13, 8, [6, 6]]]
  },
  {
    id: 'qf5', round: '季军赛', date: '2026.12.13', bo: 'BO3', a: '1win', b: 'g2', score: [1, 2],
    tag: '季军', head: 'G2 → 季军',
    facts: 'Major 史上首场季军赛：G2 让一追二，Mirage 9-13 先失一图（半场 6-6）、Ancient 13-6 扳平、Dust2 13-11 决胜；HeavyGod 赛后表示「拿第三名总比什么都没有强」，1win 以殿军结束黑马之旅',
    maps: [['Mirage', '1win', 13, 9, [6, 6]], ['Ancient', 'g2', 13, 6, [7, 5]], ['Dust2', 'g2', 13, 11, [7, 5]]]
  }
]

/** 外设库（演示数据） */
export const MOUSES = ['Logitech G Pro X Superlight 2', 'Razer Viper V3 Pro', 'ZOWIE EC2-CW', 'VAXEE XE Wireless', 'Pulsar X2V2', 'Finalmouse ULX']
export const KEYBOARDS = ['Wooting 60HE', 'Logitech G Pro X TKL', 'Razer Huntsman V3 Pro', 'SteelSeries Apex Pro TKL', 'Hyperion Alloy Origins 65']
export const HEADSETS = ['HyperX Cloud III', 'Logitech G Pro X 2', 'SteelSeries Arctis Nova Pro', 'Razer BlackShark V2 Pro']
export const MONITORS = ['ZOWIE XL2586X+ · 540Hz', 'ASUS ROG Swift PG259QN · 360Hz', 'ZOWIE XL2566K · 360Hz', 'MSI MPG 271QRX · 360Hz OLED']
export const PADS = ['Artisan Zero XL', 'ZOWIE G-SR-SE', 'Logitech G640', 'Razer Gigantus V2', 'VAXEE PA']
