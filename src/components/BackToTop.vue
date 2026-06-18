<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const visible = ref(false)
let ticking = false

function onScroll(): void {
  if (!ticking) {
    requestAnimationFrame(() => {
      visible.value = window.scrollY > 300
      ticking = false
    })
    ticking = true
  }
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition name="btt">
    <button
      v-if="visible"
      class="fixed bottom-6 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-sm text-primary-500 shadow-soft backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:bg-primary-500 hover:text-white hover:shadow-soft-lg active:scale-90 md:bottom-8 md:right-8"
      @click="scrollToTop"
      aria-label="回到顶部"
    >
      ↑
    </button>
  </Transition>
</template>

<style scoped>
.btt-enter-active, .btt-leave-active { transition: all 0.25s ease; }
.btt-enter-from, .btt-leave-to { opacity: 0; transform: translateY(12px); }
</style>
