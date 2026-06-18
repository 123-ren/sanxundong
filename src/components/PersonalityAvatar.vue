<script setup lang="ts">
/**
 * 人格专属符号头像 — SVG 生成组件
 *
 * 设计系统：
 * - 8 种类别造型（基于 EI/SN/TF 前三码）：盾牌、星、钻石、焰、六角、叶、山、月
 * - 32 种专属徽章（中央符号，基于人格名称）
 * - J/P 控制边框质感，C/M 控制内部点缀
 *
 * Props:
 *   code      - 5 字母人格代码，如 "ESTJC"
 *   mainColor - 人格主色（十六进制）
 *   size      - 头像尺寸（px，默认 120）
 */
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    code: string
    mainColor: string
    size?: number
    /** 点击头像时是否触发旋转动画，默认 true */
    interactive?: boolean
  }>(),
  { size: 120, interactive: true },
)

const emit = defineEmits<{
  click: [code: string]
}>()

/* ==================== 旋转交互 ==================== */

const spinning = ref(false)
let spinTimer: ReturnType<typeof setTimeout> | null = null

function handleClick(): void {
  emit('click', props.code)
  if (!props.interactive) return
  if (spinning.value) return
  spinning.value = true
  if (spinTimer) clearTimeout(spinTimer)
  spinTimer = setTimeout(() => {
    spinning.value = false
    spinTimer = null
  }, 800)
}

/* ==================== 类别造型（8 种） ==================== */

/** 根据前三码决定造型类别 */
const categoryKey = computed(() => props.code.slice(0, 3) as keyof typeof CATEGORY_SHAPES)

/** 8 种类别几何造型路径（viewBox 120×120 坐标系） */
const CATEGORY_SHAPES = {
  /** EST — 盾牌：执行者、守护者 */
  EST: 'M60,22 C48,22 36,28 30,36 L30,62 Q30,86 60,102 Q90,86 90,62 L90,36 C84,28 72,22 60,22Z',
  /** ESF — 五角星：社交者、温暖者 */
  ESF: 'M60,26 L70,46 L92,48 L75,64 L80,86 L60,74 L40,86 L45,64 L28,48 L50,46Z',
  /** ENT — 菱形钻石：战略家、远见者 */
  ENT: 'M60,22 L96,60 L60,98 L24,60Z',
  /** ENF — 火焰/水滴：理想家、灵感家 */
  ENF: 'M60,26 Q86,44 90,66 Q94,84 76,94 Q60,102 60,102 Q60,102 44,94 Q26,84 30,66 Q34,44 60,26Z',
  /** IST — 六边形：手艺人、执行者 */
  IST: 'M60,26 L88,42 L88,74 L60,90 L32,74 L32,42Z',
  /** ISF — 叶片：看护者、觉察者 */
  ISF: 'M60,26 Q88,52 82,76 Q76,96 60,102 Q44,96 38,76 Q32,52 60,26Z',
  /** INT — 三角形：思考者、架构师 */
  INT: 'M60,26 L94,90 L26,90Z',
  /** INF — 新月：神秘者、理想者 */
  INF: 'M80,28 A40,40 0 1,0 80,94 A32,32 0 1,1 80,28Z',
}

/** 类别辅助装饰环 */
const CATEGORY_RINGS: Record<string, string> = {
  EST: `<circle cx="60" cy="60" r="40" fill="none" class="ring" stroke-width="2.5" stroke-dasharray="4 8" opacity="0.3" />`,
  ESF: `<circle cx="60" cy="60" r="42" fill="none" class="ring" stroke-width="2" stroke-dasharray="2 6" opacity="0.35" />`,
  ENT: `<circle cx="60" cy="60" r="40" fill="none" class="ring" stroke-width="3" stroke-dasharray="1 10" opacity="0.3" />`,
  ENF: `<circle cx="60" cy="60" r="41" fill="none" class="ring" stroke-width="2" stroke-dasharray="6 4" opacity="0.25" />`,
  IST: `<circle cx="60" cy="60" r="40" fill="none" class="ring" stroke-width="2.5" stroke-dasharray="3 5" opacity="0.3" />`,
  ISF: `<circle cx="60" cy="60" r="42" fill="none" class="ring" stroke-width="2" stroke-dasharray="8 6" opacity="0.25" />`,
  INT: `<circle cx="60" cy="60" r="40" fill="none" class="ring" stroke-width="2.5" stroke-dasharray="5 7" opacity="0.3" />`,
  INF: `<circle cx="60" cy="60" r="41" fill="none" class="ring" stroke-width="2" stroke-dasharray="3 4" opacity="0.3" />`,
}

