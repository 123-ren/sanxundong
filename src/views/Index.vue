<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTestStore } from '@/store/testStore'
import BaseButton from '@/components/BaseButton.vue'
import PersonalityAvatar from '@/components/PersonalityAvatar.vue'
import type { PersonalityData } from '@/types'

const router = useRouter()
const store = useTestStore()

/* ===== Emoji 互动 ===== */
const EMOJIS = ['🔋', '🧠', '⚖️', '📋', '💗']
const spinningEmoji = ref<number | null>(null)
let emojiTimer: ReturnType<typeof setTimeout> | null = null

function onEmojiClick(idx: number): void {
  spinningEmoji.value = idx
  if (emojiTimer) clearTimeout(emojiTimer)
  emojiTimer = setTimeout(() => { spinningEmoji.value = null }, 600)
}

/* ===== 热门人格 ===== */
const HOT_CODES = ['ESTJC', 'ENFPC', 'ISTJM', 'INFPC', 'ESFPM', 'INTJC']
const hotPersonalities = ref<PersonalityData[]>([])
;(function initHot(): void {
  const all = store.getAllPersonalities()
  hotPersonalities.value = HOT_CODES
    .map((code) => all.find((p) => p.code === code))
    .filter((p): p is PersonalityData => p !== undefined)
})()

/* ===== 弹窗 ===== */
const showModal = ref(false)
const selectedPersonality = ref<PersonalityData | null>(null)
function openPersonality(p: PersonalityData): void { selectedPersonality.value = p; showModal.value = true }
function closeModal(): void { showModal.value = false; setTimeout(() => { selectedPersonality.value = null }, 200) }

function startTest(): void { router.push('/test') }
function goToGallery(): void { router.push('/gallery') }

const features = [
  { emoji: '🧩', title: '更懂当代年轻人', desc: '80 道场景化题目，覆盖社交·职场·情感·生活日常，拒绝空泛心理学理论，每个选项都是你真实会说的话' },
  { emoji: '🎭', title: '32 种专属人设', desc: '不只是 16 型，我们增加了「情绪内核」维度，解锁更精准的 32 型人格体系，总有一款让你惊呼「这就是我」' },
  { emoji: '📸', title: '一键生成海报', desc: '测试结果支持一键生成精美分享海报，搭配你的专属人格金句，轻松分享到朋友圈，让朋友也来测一测' },
]
</script>

