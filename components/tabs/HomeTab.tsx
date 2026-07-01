'use client'

import { useEffect, useState } from 'react'
import { UserProfile, Habit, DailyCheckin } from '@/types'
import { storage } from '@/lib/storage'
import { generateDailyGreeting } from '@/lib/claude'
import CheckinModal from '../CheckinModal'

export default function HomeTab({ profile }: { profile: UserProfile }) {
  const [greeting, setGreeting] = useState('')
  const [loadingGreeting, setLoadingGreeting] = useState(false)
  const [habits, setHabits] = useState<Habit[]>([])
  const [todayCheckin, setTodayCheckin] = useState<DailyCheckin | null>(null)
  const [showCheckin, setShowCheckin] = useState(false)

  const hour = new Date().getHours()
  const greetingText = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好'

  useEffect(() => {
    setHabits(storage.loadHabits())
    const checkins = storage.loadCheckins()
    const todayStr = new Date().toDateString()
    setTodayCheckin(checkins.find((c) => new Date(c.date).toDateString() === todayStr) ?? null)
  }, [])

  useEffect(() => {
    if (!profile.apiKey) return
    setLoadingGreeting(true)
    const habitSummary = habits.map((h) => ({ name: h.name, done: isTodayDone(h) }))
    generateDailyGreeting(profile, storage.loadMemories(), todayCheckin, habitSummary)
      .then(setGreeting)
      .catch(() => setGreeting(`很高兴见到你，${profile.name}！今天有什么想聊的吗？`))
      .finally(() => setLoadingGreeting(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayCheckin])

  function isTodayDone(habit: Habit) {
    const today = new Date().toDateString()
    return habit.completedDates.some((d) => new Date(d).toDateString() === today)
  }

  function toggleHabit(id: string) {
    const updated = habits.map((h) => {
      if (h.id !== id) return h
      const today = new Date().toISOString()
      const todayStr = new Date().toDateString()
      const done = h.completedDates.some((d) => new Date(d).toDateString() === todayStr)
      return {
        ...h,
        completedDates: done
          ? h.completedDates.filter((d) => new Date(d).toDateString() !== todayStr)
          : [...h.completedDates, today],
        streakCount: done ? Math.max(0, h.streakCount - 1) : h.streakCount + 1,
      }
    })
    setHabits(updated)
    storage.saveHabits(updated)
  }

  function handleCheckinComplete(checkin: DailyCheckin) {
    setTodayCheckin(checkin)
    setShowCheckin(false)
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            {greetingText}，{profile.name} 👋
          </h1>
          <p className="text-sm text-slate-400">
            {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
        </div>
        <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-lg">
          {profile.name.charAt(0)}
        </div>
      </div>

      {/* AI Greeting Card */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">⭐</span>
          <span className="font-semibold">晨曦</span>
          <span className="text-blue-200 text-xs ml-auto">AI Coach</span>
        </div>
        {loadingGreeting ? (
          <div className="flex items-center gap-2 text-blue-100">
            <span className="animate-spin">⏳</span>
            <span className="text-sm">正在为你准备今日消息...</span>
          </div>
        ) : (
          <p className="text-sm leading-relaxed">
            {greeting || (profile.apiKey ? '加载中...' : '请先在"我的"页面设置 API Key，开启 AI 功能 🔑')}
          </p>
        )}
        {!todayCheckin && (
          <button
            onClick={() => setShowCheckin(true)}
            className="mt-3 w-full py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium transition"
          >
            🌅 开始今日签到
          </button>
        )}
        {todayCheckin && (
          <div className="mt-3 flex gap-3 text-blue-100 text-xs">
            <span>⚡ 能量 {todayCheckin.energyLevel}/5</span>
            <span>😊 心情 {todayCheckin.moodLevel}/5</span>
            <span>💤 睡眠 {todayCheckin.sleepHours}h</span>
          </div>
        )}
      </div>

      {/* Today's Habits */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-700">今日习惯</h2>
          <span className="text-xs text-slate-400">
            {habits.filter((h) => isTodayDone(h)).length}/{habits.length} 完成
          </span>
        </div>

        {habits.length === 0 ? (
          <div className="bg-white rounded-xl p-4 text-center text-slate-400 text-sm border border-dashed border-slate-200">
            还没有习惯，去"习惯"页面添加吧 🌱
          </div>
        ) : (
          habits.slice(0, 5).map((habit) => {
            const done = isTodayDone(habit)
            return (
              <div key={habit.id} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3">
                <span className="text-2xl">{habit.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-700 truncate">{habit.name}</p>
                  <p className="text-xs text-slate-400">🔥 {habit.streakCount} 天连续</p>
                </div>
                <button
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                    done ? 'bg-green-500 text-white' : 'border-2 border-slate-200 text-slate-300 hover:border-green-400'
                  }`}
                >
                  {done ? '✓' : ''}
                </button>
              </div>
            )
          })
        )}
      </div>

      {showCheckin && (
        <CheckinModal onComplete={handleCheckinComplete} onClose={() => setShowCheckin(false)} />
      )}
    </div>
  )
}
