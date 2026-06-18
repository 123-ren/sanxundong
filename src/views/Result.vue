<script setup lang="ts">
/**
 * 结果页 — Bento 网格布局 + 人格主色自动换肤
 *
 * 模块：
 * 1. 人格身份卡（大）  2. 雷达图（中）  3. 日常画像（小）
 * 4. 反差属性（中）    5. 技能×雷区（中）  6. 能量补给（小）
 * 7. 搭子适配（宽）    8. 金句（中）      9. 好友匹配（宽）
 * 10. 操作按钮（全宽）
 */
import { ref, computed, onMounted, nextTick, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTestStore, getLastResultCache } from '@/store/testStore'
import BaseButton from '@/components/BaseButton.vue'
import PersonalityAvatar from '@/components/PersonalityAvatar.vue'
import type { DimensionKey, PersonalityCode, PersonalityData, PartnerEntry } from '@/types'

const router = useRouter()
const store = useTestStore()

/* ====== 常量 ====== */
const DIMENSION_AXIS: Record<DimensionKey, string> = { EI: '精力来源', SN: '认知方式', TF: '决策逻辑', JP: '行动模式', CM: '情绪内核' }
const POLE_LABELS: Record<string, string> = { E: '外放充电', I: '独处回血', S: '细节实干', N: '脑洞联想', T: '道理优先', F: '感受优先', J: '计划闭环', P: '随机随缘', C: '稳绪自持', M: '敏绪共情' }
const DIMS: DimensionKey[] = ['EI', 'SN', 'TF', 'JP', 'CM']
const PARTNER_TABS = [{ key: 'work', label: '💼 工作搭子', icon: '💼' }, { key: 'food', label: '🍜 饭搭子', icon: '🍜' }, { key: 'travel', label: '✈️ 旅行搭子', icon: '✈️' }, { key: 'avoid', label: '🚫 避雷', icon: '🚫' }] as const
const MATCH_COMMENTS: Record<number, string> = { 5: '灵魂双胞胎！你们的五维完全一致，在一起不用说话也能懂对方。', 4: '高度契合！大部分维度同频，相处起来轻松默契。', 3: '还不错～有共同语言也有互补空间，可以处得来。', 2: '需要一点磨合～差异带来新鲜感，但也需要包容。', 1: '挺有挑战的～你们看世界的角度很不一样，但据说相反的人互相吸引。', 0: '完全相反！这要么是天敌，要么是致命的吸引力。' }

/* ====== 状态 ====== */
const radarRef = ref<HTMLDivElement | null>(null)
const posterRef = ref<HTMLDivElement | null>(null)
const generatingPoster = ref(false)
const copied = ref(false)
const activePartnerTab = ref<string>('work')
const matchTargetCode = ref<string>('')
const matchScore = ref<number | null>(null)
const matchResult = ref<string>('')

const personality = computed<PersonalityData | null>(() => store.personalityData)
const code = computed<PersonalityCode | null>(() => store.personalityCode)
const hasResult = computed(() => personality.value !== null)
const mainColor = computed(() => personality.value?.mainColor ?? '#6366f1')
const mainColorLight = computed(() => mainColor.value + '20')
const mainColorMedium = computed(() => mainColor.value + '40')

/* 自动换肤：将 hex 转为 CSS rgb 值 */
function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  return `${parseInt(h.substring(0, 2), 16)}, ${parseInt(h.substring(2, 4), 16)}, ${parseInt(h.substring(4, 6), 16)}`
}
const themeRgb = computed(() => hexToRgb(mainColor.value))

const allPersonalityOptions = computed(() =>
  store.getAllPersonalities().filter((p) => p.code !== code.value)
    .map((p) => ({ label: `${p.code} ${p.name}`, value: p.code }))
)

function getPoleLabel(dim: DimensionKey): string {
  const score = store.dimensionScores.find((d) => d.dimension === dim)
  return score ? POLE_LABELS[score.dominant] ?? score.dominant : ''
}
function getRadarValue(dim: DimensionKey): number {
  const score = store.dimensionScores.find((d) => d.dimension === dim)
  return score?.percentage ?? 50
}

const currentPartnerList = computed<PartnerEntry[]>(() => {
  if (!personality.value) return []
  const match = personality.value.partnerMatch
  const tab = activePartnerTab.value as keyof typeof match
  return match[tab] ?? []
})

