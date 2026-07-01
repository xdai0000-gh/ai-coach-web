'use client'

import { useState } from 'react'
import { DailyCheckin } from '@/types'
import { storage } from '@/lib/storage'

interface Props {
  onComplete: (checkin: DailyCheckin) => void
  onClose: () => void
}

const MOOD_EMOJIS = ['', '😔', '😕', '😐', '😊', '😄']

export default function CheckinModal({ onComplete, onClose }: Props) {
  const [step, setStep] = useState(0)
  const [energy, setEnergy] = useState(3)
  const [mood, setMood] = useState(3)
  const [sleep, setSleep] = useState(7)
  const [gratitude, setGratitude] = useState('')
  const [intention, setIntention] = useState('')

  function submit() {
    const checkin: DailyCheckin = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      energyLevel: energy,
      moodLevel: mood,
      sleepHours: sleep,
      gratitude,
      intention,
    }
    storage.addCheckin(checkin)
    onComplete(checkin)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={onClose}>
      <div
        className="w-full max-w-lg mx-auto bg-white rounded-t-3xl p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto" />

        {step === 0 && (
          <>
            <h2 className="text-xl font-bold text-center text-slate-800">今天感觉怎么样？</h2>
            <div className="space-y-5">
              <ScalePicker label="⚡ 能量值" value={energy} onChange={setEnergy} />
              <ScalePicker label="😊 心情" value={mood} onChange={setMood} />
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600">💤 昨晚睡了多久？</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range" min={3} max={12} step={0.5}
                    value={sleep}
                    onChange={(e) => setSleep(Number(e.target.value))}
                    className="flex-1 accent-blue-500"
                  />
                  <span className="text-slate-700 font-medium w-16 text-right">{sleep} 小时</span>
                </div>
              </div>
            </div>
            <button onClick={() => setStep(1)} className="w-full py-3 gradient-bg text-white font-bold rounded-xl">
              继续
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <div className="text-center space-y-1">
              <div className="text-4xl">🙏</div>
              <h2 className="text-xl font-bold text-slate-800">今天有什么让你感恩的？</h2>
              <p className="text-sm text-slate-400">哪怕是一件小事</p>
            </div>
            <textarea
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="今天的阳光很好、家人都健康..."
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-700 resize-none outline-none focus:border-blue-400"
            />
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-medium rounded-xl">
                跳过
              </button>
              <button onClick={() => setStep(2)} className="flex-1 py-3 gradient-bg text-white font-bold rounded-xl">
                继续
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-center space-y-1">
              <div className="text-4xl">🎯</div>
              <h2 className="text-xl font-bold text-slate-800">今天最重要的一件事？</h2>
              <p className="text-sm text-slate-400">让今天有意义的小目标</p>
            </div>
            <textarea
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="完成一次30分钟步行、和家人通话..."
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-700 resize-none outline-none focus:border-blue-400"
            />
            <button onClick={submit} className="w-full py-3 gradient-bg text-white font-bold rounded-xl">
              完成签到 ✓
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function ScalePicker({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-600">{label}</label>
      <div className="flex justify-between">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            onClick={() => onChange(i)}
            className={`text-3xl transition-transform ${value === i ? 'scale-125' : 'scale-100 opacity-50'}`}
          >
            {MOOD_EMOJIS[i]}
          </button>
        ))}
      </div>
    </div>
  )
}
