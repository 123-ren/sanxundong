<script setup lang="ts">
/**
 * 人格图鉴 — 升级版：马卡龙卡片、柔和筛选、悬停动效
 */
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTestStore } from '@/store/testStore'
import BaseButton from '@/components/BaseButton.vue'
import PersonalityAvatar from '@/components/PersonalityAvatar.vue'
import type { PersonalityData, DimensionKey, PoleKey } from '@/types'

const router = useRouter()
const store = useTestStore()
const allPersonalities = computed(() => store.getAllPersonalities())

const searchQuery = ref('')
const DIM_FILTERS = [
  { key: 'EI', left: 'E' as PoleKey, right: 'I' as PoleKey, label: '精力来源' },
  { key: 'SN', left: 'S' as PoleKey, right: 'N' as PoleKey, label: '认知方式' },
  { key: 'TF', left: 'T' as PoleKey, right: 'F' as PoleKey, label: '决策逻辑' },
  { key: 'JP', left: 'J' as PoleKey, right: 'P' as PoleKey, label: '行动模式' },
  { key: 'CM', left: 'C' as PoleKey, right: 'M' as PoleKey, label: '情绪内核' },
]
const POLE_NAMES: Record<PoleKey, string> = { E: '外放', I: '独处', S: '细节', N: '脑洞', T: '道理', F: '感受', J: '计划', P: '随缘', C: '稳绪', M: '敏绪' }
const activePoleFilter = ref<PoleKey | null>(null)

function togglePoleFilter(pole: PoleKey): void { activePoleFilter.value = activePoleFilter.value === pole ? null : pole }

const filteredList = computed(() => {
  let list = allPersonalities.value
  const keyword = searchQuery.value.trim().toLowerCase()
  if (keyword) list = list.filter((p) => p.code.toLowerCase().includes(keyword) || p.name.toLowerCase().includes(keyword) || p.tags.some((t) => t.toLowerCase().includes(keyword)))
  if (activePoleFilter.value) list = list.filter((p) => p.code.includes(activePoleFilter.value!))
  return list
})

const showModal = ref(false)
const selectedPersonality = ref<PersonalityData | null>(null)
function openDetail(p: PersonalityData): void { selectedPersonality.value = p; showModal.value = true }
function closeModal(): void { showModal.value = false; setTimeout(() => { selectedPersonality.value = null }, 200) }
function goTest(): void { closeModal(); router.push('/test') }
</script>

