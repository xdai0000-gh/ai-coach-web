'use client'

import { useEffect, useRef, useState } from 'react'
import { UserProfile, Message } from '@/types'
import { storage } from '@/lib/storage'
import { sendChatMessage } from '@/lib/claude'

export default function ChatTab({ profile }: { profile: UserProfile }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = storage.loadMessages()
    if (saved.length === 0) {
      const welcome: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `嗨，${profile.name}！我是晨曦，你的 AI 人生教练 🌟\n\n我在这里陪伴你成长。你可以和我分享今天的感受、讨论你的目标，或者寻求建议。\n\n今天有什么想聊的吗？`,
        timestamp: new Date().toISOString(),
        persona: 'companion',
      }
      setMessages([welcome])
      storage.saveMessages([welcome])
    } else {
      setMessages(saved)
    }
  }, [profile.name])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    if (!profile.apiKey) {
      alert('请先在"我的"页面设置 Claude API Key')
      return
    }
    setInput('')

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    const updated = [...messages, userMsg]
    setMessages(updated)
    setLoading(true)

    try {
      const checkins = storage.loadCheckins()
      const latestCheckin = checkins[checkins.length - 1] ?? null
      const persona = latestCheckin?.moodLevel <= 2 ? 'companion' : 'coach'

      const reply = await sendChatMessage(
        text,
        profile,
        storage.loadMemories(),
        messages,
        latestCheckin,
        persona
      )
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
        persona,
      }
      const final = [...updated, aiMsg]
      setMessages(final)
      storage.saveMessages(final)
    } catch (err: unknown) {
      const errMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `连接出现问题：${err instanceof Error ? err.message : '请检查 API Key 和网络'}`,
        timestamp: new Date().toISOString(),
      }
      setMessages([...updated, errMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="gradient-bg px-4 py-3 flex items-center gap-3 shadow">
        <span className="text-2xl">⭐</span>
        <div>
          <p className="text-white font-bold">晨曦</p>
          <p className="text-blue-100 text-xs">AI Life Companion Coach</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-sm flex-shrink-0 mt-1">
                ⭐
              </div>
            )}
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : 'bg-white text-slate-700 shadow-sm rounded-tl-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2 items-end">
            <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-sm flex-shrink-0">
              ⭐
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-slate-100 px-4 py-3 flex gap-3 items-end">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
          }}
          placeholder="跟晨曦说说话..."
          rows={1}
          className="flex-1 px-4 py-2 bg-slate-100 rounded-2xl text-slate-700 resize-none outline-none focus:bg-slate-50 transition text-sm max-h-32"
          style={{ minHeight: '40px' }}
        />
        <button
          onClick={send}
          disabled={!input.trim() || loading}
          className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center text-white disabled:opacity-40 transition flex-shrink-0"
        >
          ↑
        </button>
      </div>
    </div>
  )
}
