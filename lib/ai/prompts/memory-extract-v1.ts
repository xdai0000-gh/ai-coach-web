/**
 * Memory Extraction Prompt — v1
 *
 * After every meaningful conversation exchange, this prompt asks the AI:
 * "Did I learn something new about this person?"
 *
 * This is the engine that makes the Digital Twin continuously evolve.
 *
 * v1 — 2026-07-01 — Initial release
 */

import { IMemory } from '@/types/models'

export interface ExtractedMemory {
  type: IMemory['type']
  content: string
  confidence: number
  evidence: string
}

export function buildMemoryExtractionPrompt(
  userMessage: string,
  aiResponse: string,
  existingMemorySummary: string
): string {
  return `你是一个 Digital Twin 系统的记忆提取引擎。

你的任务：分析下面这段对话，判断是否包含关于用户的新洞察。

━━━ 对话内容 ━━━
用户说：${userMessage}
AI回应：${aiResponse}

━━━ 已知的用户信息（不要重复） ━━━
${existingMemorySummary || '（暂无已知信息）'}

━━━ 任务 ━━━
从这段对话中提取 0–3 条关于用户的新洞察。

规则：
- 只提取对话中明确透露或强烈暗示的信息
- 不要猜测或过度推断
- 不要重复已知信息
- 如果没有新洞察，返回空数组

返回 JSON 格式：
{
  "memories": [
    {
      "type": "identity|behavior|emotion|goal|pattern|preference",
      "content": "用一句话描述这条洞察",
      "confidence": 0.0到1.0之间的数字,
      "evidence": "这条洞察来自对话中的哪句话"
    }
  ]
}

confidence 参考标准：
- 0.9+ : 用户明确陈述（"我喜欢..."，"我每天..."）
- 0.7–0.9 : 强烈暗示
- 0.5–0.7 : 可能但不确定
- <0.5 : 不要提取，置信度太低`
}
