<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const scrolled = ref(false)
let ticking = false

function onScroll(): void {
  if (!ticking) {
    requestAnimationFrame(() => {
      scrolled.value = window.scrollY > 8
      ticking = false
    })
    ticking = true
  }
}

function goHome(): void { router.push('/') }

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  scrolled.value = window.scrollY > 8
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <nav
    class="fixed top-0 left-0 right-0 z-50 h-16 border-b transition-all duration-300"
    :class="scrolled
      ? 'border-primary-100/40 bg-white/80 shadow-soft backdrop-blur-xl'
      : 'border-transparent bg-transparent'"
  >
    <div class="mx-auto flex h-full max-w-6xl items-center justify-between px-5 md:px-8">
      <button
        class="flex items-center gap-2 text-sm font-bold text-primary-600 transition-colors hover:text-primary-700"
        @click="goHome"
      >
        <span class="text-xl">🧩</span>
        <span class="tracking-wide">青年人格测试</span>
      </button>
      <div class="flex items-center gap-5 text-xs md:gap-6">
        <router-link
          to="/" class="transition-colors duration-200 hover:text-primary-500"
          :class="$route.path === '/' ? 'font-semibold text-primary-600' : 'text-neutral-400'"
        >首页</router-link>
        <router-link
          to="/test" class="transition-colors duration-200 hover:text-primary-500"
          :class="$route.path === '/test' ? 'font-semibold text-primary-600' : 'text-neutral-400'"
        >测试</router-link>
        <router-link
          to="/gallery" class="transition-colors duration-200 hover:text-primary-500"
          :class="$route.path === '/gallery' ? 'font-semibold text-primary-600' : 'text-neutral-400'"
        >图鉴</router-link>
      </div>
    </div>
  </nav>
</template>
