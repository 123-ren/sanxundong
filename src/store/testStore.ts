/**
 * Pinia 测试状态仓库
 *
 * 管理答题全生命周期状态：
 * - 答题进度 (当前题号、答案列表)
 * - 五维度得分 & 人格代码
 * - 人格文案数据
 *
 * 核心方法：
 * - selectAnswer    选择答案 & 推进
 * - resetTest       重置全部答题状态
 * - calculateResult 计算人格结果
 * - fetchPersonality 获取人格完整文案
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  AnswerRecord,
  PersonalityCode,
  PersonalityData,
  Question,
  DimensionScore,
  TestPhase,
} from '@/types'
import { calculateScore } from '@/utils/scoreCalculator'
/** 新版题库文件（80题，5维度各16题） */
import questionsData from '@/assets/questionBank.json'
/** 新版人格文案文件（32种完整人格数据） */
import personalitiesData from '@/assets/personalityData.json'

/** 原始题库（固定顺序） */
const QUESTIONS = questionsData.questions as Question[]
const PERSONALITIES = personalitiesData.list as PersonalityData[]

/** Fisher-Yates 洗牌算法 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * 模块级结果缓存。
 * 解决路由跳转时 Pinia store 数据可能因 HMR / 组件销毁时序
 * 而不被 Result.vue 读取到的竞态问题。
 * ES Module 本身的缓存保证该变量在整个运行期间存活。
 */
let lastResultCache: { code: PersonalityCode | null; data: PersonalityData | null } = {
  code: null,
  data: null,
}

/** 读取缓存（给 Result.vue 使用） */
export function getLastResultCache(): typeof lastResultCache {
  return lastResultCache
}

export const useTestStore = defineStore('test', () => {
  /* ==================== 状态 ==================== */

  /** 当前答题阶段 */
  const phase = ref<TestPhase>('idle')

  /** 当前题目索引（0-based） */
  const currentIndex = ref(0)

  /** 用户已选答案列表 */
  const answers = ref<AnswerRecord[]>([])

  /** 打乱后的题目顺序（每人每次不同） */
  const shuffledQuestions = ref<Question[]>(shuffleArray(QUESTIONS))

  /** 五维度详细得分 */
  const dimensionScores = ref<DimensionScore[]>([])

  /** 最终人格代码 */
  const personalityCode = ref<PersonalityCode | null>(null)

  /** 当前人格完整文案 */
  const personalityData = ref<PersonalityData | null>(null)

  /* ==================== 计算属性 ==================== */

  /** 题目总数 */
  const totalQuestions = computed(() => shuffledQuestions.value.length)

  /** 当前题目数据（从打乱后的列表中取） */
  const currentQuestion = computed(() => shuffledQuestions.value[currentIndex.value] ?? null)

  /** 答题进度百分比 */
  const progressPercent = computed(() =>
    totalQuestions.value > 0
      ? Math.round((currentIndex.value / totalQuestions.value) * 100)
      : 0,
  )

  /** 是否已完成所有题目 */
  const isAllAnswered = computed(() =>
    answers.value.length >= totalQuestions.value,
  )

  /** 各维度中文标签映射 */
  const dimensionLabels = computed(() => ({
    EI: '精力来源',
    SN: '认知方式',
    TF: '决策逻辑',
    JP: '行动模式',
    CM: '情绪内核',
  }))

  /* ==================== 方法 ==================== */

  /**
   * 用户选择答案
   * @param answer - 答题记录（题目ID、选项ID、对应pole）
   */
  function selectAnswer(answer: AnswerRecord): void {
    // 防止重复回答同一题
    const existingIdx = answers.value.findIndex(
      (a) => a.questionId === answer.questionId,
    )
    if (existingIdx >= 0) {
      answers.value[existingIdx] = answer
    } else {
      answers.value.push(answer)
    }

    // 更新阶段 & 推进到下一题
    if (phase.value === 'idle') {
      phase.value = 'testing'
    }

    // 如果不是最后一题，前进
    if (currentIndex.value < totalQuestions.value - 1) {
      currentIndex.value++
    } else {
      // 最后一题答完自动进入计算阶段
      calculateResult()
    }
  }

  /**
   * 重置所有答题状态并重新打乱题目
   */
  function resetTest(): void {
    phase.value = 'idle'
    currentIndex.value = 0
    answers.value = []
    dimensionScores.value = []
    personalityCode.value = null
    personalityData.value = null
    shuffledQuestions.value = shuffleArray(QUESTIONS)
    lastResultCache = { code: null, data: null }
  }

  /**
   * 计算得分并匹配人格
   */
  function calculateResult(): void {
    phase.value = 'calculating'

    // 计算得分（使用打乱后的题目列表，内部按 ID 索引，顺序无关）
    const result = calculateScore(answers.value, shuffledQuestions.value)
    dimensionScores.value = result.dimensions
    personalityCode.value = result.code

    // 匹配人格文案
    const matched = PERSONALITIES.find((p) => p.code === result.code)
    personalityData.value = matched ?? null

    // 写入模块级缓存（Result.vue 挂载时可用作兜底）
    lastResultCache = { code: result.code, data: matched ?? null }

    phase.value = 'done'
  }

  /**
   * 根据人格代码获取文案
   * @param code - 5字母人格代码
   */
  function fetchPersonality(code: PersonalityCode): PersonalityData | null {
    return PERSONALITIES.find((p) => p.code === code) ?? null
  }

  /**
   * 获取所有人格列表
   */
  function getAllPersonalities(): PersonalityData[] {
    return PERSONALITIES
  }

  return {
    // 状态
    phase,
    currentIndex,
    answers,
    shuffledQuestions,
    dimensionScores,
    personalityCode,
    personalityData,
    // 计算属性
    totalQuestions,
    currentQuestion,
    progressPercent,
    isAllAnswered,
    dimensionLabels,
    // 方法
    selectAnswer,
    resetTest,
    calculateResult,
    fetchPersonality,
    getAllPersonalities,
  }
})
