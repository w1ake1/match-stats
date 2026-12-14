# IEM 科隆 Major 2026 · CS 赛事查询系统（Vue 3 版）

由单文件 `index.html` 改造而成的 **Vue 3 + Vite** 工程，视觉与交互与原版保持一致。

## 快速开始

**方式一（推荐，最简单）：双击 `start.bat`**

脚本会自动进入本目录、检查依赖（缺了会先 `npm install`）并启动开发服务器，
然后浏览器打开 **http://192.168.68.17:5173/** 即可。关掉黑窗口即停止服务。

**方式二：命令行**

```bash
cd cs-major-2026-vue
npm install        # 仅首次需要（本机已装过，可跳过）
npm run dev        # 开发服务器，默认 http://192.168.68.17:5173
```

生产构建与本地预览：

```bash
npm run build      # 打包到 dist/
npm run preview    # 预览打包结果（默认 http://localhost:4173）
npm run verify     # 数据自检：逐图战绩 / 系列赛合计 / 六维雷达 / 对位 / veto 一致性
```

> 改动 `src/data/*.js` 里的赛事数据后，**先跑 `npm run verify`**。它会校验逐图击杀与死亡之和
> 能否加总对齐系列赛合计、比分与回合数是否吻合、对位选手能否解析并分属两队、veto 选图顺序
> 与赛程是否一致，全部通过才退出码 0。

> 打包产物使用的是 ES Module，直接双击 `dist/index.html` 会因浏览器 file:// 协议限制而白屏，
> 请用 `npm run preview` 或任意静态服务器（如 `npx serve dist`）访问。

> 端口被占用时 Vite 会自动改用 5174、5175…，请看终端里打印的实际地址。

> 当前 `vite.config.js` 将开发服务器绑定在本机以太网 IPv4 `192.168.68.17`，因此请用上面的 IP 地址访问；`localhost:5173` 不再监听。`npm run preview` 未改绑定，仍默认 `http://localhost:4173`。

## 目录结构

```
cs-major-2026-vue/
├─ start.bat                  # 双击启动（等价于 npm run dev）
├─ index.html                 # 页面骨架（挂载 #app）
├─ vite.config.js             # Vite 配置
├─ package.json
└─ src/
   ├─ main.js                 # 入口：创建应用 + 挂载路由 + 引入全局样式
   ├─ App.vue                 # 布局总装：背景装饰 / 顶栏 / <RouterView> / 页脚 / Toast
   ├─ router/
   │  └─ index.js             # 路由表（hash 模式）：概览/选手雷达/明星选手/外设/选图对位 + 登录 + 注册
   ├─ layouts/
   │  └─ EventLayout.vue      # 赛事子页面共享布局：头条 + 面包屑 + 子页面导航 + <RouterView>
   ├─ views/
   │  ├─ OverviewView.vue     # 赛事概览页（/overview）：冠军宣传 + 四强 + 对阵
   │  ├─ PlayersView.vue      # 选手雷达页（/players）：六维雷达 + 战绩总表
   │  ├─ PlayerSpotlightView.vue # 明星选手页（/stars/:player?）：主视觉海报 + 生涯荣誉
   │  ├─ GearView.vue         # 外设装备页（/gear）：外设表 + eDPI
   │  ├─ DraftView.vue        # 选图对位页（/draft）：Veto + 逐图战绩 + 对位
   │  ├─ AuthView.vue         # 登录首屏：账号登录 / 游客登录 / 注册入口
   │  └─ RegisterView.vue     # 注册页：表单 / 校验 / 成功态
   ├─ api/
   │  └─ index.js             # 后端接口层：启动拉全量数据覆盖本地静态数据 + 账号接口
   ├─ styles/
   │  ├─ main.css             # 原 <style> 全量迁移（主题变量、动画、响应式）
   │  ├─ wanmei.css           # 版式增强层
   │  └─ themes.css           # 配色风格层（必须最后加载，覆盖语义变量）
   ├─ data/
   │  ├─ event.js             # 赛事 / 四强 / 名单 / 对阵 / veto / 六维定义 / 外设库
   │  ├─ playerSpotlight.js   # 明星选手页的名称与图片素材
   │  └─ stats.js             # 选手战绩：逐图 + 系列赛合计（全部取自 HLTV）
   ├─ utils/
   │  ├─ random.js            # hashStr / mulberry32 / pick / clamp / 滚动
   │  └─ players.js           # 由真实战绩推导淘汰赛汇总与六维雷达 + 查询辅助
   ├─ store/
   │  └─ app.js               # 全局状态（筛选、主题、Toast、查询与页面跳转逻辑）
   ├─ composables/
   │  ├─ useInk.js            # 滑动墨块动效（子页面导航 / 筛选按钮）
   │  └─ useRipple.js         # 点击涟漪（document 事件委托）
   └─ components/
      ├─ TheHeader.vue        # 顶栏：品牌 / 导航 / 分享 / 主题切换 / 注册入口·账号菜单
      ├─ HeroEvent.vue        # 赛事头条：标题 / 信息 / 查询栏 / 快捷入口
      ├─ PageNav.vue          # 子页面导航（真实 URL，跟随路由高亮 + 墨块动效）
      ├─ Breadcrumb.vue       # 面包屑（由路由 meta 自动生成）
      ├─ PageHeader.vue       # 子页面统一标题区
      ├─ FiltersBar.vue       # 通用筛选按钮组（带墨块动效，支持无圆点模式）
      ├─ OverviewPanel.vue    # 赛事概览面板
      ├─ TeamCard.vue         # 四强队伍卡
      ├─ MatchCard.vue        # 对阵卡（半决赛 / 总决赛）
      ├─ PlayersPanel.vue     # 选手雷达面板 + 淘汰赛战绩总表 + 六维口径图例
      ├─ PlayerCard.vue       # 选手卡片（真实 K-D / ADR / KAST / Rating 3.0）
      ├─ RadarChart.vue       # 六维雷达图（纯 SVG 手写，无第三方图表库）
      ├─ GearPanel.vue        # 外设装备表格
      ├─ DraftPanel.vue       # 选图对位面板
      ├─ MapCompare.vue       # 地图胜率对比条（演示数据）
      ├─ MapBoard.vue         # 逐图选手战绩表（10 人 × 每张图）
      ├─ DuelCard.vue         # 关键对位卡（数值直接取自逐图战绩）
      ├─ AppFooter.vue        # 页脚
      └─ ToastHost.vue        # 全局提示
```

