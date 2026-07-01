'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'

// ── Step definitions ──────────────────────────────────────────────
const STEPS = ['welcome', 'basics', 'goals', 'style', 'schedule', 'done'] as const
type Step = typeof STEPS[number]

const LIFE_STAGES = [
  { id: 'student', label: '🎓 学生', desc: '在校求学阶段' },
  { id: 'early-career', label: '🌱 职场新人', desc: '工作 1–5 年' },
  { id: 'mid-career', label: '🚀 职业成长期', desc: '深耕某个领域' },
  { id: 'senior', label: '🌳 成熟期', desc: '资深专家或管理者' },
  { id: 'other', label: '✨ 其他', desc: '创业、转型、探索中' },
]

const MOTIVATION_STYLES = [
  { id: 'encouragement', label: '💛 鼓励型', desc: '我需要温暖的支持和肯定' },
  { id: 'challenge', label: '🔥 挑战型', desc: '我喜欢被推一把，接受挑战' },
  { id: 'data', label: '📊 数据型', desc: '给我数据和事实，理性决策' },
  { id: 'story', label: '📖 故事型', desc: '用案例和故事启发我' },
]

const COMMUNICATION_STYLES = [
  { id: 'warm', label: '🤗 温暖亲切', desc: '像朋友一样聊天' },
  { id: 'concise', label: '⚡ 简洁直接', desc: '少废话，直达重点' },
  { id: 'detailed', label: '📝 详尽深入', desc: '分析透彻，解释清楚' },
  { id: 'humorous', label: '😄 幽默轻松', desc: '带点玩笑，轻松一些' },
]

