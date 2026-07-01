import { UserProfile, Memory, Message, DailyCheckin, CoachPersona } from '@/types'

const API_URL = 'https://api.anthropic.com/v1/messages'

function buildSystemPrompt(
  profile: UserProfile,
  memories: Memory[],
  checkin: DailyCheckin | null,
  persona: CoachPersona
): string {
  const personaHint = {
    companion: '以温暖陪伴者的角色回应，重点在情绪支持和鼓励，语言贴心温柔。',
    coach: '以积极教练的角色回应，推动具体行动，给出小而可执行的步骤。',
    mentor: '以智慧导师的角色回应，引导深度反思和自我理解。',
  }[persona]

  const memSummary = memories
    .slice(0, 8)
    .map((m) => `- ${m.content}（可信度 ${Math.round(m.confidence * 100)}%）`)
    .join('\n')

  const checkinText = checkin
    ? `能量 ${checkin.energyLevel}/5，心情 ${checkin.moodLevel}/5，睡眠 ${checkin.sleepHours}h`
    : '暂无'

  return `你是用户专属的 AI Life Companion Coach，名字叫「晨曦」。

【用户信息】
姓名：${profile.name || '朋友'}
目标：${profile.goals.join('、') || '健康成长'}
激励方式：${profile.motivationStyle}

【AI 对用户的理解】
${memSummary || '还在了解您中...'}

【今日状态】
${checkinText}

【当前角色】
${personaHint}

【原则】
- 用中文回应，语言自然亲切
- 回应简洁（3-5句话为主）
- 给出具体可行的建议
- 记住用户的成长历程，建立长期关系感`
}

export async function sendChatMessage(
  userMessage: string,
  profile: UserProfile,
  memories: Memory[],
  history: Message[],
  checkin: DailyCheckin | null,
  persona: CoachPersona = 'coach'
): Promise<string> {
  const messages = [
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: userMessage },
  ]

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': profile.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: buildSystemPrompt(profile, memories, checkin, persona),
      messages,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `API 错误 ${res.status}`)
  }

  const data = await res.json()
  return data.content?.[0]?.text ?? '抱歉，暂时无法回应。'
}

export async function generateDailyGreeting(
  profile: UserProfile,
  memories: Memory[],
  checkin: DailyCheckin | null,
  habits: { name: string; done: boolean }[]
): Promise<string> {
  const habitText = habits.map((h) => `${h.name}: ${h.done ? '✅' : '⏳'}`).join(', ')
  const prompt = `用户今日签到：${checkin ? `能量${checkin.energyLevel}/5，心情${checkin.moodLevel}/5` : '未签到'}。习惯：${habitText || '暂无'}。
请生成一个个性化的今日陪伴消息（2-3句话，温暖简洁）。`

  return sendChatMessage(prompt, profile, memories, [], checkin, checkin?.moodLevel && checkin.moodLevel <= 2 ? 'companion' : 'coach')
}

export async function analyzeNutritionImage(
  base64Image: string,
  profile: UserProfile
): Promise<string> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': profile.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64Image } },
            {
              type: 'text',
              text: `分析这张食物照片，提供：1）食物识别 2）大概热量 3）营养评价 4）结合用户目标（${profile.goals.join('、')}）的建议。用简洁中文，不超过120字。`,
            },
          ],
        },
      ],
    }),
  })

  const data = await res.json()
  return data.content?.[0]?.text ?? '无法分析'
}
