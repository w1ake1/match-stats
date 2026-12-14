<script setup>
import { ref, watch } from 'vue'
import { useInk } from '../composables/useInk'

const props = defineProps({
  modelValue: { type: String, default: 'all' },
  /** [{ id, name, color, dot? }] */
  options: { type: Array, required: true },
  /** 是否绘制左侧圆点 */
  dots: { type: Boolean, default: true },
  /** 所在面板是否可见（决定是否需要重新测量） */
  visible: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue', 'change'])

const box = ref(null)
const { inkStyle, paint } = useInk(box)

watch(() => props.modelValue, () => paint(true))
/* 切 Tab 后面板才显示，此时墨块需瞬时归位（对应原型的 paintInk(el, false)） */
watch(() => props.visible, v => { if (v) paint(false) })

function choose(id) {
  emit('update:modelValue', id)
  emit('change', id)
}
</script>

<template>
  <div ref="box" class="filters">
    <i class="ink" :style="inkStyle"></i>
    <button
      v-for="o in options"
      :key="o.id"
      class="sheen"
      :class="{ active: modelValue === o.id }"
      @click="choose(o.id)"
    >
      <i v-if="dots && o.color" :style="{ background: o.color }"></i>{{ o.name }}
    </button>
  </div>
</template>
