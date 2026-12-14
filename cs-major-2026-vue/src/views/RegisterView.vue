<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { TEAMS } from '../data/event'
import { PLAYERS } from '../utils/players'
import { toast, navigateTo, saveUser } from '../store/app'
import { registerUser, checkNick } from '../api'

const route = useRoute()
const router = useRouter()

const NICK_RE = /^[A-Za-z0-9_-]{3,16}$/
const MAIL_RE = /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/

/** 昵称规则提示（写在一处，模板与校验共用） */
const NICK_RULE = '3–16 位，仅限字母、数字、下划线或连字符'

const TOPICS = [
  { key: 'result', label: '赛果速报' },
  { key: 'player', label: '选手雷达' },
  { key: 'gear', label: '外设榜单' },
  { key: 'draft', label: '选图提醒' }
]

const BENEFITS = [
  { d: 'M4 4h16v12H4zM8 20h8M12 16v4', t: '关注战队与选手', s: '赛程、赛果第一时间推送给你' },
  { d: 'M12 3l7 4v5c0 5-3 7.5-7 9-4-1.5-7-4-7-9V7z', t: '选手雷达对比', s: '收藏六维数据卡，随时横向比较' },
  { d: 'M4 5h16v14H4zM9 12l2 2 4-4', t: '外设配置同步', s: 'DPI / eDPI 与手感设置一键回看' },
  { d: 'M3 6h18M3 12h18M3 18h12', t: '选图对位提醒', s: '赛前拿到 BP 路线与对位分析' }
]

const form = reactive({
  nick: '',
  email: '',
  pw: '',
  pw2: '',
  team: '',
  topics: ['result', 'player'],
  agree: false
})

/** 字段是否已失焦（失焦后才提示错误，避免边打字边报红） */
const touched = reactive({ nick: false, email: false, pw: false, pw2: false, agree: false })
const submitted = ref(false)
const loading = ref(false)
const done = ref(false)
const showPw = ref(false)

/* ---------------- 校验 ---------------- */

/** 后端查重结果：已注册用户（不只是选手）也算占用。
    后端未启动时保持空串，注册流程仍可走本机兜底。 */
const remoteNickTaken = ref('')
let nickCheckSeq = 0

/** 昵称是否命中已收录选手（趣味彩蛋：真实数据里存在的 ID 视为已占用） */
const nickTaken = computed(() => {
  const k = form.nick.trim().toLowerCase()
  return k ? (PLAYERS.find(p => p.nick.toLowerCase() === k) || null) : null
})

const errors = computed(() => {
  const e = {}
  const nick = form.nick.trim()
  const mail = form.email.trim()

  if (!nick) e.nick = '请输入游戏昵称'
  else if (!NICK_RE.test(nick)) e.nick = NICK_RULE
  else if (nickTaken.value) e.nick = '该昵称已被选手 ' + nickTaken.value.nick + ' 占用，换一个试试'
  else if (remoteNickTaken.value) e.nick = remoteNickTaken.value

  if (!mail) e.email = '请输入邮箱'
  else if (!MAIL_RE.test(mail)) e.email = '邮箱格式不正确，例如 you@example.com'

  if (!form.pw) e.pw = '请输入密码'
  else if (form.pw.length < 8) e.pw = '密码至少 8 位'
  else if (!/[A-Za-z]/.test(form.pw) || !/\d/.test(form.pw)) e.pw = '密码需同时包含字母和数字'

  if (!form.pw2) e.pw2 = '请再次输入密码'
  else if (form.pw2 !== form.pw) e.pw2 = '两次输入的密码不一致'

  if (!form.agree) e.agree = '请先阅读并同意服务条款'
  return e
})

const firstErr = k => (touched[k] || submitted.value ? errors.value[k] : '')
const okMark = k => (touched[k] || submitted.value) && !errors.value[k]
const bad = k => !!firstErr(k)

