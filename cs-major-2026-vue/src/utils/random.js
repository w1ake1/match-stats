/* ============================================================
   通用工具（与原型保持完全一致的确定性随机算法）
   ============================================================ */

/** FNV-1a 字符串哈希：保证同一输入永远得到同一组演示数据 */
export function hashStr(s) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

/** mulberry32 伪随机数发生器 */
export function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const pick = (r, arr) => arr[Math.floor(r() * arr.length)]

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/** 平滑滚动到元素（用于查询定位） */
export function scrollToEl(el, block = 'center') {
  if (!el) return
  try {
    el.scrollIntoView({ behavior: 'smooth', block })
  } catch (e) {
    el.scrollIntoView()
  }
}