/* ====== 雷达图 ====== */
let echartsInstance: any = null
async function initRadar(): Promise<void> {
  await nextTick()
  if (!radarRef.value) return
  try {
    const echartsModule = await import('echarts')
    echartsInstance = echartsModule.init(radarRef.value)
    const color = mainColor.value
    echartsInstance.setOption({
      radar: {
        indicator: DIMS.map((dim) => ({ name: DIMENSION_AXIS[dim], max: 100 })),
        shape: 'circle', radius: '60%', center: ['50%', '52%'],
        axisName: { color: '#6b7280', fontSize: 11 },
        splitArea: { areaStyle: { color: ['rgba(255,255,255,0.02)', color + '08'] } },
        splitLine: { lineStyle: { color: color + '15' } },
        axisLine: { lineStyle: { color: color + '20' } },
      },
      series: [{ type: 'radar', data: [{ value: DIMS.map((dim) => getRadarValue(dim)), name: '五维画像', areaStyle: { color: color + '25' }, lineStyle: { color, width: 2.5 }, itemStyle: { color } }] }],
    })
    const ro = new ResizeObserver(() => echartsInstance?.resize())
    ro.observe(radarRef.value)
  } catch { /* ECharts 加载失败不阻塞 */ }
}

function calculateMatch(): void {
  if (!matchTargetCode.value || !code.value) return
  let matches = 0
  for (let i = 0; i < 5; i++) { if (code.value[i] === matchTargetCode.value[i]) matches++ }
  matchScore.value = matches
  matchResult.value = MATCH_COMMENTS[matches] ?? ''
}

/* ====== 海报 ====== */
let radarImageDataUrl = ''
async function getRadarImage(): Promise<string> {
  if (echartsInstance && typeof echartsInstance.getDataURL === 'function') return echartsInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
  return ''
}
async function generatePoster(): Promise<void> {
  if (!personality.value || generatingPoster.value) return
  generatingPoster.value = true
  try {
    radarImageDataUrl = await getRadarImage()
    await nextTick()
    await new Promise((r) => setTimeout(r, 200))
    const posterEl = posterRef.value
    if (!posterEl) return
    const html2canvas = (await import('html2canvas')).default
    posterEl.style.position = 'fixed'; posterEl.style.top = '0'; posterEl.style.left = '0'; posterEl.style.zIndex = '99999'
    await nextTick(); await new Promise((r) => setTimeout(r, 300))
    const canvas = await html2canvas(posterEl, { scale: 2, useCORS: true, backgroundColor: '#ffffff', allowTaint: false, logging: false })
    const link = document.createElement('a')
    link.download = `人格测试-${personality.value.code}.png`; link.href = canvas.toDataURL('image/png')
    document.body.appendChild(link); link.click(); document.body.removeChild(link)
  } catch (e) { console.error('海报生成失败:', e) }
  finally {
    const posterEl = posterRef.value
    if (posterEl) { posterEl.style.position = 'fixed'; posterEl.style.top = '-9999px'; posterEl.style.left = '-9999px'; posterEl.style.zIndex = '-1' }
    generatingPoster.value = false
  }
}

async function copyResult(): Promise<void> {
  if (!personality.value) return
  const text = [`🧩 我的人格类型：${personality.value.name}（${personality.value.code}）`, `📢 ${personality.value.slogan}`, '', `🏷️ ${personality.value.tags.join(' ')}`, '', `💬 ${personality.value.goldenSentence}`, '', `✨ 来自「当代青年生存人格测试」`, `🔗 ${window.location.origin}`].join('\n')
  try { await navigator.clipboard.writeText(text); copied.value = true; setTimeout(() => (copied.value = false), 2000) }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); copied.value = true; setTimeout(() => (copied.value = false), 2000) }
}

function retry(): void { store.resetTest(); router.push('/test') }
function goHome(): void { store.resetTest(); router.push('/') }
function goToGallery(): void { router.push('/gallery') }

/* ====== 生命周期与彩蛋 ====== */
const DATA_WAIT_TIMEOUT = 5000
const dataReady = ref(false)
let redirectTimer: ReturnType<typeof setTimeout> | null = null
const showConfetti = ref(false)
const typewriterText = ref('')
const typewriterDone = ref(false)
let typewriterTimer: ReturnType<typeof setInterval> | null = null