## 改造要点（单文件 → Vue 组件化）

| 原实现 | Vue 版实现 |
| --- | --- |
| 字符串拼接 `innerHTML` 渲染 | 组件 + `v-for` / `v-if` 模板渲染 |
| 手写 `$` / `$$` DOM 查询 | 响应式状态驱动（`store/app.js`） |
| 手动 `classList.toggle('hidden')` 切面板 | 四个模块拆为独立路由子页面（`v-show` + `state.tab` → `vue-router` 嵌套路由） |
| `attachInk / paintInk` 全局数组 | `useInk()` 组合式函数（每个容器独立管理） |
| `document` 委托的涟漪 | `useRipple()`（组件挂载时注册、卸载时注销） |
| 一次性 `renderXxx()` 初始化 | `computed` 派生，数据变化自动重渲染 |
| 事件 `onclick` 赋值 | 模板 `@click` 绑定 |

保留不变的部分：

- 全部 CSS（主题变量、sheen 高光、涟漪、抖动、rise/radarIn 等动画）
- 外设 / DPI / 灵敏度使用 `hashStr` + `mulberry32` **确定性随机**，每次刷新数值一致
- 查询交互：命中选手 → 跳选手雷达页并高亮定位；命中战队 → 回概览页并滚动；模糊匹配 → 高亮全部命中
- 支持 `#/players?q=NiKo` 直达链接、复制分享链接、深浅主题切换
- 旧的 `?q=NiKo&tab=players#/` 形式分享链接会在进入时自动迁移到新地址

## 数据来源与口径

真实数据来自 **HLTV**（`hltv.org/major` 专题页与各场比赛的逐图统计页）：

| 内容 | 来源 | 口径 |
| --- | --- | --- |
| 赛事信息、赛果、veto、奖金 | HLTV 赛事页 / 比赛页 | — |
| 逐图选手战绩（7 张图 × 10 人） | `/stats/matches/mapstatsid/*` 逐图页 | Rating 3.0 |
| 系列赛合计、对位数值 | 比赛页「All」页签 | Rating 3.0 |
| 地图半场比分 | HLTV 逐图页括号内的半场数据 | — |

**六维雷达**（`METRIC_KEYS`）按以下方式取值，定义写在 `data/event.js` 顶部：

| 维度 | 取值 | 是否 HLTV 直接字段 |
| --- | --- | --- |
| 战局影响力 | Rating 3.0 线性映射 [0.70, 1.55] | ✅ 直接 |
| 场伤 | ADR 线性映射 [45, 105] | ✅ 直接 |
| 突破 | KPR [0.45, 0.95] 与 K/D [0.70, 1.60] 各半 | 由真实击杀/回合/死亡推导 |
| 狙击 | 位置权重 + Rating 调制 | ❌ 位置加权 |
| 道具 | 位置权重 + KAST [55, 90] 调制 | KAST 直接，权重为位置先验 |
| 残局 | 位置权重 + Rating + K/D | 权重为主，两项真实字段调制 |