/* ==================== 32 种专属徽章 ==================== */

/**
 * 32 个人格的中央符号。
 * 每个都是 SVG 片段（<g> 或直接元素），定位在 viewBox 中心区域（≈ 坐标 40-80）。
 * 使用 currentColor 继承主色；需要辅助色时直接用白色/半透明。
 */
const EMBLEMS: Record<string, string> = {
  // ===== EST 组 — 执行者 =====
  ['ESTJC']: `<g> <!-- Sword -->
    <rect x="57" y="42" width="6" height="28" rx="1.5" />
    <polygon points="60,36 54,48 66,48" />
    <rect x="54" y="72" width="12" height="3" rx="1.2" />
  </g>`,
  ['ESTJM']: `<g> <!-- Shield-Heart -->
    <path d="M60,72 C48,72 42,62 42,56 C42,48 50,44 60,52 C70,44 78,48 78,56 C78,62 72,72 60,72Z" opacity="0.9" />
  </g>`,
  ['ESTPC']: `<g> <!-- Compass -->
    <circle cx="60" cy="60" r="13" fill="none" stroke-width="2.2" />
    <line x1="60" y1="46" x2="60" y2="74" stroke-width="2.2" />
    <polygon points="60,44 55,58 65,58" />
    <circle cx="60" cy="60" r="3" />
  </g>`,
  ['ESTPM']: `<g> <!-- Rose -->
    <path d="M60,48 Q68,46 70,54 Q72,62 64,64 Q56,66 54,58 Q52,50 60,48Z" fill="none" stroke-width="2" />
    <path d="M52,70 Q56,60 64,62 Q72,64 68,74" fill="none" stroke-width="1.5" opacity="0.6" />
  </g>`,

  // ===== ESF 组 — 社交者 =====
  ['ESFJC']: `<g> <!-- Crown -->
    <path d="M46,72 L46,56 L52,62 L60,52 L68,62 L74,56 L74,72 Z" />
    <circle cx="60" cy="66" r="3" />
  </g>`,
  ['ESFJM']: `<g> <!-- Sun -->
    <circle cx="60" cy="60" r="9" />
    <line x1="60" y1="44" x2="60" y2="38" stroke-width="2.5" stroke-linecap="round" />
    <line x1="60" y1="76" x2="60" y2="82" stroke-width="2.5" stroke-linecap="round" />
    <line x1="44" y1="60" x2="38" y2="60" stroke-width="2.5" stroke-linecap="round" />
    <line x1="76" y1="60" x2="82" y2="60" stroke-width="2.5" stroke-linecap="round" />
    <line x1="49" y1="49" x2="44" y2="44" stroke-width="2" stroke-linecap="round" />
    <line x1="71" y1="49" x2="76" y2="44" stroke-width="2" stroke-linecap="round" />
    <line x1="49" y1="71" x2="44" y2="76" stroke-width="2" stroke-linecap="round" />
    <line x1="71" y1="71" x2="76" y2="76" stroke-width="2" stroke-linecap="round" />
  </g>`,
  ['ESFPC']: `<g> <!-- Paw -->
    <circle cx="50" cy="52" r="5.5" />
    <circle cx="70" cy="52" r="5.5" />
    <circle cx="48" cy="68" r="5.5" />
    <circle cx="72" cy="68" r="5.5" />
    <ellipse cx="60" cy="72" rx="12" ry="8" />
  </g>`,
  ['ESFPM']: `<g> <!-- Drop / Sponge -->
    <path d="M60,42 Q74,60 72,72 Q70,82 60,82 Q50,82 48,72 Q46,60 60,42Z" />
    <circle cx="60" cy="66" r="3" fill="white" opacity="0.35" />
    <circle cx="57" cy="56" r="2" fill="white" opacity="0.25" />
    <circle cx="64" cy="74" r="2" fill="white" opacity="0.25" />
  </g>`,

  // ===== ENT 组 — 战略家 =====
  ['ENTJC']: `<g> <!-- Chess Knight -->
    <path d="M54,76 L54,56 Q54,48 62,48 L74,48 L74,56 L62,56 L62,76 Z" />
    <circle cx="58" cy="48" r="4.5" />
  </g>`,
  ['ENTJM']: `<g> <!-- Crescent Moon / Dream -->
    <path d="M70,46 A16,16 0 1,0 70,74 A12,12 0 1,1 70,46Z" />
    <circle cx="66" cy="56" r="1.5" fill="white" opacity="0.6" />
    <circle cx="72" cy="64" r="1.5" fill="white" opacity="0.6" />
  </g>`,
  ['ENTPC']: `<g> <!-- Spiral -->
    <path d="M60,48 Q70,48 72,56 Q74,66 64,68 Q56,70 54,62 Q52,56 58,54" fill="none" stroke-width="2.5" stroke-linecap="round" />
  </g>`,
  ['ENTPM']: `<g> <!-- Winged Heart -->
    <path d="M60,70 C48,70 44,62 44,56 C44,50 50,46 60,54 C70,46 76,50 76,56 C76,62 72,70 60,70Z" />
    <path d="M44,56 Q34,46 38,40 Q46,40 44,56" fill="none" stroke-width="2" stroke-linecap="round" opacity="0.7" />
    <path d="M76,56 Q86,46 82,40 Q74,40 76,56" fill="none" stroke-width="2" stroke-linecap="round" opacity="0.7" />
  </g>`,

  // ===== ENF 组 — 理想家 =====
  ['ENFJC']: `<g> <!-- Lighthouse Beam -->
    <rect x="56" y="48" width="8" height="24" rx="2" />
    <polygon points="50,72 70,72 64,82 56,82" />
    <line x1="60" y1="42" x2="60" y2="34" stroke-width="2.5" stroke-linecap="round" />
    <line x1="60" y1="34" x2="52" y2="28" stroke-width="2" stroke-linecap="round" opacity="0.7" />
    <line x1="60" y1="34" x2="68" y2="28" stroke-width="2" stroke-linecap="round" opacity="0.7" />
  </g>`,
  ['ENFJM']: `<g> <!-- Dream Bubble -->
    <circle cx="60" cy="56" r="14" fill="none" stroke-width="2.2" />
    <circle cx="54" cy="50" r="2.5" fill="white" opacity="0.5" />
    <circle cx="66" cy="48" r="2" fill="white" opacity="0.4" />
    <circle cx="58" cy="62" r="2" fill="white" opacity="0.4" />
    <circle cx="68" cy="60" r="1.5" fill="white" opacity="0.3" />
  </g>`,
  ['ENFPC']: `<g> <!-- Feather / Free -->
    <path d="M60,42 Q70,54 74,70 Q66,68 60,74 Q54,68 46,70 Q50,54 60,42Z" />
    <line x1="60" y1="46" x2="60" y2="72" stroke-width="1.2" stroke="white" opacity="0.5" />
    <path d="M54,58 Q60,56 66,58" fill="none" stroke-width="1.2" stroke="white" opacity="0.5" />
  </g>`,
  ['ENFPM']: `<g> <!-- Cracked Glass Heart -->
    <path d="M60,72 C48,72 42,64 42,56 C42,50 48,46 60,54 C72,46 78,50 78,56 C78,64 72,72 60,72Z" fill="none" stroke-width="2.5" />
    <line x1="54" y1="52" x2="66" y2="68" stroke-width="1.8" />
    <line x1="50" y1="58" x2="58" y2="62" stroke-width="1.2" />
    <line x1="64" y1="56" x2="70" y2="62" stroke-width="1.2" />
  </g>`,

  // ===== IST 组 — 手艺人 =====
  ['ISTJC']: `<g> <!-- Checkmark -->
    <path d="M46,60 L56,70 L76,48" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
  </g>`,
  ['ISTJM']: `<g> <!-- Silent Shield -->
    <path d="M60,46 L74,54 L74,68 Q74,80 60,84 Q46,80 46,68 L46,54 Z" fill="none" stroke-width="2.5" />
    <line x1="60" y1="46" x2="60" y2="84" stroke-width="1.5" opacity="0.4" />
  </g>`,
  ['ISTPC']: `<g> <!-- Lone Wolf Claw -->
    <path d="M50,54 L48,72 L60,62 L72,72 L70,54" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="60" cy="54" r="3" />
  </g>`,
  ['ISTPM']: `<g> <!-- Gentle Blade -->
    <line x1="44" y1="76" x2="60" y2="42" stroke-width="2.8" stroke-linecap="round" />
    <line x1="60" y1="42" x2="76" y2="76" stroke-width="2.8" stroke-linecap="round" />
    <rect x="56" y="70" width="8" height="4" rx="1.5" />
    <circle cx="60" cy="42" r="3.5" />
  </g>`,

  // ===== ISF 组 — 看护者 =====
  ['ISFJC']: `<g> <!-- Feather Duster -->
    <path d="M60,46 Q70,54 72,66 Q52,70 52,58 Q46,52 60,46Z" />
    <line x1="60" y1="50" x2="60" y2="74" stroke-width="1.5" />
    <line x1="60" y1="50" x2="66" y2="56" stroke-width="1" stroke="white" opacity="0.4" />
    <line x1="60" y1="50" x2="54" y2="56" stroke-width="1" stroke="white" opacity="0.4" />
  </g>`,
  ['ISFJM']: `<g> <!-- Night Lamp -->
    <rect x="54" y="48" width="12" height="18" rx="2.5" />
    <rect x="52" y="46" width="16" height="4" rx="1.5" />
    <path d="M54,66 L56,74 L64,74 L66,66" />
    <line x1="60" y1="46" x2="60" y2="38" stroke-width="2" stroke-linecap="round" />
    <ellipse cx="60" cy="58" rx="3" ry="4" fill="white" opacity="0.3" />
  </g>`,
  ['ISFPC']: `<g> <!-- Lotus / Zen -->
    <path d="M60,80 Q50,70 48,60 Q54,66 60,66 Q66,66 72,60 Q70,70 60,80Z" />
    <path d="M60,80 Q54,72 52,64 Q56,68 60,68 Q64,68 68,64 Q66,72 60,80Z" opacity="0.7" />
    <circle cx="60" cy="62" r="2.5" fill="white" opacity="0.5" />
  </g>`,
  ['ISFPM']: `<g> <!-- Crystal / Empath -->
    <path d="M60,44 L74,54 L70,76 L50,76 L46,54 Z" fill="none" stroke-width="2.5" />
    <line x1="60" y1="44" x2="60" y2="76" stroke-width="1.5" opacity="0.5" />
    <line x1="46" y1="54" x2="74" y2="54" stroke-width="1.5" opacity="0.5" />
    <line x1="50" y1="62" x2="70" y2="62" stroke-width="1.5" opacity="0.3" />
  </g>`,

  // ===== INT 组 — 思考者 =====
  ['INTJC']: `<g> <!-- Iceberg -->
    <polygon points="60,36 80,54 74,80 46,80 40,54" fill="none" stroke-width="2.5" />
    <line x1="60" y1="36" x2="56" y2="80" stroke-width="1.2" opacity="0.5" />
    <line x1="60" y1="36" x2="64" y2="80" stroke-width="1.2" opacity="0.5" />
    <line x1="40" y1="54" x2="80" y2="54" stroke-width="1.2" opacity="0.5" />
  </g>`,
  ['INTJM']: `<g> <!-- Island / Solitude -->
    <circle cx="60" cy="62" r="13" />
    <rect x="54" y="52" width="12" height="10" rx="2" fill="none" stroke-width="2" />
    <line x1="60" y1="75" x2="60" y2="82" stroke-width="2" stroke-linecap="round" />
    <path d="M48,75 Q60,80 72,75" fill="none" stroke-width="1.5" opacity="0.5" />
  </g>`,
  ['INTPC']: `<g> <!-- Code Brackets -->
    <path d="M50,52 L40,62 L50,72" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M70,52 L80,62 L70,72" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="60" cy="62" r="2" />
  </g>`,
  ['INTPM']: `<g> <!-- Deep Sea Wave -->
    <path d="M36,60 Q44,50 52,60 Q60,70 68,60 Q76,50 84,60" fill="none" stroke-width="3" stroke-linecap="round" />
    <path d="M36,72 Q44,62 52,72 Q60,82 68,72 Q76,62 84,72" fill="none" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />
    <circle cx="45" cy="56" r="1.5" fill="white" opacity="0.4" />
    <circle cx="75" cy="56" r="1.5" fill="white" opacity="0.4" />
  </g>`,

  // ===== INF 组 — 神秘者 =====
  ['INFJC']: `<g> <!-- Yin-Yang Balance -->
    <circle cx="60" cy="60" r="16" fill="none" stroke-width="2.5" />
    <path d="M60,44 A8,8 0 0,1 60,60 A8,8 0 0,0 60,76" fill="none" stroke-width="2.5" />
    <circle cx="60" cy="52" r="3" />
    <circle cx="60" cy="68" r="3" />
  </g>`,
  ['INFJM']: `<g> <!-- Amber Gem -->
    <path d="M60,44 L76,56 L72,78 L48,78 L44,56 Z" />
    <line x1="60" y1="44" x2="60" y2="78" stroke-width="1.2" stroke="white" opacity="0.3" />
    <line x1="44" y1="56" x2="76" y2="56" stroke-width="1.2" stroke="white" opacity="0.3" />
    <circle cx="60" cy="62" r="4" fill="white" opacity="0.2" />
  </g>`,
  ['INFPC']: `<g> <!-- Healing Plus -->
    <line x1="60" y1="46" x2="60" y2="74" stroke-width="3.5" stroke-linecap="round" />
    <line x1="46" y1="60" x2="74" y2="60" stroke-width="3.5" stroke-linecap="round" />
    <circle cx="48" cy="46" r="2.5" fill="white" opacity="0.5" />
    <circle cx="72" cy="74" r="2.5" fill="white" opacity="0.5" />
    <circle cx="72" cy="46" r="2" fill="white" opacity="0.35" />
    <circle cx="48" cy="74" r="2" fill="white" opacity="0.35" />
  </g>`,
  ['INFPM']: `<g> <!-- Constellation / Stars -->
    <circle cx="50" cy="48" r="3" />
    <circle cx="70" cy="50" r="2.5" />
    <circle cx="60" cy="62" r="3" />
    <circle cx="48" cy="72" r="2.5" />
    <circle cx="72" cy="70" r="2.5" />
    <line x1="50" y1="48" x2="70" y2="50" stroke-width="1.2" opacity="0.6" />
    <line x1="70" y1="50" x2="60" y2="62" stroke-width="1.2" opacity="0.6" />
    <line x1="60" y1="62" x2="48" y2="72" stroke-width="1.2" opacity="0.6" />
    <line x1="60" y1="62" x2="72" y2="70" stroke-width="1.2" opacity="0.6" />
  </g>`,
}

