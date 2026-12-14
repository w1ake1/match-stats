<script setup>
/* ============================================================
   登录首屏（网站打开的第一屏）
   - 账号密码登录：走后端 POST /api/user/login（后端不可用时
     回退本机账号比对，保证演示流程可用）
   - 游客登录：一键进入，可浏览公开内容，但「选图提醒」等
     需要账号的功能会被拦截并提示
   - 注册入口：跳转原有注册页（保留其全部校验逻辑）
   ============================================================ */
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast, saveUser, navigateTo } from '../store/app'
import { loginUser } from '../api'
import LoginVideoBg from '../components/LoginVideoBg.vue'

const route = useRoute()
const router = useRouter()

const form = reactive({ nick: '', pw: '' })
const loading = ref(false)
const showPw = ref(false)
const err = ref('')

function fillDemo() {
  form.nick = 'testfan'
  form.pw = '12345678'
  err.value = ''
}

/** 本机兜底账号（后端不可用时使用） */
const LOCAL_FALLBACK = { nick: 'testfan', password: '12345678' }

async function submit() {
  const nick = form.nick.trim()
  if (!nick) { err.value = '请输入昵称'; return }
  if (!form.pw) { err.value = '请输入密码'; return }

  loading.value = true
  err.value = ''
  try {
    const u = await loginUser({ nick, password: form.pw })
    saveUser({ nick: u.nick || nick, email: u.email || '', team: u.team || '', topics: u.topics || [] })
    toast('欢迎回来，' + (u.nick || nick))
    goHome()
  } catch (e) {
    if (e.biz) {
      err.value = e.message || '昵称或密码错误'
    } else {
      // 后端未连接：与本机兜底账号比对
      if (nick === LOCAL_FALLBACK.nick && form.pw === LOCAL_FALLBACK.password) {
        saveUser({ nick, email: 'testfan@example.com', team: 'furia', topics: [] })
        toast('后端未连接，已用本机账号登录')
        goHome()
      } else {
        err.value = '服务未连接，且账号密码与本机记录不符'
      }
    }
  } finally {
    loading.value = false
  }
}

function guestLogin() {
  saveUser({ nick: '游客', email: '游客模式 · 仅可浏览公开内容', team: '', topics: [], guest: true })
  toast('已进入游客模式，部分功能需登录后使用')
  goHome()
}

/** 登录（含游客登录/本机兜底）后回到被守卫拦下的原目标。
    只允许站内绝对路径，避免 redirect 被塞成外链。 */
function goHome() {
  // 每次从登录页进入主页面都重播开屏：清掉开屏的“本次会话已播放”标记。
  // 这样 EventLayout 重新挂载时 SplashScreen 会重新走一遍加载屏 + 视频。
  try { sessionStorage.removeItem('cs-major-2026-splash-done') } catch (_) {}
  const redirect = String(route.query.redirect || '')
  if (redirect.startsWith('/') && !redirect.startsWith('//')) {
    router.replace(redirect)
  } else {
    navigateTo('overview')
  }
}
</script>

<template>
  <section class="auth-first">
    <LoginVideoBg />
    <div class="af-card card sheen">
      <div class="af-brand">
        <span class="af-logo">
          <svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3a2 2 0 0 1-2 4M7 5H4a2 2 0 0 0 2 4"/></svg>
        </span>
        <b>CS 赛事查询</b>
        <span>PGL 新加坡 Major 2026</span>
      </div>

      <h1 class="af-title">登录<em>赛事账号</em></h1>
      <p class="af-sub">关注战队与选手、订阅赛程提醒、收藏雷达与外设配置。</p>

      <form class="af-form" novalidate autocomplete="off" @submit.prevent="submit">
        <div class="fg" :class="{ bad: !!err && !loading }">
          <label for="l-nick">昵称</label>
          <div class="ipt">
            <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input id="l-nick" v-model="form.nick" type="text" placeholder="游戏昵称，如 testfan" maxlength="16">
          </div>
        </div>

        <div class="fg" :class="{ bad: !!err && !loading }">
          <label for="l-pw">密码</label>
          <div class="ipt">
            <svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
            <input id="l-pw" v-model="form.pw" :type="showPw ? 'text' : 'password'" placeholder="密码" maxlength="32">
            <button class="pw-eye" type="button" :title="showPw ? '隐藏密码' : '显示密码'" @click="showPw = !showPw">
              <svg v-if="showPw" viewBox="0 0 24 24"><path d="M17.94 17.94A10.5 10.5 0 0 1 12 19.5C5 19.5 2 12 2 12a17 17 0 0 1 4.13-5.4M9.9 4.74A9.9 9.9 0 0 1 12 4.5c7 0 10 7.5 10 7.5a17 17 0 0 1-2.16 3.19M1 1l22 22"/></svg>
              <svg v-else viewBox="0 0 24 24"><path d="M1 12s4-7.5 11-7.5S23 12 23 12s-4 7.5-11 7.5S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>

        <p v-if="err" class="af-err">{{ err }}</p>

        <button class="af-login sheen" type="submit" :disabled="loading">
          {{ loading ? '登录中…' : '登录' }}
        </button>
      </form>

      <div class="af-divider"><span>或</span></div>

      <button class="af-guest sheen" type="button" @click="guestLogin">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5s1.2 1.5 3.5 1.5 3.5-1.5 3.5-1.5"/></svg>
        游客登录 · 先逛逛
      </button>

      <p class="af-reg">
        还没有账号？
        <RouterLink class="af-reg-link" :to="{ path: '/register', query: route.query }">立即注册 →</RouterLink>
      </p>

      <button class="af-demo" type="button" @click="fillDemo">填入演示账号</button>
    </div>
  </section>