> 之所以「狙击 / 道具 / 残局」不能逐人取真实值：HLTV 的选手统计只公布每张图
> 「AWP 击杀最多 / 首杀最多 / 残局最多」的**领跑者**，不提供逐选手的 AWP 击杀数、
> 道具伤害与残局次数。这三项因此按比赛位置加权，属推算而非实测。

**已知口径差异**：页面上的选手数据是**淘汰赛阶段**（半决赛 + 决赛），每人只有 2–6 张图，
单场波动会被放大。全赛事阶段的口径不同 —— donk 全赛事 1.46 为最高，m0NESY 以 1.25 获赛事 MVP。


## 页面与路由

采用 **hash 模式**（`createWebHashHistory`），因此打包后放到任意静态服务器都能直接访问，刷新不会 404。

赛事的四个模块**各自是独立子页面**，可单独访问、刷新、收藏与分享；它们共享 `EventLayout`，
所以切页时只有内容区换页，页头 / 面包屑 / 子页面导航不会重新挂载，视觉保持连续。

| 地址 | 页面 | 说明 |
| --- | --- | --- |
| `http://192.168.68.17:5173/` | → 重定向到 `/overview` | — |
| `http://192.168.68.17:5173/#/overview` | 赛事概览 | 冠军宣传 + 四强队伍 + 八强/半决赛/决赛对阵 |
| `http://192.168.68.17:5173/#/players` | 选手雷达 | 六维雷达 + 淘汰赛战绩总表 |
| `http://192.168.68.17:5173/#/stars/niko` | 明星选手 | 四位选手的主视觉海报，标题随选手切换 |
| `http://192.168.68.17:5173/#/gear` | 外设装备 | 外设清单 + DPI / eDPI |
| `http://192.168.68.17:5173/#/draft` | 选图对位 | Veto + 逐图战绩 + 关键对位（游客不可用） |
| `http://192.168.68.17:5173/#/auth` | 登录首屏 | 账号登录 / 游客登录 / 注册入口 |
| `http://192.168.68.17:5173/#/register` | 注册页 | — |
| `http://192.168.68.17:5173/#/players?q=NiKo` | 选手雷达 + 查询直达 | 进入即定位并高亮 |

> 未登录访问任意页面都会被送到 `/#/auth`，并在 `?redirect=` 里记住原地址；登录/注册完成后自动回跳，分享链接里的 `?q=` 也会一并恢复。

导航入口有两处，均跟随当前路由高亮：顶栏 `.nav`（≥940px 显示）与内容区上方的
`PageNav`（窄屏可横向滑动）。面包屑由路由 `meta.label` 自动生成，新增子页面只需在
`router/index.js` 的 children 里补一条记录。

> 顶栏右侧：未注册时显示「注册」按钮；注册后显示昵称与首字母头像，点开可退出登录
> （退出后会回到登录首屏）。

## 注册页（`/#/register`）

**字段**：游戏昵称 \*、邮箱 \*、密码 \*、确认密码 \*、主队（选填）、订阅内容（多选）、服务条款 \*

**校验**：失焦后即时提示，提交时整体校验并聚焦第一个出错项。

| 字段 | 规则 |
| --- | --- |
| 昵称 | 3–16 位字母 / 数字 / 下划线 / 连字符；若与项目已收录的选手重名，提示「已被占用」 |
| 邮箱 | 常规邮箱格式 |
| 密码 | ≥ 8 位且同时含字母与数字；输入框右侧眼睛按钮可切换明文 |
| 密码强度 | 四段强度条：长度不足为「弱」，再按字符种类递进到「很强」 |
| 确认密码 | 需与密码完全一致 |
| 服务条款 | 必须勾选，否则拦截提交 |

**提交**：按钮进入 loading → 约 900ms 后显示成功态，可「进入赛事首页」或「再注册一个」。

**存储**：优先提交后端 `POST /api/user/register`（服务端会再次校验昵称占用）；昵称失焦时还会调用 `GET /api/user/check-nick` 查询已注册用户，命中即提示「已被注册」。后端不可用时静默跳过查重，并在提交后回退为写入浏览器 `localStorage`（key：`cs-major-2026-user`），保证演示流程可用。顶栏据此显示登录态，清除浏览器数据即等于注销本机账号。

**登录首屏与回跳**：路由守卫要求登录，未登录访问任意页面都会跳到 `/#/auth`，并把原地址记在 `?redirect=` 里；登录、游客登录、注册完成后都会回到原目标（包括 `#/players?q=NiKo` 这类分享链接）。游客可浏览公开页面，但 `/#/draft` 会被拦回概览。
