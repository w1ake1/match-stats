import { ref, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'

/**
 * 滑动墨块动效：测量容器内 button.active 的位置与尺寸，
 * 通过 transform 移动 .ink 元素，实现平滑滑动。
 * 容器内需有一个 `<i class="ink" :style="inkStyle" />` 作为直接子元素。
 *
 * @param containerRef   容器元素的 ref
 * @param activeGetter   可选；被 watch 的响应式取值函数（变化时重新测量）
 * @param activeSelector 可选；高亮项选择器，默认 'button.active'
 *                       （PageNav 用 <a> 承载导航，需要传 'a.active'）
 */
export function useInk(containerRef, activeGetter, activeSelector = 'button.active') {
  const inkStyle = ref({ width: '0px', height: '0px', transform: 'translate(0px, 0px)' })
  let rzTimer = null

  async function paint(animate = true) {
    await nextTick()
    const box = containerRef.value
    if (!box) return
    const ink = box.querySelector(':scope > .ink')
    if (!ink) return
    const act = box.querySelector(activeSelector)

    if (animate === false) ink.style.transition = 'none'

    if (!act || !act.offsetWidth) {
      inkStyle.value = { width: '0px', height: '0px', transform: 'translate(0px, 0px)' }
    } else {
      inkStyle.value = {
        width: act.offsetWidth + 'px',
        height: act.offsetHeight + 'px',
        transform: `translate(${act.offsetLeft}px, ${act.offsetTop}px)`
      }
    }

    if (animate === false) requestAnimationFrame(() => { ink.style.transition = '' })
  }

  const onResize = () => {
    clearTimeout(rzTimer)
    rzTimer = setTimeout(() => paint(false), 120)
  }

  onMounted(async () => {
    // 等字体/布局稳定后再测量
    await nextTick()
    paint(false)
    setTimeout(() => paint(false), 60)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', onResize)
    clearTimeout(rzTimer)
  })

  if (activeGetter) watch(activeGetter, () => paint(true))

  return { inkStyle, paint }
}