/** 密码强度：1 弱 / 2 一般 / 3 较强 / 4 很强 */
const PW_LABELS = ['', '弱', '一般', '较强', '很强']
const pwLevel = computed(() => {
  const v = form.pw
  if (!v) return 0
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(v)).length
  if (v.length < 8) return 1
  return Math.min(1 + kinds, 4)
})

/* ---------------- 交互 ---------------- */

/* 昵称一改动就清掉上一轮后端查重提示，并让在途响应作废 */
watch(() => form.nick, () => {
  remoteNickTaken.value = ''
  nickCheckSeq++
})

/** 失焦时向后端确认昵称是否已被已注册用户占用（本地只认得选手名单）。
    后端未连接时静默跳过，不打断本机演示流程。 */
async function verifyNick() {
  const nick = form.nick.trim()
  const seq = ++nickCheckSeq
  if (!nick || !NICK_RE.test(nick) || nickTaken.value) return
  try {
    const r = await checkNick(nick)
    if (seq === nickCheckSeq && r && r.taken) {
      remoteNickTaken.value = r.msg || '该昵称已被占用'
    }
  } catch (_) {
    /* 后端未连接：保持 remoteNickTaken 为空 */
  }
}

function onNickBlur() {
  touched.nick = true
  verifyNick()
}

function toggleTopic(k) {
  const i = form.topics.indexOf(k)
  if (i < 0) form.topics.push(k)
  else form.topics.splice(i, 1)
}

async function submit() {
  submitted.value = true
  const keys = Object.keys(errors.value)
  if (keys.length) {
    toast(errors.value[keys[0]])
    await nextTick()
    // 条款是 label.agree 结构，不属于 .fg，选择器要一并覆盖
    const el = document.querySelector('.fg.bad input, .agree.bad input')
    if (el) el.focus()
    return
  }

  loading.value = true
  const payload = {
    nick: form.nick.trim(),
    email: form.email.trim(),
    password: form.pw,
    team: form.team,
    topics: [...form.topics]
  }
  try {
    // 优先写入后端 MySQL（服务端会再次校验昵称占用）
    await registerUser(payload)
    saveUser({ nick: payload.nick, email: payload.email, team: payload.team, topics: payload.topics })
    done.value = true
    toast('注册成功，欢迎加入 ' + payload.nick)
  } catch (e) {
    if (e.biz) {
      // 业务失败（如昵称已被占用），不入库也不落本机
      toast(e.message)
    } else {
      // 后端未启动：回退为本机保存，保证演示流程可用
      saveUser({ nick: payload.nick, email: payload.email, team: payload.team, topics: payload.topics })
      done.value = true
      toast('后端未连接，账号已保存到本机浏览器')
    }
  } finally {
    loading.value = false
  }
}

function reset() {
  done.value = false
  submitted.value = false
  Object.keys(touched).forEach(k => { touched[k] = false })
  form.nick = ''
  form.email = ''
  form.pw = ''
  form.pw2 = ''
  form.team = ''
  form.topics = ['result', 'player']
  form.agree = false
  showPw.value = false
}

/** 注册成功后回到被登录守卫拦下的原目标（来自分享链接时） */
function goHome() {
  const redirect = String(route.query.redirect || '')
  if (redirect.startsWith('/') && !redirect.startsWith('//')) router.replace(redirect)
  else navigateTo('overview')
}

const teamName = computed(() => {
  const t = TEAMS.find(x => x.id === form.team)
  return t ? t.name : ''
})

const topicNames = computed(() => {
  const list = TOPICS.filter(t => form.topics.includes(t.key)).map(t => t.label)
  return list.length ? list.join(' · ') : '暂未订阅'
})
</script>

