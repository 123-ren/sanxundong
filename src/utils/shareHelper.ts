/**
 * 分享工具函数
 *
 * 生成供「复制结果文案」和「海报」使用的格式化文本，
 * 不涉及任何业务逻辑修改。
 */
import type { PersonalityData, DimensionScore } from '@/types'

/**
 * 生成纯文本格式的分享文案（用于剪贴板复制）
 */
export function generateShareText(
  personality: PersonalityData,
  resultUrl: string,
  dimensionDetails?: string,
): string {
  const lines: string[] = [
    `🧩 我的人格类型：${personality.name}（${personality.code}）`,
    `📢 ${personality.slogan}`,
    '',
    `🏷️ ${personality.tags.join(' · ')}`,
    '',
  ]

  if (dimensionDetails) {
    lines.push(`📊 ${dimensionDetails}`)
    lines.push('')
  }

  lines.push(`💬 ${personality.goldenSentence}`)
  lines.push('')
  lines.push(`✨ 来自「当代青年生存人格测试」`)
  lines.push(`🔗 ${resultUrl}`)

  return lines.join('\n')
}

/**
 * 生成维度描述的简洁文本
 * 例："E外放充电 · N脑洞联想 · T道理优先 · J计划闭环 · C稳绪自持"
 */
export function formatDimensionSummary(
  dimensionScores: DimensionScore[],
  poleLabels: Record<string, string>,
): string {
  return dimensionScores
    .map((d) => `${poleLabels[d.dominant] ?? d.dominant}`)
    .join(' · ')
}

/**
 * 生成适合海报展示的简短介绍
 */
export function generatePosterBio(personality: PersonalityData): string {
  const tags = personality.tags.slice(0, 3).join(' · ')
  return `${personality.name} · ${tags}`
}
