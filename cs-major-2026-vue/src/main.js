import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/main.css'
import './styles/wanmei.css'
/* 配色风格层必须最后加载：它覆盖上面两层定义的语义变量 */
import './styles/themes.css'
import { initRemoteData } from './api'

async function bootstrap() {
  // 启动时优先从 Spring Boot 后端拉取赛事数据；
  // 后端未启动时回退到本地静态演示数据，页面照常可用
  await initRemoteData()
  const app = createApp(App)
  app.use(router)
  // 等初始导航（含登录守卫的重定向）解析完成再挂载：主题默认值依赖
  // App.vue 里 route.name，若挂载过早会拿到空路由而误用浅色，闪一下再变深
  await router.isReady()
  app.mount('#app')
}

bootstrap()
