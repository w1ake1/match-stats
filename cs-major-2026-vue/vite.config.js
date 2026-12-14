import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  // 后端地址统一收敛到这里：默认指向本机以太网 IPv4（192.168.68.17:8080）。
  // 需要换网络/其它机器调试真机时，用 VITE_BACKEND_ORIGIN 覆盖即可，无需改代码。
  const env = loadEnv(mode, process.cwd(), '')
  const backendOrigin = env.VITE_BACKEND_ORIGIN || 'http://192.168.68.17:8080'

  return {
    plugins: [vue()],
    base: './',
    server: {
      host: '192.168.68.17',
      port: 5173,
      open: false,
      proxy: {
        // 前端统一走 /api 相对路径，开发服代理到 Spring Boot 后端（后端也已配置跨域）
        '/api': {
          target: backendOrigin,
          changeOrigin: true
        }
      }
    },
    build: {
      outDir: 'dist'
    }
  }
})
