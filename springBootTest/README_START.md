# wakes-major 项目说明（README_START.md）

## 一、项目现状

本系统为「IEM 科隆 Major 2026 CS 赛事查询」全栈项目：

| 部分 | 路径 | 技术栈 | 端口 |
|------|------|--------|------|
| 后端 | C:\Users\Administrator\Desktop\wake\springBootTest | Spring Boot 3.4.5 + MyBatis-Plus 3.5.7 + MySQL + Maven + JDK17 | 8080 |
| 前端 | C:\Users\Administrator\Desktop\wake\cs-major-2026-vue | Vue 3 + Vite | 5173 |

数据库：本地 MySQL，库名 wakes_major，账号 root / 密码 123456。
后端启动时通过 spring.sql.init 自动建库、建表、灌入种子数据（幂等，可重复启动），
因此无需手动导入 SQL；如需手工初始化，可执行 sql\wakes_major.sql。

## 二、已完成的改造内容

1. **后端结构**：entity / mapper / service / service.impl / controller / common(Result) / config(CORS 跨域) 全部就绪，持久层统一 MyBatis-Plus（BaseMapper + ServiceImpl），无 XML。
2. **REST 接口**（前缀 /api，与前端 src/api/index.js 完全对应）：
   - GET  /api/event          赛事信息 + 头条数据条
   - GET  /api/teams          战队列表（top4 区分四强/八强）
   - GET  /api/players        选手列表（含六维雷达与外设数据）
   - GET  /api/matches        淘汰赛对阵（半决赛/决赛 + 四分之一决赛）
   - GET  /api/stats/map      逐图战绩
   - GET  /api/stats/series   系列赛合计与回合数
   - POST /api/user/register  注册
   - GET  /api/user/check-nick 昵称占用检查
   - POST /api/user/login     登录
3. **跨域**：后端 CorsConfig 白名单放行（192.168.68.17:5173 / 192.168.68.17:8080）+ 前端 Vite 代理 /api → 192.168.68.17:8080，双保险。
4. **SQL 文件**：sql\wakes_major.sql（334 行，含建库建表 + 种子数据，可直接导入）。
   classpath:db\schema.sql、db\data.sql 供启动时自动初始化使用。
5. **启动优化**：MyBatis 日志关闭、SQL 初始化容错、日志格式精简；无多余 starter。
6. **启停脚本**：启动.bat / 停止.bat（GBK 编码，全相对路径）。
7. **前端 2026-10-16 视觉与登录改造**：
   - 桌面三个海报文件夹（cs2海报/比赛海报/夺冠海报）共 6 图已复制到
     前端 src/assets/posters/，由 PosterBackground.vue 做全屏背景轮播
     （7 秒交叉淡入 + Ken Burns 推近 + 暗化遮罩，任意比例 cover 铺满）。
   - 新增猎鹰 FALCONS 专属夺冠宣传板块 FalconsChampion.vue
     （流金标题、荣誉数据、晋级之路、四强速览，金色主题与整站一致）。
   - 登录首屏：新增 AuthView.vue（/auth 路由），路由守卫强制未登录
     先登录；支持账号密码登录（后端 /api/user/login，后端不可用时
     回退本机演示账号 testfan/12345678）、游客登录（可浏览公开内容，
     「选图提醒」Tab 会被拦截提示需登录）、注册入口跳原注册页。

## 三、下次启动的固定步骤

**方式一（推荐）：**
1. 双击运行 `启动.bat`（位于 C:\Users\Administrator\Desktop\wake\springBootTest 根目录）。
2. 脚本自动：检查 target 无 jar 则 mvnw 打包 → 启动后端 → 检查 node_modules 则 npm install → 启动前端。
3. 浏览器访问 http://192.168.68.17:5173/
4. 停止时双击 `停止.bat`。

**方式二（IDEA 手动）：**
1. 确保 MySQL 服务已启动。
2. 运行 SpringboottestApplication（或先 mvnw clean package -DskipTests 再 java -jar）。
3. 前端目录执行 npm install（若 node_modules 不存在）→ npm run dev。

## 四、注意事项

- node_modules 与 target 每次开机会被清空，属正常现象，启动脚本会自动重建。
- 后端日志见根目录 backend-run.log。
- 数据由 tools\ 目录下的生成脚本产出（dump-seed / gen-sql / gen-java），如需调整数据可修改 tools\seed.json 后重新生成。
- 前端在后端不可用时自动回退本地演示数据，页面仍可访问。
- 前后端地址统一使用本机以太网 IPv4（当前为 192.168.68.17），Vite 绑定该 IP 后 `localhost:5173` 不再监听；换网络时需同步 vite.config.js / .env.example / CorsConfig.java / application.properties / 两个启动脚本，并重新给 MySQL 授权新的 IP 与主机名。