/* ==================== 配色计算 ==================== */

const c = computed(() => {
  const mc = props.mainColor
  return {
    /** 类别底色的透明度版本 */
    shapeBg: mc + '22',
    /** 徽章和轮廓线的主色 */
    main: mc,
    /** 装饰环颜色 */
    ring: mc + '66',
    /** 深色版本（文字对比） */
    dark: mc + 'cc',
    /** 边框强调色（J 用） */
    border: mc + '88',
  }
})

/* ==================== 类别判定 ==================== */

const dimJP = computed(() => props.code[3] as 'J' | 'P')
const dimCM = computed(() => props.code[4] as 'C' | 'M')

/* ==================== SVG 片段计算 ==================== */

/** 类别底形 */
const shapeSVG = computed(() => {
  const path = CATEGORY_SHAPES[categoryKey.value]
  if (!path) return ''
  return `<path d="${path}" fill="${c.value.shapeBg}" stroke="${c.value.ring}" stroke-width="1.5" />`
})

/** 装饰环 */
const ringSVG = computed(() => {
  const ring = CATEGORY_RINGS[categoryKey.value]
  if (!ring) return ''
  // 替换 stroke 颜色占位
  return ring.replace(/stroke="[^"]*"/, `stroke="${c.value.ring}"`)
})

