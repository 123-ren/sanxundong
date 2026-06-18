<script setup lang="ts">
/**
 * 答题页 — 升级版：大卡片选项、选中弹跳、柔化进度条
 */
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTestStore } from '@/store/testStore'
import BaseButton from '@/components/BaseButton.vue'
import type { AnswerRecord } from '@/types'

const router = useRouter()
const store = useTestStore()

const selectedIdx = ref<number | null>(null)
const blocking = ref(false)
let autoTimer: ReturnType<typeof setTimeout> | null = null

const question = computed(() => store.currentQuestion)
const isFirst = computed(() => store.currentIndex === 0)
const isLast = computed(() => store.currentIndex === store.totalQuestions - 1)
const hasSelected = computed(() => selectedIdx.value !== null)
const progressText = computed(() => store.totalQuestions > 0 ? `${store.currentIndex + 1} / ${store.totalQuestions}` : '')
const hasData = computed(() => store.totalQuestions > 0)

onMounted(() => {
  if (!hasData.value) return
  if (store.phase === 'idle' && store.answers.length === 0) store.phase = 'testing'
  syncSelected()
})
onUnmounted(() => cancelAutoAdvance())

watch(() => store.currentIndex, () => { syncSelected(); blocking.value = false })

function syncSelected(): void {
  const q = question.value
  if (!q) { selectedIdx.value = null; return }
  const existing = store.answers.find((a) => a.questionId === q.id)
  if (existing?.selectedOptionId) {
    selectedIdx.value = q.options.findIndex((o) => o.id === existing.selectedOptionId) ?? null
  } else {
    selectedIdx.value = null
  }
}

function saveAnswer(optionIdx: number): void {
  const q = question.value
  if (!q || !q.options[optionIdx]) return
  const opt = q.options[optionIdx]
  const record: AnswerRecord = { questionId: q.id, selectedOptionId: opt.id, pole: opt.scoreSide }
  const idx = store.answers.findIndex((a) => a.questionId === record.questionId)
  if (idx >= 0) store.answers[idx] = record
  else store.answers.push(record)
  if (store.phase === 'idle') store.phase = 'testing'
}

function startAutoAdvance(): void {
  cancelAutoAdvance()
  blocking.value = true
  autoTimer = setTimeout(() => {
    if (isLast.value) { store.calculateResult(); router.replace('/result') }
    else store.currentIndex++
    autoTimer = null
  }, 300)
}

function cancelAutoAdvance(): void { if (autoTimer !== null) { clearTimeout(autoTimer); autoTimer = null } }

function handleSelect(optionIdx: number): void {
  if (blocking.value || !question.value || !question.value.options[optionIdx]) return
  if (selectedIdx.value === optionIdx) return
  selectedIdx.value = optionIdx
  saveAnswer(optionIdx)
  startAutoAdvance()
}

function goPrev(): void {
  if (store.currentIndex <= 0 || blocking.value) return
  cancelAutoAdvance(); blocking.value = true
  setTimeout(() => store.currentIndex--, 120)
}

function goNext(): void {
  if (selectedIdx.value === null || blocking.value || !question.value) return
  cancelAutoAdvance(); saveAnswer(selectedIdx.value); blocking.value = true
  setTimeout(() => store.currentIndex++, 120)
}

function handleSubmit(): void {
  if (selectedIdx.value === null || !question.value) return
  cancelAutoAdvance(); saveAnswer(selectedIdx.value)
  store.calculateResult(); router.replace('/result')
}

function goHome(): void { router.push('/') }
function handleRestart(): void { store.resetTest(); store.phase = 'testing'; selectedIdx.value = null }
</script>

