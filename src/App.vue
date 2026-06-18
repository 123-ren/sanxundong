<script setup lang="ts">
import NavBar from '@/components/NavBar.vue'
import AppFooter from '@/components/AppFooter.vue'
import BackToTop from '@/components/BackToTop.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-transparent">
    <NavBar />
    <main class="flex-1 pt-16">
      <router-view :key="$route.path" />
    </main>
    <BackToTop />
    <AppFooter />
  </div>
</template>
