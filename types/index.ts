export type LifeGoal = {
  id: string
  label: string
  emoji: string
}

export type MotivationStyle = 'encouragement' | 'challenge' | 'data' | 'story'
export type CoachPersona = 'companion' | 'coach' | 'mentor'

export interface UserProfile {
  name: string
  age?: number
  goals: string[]
  motivationStyle: MotivationStyle
  wakeUpTime: string
  bedTime: string
  onboardingCompleted: boolean
  apiKey: string
}

export interface Memory {
  id: string
  type: 'identity' | 'behavior' | 'journey' | 'daily'
  content: string
  confidence: number
  source: string
  createdAt: string
  confirmed?: boolean
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  persona?: CoachPersona
}

export interface Habit {
  id: string
  name: string
  category: string
  emoji: string
  completedDates: string[]
  streakCount: number
  createdAt: string
}

export interface DailyCheckin {
  id: string
  date: string
  energyLevel: number
  moodLevel: number
  sleepHours: number
  gratitude: string
  intention: string
  aiResponse?: string
}