<template>
  <section class="hero auth-hero">
    <div class="wrap">
      <span class="kicker">
        <span class="tier">FREE</span>赛事账号 · 30 秒创建
      </span>
      <h1>创建你的<em>赛事账号</em></h1>
      <p>关注战队与选手、订阅赛程提醒、收藏选手雷达与外设配置。注册后可在任意设备接续你的关注列表。</p>
    </div>
  </section>

  <main class="wrap">
    <div class="auth-grid">
      <!-- ========== 表单卡 ========== -->
      <section class="card auth-card">
        <div class="card-t">
          <svg viewBox="0 0 24 24">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6M22 11h-6" />
          </svg>
          注册信息
          <small>带 * 为必填</small>
        </div>

        <!-- 成功态 -->
        <div v-if="done" class="done">
          <div class="tick">
            <svg viewBox="0 0 24 24"><path d="M4 12.5l5.2 5.2L20 7" /></svg>
          </div>
          <h2>注册完成，欢迎加入</h2>
          <p class="done-sub">
            账号 <b>{{ form.nick }}</b> 已创建<template v-if="teamName">，主队 <b>{{ teamName }}</b></template>。
          </p>
          <p class="done-note">已为你订阅：{{ topicNames }}</p>
          <div class="done-acts">
            <button class="btn-go sheen" type="button" @click="goHome">进入赛事首页</button>
            <button class="btn-ghost sheen" type="button" @click="reset">再注册一个</button>
          </div>
        </div>

        <!-- 表单 -->
        <form v-else class="auth-form" novalidate autocomplete="off" @submit.prevent="submit">
          <!-- 昵称 -->
          <div class="fg" :class="{ bad: bad('nick'), ok: okMark('nick') }">
            <label for="r-nick">游戏昵称 <b class="req">*</b></label>
            <div class="ipt">
              <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
              <input
                id="r-nick"
                v-model="form.nick"
                type="text"
                :placeholder="NICK_RULE"
                maxlength="16"
                @blur="onNickBlur"
              >
            </div>
            <p v-if="firstErr('nick')" class="msg err">{{ firstErr('nick') }}</p>
            <p v-else-if="okMark('nick')" class="msg ok">昵称可用</p>
          </div>

          <!-- 邮箱 -->
          <div class="fg" :class="{ bad: bad('email'), ok: okMark('email') }">
            <label for="r-mail">邮箱 <b class="req">*</b></label>
            <div class="ipt">
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
              <input
                id="r-mail"
                v-model="form.email"
                type="email"
                placeholder="you@example.com"
                maxlength="48"
                @blur="touched.email = true"
              >
            </div>
            <p v-if="firstErr('email')" class="msg err">{{ firstErr('email') }}</p>
            <p v-else-if="okMark('email')" class="msg ok">邮箱格式正确</p>
          </div>

          <!-- 密码 -->
          <div class="fg" :class="{ bad: bad('pw') }">
            <label for="r-pw">密码 <b class="req">*</b></label>
            <div class="ipt">
              <svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
              <input
                id="r-pw"
                v-model="form.pw"
                :type="showPw ? 'text' : 'password'"
                placeholder="至少 8 位，含字母与数字"
                maxlength="32"
                autocomplete="new-password"
                @blur="touched.pw = true"
              >
              <button type="button" class="eye" :title="showPw ? '隐藏密码' : '显示密码'" @click="showPw = !showPw">
                <svg v-if="!showPw" viewBox="0 0 24 24"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="2.6" /></svg>
                <svg v-else viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6.2A9.9 9.9 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.3 3.8M6.2 7.7A17 17 0 0 0 2 12s3.6 6 10 6a9.6 9.6 0 0 0 3.4-.6" /></svg>
              </button>
            </div>
            <div class="pw-meter" :class="'lv' + pwLevel">
              <i v-for="n in 4" :key="n" :class="{ on: pwLevel >= n }"></i>
            </div>
            <p class="msg" :class="firstErr('pw') ? 'err' : 'dim'">
              {{ firstErr('pw') || (form.pw ? '密码强度：' + PW_LABELS[pwLevel] : '建议混合大小写字母、数字与符号') }}
            </p>
          </div>

          <!-- 确认密码 -->
          <div class="fg" :class="{ bad: bad('pw2'), ok: okMark('pw2') }">
            <label for="r-pw2">确认密码 <b class="req">*</b></label>
            <div class="ipt">
              <svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M9.5 15l1.4 1.4 2.8-2.8" /></svg>
              <input
                id="r-pw2"
                v-model="form.pw2"
                :type="showPw ? 'text' : 'password'"
                placeholder="再输入一次密码"
                maxlength="32"
                autocomplete="new-password"
                @blur="touched.pw2 = true"
              >
            </div>
            <p v-if="firstErr('pw2')" class="msg err">{{ firstErr('pw2') }}</p>
            <p v-else-if="okMark('pw2')" class="msg ok">两次输入一致</p>
          </div>

          <!-- 主队 -->
          <div class="fg">
            <label for="r-team">主队 <span class="opt">可选</span></label>
            <div class="ipt sel">
              <svg viewBox="0 0 24 24"><path d="M12 3l7 4v5c0 5-3 7.5-7 9-4-1.5-7-4-7-9V7z" /></svg>
              <select id="r-team" v-model="form.team">
                <option value="">暂不选择</option>
                <option v-for="t in TEAMS" :key="t.id" :value="t.id">{{ t.name }} · {{ t.cn }}（{{ t.place }}）</option>
              </select>
            </div>
          </div>

          <!-- 订阅 -->
          <div class="fg">
            <label>订阅内容 <span class="opt">可多选</span></label>
            <div class="chips auth-chips">
              <button
                v-for="t in TOPICS"
                :key="t.key"
                type="button"
                class="chip"
                :class="{ on: form.topics.includes(t.key) }"
                @click="toggleTopic(t.key)"
              >{{ t.label }}</button>
            </div>
          </div>

          <!-- 条款 -->
          <label class="agree" :class="{ bad: bad('agree') }">
            <input v-model="form.agree" type="checkbox" @change="touched.agree = true">
            <span>
              我已阅读并同意
              <a href="#" @click.prevent="toast('服务条款为演示内容')">《服务条款》</a> 与
              <a href="#" @click.prevent="toast('隐私政策为演示内容')">《隐私政策》</a>，
              同意接收赛事相关通知。
            </span>
          </label>
          <p v-if="firstErr('agree')" class="msg err agree-msg">{{ firstErr('agree') }}</p>

          <button class="btn-go sheen btn-block" type="submit" :class="{ loading }">
            <span class="sp"></span>
            <svg class="ic-search" viewBox="0 0 24 24"><path d="M3 12h15M12 6l6 6-6 6" /></svg>
            <span>{{ loading ? '提交中' : '创建账号' }}</span>
          </button>

          <p class="auth-alt">
            已经有账号了？<a href="#" @click.prevent="router.push({ name: 'auth' })">直接登录</a>
          </p>
        </form>
      </section>

      <!-- ========== 侧栏 ========== -->
      <aside class="auth-side">
        <div class="side-card">
          <h3>
            <svg viewBox="0 0 24 24"><path d="M12 2l2.6 6.3 6.4.5-4.9 4.2 1.5 6.2L12 15.8 6.4 19.2l1.5-6.2L3 8.8l6.4-.5z" /></svg>
            注册后可以
          </h3>
          <div v-for="b in BENEFITS" :key="b.t" class="benefit">
            <span class="bi"><svg viewBox="0 0 24 24"><path :d="b.d" /></svg></span>
            <div>
              <b>{{ b.t }}</b>
              <span>{{ b.s }}</span>
            </div>
          </div>
        </div>

        <div class="side-card">
          <h3>
            <svg viewBox="0 0 24 24"><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></svg>
            数据覆盖
          </h3>
          <div class="mini-row"><span>已收录选手</span><b>{{ PLAYERS.length }}</b></div>
          <div class="mini-row"><span>四强战队</span><b>{{ TEAMS.length }}</b></div>
          <div class="mini-row"><span>淘汰赛对阵</span><b>3 场</b></div>
          <p class="side-note">账号与订阅均保存在本机浏览器，不会上传服务器。</p>
        </div>
      </aside>
    </div>
  </main>
</template>