<template>
  <div class="relative mx-auto max-w-6xl px-5 pb-12 pt-8 md:px-8 lg:px-10">
    <!-- ===== 浮动粒子背景 ===== -->
    <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div v-for="i in 15" :key="'p' + i"
        class="particle absolute rounded-full"
        :style="{
          width: `${4 + (i % 5) * 6}px`,
          height: `${4 + (i % 5) * 6}px`,
          left: `${(i * 7.3 + 3) % 100}%`,
          top: `${(i * 11.7 + 5) % 100}%`,
          animationDelay: `${i * 0.6}s`,
          animationDuration: `${14 + (i % 4) * 5}s`,
          opacity: 0.15 + (i % 3) * 0.05,
          backgroundColor:
            i % 4 === 0 ? '#9674f0' :
            i % 4 === 1 ? '#6499f0' :
            i % 4 === 2 ? '#ed7a9e' :
            '#38c978',
        }"
      />
    </div>
    <!-- ===== Hero 区域 ===== -->
    <section class="animate-fade-in mb-14 text-center md:mb-20">
      <div class="mb-5 flex items-center justify-center gap-3">
        <span
          v-for="i in 5" :key="i"
          class="inline-block cursor-pointer select-none text-3xl transition-all duration-300"
          :class="spinningEmoji === i - 1 ? 'animate-emoji-spin' : 'animate-bounce-soft'"
          :style="{ animationDelay: `${i * 0.12}s` }"
          @click="onEmojiClick(i - 1)"
        >{{ EMOJIS[i - 1] }}</span>
      </div>

      <h1 class="mb-3 bg-gradient-to-r from-primary-500 via-primary-400 to-blue-500 bg-clip-text text-3xl font-black leading-tight text-transparent md:text-4xl lg:text-5xl">
        当代青年<br class="block md:hidden" />生存人格测试
      </h1>

      <p class="mb-3 text-sm font-medium text-neutral-500 md:text-base">
        5 个维度 × 32 种人设 · 解锁你的专属生存人设
      </p>

      <div class="mx-auto mb-8 flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-neutral-400">
        <span>📝 共 80 题</span>
        <span>⏱️ 约需 3 分钟</span>
        <span>🔒 本地计分 · 无需授权</span>
        <span>📸 可生成海报</span>
      </div>

      <div class="mx-auto max-w-xs">
        <BaseButton size="lg" :block="true" class="animate-slide-up" @click="startTest">
          ✨ 开始探索我的人格
        </BaseButton>
      </div>

      <p v-if="store.answers.length > 0" class="mt-3 animate-fade-in text-xs text-rose-400">
        ⚠️ 检测到上次答题记录，
        <button class="underline hover:text-rose-500" @click="store.resetTest()">点击重置</button>
      </p>
    </section>

    <!-- ===== 特色介绍卡片 ===== -->
    <section class="mb-14 md:mb-20">
      <div class="mx-auto grid max-w-4xl gap-5 md:grid-cols-3 md:gap-6">
        <div
          v-for="(feature, idx) in features" :key="feature.title"
          class="group animate-slide-up rounded-card bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-lg"
          :style="{ animationDelay: `${idx * 0.1}s` }"
        >
          <div class="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100/60 text-2xl">
            {{ feature.emoji }}
          </div>
          <h3 class="mb-2 text-sm font-bold text-neutral-800 md:text-base">{{ feature.title }}</h3>
          <p class="text-xs leading-relaxed text-neutral-500 md:text-sm">{{ feature.desc }}</p>
        </div>
      </div>
    </section>

    <!-- ===== 热门人格预览 ===== -->
    <section class="mb-14 md:mb-20">
      <div class="mb-8 text-center">
        <h2 class="mb-1 text-base font-bold text-neutral-800 md:text-lg">🔥 热门人格预览</h2>
        <p class="text-xs text-neutral-400">6 种代表性人设，点击卡片查看详情</p>
      </div>

      <div class="mx-auto grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-3 md:gap-5">
        <div
          v-for="(p, idx) in hotPersonalities" :key="p.code"
          class="group animate-slide-up cursor-pointer overflow-hidden rounded-card bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft-lg"
          :style="{ animationDelay: `${idx * 0.08}s` }"
          @click="openPersonality(p)"
        >
          <div
            class="flex h-24 items-center justify-center md:h-28"
            :style="{ backgroundColor: p.mainColor + '15' }"
          >
            <div class="transition-transform duration-300 group-hover:scale-110">
              <PersonalityAvatar :code="p.code" :main-color="p.mainColor" :size="64" />
            </div>
          </div>
          <div class="p-4 md:p-5">
            <div class="mb-1.5 flex items-center gap-2">
              <span class="h-3 w-3 shrink-0 rounded-full" :style="{ backgroundColor: p.mainColor }" />
              <span class="truncate text-sm font-bold text-neutral-800">{{ p.name }}</span>
              <span class="shrink-0 text-[10px] text-neutral-400">{{ p.code }}</span>
            </div>
            <p class="mb-2 line-clamp-1 text-xs text-neutral-500">{{ p.slogan }}</p>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="tag in p.tags.slice(0, 2)" :key="tag"
                class="rounded-full bg-primary-100/60 px-2.5 py-0.5 text-[10px] text-primary-600"
              >{{ tag }}</span>
              <span v-if="p.tags.length > 2"
                class="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] text-neutral-400"
              >+{{ p.tags.length - 2 }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-8 text-center">
        <BaseButton type="ghost" size="sm" @click="goToGallery">📖 查看全部 32 种人格</BaseButton>
      </div>
    </section>

    <!-- ===== 底部引导 ===== -->
    <section class="text-center">
      <div class="mx-auto max-w-sm rounded-card bg-gradient-to-br from-primary-100/60 to-blue-50/60 p-8 md:p-10">
        <p class="mb-2 text-sm font-bold text-primary-700">准备好发现你的隐藏人格了吗？</p>
        <p class="mb-5 text-xs text-neutral-500">80 道真实场景题，解锁你的专属生存人设</p>
        <BaseButton size="lg" :block="true" @click="startTest">🚀 立即开始测试</BaseButton>
      </div>
      <p class="mx-auto mt-6 max-w-md text-xs leading-relaxed text-neutral-300">
        ⚠️ 本测试仅供娱乐参考，结果不具备专业心理诊断效力。
        如有心理困扰，请寻求专业心理咨询师的帮助。
      </p>
      <div class="mt-8 flex items-center justify-center gap-2 text-xs text-neutral-200">
        <span class="inline-block h-px w-8 bg-neutral-200" />
        <span>当代青年生存人格测试</span>
        <span class="inline-block h-px w-8 bg-neutral-200" />
      </div>
    </section>

    <!-- ===== 人格弹窗 ===== -->
    <Teleport to="body">
      <div v-if="showModal && selectedPersonality"
        class="fixed inset-0 z-[999] flex items-end justify-center md:items-center"
      >
        <div class="absolute inset-0 bg-black/20 backdrop-blur-sm" @click="closeModal" />
        <div class="animate-slide-up relative z-10 max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white pb-8 pt-0 shadow-soft-xl md:max-w-md">
          <button
            class="sticky top-3 z-10 float-right mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-xs text-neutral-400 shadow-soft backdrop-blur-sm transition-colors hover:bg-neutral-100"
            @click="closeModal"
          >✕</button>

          <div class="-mt-0 flex flex-col items-center px-6 pb-6 pt-8 text-center text-white rounded-t-3xl"
            :style="{ background: `linear-gradient(135deg, ${selectedPersonality.mainColor}, ${selectedPersonality.mainColor}dd)` }"
          >
            <div class="mb-3 flex justify-center">
              <PersonalityAvatar :code="selectedPersonality.code" :main-color="selectedPersonality.mainColor" :size="90" />
            </div>
            <h2 class="text-xl font-bold">{{ selectedPersonality.name }}</h2>
            <span class="mt-0.5 text-xs text-white/70">{{ selectedPersonality.code }}</span>
            <p class="mt-1 text-sm italic text-white/80">「{{ selectedPersonality.slogan }}」</p>
          </div>

          <div class="px-5 space-y-4">
            <p class="text-xs leading-relaxed text-neutral-600">{{ selectedPersonality.dailyDesc }}</p>

            <div class="rounded-2xl bg-rose-50/60 p-4">
              <p class="mb-1.5 text-xs font-semibold text-rose-500">🎭 隐藏反差</p>
              <p class="mb-1 text-xs text-neutral-500"><span class="font-medium text-neutral-600">表面：</span>{{ selectedPersonality.contrast.surface }}</p>
              <p class="text-xs text-neutral-500"><span class="font-medium text-neutral-600">真实：</span>{{ selectedPersonality.contrast.real }}</p>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <span v-for="tag in selectedPersonality.tags" :key="tag"
                class="rounded-full bg-blue-100/60 px-2.5 py-0.5 text-[11px] text-blue-600"
              >{{ tag }}</span>
            </div>

            <div class="rounded-2xl bg-primary-50/60 px-5 py-4 text-center text-xs italic leading-relaxed text-primary-600">
              ✦ {{ selectedPersonality.goldenSentence }} ✦
            </div>

            <div class="flex gap-3 pb-2">
              <BaseButton type="ghost" size="sm" :block="true" @click="closeModal">关闭</BaseButton>
              <BaseButton type="primary" size="sm" :block="true" @click="startTest">测测我是不是 TA</BaseButton>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* ===== 粒子浮动 ===== */
.particle {
  animation: particleFloat linear infinite;
}
@keyframes particleFloat {
  0% { transform: translateY(0) translateX(0) scale(1); }
  25% { transform: translateY(-20vh) translateX(8px) scale(1.1); }
  50% { transform: translateY(-45vh) translateX(-6px) scale(0.9); }
  75% { transform: translateY(-70vh) translateX(10px) scale(1.05); }
  100% { transform: translateY(-95vh) translateX(-3px) scale(1); opacity: 0; }
}

/* ===== Emoji 点击旋转 ===== */
.animate-emoji-spin {
  animation: emojiPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes emojiPop {
  0% { transform: scale(1) rotate(0deg); }
  40% { transform: scale(1.4) rotate(180deg); }
  70% { transform: scale(1.1) rotate(300deg); }
  100% { transform: scale(1) rotate(360deg); }
}
</style>