function startTypewriter(text: string): void {
  typewriterText.value = ''; typewriterDone.value = false
  let idx = 0
  typewriterTimer = setInterval(() => {
    if (idx < text.length) { typewriterText.value += text[idx]; idx++ }
    else { if (typewriterTimer) clearInterval(typewriterTimer); typewriterTimer = null; typewriterDone.value = true }
  }, 45)
}
function triggerCelebration(): void {
  showConfetti.value = true
  setTimeout(() => { showConfetti.value = false }, 2500)
  const sentence = personality.value?.goldenSentence ?? ''
  nextTick(() => startTypewriter(sentence))
}

onMounted(() => {
  if (hasResult.value) { dataReady.value = true; initRadar(); triggerCelebration(); return }
  const cached = getLastResultCache()
  if (cached.code && cached.data) { store.personalityCode = cached.code; store.personalityData = cached.data; dataReady.value = true; initRadar(); triggerCelebration(); return }
  redirectTimer = setTimeout(() => { dataReady.value = false; router.replace('/test') }, DATA_WAIT_TIMEOUT)
})
onUnmounted(() => {
  if (redirectTimer) { clearTimeout(redirectTimer); redirectTimer = null }
  if (typewriterTimer) { clearInterval(typewriterTimer); typewriterTimer = null }
})
watch(() => store.personalityData, (newVal) => {
  if (newVal && !dataReady.value) { dataReady.value = true; if (redirectTimer) { clearTimeout(redirectTimer); redirectTimer = null } nextTick(() => initRadar()); triggerCelebration() }
})
</script>

