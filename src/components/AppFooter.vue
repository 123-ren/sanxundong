<script setup lang="ts">
/**
 * 底部页脚 — 升级：柔色背景、圆润卡片
 */
</script>

<template>
  <footer class="mt-8 border-t border-primary-100/30 bg-white/40 px-4 py-8 backdrop-blur-sm">
    <div class="mx-auto max-w-xl text-center">
      <div class="mb-4 rounded-card bg-warm-50/70 px-5 py-4">
        <p class="text-xs leading-relaxed text-warm-600">
          ⚠️ <strong>免责声明</strong>：本测试仅供娱乐参考，结果不具备专业心理诊断效力。
          如有心理困扰，请寻求专业心理咨询师的帮助。
        </p>
      </div>
      <p class="text-xs text-neutral-300">
        &copy; 2026 当代青年生存人格测试 ·
        <router-link to="/privacy" class="underline transition-colors hover:text-primary-400">
          隐私与免责
        </router-link>
      </p>
    </div>
  </footer>
</template>
