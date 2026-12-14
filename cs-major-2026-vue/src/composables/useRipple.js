import { onMounted, onBeforeUnmount } from 'vue'

/**
 * 点击涟漪：事件委托到 document，
 * 命中 button / .chip / .nav a 时在其内部插入一圈扩散光斑。
 */
export function useRipple() {
  function onPointerDown(e) {
    const el = e.target.closest('button, .chip, .nav a')
    if (!el) return
    const r = el.getBoundingClientRect()
    if (!r.width) return
    const size = Math.max(r.width, r.height)
    const s = document.createElement('span')
    s.className = 'rip'
    s.style.width = s.style.height = size + 'px'
    s.style.left = (e.clientX - r.left - size / 2) + 'px'
    s.style.top = (e.clientY - r.top - size / 2) + 'px'
    el.appendChild(s)
    setTimeout(() => s.remove(), 720)
  }

  onMounted(() => document.addEventListener('pointerdown', onPointerDown, { passive: true }))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
}