// ── Main component ─────────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useUser()

  // Step tracking
  const [step, setStep] = useState<Step>('welcome')

  // Form data
  const [name, setName] = useState(user?.firstName || '')
  const [lifeStage, setLifeStage] = useState('early-career')
  const [goalsInput, setGoalsInput] = useState('')
  const [interestsInput, setInterestsInput] = useState('')
  const [motivationStyle, setMotivationStyle] = useState('encouragement')
  const [communicationStyle, setCommunicationStyle] = useState('warm')
  const [wakeUpTime, setWakeUpTime] = useState('07:00')
  const [bedTime, setBedTime] = useState('23:00')

  // Submission state
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const stepIdx = STEPS.indexOf(step)

  const next = () => {
    if (stepIdx < STEPS.length - 1) setStep(STEPS[stepIdx + 1])
  }

  const finish = async () => {
    setSaving(true)
    setError('')
    try {
      const goals = goalsInput
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean)
      const interests = interestsInput
        .split('、')
        .concat(interestsInput.split(','))
        .map(s => s.trim())
        .filter(Boolean)

      const res = await fetch('/api/user/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user?.primaryEmailAddress?.emailAddress || '',
          name: name || user?.fullName || '',
          lifeStage,
          goals,
          interests,
          motivationStyle,
          communicationStyle,
          wakeUpTime,
          bedTime,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save')
      }
      setStep('done')
      setTimeout(() => router.push('/home'), 1500)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '保存失败，请重试')
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Progress bar */}
        {step !== 'done' && (
          <div className="flex gap-1.5 mb-8">
            {STEPS.slice(0, -1).map((s, i) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  stepIdx > i
                    ? 'bg-purple-400'
                    : stepIdx === i
                    ? 'bg-purple-400/60'
                    : 'bg-white/15'
                }`}
              />
            ))}
          </div>
        )}

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-2xl">

          {/* ── Step: Welcome ── */}
          {step === 'welcome' && (
            <div className="text-center">
              <div className="text-7xl mb-5">🌅</div>
              <h1 className="text-3xl font-bold text-white mb-3">你好，我是晨曦</h1>
              <p className="text-purple-200 mb-2 font-medium">你的 AI 人生成长伙伴</p>
              <p className="text-white/50 text-sm mb-2">
                接下来几分钟，我想更了解你——
              </p>
              <p className="text-white/50 text-sm mb-8">
                你的目标、你的节奏、你希望我怎么陪伴你。
              </p>
              <div className="bg-purple-500/20 border border-purple-400/30 rounded-xl p-4 mb-6 text-left">
                <p className="text-purple-200 text-sm">
                  🔒 你分享的一切只属于你。我会建立你的专属数字孪生，帮助我越来越懂你。
                </p>
              </div>
              <button
                onClick={next}
                className="w-full py-3.5 bg-purple-500 hover:bg-purple-400 text-white rounded-xl font-semibold transition-colors"
              >
                开始认识彼此 →
              </button>
            </div>
          )}

          {/* ── Step: Basics ── */}
          {step === 'basics' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1">先介绍一下你自己</h2>
              <p className="text-white/50 text-sm mb-6">你叫什么名字？现在处于人生的哪个阶段？</p>

              <label className="block text-white/70 text-sm mb-1.5">你的名字</label>
              <input
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-400 transition-colors mb-5"
                placeholder="叫你什么好？"
                value={name}
                onChange={e => setName(e.target.value)}
              />

              <label className="block text-white/70 text-sm mb-2">人生阶段</label>
              <div className="space-y-2 mb-6">
                {LIFE_STAGES.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setLifeStage(s.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      lifeStage === s.id
                        ? 'border-purple-400 bg-purple-500/20'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                    }`}
                  >
                    <div>
                      <div className="text-white font-medium text-sm">{s.label}</div>
                      <div className="text-white/40 text-xs">{s.desc}</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={next}
                disabled={!name.trim()}
                className="w-full py-3 bg-purple-500 hover:bg-purple-400 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
              >
                继续 →
              </button>
            </div>
          )}

          {/* ── Step: Goals & Interests ── */}
          {step === 'goals' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1">你想在哪里成长？</h2>
              <p className="text-white/50 text-sm mb-6">告诉我你的目标，以及你热爱的事情</p>

              <label className="block text-white/70 text-sm mb-1.5">
                主要目标 <span className="text-white/30">（每行一个）</span>
              </label>
              <textarea
                className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/30 resize-none focus:outline-none focus:border-purple-400 transition-colors mb-2"
                rows={4}
                placeholder={`提高工作效率\n建立运动习惯\n找到人生方向`}
                value={goalsInput}
                onChange={e => setGoalsInput(e.target.value)}
              />
              <p className="text-white/30 text-xs mb-5">写 1–3 个最重要的目标就好</p>

              <label className="block text-white/70 text-sm mb-1.5">
                你喜欢什么 <span className="text-white/30">（用逗号或顿号分隔）</span>
              </label>
              <input
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-400 transition-colors mb-6"
                placeholder="读书、跑步、咖啡、旅行..."
                value={interestsInput}
                onChange={e => setInterestsInput(e.target.value)}
              />

              <button
                onClick={next}
                disabled={!goalsInput.trim()}
                className="w-full py-3 bg-purple-500 hover:bg-purple-400 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
              >
                继续 →
              </button>
            </div>
          )}

          {/* ── Step: Style ── */}
          {step === 'style' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1">你希望我怎么陪伴你？</h2>
              <p className="text-white/50 text-sm mb-6">这会影响我和你说话的方式</p>

              <label className="block text-white/70 text-sm mb-2">驱动你的力量</label>
              <div className="space-y-2 mb-5">
                {MOTIVATION_STYLES.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setMotivationStyle(s.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                      motivationStyle === s.id
                        ? 'border-purple-400 bg-purple-500/20'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                    }`}
                  >
                    <div className="text-white font-medium text-sm">{s.label}</div>
                    <div className="text-white/40 text-xs">{s.desc}</div>
                  </button>
                ))}
              </div>

              <label className="block text-white/70 text-sm mb-2">沟通风格</label>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {COMMUNICATION_STYLES.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setCommunicationStyle(s.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      communicationStyle === s.id
                        ? 'border-purple-400 bg-purple-500/20'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                    }`}
                  >
                    <div className="text-white text-sm font-medium">{s.label}</div>
                    <div className="text-white/40 text-xs mt-0.5">{s.desc}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={next}
                className="w-full py-3 bg-purple-500 hover:bg-purple-400 text-white rounded-xl font-medium transition-colors"
              >
                继续 →
              </button>
            </div>
          )}

          {/* ── Step: Schedule ── */}
          {step === 'schedule' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-1">你的日常节奏</h2>
              <p className="text-white/50 text-sm mb-6">
                这样我知道什么时候最适合和你联系
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div>
                  <label className="block text-white/70 text-sm mb-2">⏰ 起床时间</label>
                  <input
                    type="time"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400 transition-colors"
                    value={wakeUpTime}
                    onChange={e => setWakeUpTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-white/70 text-sm mb-2">🌙 睡觉时间</label>
                  <input
                    type="time"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400 transition-colors"
                    value={bedTime}
                    onChange={e => setBedTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
                <p className="text-white/50 text-sm text-center">
                  完成后，我会根据你分享的信息，<br />生成我对你的第一份理解 ✨
                </p>
              </div>

              {error && (
                <p className="text-red-400 text-sm mb-3 text-center">{error}</p>
              )}
              <button
                onClick={finish}
                disabled={saving}
                className="w-full py-3.5 bg-purple-500 hover:bg-purple-400 disabled:opacity-40 text-white rounded-xl font-semibold transition-colors"
              >
                {saving ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> AI 正在认识你...
                  </span>
                ) : (
                  '开始我的成长之旅 🚀'
                )}
              </button>
            </div>
          )}

          {/* ── Step: Done ── */}
          {step === 'done' && (
            <div className="text-center py-4">
              <div className="text-6xl mb-4 animate-bounce">✨</div>
              <h2 className="text-2xl font-bold text-white mb-3">数字孪生创建成功！</h2>
              <p className="text-purple-200 mb-1">晨曦已经开始了解你了</p>
              <p className="text-white/40 text-sm">正在跳转到主页...</p>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