<template>
  <div class="mx-auto max-w-6xl px-5 pb-10 pt-6 md:px-8 lg:px-10">
    <h1 class="mb-1 text-lg font-bold text-neutral-800 md:text-xl">📖 人格图鉴</h1>
    <p class="mb-5 text-xs text-neutral-400">共 32 种人格类型，点击卡片查看完整解析</p>

    <div class="mb-6 space-y-3">
      <div class="relative">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-300">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="搜索名称、代号或标签..."
          class="w-full rounded-button border-2 border-neutral-100 bg-white py-3 pl-10 pr-4 text-sm text-neutral-700 placeholder-neutral-300 outline-none transition-colors focus:border-primary-200 focus:shadow-soft"
        />
      </div>
      <div class="flex flex-wrap gap-2">
        <button v-for="dim in DIM_FILTERS" :key="dim.key"
          class="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all"
          :class="activePoleFilter === dim.left
            ? 'border-primary-200 bg-primary-100/60 text-primary-600'
            : activePoleFilter === dim.right
              ? 'border-blue-200 bg-blue-100/60 text-blue-600'
              : 'border-neutral-100 bg-white text-neutral-400 hover:border-neutral-200'"
          @click="togglePoleFilter(dim.left)"
        >
          <span>{{ dim.label }}</span>
          <span class="ml-1 rounded px-1.5 py-0.5 text-[10px]"
            :class="activePoleFilter === dim.left
              ? 'bg-primary-200/70 text-primary-700'
              : activePoleFilter === dim.right
                ? 'bg-blue-200/70 text-blue-700'
                : 'bg-neutral-100 text-neutral-400'"
            @click.stop="togglePoleFilter(dim.right)"
          >{{ POLE_NAMES[dim.right] }}</span>
        </button>
        <button v-if="activePoleFilter"
          class="inline-flex items-center rounded-full border border-rose-200 bg-rose-100/50 px-3 py-1.5 text-[11px] font-medium text-rose-500 transition-colors hover:bg-rose-100"
          @click="activePoleFilter = null"
        >✕ 清除</button>
      </div>
    </div>

    <div v-if="filteredList.length > 0"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      <div v-for="p in filteredList" :key="p.code"
        class="group cursor-pointer overflow-hidden rounded-card bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft-lg"
        @click="openDetail(p)"
      >
        <div class="h-2 w-full" :style="{ backgroundColor: p.mainColor }" />
        <div class="p-4 md:p-5">
          <div class="mb-3 flex items-center justify-between">
            <PersonalityAvatar :code="p.code" :main-color="p.mainColor" :size="48" />
            <span class="rounded-full bg-primary-100/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-600">{{ p.code }}</span>
          </div>
          <h3 class="mb-0.5 text-sm font-bold text-neutral-800 md:text-base">{{ p.name }}</h3>
          <p class="mb-2 line-clamp-1 text-[11px] text-neutral-400 md:text-xs">{{ p.slogan }}</p>
          <div class="flex flex-wrap gap-1">
            <span v-for="tag in p.tags.slice(0, 2)" :key="tag"
              class="truncate rounded-full bg-primary-100/60 px-2.5 py-0.5 text-[10px] text-primary-600"
            >{{ tag }}</span>
            <span v-if="p.tags.length > 2" class="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] text-neutral-400">+{{ p.tags.length - 2 }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="flex flex-col items-center py-24 text-sm text-neutral-400">
      <span class="mb-2 text-3xl">🔍</span>
      <p>未找到匹配的人格类型</p>
      <button class="mt-2 text-primary-500 underline" @click="searchQuery = ''; activePoleFilter = null">清除全部筛选</button>
    </div>
  </div>

  <!-- Modal -->
  <Teleport to="body">
    <div v-if="showModal && selectedPersonality"
      class="fixed inset-0 z-[999] flex items-end justify-center md:items-center"
    >
      <div class="absolute inset-0 bg-black/20 backdrop-blur-sm" @click="closeModal" />
      <div class="animate-slide-up relative z-10 max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white pb-6 shadow-soft-xl md:max-w-md">
        <button
          class="sticky top-3 z-10 float-right mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-xs text-neutral-400 shadow-soft backdrop-blur-sm transition-colors hover:bg-neutral-100"
          @click="closeModal">✕</button>
        <div class="flex flex-col items-center px-6 pb-6 pt-8 text-center text-white rounded-t-3xl"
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
          <div class="flex flex-wrap gap-1.5">
            <span v-for="(char, idx) in selectedPersonality.code.split('')" :key="idx"
              class="rounded-full bg-primary-100/60 px-2.5 py-0.5 text-[11px] font-medium text-primary-600"
            >{{ (['EI', 'SN', 'TF', 'JP', 'CM'] as DimensionKey[])[idx] }}·{{ char }}</span>
          </div>
          <p class="text-xs leading-relaxed text-neutral-600">{{ selectedPersonality.dailyDesc }}</p>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="tag in selectedPersonality.tags" :key="tag"
              class="rounded-full bg-blue-100/60 px-2.5 py-0.5 text-[11px] text-blue-600"
            >{{ tag }}</span>
          </div>
          <div class="rounded-2xl p-3.5" style="background:#fef6f8">
            <p class="mb-1.5 text-xs font-semibold text-rose-500">🎭 隐藏反差</p>
            <p class="mb-1 text-xs text-neutral-500"><span class="font-medium text-neutral-600">表面：</span>{{ selectedPersonality.contrast.surface }}</p>
            <p class="text-xs text-neutral-500"><span class="font-medium text-neutral-600">真实：</span>{{ selectedPersonality.contrast.real }}</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <p class="mb-1.5 text-xs font-semibold text-mint-600">🛠️ 技能</p>
              <ul class="space-y-1">
                <li v-for="(s, i) in selectedPersonality.skills" :key="i" class="text-[11px] leading-relaxed text-neutral-500">· {{ s }}</li>
              </ul>
            </div>
            <div>
              <p class="mb-1.5 text-xs font-semibold text-rose-500">🚩 雷区</p>
              <ul class="space-y-1">
                <li v-for="(r, i) in selectedPersonality.redLines" :key="i" class="text-[11px] leading-relaxed text-neutral-500">· {{ r }}</li>
              </ul>
            </div>
          </div>
          <div class="rounded-2xl px-5 py-4 text-center text-xs italic leading-relaxed"
            :style="{ backgroundColor: selectedPersonality.mainColor + '12', color: selectedPersonality.mainColor }"
          >✦ {{ selectedPersonality.goldenSentence }} ✦</div>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="(e, i) in selectedPersonality.energySupply" :key="i"
              class="rounded-full px-2.5 py-1 text-[11px]"
              :style="{ backgroundColor: selectedPersonality.mainColor + '12', color: selectedPersonality.mainColor }"
            >{{ ['🧘', '🎵', '🌿', '☕', '📖', '🎨'][i] ?? '💚' }} {{ e }}</span>
          </div>
          <div class="flex gap-2 pt-2">
            <BaseButton type="ghost" size="sm" :block="true" @click="closeModal">关闭</BaseButton>
            <BaseButton type="primary" size="sm" :block="true" @click="goTest">测测我是不是 TA</BaseButton>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
