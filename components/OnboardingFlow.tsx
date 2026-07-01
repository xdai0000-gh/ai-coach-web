'use client'

import { useState } from 'react'
import { UserProfile, LifeGoal } from '@/types'
import { storage } from '@/lib/storage'

const GOALS: LifeGoal[] = [
  { id: 'health', label: '身体健康', emoji: '❤️' },
  { id: 'fitness', label: '保持运动', emoji: '🏃' },
  { id: 'nutrition', label: '健康饮食', emoji: '🥗' },
  { id: 'mind', label: '心理平衡', emoji: '🧘' },
  { id: 'learning', label: '持续学习', emoji: '📚' },
  { id: 'relationship', label: '家庭关系', emoji: '👨‍👩‍👧' },
  { id: 'purpose', label: '人生意义', emoji: '🌟' },
  { id: 'contribution', label: '帮助他人', emoji: '🤝' },
]

interface Props {
  onComplete: (profile: UserProfile) => void
}

export default function OnboardingFlow({ onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    goals: [],
    motivationStyle: 'encouragement',
    wakeUpTime: '07:00',
    bedTime: '22:30',
    apiKey: '',
  })

  const steps = [
    <WelcomeStep key="welcome" profile={profile} onChange={setProfile} onNext={() => setStep(1)} />,
    <GoalStep key="goals" profile={profile} onChange={setProfile} onNext={() => setStep(2)} />,
    <LifestyleStep key="lifestyle" profile={profile} onChange={setProfile} onNext={() => setStep(3)} />,
    <APIKeyStep key="apikey" profile={profile} onChange={setProfile} onNext={() => setStep(4)} />,
    <DigitalTwinStep key="twin" profile={profile} onComplete={finish} />,
  ]

  function finish() {
    const completed: UserProfile = {
      name: profile.name || '朋友',
      goals: profile.goals || [],
      motivationStyle: profile.motivationStyle || 'encouragement',
      wakeUpTime: profile.wakeUpTime || '07:00',
      bedTime: profile.bedTime || '22:30',
      apiKey: profile.apiKey || '',
      onboardingCompleted: true,
    }
    storage.saveProfile(completed)

    // Seed initial memories
    const memories = storage.loadMemories()
    if (completed.goals.length > 0) {
      completed.goals.forEach((g) => {
        memories.push({
          id: crypto.randomUUID(),
          type: 'identity',
          content: `用户的目标是：${g}`,
          confidence: 1.0,
          source: 'onboarding',
          createdAt: new Date().toISOString(),
        })
      })
    }
    memories.push({
      id: crypto.randomUUID(),
      type: 'behavior',
      content: `用户通常 ${completed.wakeUpTime} 起床，${completed.bedTime} 睡觉`,
      confidence: 0.9,
      source: 'onboarding',
      createdAt: new Date().toISOString(),
    })
    storage.saveMemories(memories)
    onComplete(completed)
  }

  return (
    <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-4">
      {/* Progress dots */}
      <div className="flex gap-2 mb-8">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === step ? 'w-8 bg-white' : i < step ? 'w-2 bg-white/70' : 'w-2 bg-white/30'
            }`}
          />
        ))}
      </div>

      <div className="w-full max-w-md">
        {steps[step]}
      </div>
    </div>
  )
}

// ── Step 1: Welcome ──────────────────────────────────────────────
function WelcomeStep({ profile, onChange, onNext }: StepProps) {
  return (
    <div className="text-center space-y-8">
      <div className="space-y-3">
        <div className="text-7xl">👋</div>
        <h1 className="text-3xl font-bold text-white">你好！我是晨曦</h1>
        <p className="text-white/80 text-lg">你专属的 AI 人生教练</p>
      </div>
      <div className="space-y-3 text-left">
        <label className="text-white/90 font-medium block">你叫什么名字？</label>
        <input
          type="text"
          placeholder="输入你的名字"
          value={profile.name || ''}
          onChange={(e) => onChange({ ...profile, name: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 outline-none focus:bg-white/30 transition text-lg"
        />
      </div>
      <button onClick={onNext} className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl text-lg hover:bg-blue-50 transition">
        开始认识我 →
      </button>
    </div>
  )
}

// ── Step 2: Goals ──────────────────────────────────────────────
function GoalStep({ profile, onChange, onNext }: StepProps) {
  const toggleGoal = (label: string) => {
    const current = profile.goals || []
    const next = current.includes(label) ? current.filter((g) => g !== label) : [...current, label]
    onChange({ ...profile, goals: next })
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">你最想在哪些方面成长？</h2>
        <p className="text-white/70">可以选择多个</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {GOALS.map((goal) => {
          const selected = (profile.goals || []).includes(goal.label)
          return (
            <button
              key={goal.id}
              onClick={() => toggleGoal(goal.label)}
              className={`py-4 rounded-xl text-center transition-all ${
                selected
                  ? 'bg-white text-blue-700 font-bold shadow-lg scale-105'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <div className="text-3xl mb-1">{goal.emoji}</div>
              <div className="text-sm font-medium">{goal.label}</div>
            </button>
          )
        })}
      </div>
      <button
        onClick={onNext}
        className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl text-lg hover:bg-blue-50 transition"
      >
        继续
      </button>
    </div>
  )
}

