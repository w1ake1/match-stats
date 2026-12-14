# match-stats · PGL 新加坡 Major 2026 赛果站

CS2 赛事数据站点。以 **PGL 新加坡 Major 2026**（2026.11.24 – 12.13，新加坡室内体育馆）为主题，展示四强淘汰赛的逐图战绩、对阵与 veto、选手六维雷达与选图对位。

```
match-stats/
├─ cs-major-2026-vue/     # 前端：Vue 3 + Vite（hash 路由，无状态管理库）
└─ springBootTest/        # 后端：Spring Boot 3.4.5 + MyBatis-Plus + MySQL
```

## 快速开始

### 前端

```bash
cd cs-major-2026-vue
npm install
npm run dev        # 开发服务器（地址见 vite.config.js 的 server.host）
npm run build      # 打包到 dist/
npm run verify     # 数据自检，改动 src/data/*.js 后必跑
```

`npm run verify` 会校验：逐图击杀/死亡之和能否对齐系列赛合计、比分与回合数是否吻合、
六维雷达是否可由真实字段推导、对位选手能否解析并分属两队、veto 顺序是否与赛程一致。
全部通过才退出码 0。

### 后端

```bash
cd springBootTest
./mvnw spring-boot:run
```

数据库连接在 `src/main/resources/application.properties`（默认 `wakes_major` 库）。
启动时 `spring.sql.init` 会执行 `db/schema.sql` + `db/data.sql` 完成建表与灌数据，
**先清空再落库**，因此重复启动是幂等的。需要手工整库重建时执行 `sql/wakes_major.sql`。

接口（前缀 `/api`）：`/event`、`/teams`、`/players`、`/matches`、`/stats/map`、`/stats/series`、`/user/*`。

> 前端在启动时拉取一次全量数据并原位替换本地静态数据；后端不可用时静默回退到本地数据，页面照常可用。

## 数据口径

- 统计范围：**四强淘汰赛**（半决赛 2 场 + 季军赛 + 总决赛），共 9 张图。
- `Rating 3.0 / ADR / KAST / K-D` 全部由逐图记分板推导，系列赛合计按回合数加权。
- 六维雷达中「狙击 / 道具 / 残局」三维以角色权重为主、真实字段调制 —— 逐图记分板不公布逐人的
  AWP 击杀、道具伤害与残局次数，这两项无法逐人取真实值，页面内已注明。
- 外设、DPI、灵敏度为确定性演示数据（HLTV 不提供）。

## 名次

| 名次 | 战队 | 备注 |
|------|------|------|
| 冠军 | FURIA | 队史首座 Major；molodoy 赛事 MVP |
| 亚军 | NAVI | Major 三冠王冲击失利 |
| 季军 | G2 | Major 史上首场季军赛胜者 |
| 殿军 | 1WIN | 八强爆冷横扫 Vitality |
