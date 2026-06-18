/**
 * 项目核心类型定义
 * 所有类型严格按照 5 维度 32 型人格体系设计
 */

/* ==================== 维度定义 ==================== */

/** 5 个二元维度的标识符 */
export type DimensionKey = 'EI' | 'SN' | 'TF' | 'JP' | 'CM'

/** 单维度两端标识 */
export type PoleKey = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P' | 'C' | 'M'

/** 完整人格类型（5 字母组合），例如 "ESTJC" */
export type PersonalityCode = `${'E' | 'I'}${'S' | 'N'}${'T' | 'F'}${'J' | 'P'}${'C' | 'M'}`

/** 单维度定义 */
export interface DimensionDef {
  key: DimensionKey
  /** 维度中文名（趣味化） */
  label: string
  /** 维度说明短句 */
  description: string
  /** 左极端 A */
  poleA: PoleDef
  /** 右极端 B */
  poleB: PoleDef
}

/** 单极定义 */
export interface PoleDef {
  key: PoleKey
  label: string
  alias: string       // 趣味化别名
  emoji: string       // 代表 emoji
  shortDesc: string   // 一句话描述
}

/* ==================== 题目定义 ==================== */

/** 选项定义（对应 questionBank.json 结构） */
export interface Option {
  /** 选项唯一标识，如 "Q01A" */
  id: string
  /** 选项文字（JSON中为 label） */
  label: string
  /** 此选项对应的维度倾向，如 "E"（JSON中为 scoreSide） */
  scoreSide: PoleKey
  /** 此题在此倾向上的得分权重，默认 1（JSON中为 scoreValue） */
  scoreValue: number
}

/** 题目定义（对应 questionBank.json 结构） */
export interface Question {
  /** 题目唯一标识，如 "Q01" */
  id: string
  /** 所属维度 */
  dimension: DimensionKey
  /** 题目文字（JSON中为 questionText） */
  questionText: string
  /** 场景描述（可选，增加代入感） */
  scenario?: string
  /** 选项列表（2-4 个，各映射到对应维度 pole） */
  options: Option[]
}

/* ==================== 计分与结果 ==================== */

/** 单维度的计分结果 */
export interface DimensionScore {
  dimension: DimensionKey
  poleA: { key: PoleKey; score: number }
  poleB: { key: PoleKey; score: number }
  /** 偏向哪一端：高分端对应的 key */
  dominant: PoleKey
  /** 倾向百分比（0-100），表示 dominant 端的强度 */
  percentage: number
}

/** 完整计分结果 */
export interface ScoreResult {
  /** 五维度详细得分 */
  dimensions: DimensionScore[]
  /** 最终人格代码，如 "ESTJC" */
  code: PersonalityCode
}

/* ==================== 人格文案 ==================== */

/** 搭子匹配条目 */
export interface PartnerEntry {
  personalityCode: string
  reason: string
}

/** 人格类型完整文案（对应 personalityData.json 结构） */
export interface PersonalityData {
  /** 人格代码，如 "ESTJC" */
  code: PersonalityCode
  /** 中文称号（趣味化，4-8字） */
  name: string
  /** 一句话人设 slogan */
  slogan: string
  /** 网感标签数组 */
  tags: string[]
  /** 专属主色十六进制值，如 "#1A2940" */
  mainColor: string
  /** 日常生存画像（3-4句场景化描述） */
  dailyDesc: string
  /** 隐藏反差属性 */
  contrast: {
    surface: string
    real: string
  }
  /** 核心生存技能 */
  skills: string[]
  /** 绝对雷区 */
  redLines: string[]
  /** 搭子适配指南 */
  partnerMatch: {
    work: [PartnerEntry, PartnerEntry]
    food: [PartnerEntry, PartnerEntry]
    travel: [PartnerEntry, PartnerEntry]
    avoid: [PartnerEntry, PartnerEntry]
  }
  /** 情绪回血方式 */
  energySupply: string[]
  /** 人间真实金句 */
  goldenSentence: string
  /** 代表 emoji（可选） */
  emoji?: string
}

/** 所有人格数据的集合 */
export type PersonalitiesMap = Partial<Record<PersonalityCode, PersonalityData>>

/* ==================== 答题状态 ==================== */

/** 单道题的答题记录 */
export interface AnswerRecord {
  questionId: string
  selectedOptionId: string
  pole: PoleKey
}

/** 答题阶段 */
export type TestPhase = 'idle' | 'testing' | 'calculating' | 'done'

/* ==================== 图标/通用 ==================== */

/** ECharts 雷达图配置辅助类型 */
export interface RadarIndicator {
  name: string
  max: number
}

/** 免责声明类型 */
export interface Disclaimer {
  text: string
  shortText: string
}
