import { UserProfile, Memory, Message, Habit, DailyCheckin } from '@/types'

const KEYS = {
  profile: 'aicoach_profile',
  memories: 'aicoach_memories',
  messages: 'aicoach_messages',
  habits: 'aicoach_habits',
  checkins: 'aicoach_checkins',
}

function save<T>(key: string, data: T) {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

function load<T>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const storage = {
  saveProfile: (p: UserProfile) => save(KEYS.profile, p),
  loadProfile: (): UserProfile | null => load(KEYS.profile),

  saveMemories: (m: Memory[]) => save(KEYS.memories, m),
  loadMemories: (): Memory[] => load(KEYS.memories) ?? [],

  saveMessages: (m: Message[]) => save(KEYS.messages, m),
  loadMessages: (): Message[] => load(KEYS.messages) ?? [],

  saveHabits: (h: Habit[]) => save(KEYS.habits, h),
  loadHabits: (): Habit[] => load(KEYS.habits) ?? [],

  saveCheckins: (c: DailyCheckin[]) => save(KEYS.checkins, c),
  loadCheckins: (): DailyCheckin[] => load(KEYS.checkins) ?? [],

  addCheckin: (c: DailyCheckin) => {
    const all = load<DailyCheckin[]>(KEYS.checkins) ?? []
    save(KEYS.checkins, [...all, c])
  },
}
