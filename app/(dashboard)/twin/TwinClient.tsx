'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Memory {
  _id: string
  type: string
  content: string
  confidence: number
  status: string
  source: string
  userFeedback?: string
  userModifiedContent?: string
  evidence: string[]
}

interface Twin {
  profile: {
    lifeStage: string
    goals: string[]
    interests: string[]
    motivationStyle: string
    communicationStyle: string
    wakeUpTime: string
    bedTime: string
  }
  summary: {
    content: string
    updatedAt: string
    version: number
  }
  relationshipDayCount: number
}

interface Props {
  userName: string
  twin: Twin | null
  memories: Memory[]
}

// ── Helpers ────────────────────────────────────────────────────────

const MEMORY_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  goal:       { label: '目标',  color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  preference: { label: '偏好',  color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  identity:   { label: '身份',  color: 'bg-green-500/20 text-green-300 border-green-500/30' },
  behavior:   { label: '行为',  color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  emotion:    { label: '情绪',  color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  pattern:    { label: '模式',  color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = pct >= 85 ? 'bg-green-400' : pct >= 65 ? 'bg-yellow-400' : 'bg-orange-400'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-white/10 rounded-full h-1.5">
        <div className={`${color} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-white/50 text-xs w-8 text-right">{pct}%</span>
    </div>
  )
}

const LIFE_STAGE_LABELS: Record<string, string> = {
  student: '🎓 学生',
  'early-career': '🌱 职场新人',
  'mid-career': '🚀 职业成长期',
  senior: '🌳 成熟期',
  other: '✨ 探索中',
}

const MOTIVATION_LABELS: Record<string, string> = {
  encouragement: '💛 鼓励型',
  challenge: '🔥 挑战型',
  data: '📊 数据型',
  story: '📖 故事型',
}

const COMM_LABELS: Record<string, string> = {
  warm: '🤗 温暖亲切',
  concise: '⚡ 简洁直接',
  detailed: '📝 详尽深入',
  humorous: '😄 幽默轻松',
}

// ── Memory Card ────────────────────────────────────────────────────

function MemoryCard({ memory, onFeedback }: {
  memory: Memory
  onFeedback: (id: string, feedback: 'confirmed' | 'denied') => void
}) {
  const tag = MEMORY_TYPE_LABELS[memory.type] || { label: memory.type, color: 'bg-white/10 text-white/60 border-white/10' }
  const displayContent = memory.userModifiedContent || memory.content
  const hasFeedback = !!memory.userFeedback

  return (
    <div className={`bg-white/5 border rounded-xl p-4 transition-all ${
      memory.status === 'contradicted'
        ? 'border-red-500/20 opacity-60'
        : memory.status === 'confirmed'
        ? 'border-green-500/20'
        : 'border-white/10'
    }`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`text-xs px-2 py-0.5 rounded-full border ${tag.color}`}>
          {tag.label}
        </span>
        {memory.status === 'confirmed' && (
          <span className="text-green-400 text-xs">✓ 已确认</span>
        )}
        {memory.status === 'contradicted' && (
          <span className="text-red-400 text-xs">✗ 已否认</span>
        )}
      </div>

      <p className="text-white text-sm leading-relaxed mb-3">{displayContent}</p>

      <ConfidenceBar value={memory.confidence} />

      {memory.evidence?.length > 0 && (
        <p className="text-white/30 text-xs mt-2">依据：{memory.evidence[0]}</p>
      )}

      {/* Feedback buttons */}
      {!hasFeedback && memory.status !== 'contradicted' && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => onFeedback(memory._id, 'confirmed')}
            className="flex-1 py-1.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 text-xs rounded-lg transition-colors"
          >
            👍 准确
          </button>
          <button
            onClick={() => onFeedback(memory._id, 'denied')}
            className="flex-1 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs rounded-lg transition-colors"
          >
            👎 不对
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────

export default function TwinClient({ userName, twin, memories: initialMemories }: Props) {
  const [memories, setMemories] = useState(initialMemories)
  const [activeTab, setActiveTab] = useState<'summary' | 'profile' | 'memories'>('summary')

  const handleFeedback = async (memoryId: string, feedback: 'confirmed' | 'denied') => {
    const res = await fetch('/api/twin/memory/feedback', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memoryId, feedback }),
    })
    if (res.ok) {
      const { memory } = await res.json()
      setMemories(prev => prev.map(m => m._id === memoryId ? { ...m, ...memory } : m))
    }
  }

  const profile = twin?.profile
  const activeMemories = memories.filter(m => m.status !== 'contradicted')

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="flex items-center gap-3 p-5 border-b border-white/10">
        <Link href="/home" className="text-white/40 hover:text-white transition-colors text-sm">
          ← 返回
        </Link>
        <div>
          <h1 className="text-white font-bold">🧠 我的数字孪生</h1>
          <p className="text-white/40 text-xs">AI 对 {userName} 的理解 · 第 {twin?.relationshipDayCount || 1} 天</p>
        </div>
      </header>

      {/* Tab bar */}
      <div className="flex border-b border-white/10">
        {([
          { id: 'summary', label: '📄 AI 摘要' },
          { id: 'profile', label: '👤 基本画像' },
          { id: 'memories', label: `💾 记忆 (${activeMemories.length})` },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-3 text-sm transition-colors ${
              activeTab === tab.id
                ? 'text-purple-300 border-b-2 border-purple-400'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <main className="p-5 pb-24 max-w-lg mx-auto space-y-4">

        {/* ── Summary Tab ── */}
        {activeTab === 'summary' && (
          <>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">✨</span>
                <h2 className="text-white font-semibold">晨曦对你的初步理解</h2>
              </div>
              {twin?.summary?.content ? (
                <p className="text-white/80 leading-relaxed text-sm">
                  {twin.summary.content}
                </p>
              ) : (
                <p className="text-white/40 text-sm">摘要生成中...</p>
              )}
              <p className="text-white/30 text-xs mt-4">
                摘要版本 v{twin?.summary?.version || 1} · 随着对话不断更新
              </p>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-5">
              <p className="text-purple-200 text-sm font-medium mb-2">🌱 这只是开始</p>
              <p className="text-white/50 text-sm">
                和我聊得越多，这份理解就越准确。每一次对话都会更新你的数字孪生。
              </p>
            </div>
          </>
        )}

        {/* ── Profile Tab ── */}
        {activeTab === 'profile' && profile && (
          <>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 space-y-4">
              <h2 className="text-white font-semibold mb-2">基本信息</h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs mb-1">人生阶段</p>
                  <p className="text-white text-sm">{LIFE_STAGE_LABELS[profile.lifeStage] || profile.lifeStage}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs mb-1">动力风格</p>
                  <p className="text-white text-sm">{MOTIVATION_LABELS[profile.motivationStyle] || profile.motivationStyle}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs mb-1">沟通风格</p>
                  <p className="text-white text-sm">{COMM_LABELS[profile.communicationStyle] || profile.communicationStyle}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs mb-1">作息</p>
                  <p className="text-white text-sm">⏰ {profile.wakeUpTime} · 🌙 {profile.bedTime}</p>
                </div>
              </div>
            </div>

            {profile.goals.length > 0 && (
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
                <h3 className="text-white/70 text-sm font-medium mb-3">🎯 成长目标</h3>
                <ul className="space-y-2">
                  {profile.goals.map((g, i) => (
                    <li key={i} className="flex items-start gap-2 text-white text-sm">
                      <span className="text-purple-400 mt-0.5">•</span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.interests.length > 0 && (
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
                <h3 className="text-white/70 text-sm font-medium mb-3">💫 兴趣爱好</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, i) => (
                    <span key={i} className="px-3 py-1 bg-white/10 border border-white/15 rounded-full text-white/70 text-sm">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Memories Tab ── */}
        {activeTab === 'memories' && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-white/50 text-sm">
                AI 从你的回答中提取的记忆
              </p>
              <span className="text-white/30 text-xs">{activeMemories.length} 条</span>
            </div>

            <div className="bg-purple-500/10 border border-purple-400/20 rounded-xl p-4">
              <p className="text-purple-200 text-sm">
                👆 点击 <strong>准确</strong> 或 <strong>不对</strong> 来帮助晨曦更好地了解你
              </p>
            </div>

            {memories.map(memory => (
              <MemoryCard
                key={memory._id}
                memory={memory}
                onFeedback={handleFeedback}
              />
            ))}

            {memories.length === 0 && (
              <div className="text-center py-12 text-white/30">
                <p className="text-4xl mb-3">🌱</p>
                <p>还没有记忆，快去和晨曦聊聊吧</p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm border-t border-white/10">
        <div className="flex justify-around py-3 max-w-lg mx-auto">
          {[
            { href: '/home', icon: '🏠', label: '首页' },
            { href: '/chat', icon: '💬', label: '对话' },
            { href: '/habits', icon: '🎯', label: '习惯' },
            { href: '/twin', icon: '🧠', label: '孪生', active: true },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 transition-colors ${
                item.active ? 'text-purple-300' : 'text-white/50 hover:text-white'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
