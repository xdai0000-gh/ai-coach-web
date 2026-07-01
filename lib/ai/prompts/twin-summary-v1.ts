/**
 * Digital Twin Summary Regeneration Prompt — v1
 *
 * Periodically regenerates the AI narrative summary (Layer 3 of Digital Twin).
 * Triggered after significant memory updates.
 *
 * This summary is the AI's "understanding of who this person is" —
 * the most important 300 tokens in the system.
 *
 * v1 — 2026-07-01 — Initial release
 */

import { IMemory } from '@/types/models'

export function buildTwinSummaryPrompt(
  userName: string,
  goals: string[],
  lifeEvents: string[],
  memories: IMemory[]
): string {
  const confirmedMemories = memories
    .filter((m) => m.confidence >= 0.7)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 15)
    .map((m) => `• ${m.content} (${Math.round(m.confidence * 100)}% 置信度)`)
    .join('\n')

  const eventsText = lifeEvents.length > 0
    ? lifeEvents.join('、')
    : '（尚无记录的人生事件）'

  return `你是 Digital Twin 系统的摘要生成引擎。

根据下面关于用户的所有信息，生成一段 AI 对这位用户的深度理解摘要。

━━━ 用户信息 ━━━
姓名：${userName}
目标：${goals.join('、')}
人生事件：${eventsText}

━━━ 已确认的记忆（高置信度） ━━━
${confirmedMemories || '（还在积累对这位用户的了解）'}

━━━ 任务 ━━━
写一段 100–200 字的第三人称摘要，描述这位用户是谁、他们的成长方向、以及 AI 教练应该如何与他们合作。

要求：
- 真实、具体，不要泛泛而谈
- 包含这个人的独特之处
- 指出 AI 应该如何与 TA 合作
- 语言温暖，有人文感

直接输出摘要内容，不需要任何前缀或标题。`
}