<template>
  <div class="mx-auto max-w-2xl px-5 pb-8 pt-6">
    <!-- 空状态 -->
    <template v-if="!hasData">
      <div class="flex flex-col items-center justify-center py-32 text-center">
        <span class="mb-4 text-5xl">🧩</span>
        <p class="mb-2 text-base font-semibold text-neutral-700">暂无题目数据</p>
        <p class="mb-6 text-sm text-neutral-400">请先从首页开始测试</p>
        <BaseButton type="primary" size="md" @click="goHome">🏠 返回首页</BaseButton>
      </div>
    </template>

    <template v-else>
      <!-- 进度 -->
      <div class="mb-8">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span v-if="question" class="rounded-full bg-primary-100/60 px-3 py-1 font-medium text-primary-600">
            {{ question.dimension }}
          </span>
          <span v-else />
          <span class="font-mono text-neutral-400">{{ progressText }}</span>
        </div>
        <div class="h-2.5 overflow-hidden rounded-full bg-primary-100/50">
          <div
            class="h-full rounded-full bg-gradient-to-r from-primary-400 to-blue-400 transition-all duration-500 ease-out"
            :style="{ width: `${store.progressPercent}%` }"
          />
        </div>
      </div>

      <!-- 题目卡片 -->
      <Transition name="q-fade" mode="out-in">
        <div v-if="question" :key="question.id" class="min-h-[360px]">
          <div class="mb-8 mt-2 text-center">
            <p v-if="question.scenario" class="mb-2 text-xs text-neutral-400">{{ question.scenario }}</p>
            <h2 class="text-lg font-bold leading-relaxed text-neutral-800 md:text-xl">
              {{ question.questionText }}
            </h2>
          </div>

          <!-- 选项大卡片 -->
          <div class="space-y-4">
            <button
              v-for="(option, idx) in question.options" :key="option.id"
              class="w-full rounded-card border-2 bg-white p-5 text-left text-sm leading-relaxed transition-all duration-200"
              :class="[
                selectedIdx === idx
                  ? 'border-primary-300 bg-gradient-to-br from-primary-50/80 to-blue-50/40 scale-[1.02] shadow-soft-lg option-bounce'
                  : 'border-neutral-100 text-neutral-600 hover:border-primary-200 hover:shadow-soft hover:-translate-y-0.5',
              ]"
              :disabled="blocking"
              @click="handleSelect(idx)"
            >
              <div class="flex items-start gap-4">
                <span
                  class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200"
                  :class="selectedIdx === idx ? 'border-primary-500 bg-primary-500' : 'border-neutral-300'"
                >
                  <span v-if="selectedIdx === idx" class="text-xs text-white">✓</span>
                </span>
                <span class="flex-1 pt-0.5">{{ option.label }}</span>
              </div>
            </button>
          </div>
        </div>
        <div v-else key="fallback" class="flex items-center justify-center py-20 text-sm text-neutral-400">
          加载题目中...
        </div>
      </Transition>

      <!-- 底部导航 -->
      <div class="mt-8 flex items-center gap-3 pt-6">
        <button
          v-if="!isFirst"
          class="flex items-center gap-1 rounded-button px-4 py-2.5 text-sm font-medium text-neutral-500 transition-colors hover:bg-white hover:shadow-soft disabled:opacity-30"
          :disabled="blocking"
          @click="goPrev"
        >← 上一题</button>
        <div v-else class="w-[88px]" />
        <div class="flex-1" />
        <button
          v-if="!isLast"
          class="flex items-center gap-1 rounded-button bg-primary-500 px-6 py-2.5 text-sm font-medium text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg active:scale-[0.97] disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-primary-200 disabled:shadow-none"
          :disabled="!hasSelected || blocking"
          @click="goNext"
        >下一题 →</button>
        <button
          v-else
          class="flex items-center gap-1 rounded-button bg-mint-500 px-6 py-2.5 text-sm font-medium text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg active:scale-[0.97] disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-mint-200 disabled:shadow-none"
          :disabled="!hasSelected || blocking"
          @click="handleSubmit"
        >✨ 提交结果</button>
      </div>

      <p v-if="hasSelected && !blocking && !isLast" class="mt-3 text-center text-xs text-neutral-300">已选择 · 将自动进入下一题</p>
      <p v-else-if="hasSelected && blocking && !isLast" class="mt-3 animate-pulse text-center text-xs text-primary-300">即将跳转...</p>
    </template>
  </div>
</template>

<style scoped>
.q-fade-enter-active { transition: all 0.25s ease-out; }
.q-fade-leave-active { transition: all 0.15s ease-in; }
.q-fade-enter-from { opacity: 0; transform: translateX(20px); }
.q-fade-leave-to { opacity: 0; transform: translateX(-20px); }

.option-bounce {
  animation: optionSelect 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes optionSelect {
  0% { transform: scale(1); }
  50% { transform: scale(1.025); }
  100% { transform: scale(1.02); }
}
</style>