<template>
  <!-- 自动换肤：设置 CSS 自定义属性 -->
  <div v-if="personality && code" :style="{ '--theme-rgb': themeRgb, '--theme-color': mainColor, '--theme-light': mainColorLight }">
    <!-- 纸屑 -->
    <div v-if="showConfetti" class="confetti-container" aria-hidden="true">
      <div v-for="i in 30" :key="i" class="confetti-piece"
        :style="{
          left: `${(i * 3.7) % 100}%`, animationDelay: `${i * 0.04}s`,
          animationDuration: `${1.5 + (i % 5) * 0.3}s`,
          backgroundColor: personality.mainColor, width: `${6 + (i % 3) * 4}px`, height: `${6 + (i % 3) * 4}px`,
          borderRadius: i % 3 === 0 ? '50%' : '2px',
        }"
      />
    </div>

    <!-- ===== Bento 网格容器 ===== -->
    <div class="mx-auto max-w-6xl px-5 pb-10 pt-6 md:px-8 lg:px-10">
      <!-- 维度标签行 -->
      <div class="mb-6 flex flex-wrap gap-2 animate-fade-in">
        <span v-for="dim in DIMS" :key="dim"
          class="rounded-full px-3 py-1 text-[11px] font-medium"
          :style="{ backgroundColor: `rgba(${themeRgb}, 0.12)`, color: mainColor }"
        >
          {{ dim }} · {{ getPoleLabel(dim) }}
        </span>
      </div>

      <!-- Bento Grid -->
      <div class="grid grid-cols-1 md:grid-cols-6 gap-5 md:gap-6">
        <!-- 1. 身份卡 (大) col-span-3 row-span-2 -->
        <div class="md:col-span-3 md:row-span-2 bento-card overflow-hidden" style="padding:0">
          <div class="flex flex-col items-center px-6 pb-6 pt-10 text-center text-white rounded-card"
            :style="{ background: `linear-gradient(135deg, ${mainColor}, ${mainColor}dd 60%, ${mainColor}99)` }"
          >
            <div class="mb-3 flex justify-center">
              <PersonalityAvatar :code="personality.code" :main-color="mainColor" :size="100" />
            </div>
            <h1 class="mb-1 text-2xl font-black tracking-wide">{{ personality.name }}</h1>
            <div class="mb-3 flex items-center gap-2 text-sm text-white/80">
              <span class="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-xs font-semibold">{{ personality.code }}</span>
              <span>·</span>
              <span class="italic">「{{ personality.slogan }}」</span>
            </div>
            <div class="flex flex-wrap justify-center gap-1.5">
              <span v-for="tag in personality.tags" :key="tag"
                class="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm"
              >{{ tag }}</span>
            </div>
          </div>
        </div>

        <!-- 2. 雷达图 (中) col-span-2 row-span-2 -->
        <div class="md:col-span-2 md:row-span-2 bento-card">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">📊</span>
            <h3 class="text-sm font-bold text-neutral-700">五维画像</h3>
          </div>
          <div ref="radarRef" class="h-56 w-full md:h-64" />
        </div>

        <!-- 3. 日常画像 (小) col-span-1 -->
        <div class="md:col-span-1 bento-card flex flex-col justify-center">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">☕</span>
            <h3 class="text-sm font-bold text-neutral-700">日常画像</h3>
          </div>
          <p class="text-xs leading-relaxed text-neutral-600">{{ personality.dailyDesc }}</p>
        </div>

        <!-- 6. 能量补给 (小) col-span-1 -->
        <div class="md:col-span-1 bento-card flex flex-col justify-center">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">⚡</span>
            <h3 class="text-sm font-bold text-neutral-700">能量补给</h3>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="(e, i) in personality.energySupply" :key="i"
              class="rounded-full px-2.5 py-1 text-[11px]"
              :style="{ backgroundColor: `rgba(${themeRgb}, 0.1)`, color: mainColor }"
            >{{ ['🧘', '🎵', '🌿', '☕', '📖', '🎨'][i] ?? '💚' }} {{ e }}</span>
          </div>
        </div>

        <!-- 4. 反差属性 (中) col-span-2 -->
        <div class="md:col-span-2 bento-card">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">🎭</span>
            <h3 class="text-sm font-bold text-neutral-700">隐藏反差</h3>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-2xl p-3.5" :style="{ backgroundColor: `rgba(${themeRgb}, 0.06)` }">
              <p class="mb-1 text-xs font-medium" :style="{ color: mainColor }">👀 表面印象</p>
              <p class="text-xs leading-relaxed text-neutral-600">{{ personality.contrast.surface }}</p>
            </div>
            <div class="rounded-2xl p-3.5" :style="{ backgroundColor: `rgba(${themeRgb}, 0.06)` }">
              <p class="mb-1 text-xs font-medium" style="color:#0d9488">💡 真实状态</p>
              <p class="text-xs leading-relaxed text-neutral-600">{{ personality.contrast.real }}</p>
            </div>
          </div>
        </div>

        <!-- 5. 技能×雷区 (中) col-span-2 -->
        <div class="md:col-span-2 bento-card">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="flex items-center gap-2 mb-3">
                <span class="text-lg">🛠️</span>
                <h3 class="text-sm font-bold text-neutral-700">技能</h3>
              </div>
              <ul class="space-y-2">
                <li v-for="(s, i) in personality.skills" :key="i" class="flex items-start gap-2 text-xs text-neutral-600">
                  <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]"
                    :style="{ backgroundColor: `rgba(${themeRgb}, 0.12)`, color: mainColor }"
                  >{{ i + 1 }}</span>
                  <span>{{ s }}</span>
                </li>
              </ul>
            </div>
            <div>
              <div class="flex items-center gap-2 mb-3">
                <span class="text-lg">🚩</span>
                <h3 class="text-sm font-bold text-neutral-700">雷区</h3>
              </div>
              <ul class="space-y-2">
                <li v-for="(r, i) in personality.redLines" :key="i" class="flex items-start gap-2 text-xs text-neutral-600">
                  <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-[10px] text-rose-500">!</span>
                  <span>{{ r }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 7. 搭子适配 (宽) col-span-4 -->
        <div class="md:col-span-4 bento-card">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">🤝</span>
            <h3 class="text-sm font-bold text-neutral-700">搭子适配</h3>
          </div>
          <div class="mb-4 flex gap-1 overflow-x-auto rounded-2xl bg-neutral-50 p-1">
            <button v-for="tab in PARTNER_TABS" :key="tab.key"
              class="flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors"
              :class="activePartnerTab === tab.key ? 'bg-white shadow-soft text-primary-600' : 'text-neutral-500 hover:text-neutral-700'"
              @click="activePartnerTab = tab.key"
            >{{ tab.label }}</button>
          </div>
          <div class="space-y-3">
            <div v-for="entry in currentPartnerList" :key="entry.personalityCode"
              class="rounded-2xl p-3.5 transition-colors"
              :style="{ backgroundColor: `rgba(${themeRgb}, 0.04)` }"
              :class="{ 'hover:bg-primary-50/30': true }"
            >
              <div class="mb-1 flex items-center gap-2">
                <span class="font-mono text-xs font-bold" :style="{ color: mainColor }">{{ entry.personalityCode }}</span>
                <span class="rounded-full px-1.5 py-0.5 text-[10px]"
                  :style="{ backgroundColor: `rgba(${themeRgb}, 0.1)`, color: mainColor }"
                >{{ store.fetchPersonality(entry.personalityCode as PersonalityCode)?.name ?? '' }}</span>
              </div>
              <p class="text-xs leading-relaxed text-neutral-500">{{ entry.reason }}</p>
            </div>
          </div>
        </div>

        <!-- 8. 金句 (中) col-span-2 -->
        <div class="md:col-span-2 bento-card flex flex-col justify-center text-center"
          :style="{ background: `linear-gradient(135deg, rgba(${themeRgb}, 0.06), rgba(${themeRgb}, 0.12))` }"
        >
          <span class="mb-2 block text-2xl">💬</span>
          <blockquote class="text-sm font-medium italic leading-relaxed text-neutral-700">
            「{{ typewriterDone ? personality.goldenSentence : typewriterText }}<span v-if="!typewriterDone" class="inline-block w-[2px] animate-pulse" :style="{ backgroundColor: mainColor }"> </span>」
          </blockquote>
        </div>

        <!-- 9. 好友匹配 (宽) col-span-6 -->
        <div class="md:col-span-6 bento-card">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-lg">🔗</span>
            <h3 class="text-sm font-bold text-neutral-700">好友适配度</h3>
          </div>
          <p class="mb-3 text-xs text-neutral-400">选择一个人格类型，看看你和 TA 的维度匹配度</p>
          <div class="flex items-center gap-3">
            <select v-model="matchTargetCode"
              class="flex-1 rounded-button border-2 border-neutral-100 bg-white px-4 py-2.5 text-sm text-neutral-700 outline-none transition-colors focus:border-primary-200"
            >
              <option value="" disabled>请选择人格类型...</option>
              <option v-for="opt in allPersonalityOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
            <BaseButton type="primary" size="sm" :disabled="!matchTargetCode" @click="calculateMatch">测匹配</BaseButton>
          </div>
          <div v-if="matchScore !== null" class="mt-4 animate-fade-in rounded-2xl p-4"
            :class="matchScore >= 4 ? 'bg-mint-100/50' : matchScore >= 2 ? 'bg-warm-100/50' : 'bg-rose-100/50'"
          >
            <div class="mb-1 flex items-center gap-2">
              <span class="text-lg">{{ matchScore >= 4 ? '💜' : matchScore >= 2 ? '💛' : '💔' }}</span>
              <span class="text-sm font-bold text-neutral-700">匹配度 {{ matchScore }}/5</span>
            </div>
            <p class="text-xs leading-relaxed text-neutral-500">{{ matchResult }}</p>
          </div>
        </div>

        <!-- 10. 操作按钮 (全宽) -->
        <div class="md:col-span-6 space-y-3 pt-2">
          <BaseButton type="primary" :block="true" :loading="generatingPoster" @click="generatePoster">
            📸 生成分享海报
          </BaseButton>
          <BaseButton type="outline" :block="true" @click="copyResult">
            {{ copied ? '✅ 已复制！' : '📋 复制结果文案' }}
          </BaseButton>
          <div class="flex gap-3">
            <BaseButton type="ghost" :block="true" @click="retry">🔄 重新测试</BaseButton>
            <BaseButton type="ghost" :block="true" @click="goToGallery">📖 全部人格</BaseButton>
          </div>
          <BaseButton type="ghost" :block="true" @click="goHome">🏠 返回首页</BaseButton>
        </div>
      </div>

      <!-- 免责 -->
      <p class="mx-auto mt-8 max-w-xs text-center text-[10px] leading-relaxed text-neutral-300">
        ⚠️ 本测试仅供娱乐参考，结果不具备专业心理诊断效力。
      </p>
    </div>
  </div>

  <!-- 无数据加载态 -->
  <div v-else-if="!personality || !code" class="flex items-center justify-center py-32 text-sm text-neutral-400">
    <div class="text-center">
      <span class="block text-4xl">🔮</span>
      <p class="mt-3">正在解读你的人格...</p>
    </div>
  </div>

  <!-- ===== 海报容器（隐藏） ===== -->
  <div ref="posterRef" class="poster-container" style="position:fixed;top:-9999px;left:-9999px;z-index:-1;width:390px;">
    <div class="flex min-h-[700px] flex-col items-center px-8 pb-8 pt-10 text-center"
      :style="{ background: `linear-gradient(160deg, ${mainColor} 0%, ${mainColor}dd 50%, ${mainColor}99 100%)` }"
    >
      <div class="mb-3 flex justify-center">
        <PersonalityAvatar :code="personality!.code" :main-color="mainColor" :size="110" />
      </div>
      <h2 class="mb-1 text-3xl font-black text-white">{{ personality?.name }}</h2>
      <span class="mb-2 inline-block rounded-full bg-white/20 px-3 py-0.5 font-mono text-xs text-white/80">{{ personality?.code }}</span>
      <p class="mb-4 text-sm italic text-white/70">「{{ personality?.slogan }}」</p>
      <div class="mb-5 flex flex-wrap justify-center gap-1.5">
        <span v-for="tag in personality?.tags ?? []" :key="tag" class="rounded-full bg-white/15 px-2.5 py-0.5 text-xs text-white/80">{{ tag }}</span>
      </div>
      <div class="mb-5 w-16 border-t border-white/20" />
      <div class="mb-5 w-[240px]">
        <img v-if="radarImageDataUrl" :src="radarImageDataUrl" alt="五维雷达图" class="w-full rounded-xl bg-white/90 p-2" />
        <div v-else class="flex h-[240px] items-center justify-center rounded-xl bg-white/80 text-xs text-neutral-400">雷达图加载中...</div>
      </div>
      <div class="mb-6 max-w-[320px] rounded-xl bg-white/15 px-5 py-4 backdrop-blur-sm">
        <p class="text-sm font-medium leading-relaxed text-white/90">「{{ personality?.goldenSentence }}」</p>
      </div>
      <div class="mt-auto pt-4">
        <p class="text-xs font-medium text-white/60">当代青年生存人格测试</p>
        <p class="mt-1 text-[10px] text-white/40">仅供娱乐参考 · 不具备诊断效力</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Bento 卡片统一样式 */
.bento-card {
  background: white;
  border-radius: 20px;
  padding: 1.25rem;
  box-shadow: 0 2px 16px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.04);
  transition: all 0.25s ease;
  animation: sectionIn 0.35s ease-out forwards;
  opacity: 0;
}
.bento-card:hover {
  box-shadow: 0 4px 24px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04);
  transform: translateY(-1px);
}

/* 分段入场 */
@keyframes sectionIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.bento-card:nth-child(1) { animation-delay: 0.05s; }
.bento-card:nth-child(2) { animation-delay: 0.1s; }
.bento-card:nth-child(3) { animation-delay: 0.15s; }
.bento-card:nth-child(4) { animation-delay: 0.2s; }
.bento-card:nth-child(5) { animation-delay: 0.25s; }
.bento-card:nth-child(6) { animation-delay: 0.3s; }
.bento-card:nth-child(7) { animation-delay: 0.35s; }
.bento-card:nth-child(8) { animation-delay: 0.4s; }
.bento-card:nth-child(9) { animation-delay: 0.45s; }

/* 纸屑动效 */
.confetti-container { position: fixed; inset: 0; pointer-events: none; z-index: 999; overflow: hidden; }
.confetti-piece { position: absolute; top: -10px; animation: confettiFall linear forwards; }
@keyframes confettiFall {
  0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
  50% { opacity: 0.8; }
  80% { opacity: 0.3; }
  100% { transform: translateY(100vh) rotate(720deg) scale(0.3); opacity: 0; }
}

select { appearance: auto; -webkit-appearance: auto; }
</style>
