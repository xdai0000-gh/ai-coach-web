import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db/connect'
import { User, DigitalTwin, Memory } from '@/lib/db/models'
import { getAIProvider } from '@/lib/ai/provider'
import { buildTwinSummaryPrompt } from '@/lib/ai/prompts/twin-summary-v1'

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()

  const body = await req.json()
  const {
    email, name,
    lifeStage = 'other',
    goals = [],
    interests = [],
    motivationStyle = 'encouragement',
    communicationStyle = 'warm',
    wakeUpTime = '07:00',
    bedTime = '23:00',
  } = body

  // Idempotent — return existing if already onboarded
  const existing = await User.findOne({ clerkId: userId })
  if (existing?.onboardingCompleted) {
    return NextResponse.json({ alreadyExists: true })
  }

  // Create User
  const user = existing ?? await User.create({
    clerkId: userId,
    email,
    name,
    onboardingCompleted: true,
    onboardingCompletedAt: new Date(),
  })

  if (existing && !existing.onboardingCompleted) {
    existing.onboardingCompleted = true
    existing.onboardingCompletedAt = new Date()
    await existing.save()
  }

  // ── Generate initial memories from onboarding answers ──────────
  const initialMemories = buildOnboardingMemories(user._id, {
    name, lifeStage, goals, interests, motivationStyle, communicationStyle,
  })

  await Memory.insertMany(initialMemories)

  // ── Generate AI narrative summary ──────────────────────────────
  let summaryContent = ''
  try {
    const ai = await getAIProvider()
    const prompt = buildTwinSummaryPrompt(name, goals, [], initialMemories as never)
    summaryContent = await ai.complete(
      [{ role: 'user', content: '请生成这位用户的初始数字孪生摘要。' }],
      prompt,
    )
  } catch {
    // Non-fatal — fall back to template summary
    summaryContent = buildFallbackSummary(name, goals, lifeStage, motivationStyle)
  }

  // ── Create Digital Twin ─────────────────────────────────────────
  const twin = await DigitalTwin.create({
    userId: user._id,
    profile: {
      lifeStage,
      goals,
      interests,
      motivationStyle,
      communicationStyle,
      wakeUpTime,
      bedTime,
    },
    summary: {
      content: summaryContent,
      updatedAt: new Date(),
      version: 1,
    },
    relationshipDayCount: 1,
    firstSessionAt: new Date(),
  })

  return NextResponse.json({ user, twin, memoriesCreated: initialMemories.length })
}

// ── Helpers ──────────────────────────────────────────────────────

function buildOnboardingMemories(
  userId: unknown,
  data: {
    name: string
    lifeStage: string
    goals: string[]
    interests: string[]
    motivationStyle: string
    communicationStyle: string
  }
) {
  const memories = []

  // Goal memories
  for (const goal of data.goals.slice(0, 3)) {
    if (!goal.trim()) continue
    memories.push({
      userId,
      type: 'goal',
      content: `希望达成：${goal}`,
      evidence: ['onboarding 时亲口说明'],
      confidence: 0.85,
      status: 'tentative',
      source: 'onboarding',
    })
  }

  // Motivation style memory
  const motivationLabels: Record<string, string> = {
    encouragement: '倾向于通过温暖的鼓励和肯定来获得动力',
    challenge: '喜欢被挑战和推动，接受高要求的刺激',
    data: '依赖数据和事实来驱动行动和决策',
    story: '通过故事和案例来获得灵感和方向',
  }
  memories.push({
    userId,
    type: 'preference',
    content: motivationLabels[data.motivationStyle] || `动力来源：${data.motivationStyle}`,
    evidence: ['onboarding 时选择的动力风格'],
    confidence: 0.80,
    status: 'tentative',
    source: 'onboarding',
  })

  // Communication style memory
  const commLabels: Record<string, string> = {
    warm: '喜欢温暖亲切、像朋友一样的沟通方式',
    concise: '喜欢简洁直接的沟通，不需要太多铺垫',
    detailed: '喜欢详尽深入的解释和分析',
    humorous: '欣赏幽默轻松的沟通氛围',
  }
  memories.push({
    userId,
    type: 'preference',
    content: commLabels[data.communicationStyle] || `沟通风格：${data.communicationStyle}`,
    evidence: ['onboarding 时选择的沟通风格'],
    confidence: 0.80,
    status: 'tentative',
    source: 'onboarding',
  })

  // Life stage memory
  const stageLabels: Record<string, string> = {
    student: '目前是学生，处于求学阶段',
    'early-career': '职场新人，工作 1–5 年，正在建立职业基础',
    'mid-career': '处于职业成长期，在某个领域深耕',
    senior: '资深阶段，可能是专家或管理者',
    other: '处于转型、创业或探索阶段',
  }
  memories.push({
    userId,
    type: 'identity',
    content: stageLabels[data.lifeStage] || `人生阶段：${data.lifeStage}`,
    evidence: ['onboarding 时自我描述'],
    confidence: 0.90,
    status: 'tentative',
    source: 'onboarding',
  })

  // Interests memory (if provided)
  if (data.interests.length > 0) {
    memories.push({
      userId,
      type: 'identity',
      content: `感兴趣的领域包括：${data.interests.join('、')}`,
      evidence: ['onboarding 时提到的兴趣爱好'],
      confidence: 0.75,
      status: 'tentative',
      source: 'onboarding',
    })
  }

  return memories
}

function buildFallbackSummary(
  name: string,
  goals: string[],
  lifeStage: string,
  motivationStyle: string
): string {
  const stageText: Record<string, string> = {
    student: '正处于求学阶段',
    'early-career': '正处于职业起步阶段',
    'mid-career': '正处于职业成长期',
    senior: '是一位资深人士',
    other: '正处于人生的探索与转型阶段',
  }
  const motivationText: Record<string, string> = {
    encouragement: '需要温暖的支持与鼓励',
    challenge: '喜欢被挑战与推动',
    data: '偏向数据驱动的思考方式',
    story: '容易被故事和案例所启发',
  }
  const goalsText = goals.length > 0 ? goals.join('、') : '尚在明确自己的方向'

  return `${name}${stageText[lifeStage] || ''}。他们的核心目标是：${goalsText}。在成长过程中，${name}${motivationText[motivationStyle] || ''}。这是晨曦与 ${name} 相识的第一天，随着对话的深入，这份理解将持续演化和丰富。`
}
