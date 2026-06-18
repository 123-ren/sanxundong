<script setup lang="ts">
/**
 * 通用按钮 — 升级版：更大圆角、hover 上移 + 阴影加深
 * 4 种变体，3 种尺寸
 */
import { computed } from 'vue'

interface Props {
  type?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  block?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'md',
  disabled: false,
  block: false,
  loading: false,
})

const emit = defineEmits<{ click: [e: MouseEvent] }>()

const styleMap: Record<string, string> = {
  primary:
    'bg-primary-500 text-white shadow-soft hover:-translate-y-0.5 hover:shadow-soft-lg active:bg-primary-600 disabled:bg-primary-200 disabled:hover:translate-y-0',
  secondary:
    'bg-blue-500 text-white shadow-soft hover:-translate-y-0.5 hover:shadow-soft-lg active:bg-blue-600 disabled:bg-blue-200 disabled:hover:translate-y-0',
  outline:
    'border-2 border-primary-200 bg-white/60 text-primary-600 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-soft active:bg-primary-50 disabled:border-neutral-100 disabled:text-neutral-300 disabled:hover:translate-y-0',
  ghost:
    'text-neutral-500 hover:-translate-y-0.5 hover:text-primary-500 hover:bg-primary-50/50 disabled:hover:translate-y-0',
}

const sizeMap: Record<string, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-sm',
}

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-button font-medium transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:shadow-none'
  const style = styleMap[props.type] ?? styleMap.primary
  const size = sizeMap[props.size] ?? sizeMap.md
  const block = props.block ? 'w-full' : ''
  return [base, style, size, block].filter(Boolean).join(' ')
})

function handleClick(e: MouseEvent): void {
  if (props.disabled || props.loading) return
  emit('click', e)
}
</script>

<template>
  <button :class="classes" :disabled="disabled || loading" @click="handleClick">
    <svg v-if="loading" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
    <slot />
  </button>
</template>
