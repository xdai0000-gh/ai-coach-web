'use client'

import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'

interface Props {
  user: {
    name: string
    primaryGoal: string
    relationshipDay: number
  }
}

const hour = new Date().getHours()
function greeting() {
  if (hour < 5) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export default function HomeClient({ user }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between p-5">
        <div>
          <p className="text-white/50 text-sm">第 {user.relationshipDay} 天</p>
          <h1 className="text-white font-semibold text-lg">
            {greeting()}，{user.name.split(' ')[0]} 👋
          </h1>
        </div>
        <UserButton />
      </header>

      <main className="px-5 pb-24 space-y-4 max-w-lg mx-auto">
        {/* Today card */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
          <p className="text-white/50 text-xs mb-1">你的成长目标</p>
          <p className="text-white font-medium">{user.primaryGoal || '还没有设定目标'}</p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/chat"
            className="bg-purple-500/80 hover:bg-purple-500 backdrop-blur-sm rounded-2xl p-5 border border-purple-400/30 transition-colors"
          >
            <div className="text-2xl mb-2">💬</div>
            <div className="text-white font-medium">和晨曦聊聊</div>
            <div className="text-white/60 text-xs mt-1">AI 教练在线</div>
          </Link>

          <Link
            href="/checkin"
            className="bg-white/10 hover:bg-white/15 backdrop-blur-sm rounded-2xl p-5 border border-white/20 transition-colors"
          >
            <div className="text-2xl mb-2">✍️</div>
            <div className="text-white font-medium">今日打卡</div>
            <div className="text-white/60 text-xs mt-1">记录当下状态</div>
          </Link>

          <Link
            href="/habits"
            className="bg-white/10 hover:bg-white/15 backdrop-blur-sm rounded-2xl p-5 border border-white/20 transition-colors"
          >
            <div className="text-2xl mb-2">🎯</div>
            <div className="text-white font-medium">习惯追踪</div>
            <div className="text-white/60 text-xs mt-1">坚持的力量</div>
          </Link>

          <Link
            href="/twin"
            className="bg-white/10 hover:bg-white/15 backdrop-blur-sm rounded-2xl p-5 border border-white/20 transition-colors"
          >
            <div className="text-2xl mb-2">🧠</div>
            <div className="text-white font-medium">我的数字孪生</div>
            <div className="text-white/60 text-xs mt-1">AI 对你的了解</div>
          </Link>
        </div>

        {/* Relationship milestone */}
        {user.relationshipDay === 1 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-5">
            <p className="text-yellow-300 font-medium">🌱 这是我们相识的第一天</p>
            <p className="text-white/60 text-sm mt-1">
              去和晨曦聊聊吧，越分享，晨曦越懂你。
            </p>
          </div>
        )}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm border-t border-white/10">
        <div className="flex justify-around py-3 max-w-lg mx-auto">
          {[
            { href: '/home', icon: '🏠', label: '首页' },
            { href: '/chat', icon: '💬', label: '对话' },
            { href: '/habits', icon: '🎯', label: '习惯' },
            { href: '/twin', icon: '🧠', label: '孪生' },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 text-white/50 hover:text-white transition-colors"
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
