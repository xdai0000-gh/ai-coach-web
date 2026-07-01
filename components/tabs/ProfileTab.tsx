'use client'

import { useState } from 'react'
import { UserProfile } from '@/types'
import { storage } from '@/lib/storage'

export default function ProfileTab({
  profile,
  onUpdate,
}: {
  profile: UserProfile
  onUpdate: (p: UserProfile) => void
}) {
  const [apiKey, setApiKey] = useState(profile.apiKey || '')
  const [editingKey, setEditingKey] = useState(false)
  const [showMemories, setShowMemories] = useState(false)

  const memories = storage.loadMemories()
  const checkins = storage.loadCheckins()
  const habits = storage.loadHabits()
  const messages = storage.loadMessages()

  function saveApiKey() {
    const updated = { ...profile, apiKey }
    storage.saveProfile(updated)
    onUpdate(updated)
    setEditingKey(false)
  }

  function resetAll() {
    if (!confirm('确定要清除所有数据并重新开始吗？')) return
    localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="p-4 space-y-4">
      {/* Profile Header */}
      <div className="gradient-bg rounded-2xl p-5 flex items-center gap-4">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl font-bold">
          {profile.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{profile.name}</h1>
          <p className="text-blue-100 text-sm">{profile.goals.slice(0, 2).join(' · ')}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{checkins.length}</p>
          <p className="text-xs text-slate-400">签到天数</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{habits.length}</p>
          <p className="text-xs text-slate-400">习惯数量</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{messages.filter((m) => m.role === 'user').length}</p>
          <p className="text-xs text-slate-400">对话次数</p>
        </div>
      </div>

      {/* API Key */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-700 flex items-center gap-2">
          🔑 Claude API Key
        </h2>
        {editingKey ? (
          <div className="space-y-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono outline-none focus:border-blue-400"
            />
            <div className="flex gap-2">
              <button onClick={() => setEditingKey(false)} className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm">
                取消
              </button>
              <button onClick={saveApiKey} className="flex-1 py-2 gradient-bg text-white rounded-xl text-sm font-medium">
                保存
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className={`text-sm ${profile.apiKey ? 'text-green-600' : 'text-red-400'}`}>
              {profile.apiKey ? '✅ 已设置' : '❌ 未设置，AI 功能不可用'}
            </span>
            <button onClick={() => setEditingKey(true)} className="text-blue-500 text-sm hover:text-blue-700">
              修改
            </button>
          </div>
        )}
      </div>

      {/* Goals */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="font-semibold text-slate-700">🎯 我的目标</h2>
        <div className="flex flex-wrap gap-2">
          {profile.goals.map((g) => (
            <span key={g} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
              {g}
            </span>
          ))}
        </div>
      </div>

      {/* AI Memory */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-700">🧠 AI 对我的理解</h2>
          <button onClick={() => setShowMemories(!showMemories)} className="text-blue-500 text-sm">
            {showMemories ? '收起' : `查看 ${memories.length} 条`}
          </button>
        </div>
        {showMemories && (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {memories.length === 0 ? (
              <p className="text-sm text-slate-400">还没有记忆，开始对话后 AI 会逐渐了解你</p>
            ) : (
              memories.map((m) => (
                <div key={m.id} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm text-slate-700">{m.content}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-400">可信度 {Math.round(m.confidence * 100)}%</span>
                    <span className="text-xs bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">{m.source}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <button onClick={resetAll} className="text-red-400 text-sm hover:text-red-600 transition">
          🗑️ 清除所有数据，重新开始
        </button>
      </div>
    </div>
  )
}
