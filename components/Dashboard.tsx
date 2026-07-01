'use client'

import { useState } from 'react'
import { UserProfile } from '@/types'
import HomeTab from './tabs/HomeTab'
import ChatTab from './tabs/ChatTab'
import HabitsTab from './tabs/HabitsTab'
import GrowthTab from './tabs/GrowthTab'
import ProfileTab from './tabs/ProfileTab'

type Tab = 'home' | 'chat' | 'habits' | 'growth' | 'profile'

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'home', label: '首页', emoji: '🏠' },
  { id: 'chat', label: '对话', emoji: '💬' },
  { id: 'habits', label: '习惯', emoji: '✅' },
  { id: 'growth', label: '成长', emoji: '📈' },
  { id: 'profile', label: '我的', emoji: '👤' },
]

export default function Dashboard({
  profile,
  onProfileUpdate,
}: {
  profile: UserProfile
  onProfileUpdate: (p: UserProfile) => void
}) {
  const [activeTab, setActiveTab] = useState<Tab>('home')

  const content = {
    home: <HomeTab profile={profile} />,
    chat: <ChatTab profile={profile} />,
    habits: <HabitsTab />,
    growth: <GrowthTab profile={profile} />,
    profile: <ProfileTab profile={profile} onUpdate={onProfileUpdate} />,
  }

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">
      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {content[activeTab]}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-slate-100 shadow-lg">
        <div className="flex">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors ${
                activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span className="text-xl">{tab.emoji}</span>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