</template>

<style scoped>
/* relative 作为视频背景的定位参照；isolation 隔离层级，避免背景
   与全局 .bg-deco（z-index:-1）互相干扰 */
.auth-first{position:relative;isolation:isolate;overflow:hidden;
  min-height:calc(100vh - 66px);display:grid;place-items:center;padding:40px 20px}
/* 表单卡片浮在视频背景之上；用不透明底色保证任何视频帧下都可读 */
.af-card{position:relative;z-index:1;width:min(430px,100%);padding:34px 34px 26px;border-radius:14px;
  background:var(--panel-solid);backdrop-filter:blur(4px)}

.af-brand{display:flex;align-items:center;gap:11px;margin-bottom:20px}
.af-logo{width:40px;height:40px;border-radius:9px;display:grid;place-items:center;
  background:linear-gradient(135deg,#e8bd5c,#d9a640);box-shadow:0 8px 22px -6px rgba(232,189,92,.7)}
.af-logo svg{width:22px;height:22px;stroke:#1d1608;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.af-brand b{font-size:15px;font-weight:800}
.af-brand span{font-size:10px;letter-spacing:2px;color:var(--muted2);font-weight:600}

.af-title{font-size:27px;font-weight:900}
.af-title em{font-style:normal;background:linear-gradient(100deg,var(--accent),var(--accent2));
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.af-sub{margin-top:8px;font-size:13px;color:var(--muted)}

.af-form{margin-top:22px;display:grid;gap:16px}
.pw-eye{border:0;background:none;cursor:pointer;display:grid;place-items:center;padding:2px}
.pw-eye svg{width:17px;height:17px;stroke:var(--muted);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pw-eye:hover svg{stroke:var(--text)}

.af-err{font-size:12.5px;color:var(--loss);background:var(--loss-soft);
  border:1px solid var(--loss);border-radius:8px;padding:9px 13px}

.af-login{margin-top:2px;padding:13px;border:0;border-radius:9px;cursor:pointer;
  font-size:15px;font-weight:800;color:#fff;letter-spacing:2px;
  background:linear-gradient(120deg,var(--accent),var(--accent2));
  box-shadow:0 10px 26px -8px var(--accent);transition:transform .2s,filter .2s}
.af-login:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.08)}
.af-login:disabled{opacity:.65;cursor:wait}

.af-divider{display:flex;align-items:center;gap:14px;margin:20px 0 14px;color:var(--muted2);font-size:12px}
.af-divider::before,.af-divider::after{content:"";flex:1;height:1px;background:var(--border)}

.af-guest{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;
  padding:12px;border-radius:9px;border:1px dashed var(--border-strong);background:transparent;
  font-size:14px;font-weight:700;color:var(--text);transition:border-color .2s,background .2s,transform .2s}
.af-guest:hover{border-color:var(--accent2);background:var(--panel);transform:translateY(-1px)}
.af-guest svg{width:18px;height:18px;stroke:var(--accent2);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

.af-reg{margin-top:18px;text-align:center;font-size:13px;color:var(--muted)}
.af-reg-link{color:var(--accent2);font-weight:700}
.af-reg-link:hover{text-decoration:underline}

.af-demo{margin:14px auto 0;display:block;border:0;background:none;cursor:pointer;
  font-size:12px;color:var(--muted2);text-decoration:underline dotted}
.af-demo:hover{color:var(--muted)}
</style>
