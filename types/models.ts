/**
 * AI Life Companion Coach — Core Type Definitions
 *
 * Product principle:
 *   Observe → Understand → Remember → Reflect → Coach → Grow Together
 *
 * The Digital Twin is the product. Every type here serves that mission.
 */

import { Types } from 'mongoose'

// ─────────────────────────────────────────────
// User
// ─────────────────────────────────────────────

export interface IUser {
  _id: Types.ObjectId
  clerkId: string              // Clerk manages auth; we store the reference
  email: string
  name: string
  onboardingCompleted: boolean
  onboardingCompletedAt?: Date
  createdAt: Date
  lastActiveAt: Date
}

// ─────────────────────────────────────────────
// Digital Twin (Core of the product)
// ─────────────────────────────────────────────

export type LifeStage = 'student' | 'early-career' | 'mid-career' | 'senior' | 'retirement' | 'other'
export type MotivationStyle = 'encouragement' | 'challenge' | 'data' | 'story'
export type CommunicationStyle = 'warm' | 'concise' | 'detailed' | 'humorous'
export type CoachPersona = 'companion' | 'coach' | 'mentor'

export interface LifeEvent {
  event: string
  date: string                 // "YYYY-MM"
  impact: 'high' | 'medium' | 'low'
  notes?: string
}

export interface EmotionPattern {
  pattern: string              // "Tends to feel anxious on Wednesdays"
  confidence: number           // 0.0 – 1.0
  observedCount: number
  lastObservedAt: Date
}

export interface CoachingStyleScore {
  attempts: number
  successCount: number
  successRate: number          // 0.0 – 1.0, computed
}

export interface IDigitalTwin {
  _id: Types.ObjectId
  userId: Types.ObjectId

  // Layer 1: Structured Profile
  profile: {
    lifeStage: LifeStage
    goals: string[]
    interests: string[]
    communicationStyle: CommunicationStyle
    motivationStyle: MotivationStyle
    wakeUpTime: string         // "07:00"
    bedTime: string            // "22:30"
  }

  // Layer 2: Life Events (milestones, not memories)
  lifeEvents: LifeEvent[]

  // Layer 3: AI Narrative Summary
  summary: {
    content: string
    updatedAt: Date
    version: number
  }

  // Coaching Intelligence
  coachingEffectiveness: {
    encouragement: CoachingStyleScore
    challenge: CoachingStyleScore
    story: CoachingStyleScore
    data: CoachingStyleScore
  }

  // Emotion Patterns (discovered by AI)
  emotionPatterns: EmotionPattern[]

  // Relationship Depth (Days since first session)
  relationshipDayCount: number
  firstSessionAt?: Date

  createdAt: Date
  updatedAt: Date
}

// ─────────────────────────────────────────────
// Memory (Digital Twin Layer 2)
// ─────────────────────────────────────────────

export type MemoryType = 'identity' | 'behavior' | 'emotion' | 'goal' | 'pattern' | 'preference'
export type MemorySource = 'onboarding' | 'checkin' | 'conversation' | 'habit' | 'observation' | 'reflection'
export type MemoryStatus = 'tentative' | 'confirmed' | 'contradicted'

export interface IMemory {
  _id: Types.ObjectId
  userId: Types.ObjectId

  type: MemoryType
  content: string
  evidence: string[]           // Trail of why AI believes this

  // Confidence System — the product's biggest differentiator
  confidence: number           // 0.0 – 1.0
  status: MemoryStatus

  // User feedback loop
  userFeedback?: 'confirmed' | 'denied' | 'modified'
  userModifiedContent?: string

  source: MemorySource
  sourceSessionId?: Types.ObjectId

  createdAt: Date
  updatedAt: Date
  lastReferencedAt: Date
}

// ─────────────────────────────────────────────
// Conversation
// ─────────────────────────────────────────────

export interface IMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  persona?: CoachPersona
  tokenCount?: number
}

export interface IConversationSession {
  _id: Types.ObjectId
  userId: Types.ObjectId

  date: string                 // "2026-07-01"
  startedAt: Date
  lastMessageAt: Date

  messages: IMessage[]         // Embedded — max ~50 per session

  // Relationship context at session start
  relationshipDay: number      // Day N in the relationship
  coachPersona: CoachPersona

  // Post-session AI processing
  memoriesExtracted: Types.ObjectId[]
  sessionInsight?: string      // One-line AI summary of this session

  createdAt: Date
}

// ─────────────────────────────────────────────
// Daily Check-in
// ─────────────────────────────────────────────

export interface IDailyCheckin {
  _id: Types.ObjectId
  userId: Types.ObjectId

  date: string                 // "2026-07-01"
  energyLevel: number          // 1–5
  moodLevel: number            // 1–5
  sleepHours: number
  sleepQuality: number         // 1–5
  gratitude: string
  intention: string
  notes?: string
  aiResponse?: string

  createdAt: Date
}

// ─────────────────────────────────────────────
// Habit
// ─────────────────────────────────────────────

export type HabitCategory = 'health' | 'fitness' | 'nutrition' | 'mind' | 'learning' | 'social'
export type HabitFrequency = 'daily' | 'weekdays' | 'custom'

export interface IHabit {
  _id: Types.ObjectId
  userId: Types.ObjectId

  name: string
  emoji: string
  category: HabitCategory
  frequency: HabitFrequency
  targetDaysPerWeek: number

  currentStreak: number
  longestStreak: number
  totalCompletions: number
  completedDates: string[]     // ["2026-07-01", ...] — embedded for MVP

  isActive: boolean
  createdAt: Date
}

// ─────────────────────────────────────────────
// Coaching Message (Proactive — Phase 3)
// ─────────────────────────────────────────────

export interface ICoachingMessage {
  _id: Types.ObjectId
  userId: Types.ObjectId
  date: string

  content: string
  persona: CoachPersona
  trigger: 'daily_cron' | 'checkin_response' | 'habit_milestone' | 'app_open'

  wasRead: boolean
  readAt?: Date

  createdAt: Date
}