// ── Step 3: Lifestyle ──────────────────────────────────────────────
function LifestyleStep({ profile, onChange, onNext }: StepProps) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">告诉我你的作息</h2>
        <p className="text-white/70">帮助我在最佳时间陪伴你</p>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-white/90 font-medium flex items-center gap-2">
            <span>🌅</span> 通常几点起床？
          </label>
          <input
            type="time"
            value={profile.wakeUpTime || '07:00'}
            onChange={(e) => onChange({ ...profile, wakeUpTime: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white outline-none focus:bg-white/30 transition text-lg"
          />
        </div>
        <div className="space-y-2">
          <label className="text-white/90 font-medium flex items-center gap-2">
            <span>🌙</span> 通常几点睡觉？
          </label>
          <input
            type="time"
            value={profile.bedTime || '22:30'}
            onChange={(e) => onChange({ ...profile, bedTime: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white outline-none focus:bg-white/30 transition text-lg"
          />
        </div>
        <div className="space-y-2">
          <label className="text-white/90 font-medium">你喜欢的激励方式</label>
          {[
            { value: 'encouragement', label: '鼓励型', desc: '我喜欢被鼓励和肯定' },
            { value: 'challenge', label: '挑战型', desc: '我喜欢被推动和挑战' },
            { value: 'data', label: '数据型', desc: '我喜欢看数据和进步' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange({ ...profile, motivationStyle: opt.value as UserProfile['motivationStyle'] })}
              className={`w-full px-4 py-3 rounded-xl text-left transition ${
                profile.motivationStyle === opt.value
                  ? 'bg-white text-blue-700 font-bold'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <span className="font-medium">{opt.label}</span>
              <span className="text-sm opacity-80 ml-2">— {opt.desc}</span>
            </button>
          ))}
        </div>
      </div>
      <button onClick={onNext} className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl text-lg hover:bg-blue-50 transition">
        继续
      </button>
    </div>
  )
}

// ── Step 4: API Key ──────────────────────────────────────────────
function APIKeyStep({ profile, onChange, onNext }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="text-5xl">🔑</div>
        <h2 className="text-2xl font-bold text-white">设置 Claude API Key</h2>
        <p className="text-white/70 text-sm">
          前往{' '}
          <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="underline">
            console.anthropic.com
          </a>{' '}
          获取你的 API Key
        </p>
      </div>
      <div className="bg-white/10 rounded-xl p-4 text-white/80 text-sm space-y-1">
        <p>✅ API Key 只存储在你的浏览器本地</p>
        <p>✅ 不会上传到任何服务器</p>
        <p>✅ 可以在设置中随时修改</p>
      </div>
      <input
        type="password"
        placeholder="sk-ant-..."
        value={profile.apiKey || ''}
        onChange={(e) => onChange({ ...profile, apiKey: e.target.value })}
        className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 outline-none focus:bg-white/30 transition font-mono text-sm"
      />
      <div className="flex gap-3">
        <button
          onClick={onNext}
          className="flex-1 py-3 bg-white/20 text-white font-medium rounded-xl hover:bg-white/30 transition"
        >
          先跳过
        </button>
        <button
          onClick={onNext}
          disabled={!profile.apiKey}
          className="flex-1 py-3 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          保存并继续
        </button>
      </div>
    </div>
  )
}

// ── Step 5: Digital Twin Generation ──────────────────────────────────────────────
function DigitalTwinStep({ profile, onComplete }: { profile: Partial<UserProfile>; onComplete: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'done'>('loading')
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('正在认识你...')

  const steps = ['分析你的目标...', '了解你的作息...', '建立你的 AI 形象...', '准备完毕！']

  useState(() => {
    steps.forEach((text, i) => {
      setTimeout(() => {
        setStatusText(text)
        setProgress((i + 1) / steps.length)
        if (i === steps.length - 1) {
          setTimeout(() => setPhase('done'), 500)
        }
      }, i * 800)
    })
  })

  return (
    <div className="text-center space-y-8">
      {phase === 'loading' ? (
        <div className="space-y-6">
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42" fill="none" stroke="white" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${progress * 264} 264`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-4xl">🧠</div>
          </div>
          <p className="text-white text-lg font-medium">{statusText}</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-6xl">✨</div>
          <h2 className="text-2xl font-bold text-white">你的 AI 伙伴已就绪！</h2>
          <div className="bg-white/15 rounded-xl p-4 text-left space-y-3 text-white">
            <div className="flex items-center gap-3">
              <span>🎯</span>
              <span>目标：{(profile.goals || []).slice(0, 2).join('、') || '健康成长'}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>⏰</span>
              <span>我知道你 {profile.wakeUpTime} 起床</span>
            </div>
            <div className="flex items-center gap-3">
              <span>💪</span>
              <span>激励方式：{profile.motivationStyle === 'encouragement' ? '鼓励型' : profile.motivationStyle === 'challenge' ? '挑战型' : '数据型'}</span>
            </div>
          </div>
          <button
            onClick={onComplete}
            className="w-full py-3 bg-white text-blue-700 font-bold rounded-xl text-lg hover:bg-blue-50 transition"
          >
            开始我的成长之旅 🚀
          </button>
        </div>
      )}
    </div>
  )
}

interface StepProps {
  profile: Partial<UserProfile>
  onChange: (p: Partial<UserProfile>) => void
  onNext: () => void
}
