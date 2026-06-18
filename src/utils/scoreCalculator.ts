/**
 * 计分器 - 核心算法模块
 *
 * 输入：用户答案数组 + 题库数组
 * 输出：五维度各自得分 & 最终人格代码
 *
 * 计分规则：
 * - 每道题对应一个维度（dimension）
 * - 每道题 2 个选项各对应一端 pole（E/I/S/N/T/F/J/P/C/M）
 * - 各维度独立计分：选 A 端+1，选 B 端+1，支持 weight 加权
 * - 最终各维度以高分端确定倾向，拼接成 5 字母人格代码
 */

import type {
  Question,
  AnswerRecord,
  ScoreResult,
  DimensionScore,
  PoleKey,
  DimensionKey,
  PersonalityCode,
} from '@/types'

/** 五维度配置映射，用于计算时按顺序拼接结果 */
const DIMENSION_ORDER: DimensionKey[] = ['EI', 'SN', 'TF', 'JP', 'CM']

/** 每个维度对应的两端 pole */
const DIMENSION_POLES: Record<DimensionKey, [PoleKey, PoleKey]> = {
  EI: ['E', 'I'],
  SN: ['S', 'N'],
  TF: ['T', 'F'],
  JP: ['J', 'P'],
  CM: ['C', 'M'],
}

/**
 * 根据答案数组和题库计算得分
 * @param answers - 用户已选答案列表
 * @param questions - 完整题库
 * @returns ScoreResult - 五维度详细得分 + 人格代码
 */
export function calculateScore(
  answers: AnswerRecord[],
  questions: Question[],
): ScoreResult {
  // 1. 初始化各维度分数字典
  const rawScores: Record<PoleKey, number> = {} as Record<PoleKey, number>
  // 初始化所有 pole 为 0
  const allPoles: PoleKey[] = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P', 'C', 'M']
  for (const p of allPoles) {
    rawScores[p] = 0
  }

  // 2. 构建题目 ID 到题目的映射（快速查找）
  const questionMap = new Map<string, Question>()
  for (const q of questions) {
    questionMap.set(q.id, q)
  }

  // 3. 逐题累计得分
  for (const answer of answers) {
    const question = questionMap.get(answer.questionId)
    if (!question) continue

    // 找到用户选的选项在本题的 scoreValue
    const selectedOption = question.options.find(
      (opt) => opt.id === answer.selectedOptionId,
    )
    if (!selectedOption) continue

    const value = selectedOption.scoreValue ?? 1
    rawScores[selectedOption.scoreSide] += value
  }

  // 4. 计算每个维度的最终结果
  const dimensions: DimensionScore[] = DIMENSION_ORDER.map((dimKey) => {
    const [poleA, poleB] = DIMENSION_POLES[dimKey]
    const scoreA = rawScores[poleA]
    const scoreB = rawScores[poleB]
    const total = scoreA + scoreB

    // 确定 dominant 端（高分端；相同分则取 poleA 作为默认）
    const dominant: PoleKey = scoreA >= scoreB ? poleA : poleB
    const dominantScore = scoreA >= scoreB ? scoreA : scoreB

    // 计算倾向百分比（0-100）
    const percentage = total > 0 ? Math.round((dominantScore / total) * 100) : 50

    return {
      dimension: dimKey,
      poleA: { key: poleA, score: scoreA },
      poleB: { key: poleB, score: scoreB },
      dominant,
      percentage,
    }
  })

  // 5. 拼接人格代码
  const code = dimensions
    .map((d) => d.dominant)
    .join('') as PersonalityCode

  return { dimensions, code }
}

/**
 * 根据原始得分生成雷达图数据
 * @param dimensions - 五维度得分
 * @returns 各维度 0-100 数值，用于雷达图展示
 */
export function getRadarData(
  dimensions: DimensionScore[],
): Record<DimensionKey, number> {
  const result = {} as Record<DimensionKey, number>

  for (const dim of dimensions) {
    // dominant 端百分比即为该维度的雷达值
    // 如果 dominant 是 E, S, T, J, C（左端），百分比直接使用
    // 如果 dominant 是 I, N, F, P, M（右端），取 100 - percentage 来对齐方向
    const leftPoles: PoleKey[] = ['E', 'S', 'T', 'J', 'C']
    const isLeft = leftPoles.includes(dim.dominant)
    result[dim.dimension] = isLeft
      ? dim.percentage
      : 100 - dim.percentage
  }

  return result
}

/**
 * 根据人格代码获取对应的显示标签文本
 */
export function getPoleLabels(): Record<PoleKey, string> {
  return {
    E: '外放充电型',
    I: '独处回血型',
    S: '细节实干派',
    N: '脑洞联想派',
    T: '道理优先派',
    F: '感受优先派',
    J: '计划闭环党',
    P: '随机随缘党',
    C: '稳绪自持型',
    M: '敏绪共情型',
  }
}