/** 中央徽章（原始 SVG，继承外层 fill/stroke） */
const emblemSVG = computed(() => EMBLEMS[props.code] ?? '')

/** JP 装饰：J 加规整边框，P 加流动点缀 */
const jpDecorSVG = computed(() => {
  const cx = 60, cy = 60
  if (dimJP.value === 'J') {
    return `<rect x="20" y="20" width="80" height="80" rx="12" fill="none" stroke="${c.value.border}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.6" />`
  }
  // P: 环绕的流动圆点
  const r = 44
  const dots = Array.from({ length: 6 }, (_, i) => {
    const a = i * 60 * Math.PI / 180
    const dx = cx + r * Math.cos(a)
    const dy = cy + r * Math.sin(a)
    return `<circle cx="${dx}" cy="${dy}" r="2.5" fill="${c.value.main}" opacity="0.3" />`
  }).join('\n    ')
  return dots
})

/** CM 装饰：C 加稳重的内点，M 加活泼的高光 */
const cmDecorSVG = computed(() => {
  if (dimCM.value === 'C') {
    return `<circle cx="60" cy="60" r="32" fill="none" stroke="${c.value.main}" stroke-width="0.8" opacity="0.12" stroke-dasharray="2 10" />`
  }
  // M: 柔光散点
  const dots = Array.from({ length: 4 }, (_, i) => {
    const angle = i * 90 * Math.PI / 180 + 45 * Math.PI / 180
    const r = 38
    const dx = 60 + r * Math.cos(angle)
    const dy = 60 + r * Math.sin(angle)
    return `<circle cx="${dx}" cy="${dy}" r="3" fill="${c.value.main}" opacity="0.2" />`
  }).join('\n    ')
  return dots
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 120 120"
    xmlns="http://www.w3.org/2000/svg"
    class="block"
    :class="{ spinning: spinning }"
    :style="{ cursor: interactive ? 'pointer' : undefined }"
    @click="handleClick"
  >
    <!-- 1. 背景圆形 -->
    <circle cx="60" cy="60" r="60" :fill="mainColor + '10'" />

    <!-- 2. 白色背板（使符号在任何色卡上都能清晰分离） -->
    <circle cx="60" cy="60" r="44" fill="white" opacity="0.88" />
    <circle cx="60" cy="60" r="44" :fill="mainColor + '06'" stroke="none" />

    <!-- 4. 装饰环（类别特征） -->
    <g v-html="ringSVG" />

    <!-- 5. 类别底形 -->
    <g v-html="shapeSVG" />

    <!-- 6. 中央徽章（继承主色 fill/stroke） -->
    <g v-html="emblemSVG" :fill="mainColor" :stroke="mainColor" stroke-linejoin="round" stroke-linecap="round" />

    <!-- 7. JP 维度装饰 -->
    <g v-html="jpDecorSVG" />

    <!-- 8. CM 维度装饰 -->
    <g v-html="cmDecorSVG" />

    <!-- 9. 底部极简维度标签（极小字） -->
    <text x="60" y="112" text-anchor="middle" :fill="mainColor + '44'" font-size="7" font-weight="500" font-family="monospace">
      {{ code.slice(0, 2) }}·{{ code.slice(2, 4) }}·{{ code[4] }}
    </text>
  </svg>
</template>


<style scoped>
svg.spinning {
  animation: avatarSpin 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes avatarSpin {
  0% { transform: rotate(0deg) scale(1); }
  30% { transform: rotate(180deg) scale(1.15); }
  60% { transform: rotate(300deg) scale(0.95); }
  100% { transform: rotate(360deg) scale(1); }
}
</style>
