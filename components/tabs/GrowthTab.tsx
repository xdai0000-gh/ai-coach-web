'use client'

import { useEffect, useState } from 'react'
import { UserProfile, DailyCheckin, Habit } from '@/types'
import { storage } from '@/lib/storage'
import { sendChatMessage } from '@/lib/claude'

export default function GrowthTab({ profile }: { profile: UserProfile }) {
  const [checkins, setCheckins] = useState<DailyCheckin[]>([])
  const [habits, setHabits] = useState<Habit[]>([])
  const [story, setStory] = useState('')
  const [loadingStory, setLoadingStory] = useState(false)

  useEffect(() => {
    setCheckins(storage.loadCheckins())
    setHabits(storage.loadHabits())
  }, [])

  async function loadStory() {
    if (!profile.apiKey) return
    setLoadingStory(true)
    const goodHabits = habits.filter((h) => h.streakCount > 0).map((h) => h.name)
    const prompt = `用户已坚持习惯：${goodHabits.join('、') || '刚开始'}。签到天数：${checkins.length}天。
用2-3句话生成一段充满力量的成长故事总结，帮助用户看到自己的进步。`
    try {
      const s = await sendChatMessage(prompt, profile, storage.loadMemories(), [], null, 'mentor')
      setStory(s)
    } catch {
      setStory('你每一天的坚持，都在书写属于你的成长故事。继续前行，最好的改变正在发生。')
    } finally {
      setLoadingStory(false)
    }
  }

  // 30-day activity grid
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    const dateStr = d.toDateString()
    const dayCheckin = checkins.find((c) => new Date(c.date).toDateString() === dateStr)
    return { date: d, checkin: dayCheckin }
  })

  function moodColor(mood: number | undefined) {
    if (!mood) return 'bg-slate-100'
    if (mood <= 1) return 'bg-blue-200'
    if (mood <= 2) return 'bg-blue-300'
    if (mood <= 3) return 'bg-green-200'
    if (mood <= 4) return 'bg-green-400'
    return 'bg-green-500'
  }

  const avgMood = checkins.length
    ? Math.round(checkins.reduce((s, c) => s + c.moodLevel, 0) / checkins.length * 10) / 10
    : 0

  const avgEnergy = checkins.length
    ? Math.round(checkins.reduce((s, c) => s + c.energyLevel, 0) / checkins.length * 10) / 10
    : 0

  const longestStreak = habits.length ? Math.max(...habits.map((h) => h.streakCount)) : 0

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-800 pt-2">成长地图</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard emoji="📅" value={checkins.length} label="签到天数" color="bg-blue-50" />
        <StatCard emoji="🔥" value={longestStreak} label="最长连续" color="bg-orange-50" />
        <StatCard emoji="😊" value={avgMood || '—'} label="平均心情" color="bg-green-50" />
      </div>

      {/* 30-Day Activity Grid */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-700">30 天心情记录</h2>
        <div className="grid grid-cols-10 gap-1">
          {last30.map(({ date, checkin }, i) => (
            <div
              key={i}
              title={date.toLocaleDateString('zh-CN')}
              className={`aspect-square rounded-sm ${moodColor(checkin?.moodLevel)}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>心情低</span>
          {['bg-slate-100','bg-blue-200','bg-green-200','bg-green-400','bg-green-500'].map((c,i) => (
            <div key={i} className={`w-4 h-4 rounded-sm ${c}`} />
          ))}
          <span>心情好</span>
        </div>
      </div>

      {/* Habit Completion */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-700">习惯完成率</h2>
        {habits.length === 0 ? (
          <p className="text-sm text-slate-400">还没有习惯，去习惯页面添加吧</p>
        ) : (
          habits.map((h) => {
            const rate = Math.min(100, Math.round((h.completedDates.length / 30) * 100))
            return (
              <div key={h.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">{h.emoji} {h.name}</span>
                  <span className="text-slate-400">{rate}%</span>
                </div>
                <div className="bg-slate-100 rounded-full h-2">
                  <div className="bg-green-400 h-2 rounded-full transition-all" style={{ width: `${rate}%` }} />
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* AI Growth Story */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">✨ 我的成长故事</h2>
          <button
            onClick={loadStory}
            disabled={loadingStory || !profile.apiKey}
            className="text-xs text-blue-500 hover:text-blue-700 disabled:opacity-40"
          >
            {loadingStory ? '生成中...' : '刷新'}
          </button>
        </div>
        {story ? (
          <p className="text-sm text-slate-600 leading-relaxed">{story}</p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-400">
              {profile.apiKey ? '点击"刷新"让 AI 为你生成成长故事' : '设置 API Key 后开启 AI 成长故事'}
            </p>
            {profile.apiKey && !story && (
              <button onClick={loadStory} className="text-sm text-blue-500 underline">
                立即生成
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ emoji, value, label, color }: { emoji: string; value: number | string; label: string; color: string }) {
  return (
    <div className={`${color} rounded-xl p-3 text-center`}>
      <div className="text-2xl">{emoji}</div>
      <div className="text-xl font-bold text-slate-700">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  )
}
