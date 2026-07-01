'use client'

import { useState } from 'react'
import { Habit } from '@/types'
import { storage } from '@/lib/storage'

const HABIT_TEMPLATES = [
  { name: '每天走路30分钟', emoji: '🚶', category: '运动' },
  { name: '喝8杯水', emoji: '💧', category: '健康' },
  { name: '睡前感恩日记', emoji: '📓', category: '心理' },
  { name: '阅读20分钟', emoji: '📚', category: '学习' },
  { name: '冥想5分钟', emoji: '🧘', category: '心理' },
  { name: '不吃甜食', emoji: '🥗', category: '饮食' },
]

export default function HabitsTab() {
  const [habits, setHabits] = useState<Habit[]>(() => storage.loadHabits())
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmoji, setNewEmoji] = useState('⭐')

  function isTodayDone(habit: Habit) {
    const today = new Date().toDateString()
    return habit.completedDates.some((d) => new Date(d).toDateString() === today)
  }

  function toggle(id: string) {
    const today = new Date().toISOString()
    const todayStr = new Date().toDateString()
    const updated = habits.map((h) => {
      if (h.id !== id) return h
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

  function addHabit(name: string, emoji: string) {
    const habit: Habit = {
      id: crypto.randomUUID(),
      name,
      category: '自定义',
      emoji,
      completedDates: [],
      streakCount: 0,
      createdAt: new Date().toISOString(),
    }
    const updated = [...habits, habit]
    setHabits(updated)
    storage.saveHabits(updated)
    setShowAdd(false)
    setNewName('')
    setNewEmoji('⭐')
  }

  function deleteHabit(id: string) {
    const updated = habits.filter((h) => h.id !== id)
    setHabits(updated)
    storage.saveHabits(updated)
  }

  const doneCount = habits.filter(isTodayDone).length

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">我的习惯</h1>
          <p className="text-sm text-slate-400">今天 {doneCount}/{habits.length} 完成</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white text-xl"
        >
          +
        </button>
      </div>

      {/* Progress bar */}
      {habits.length > 0 && (
        <div className="bg-slate-200 rounded-full h-2">
          <div
            className="gradient-bg h-2 rounded-full transition-all"
            style={{ width: `${(doneCount / habits.length) * 100}%` }}
          />
        </div>
      )}

      {/* Habits */}
      {habits.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="text-5xl">🌱</div>
          <p className="font-bold text-slate-700">开始你的第一个习惯</p>
          <p className="text-sm text-slate-400">小习惯，大改变</p>
          <button onClick={() => setShowAdd(true)} className="mt-2 px-6 py-2 gradient-bg text-white rounded-xl font-medium">
            添加习惯
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => {
            const done = isTodayDone(habit)
            // Last 7 days
            const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date()
              d.setDate(d.getDate() - (6 - i))
              return habit.completedDates.some((cd) => new Date(cd).toDateString() === d.toDateString())
            })
            return (
              <div key={habit.id} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{habit.emoji}</span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-700">{habit.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {habit.streakCount > 0 && (
                        <span className="text-xs text-orange-500 font-medium">🔥 {habit.streakCount} 天</span>
                      )}
                      <div className="flex gap-1">
                        {last7.map((d, i) => (
                          <div key={i} className={`w-3 h-3 rounded-sm ${d ? 'bg-green-400' : 'bg-slate-100'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggle(habit.id)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition text-lg ${
                        done ? 'bg-green-500 text-white' : 'border-2 border-slate-200 hover:border-green-400'
                      }`}
                    >
                      {done ? '✓' : ''}
                    </button>
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="text-slate-300 hover:text-red-400 transition text-sm px-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Habit Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={() => setShowAdd(false)}>
          <div className="w-full max-w-lg mx-auto bg-white rounded-t-3xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto" />
            <h2 className="text-xl font-bold text-slate-800">添加新习惯</h2>

            {/* Quick templates */}
            <div>
              <p className="text-sm text-slate-500 mb-2">快速选择</p>
              <div className="grid grid-cols-2 gap-2">
                {HABIT_TEMPLATES.map((t) => (
                  <button
                    key={t.name}
                    onClick={() => addHabit(t.name, t.emoji)}
                    className="text-left px-3 py-2 bg-slate-50 hover:bg-blue-50 rounded-xl text-sm transition"
                  >
                    {t.emoji} {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <p className="text-sm text-slate-500">自定义</p>
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="输入习惯名称"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400 text-sm"
                />
                <input
                  type="text"
                  placeholder="图标"
                  value={newEmoji}
                  onChange={(e) => setNewEmoji(e.target.value)}
                  className="w-16 px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400 text-center text-xl"
                />
              </div>
              <button
                onClick={() => newName.trim() && addHabit(newName.trim(), newEmoji)}
                disabled={!newName.trim()}
                className="w-full py-3 gradient-bg text-white font-bold rounded-xl disabled:opacity-40"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
