/**
 * AI Brain Contract
 *
 * These interfaces define how all AI components communicate.
 * Implementations may change; these contracts should remain stable.
 *
 * Core loop: Observe → Understand → Remember → Reflect → Coach → Grow Together
 */

import { IDigitalTwin, IMemory, IDailyCheckin, IConversationSession, CoachPersona } from './models'

// ─────────────────────────────────────────────
// AI Provider (model-agnostic)
// ─────────────────────────────────────────────

export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIStreamChunk {
  delta: string
  done: boolean
}

export interface AIProvider {
  /** Send a message and get a complete response */
  complete(messages: AIMessage[], systemPrompt: string): Promise<string>

  /** Send a message and stream the response chunk by chunk */
  stream(messages: AIMessage[], systemPrompt: string): AsyncIterable<AIStreamChunk>

  /** Count tokens for a given text (for context budget management) */
  countTokens(text: string): number

  /** Provider name for logging */
  readonly name: string
}

// ─────────────────────────────────────────────
// Coach Context (input to the Coach Engine)
// ─────────────────────────────────────────────

export interface CoachContext {
  twin: IDigitalTwin
  topMemories: IMemory[]           // High-confidence memories, sorted
  todayCheckin: IDailyCheckin | null
  recentSession: IConversationSession | null
  habitsSummary: {
    totalActive: number
    completedToday: number
    streaks: { name: string; streak: number }[]
  }
  timeOfDay: 'morning' | 'afternoon' | 'evening'
  relationshipDay: number
}

// ─────────────────────────────────────────────
// Coach Engine
// ─────────────────────────────────────────────

export interface CoachDecision {
  persona: CoachPersona
  systemPrompt: string
  contextSummary: string           // Human-readable: what the AI knows going into this session
}

export interface CoachEngine {
  /**
   * Decide which persona to use and build the system prompt
   * for an incoming conversation turn.
   */
  decide(context: CoachContext): CoachDecision

  /**
   * Generate a proactive coaching message (e.g. daily greeting,
   * milestone acknowledgement) without user input.
   */
  generateProactiveMessage(context: CoachContext): Promise<string>
}

// ─────────────────────────────────────────────
// Context Builder
// ─────────────────────────────────────────────

export interface TokenBudget {
  systemPrompt: number   // Max tokens for system prompt
  history: number        // Max tokens for conversation history
  total: number
}

export interface ContextBuilder {
  /**
   * Assemble a CoachContext for a given user.
   * Fetches twin, memories, checkin, habits from DB.
   */
  build(userId: string): Promise<CoachContext>

  /**
   * Select which memories to include given a token budget.
   * Prioritizes: confirmed > high confidence > recently referenced
   */
  selectMemories(memories: IMemory[], budget: TokenBudget): IMemory[]
}

// ─────────────────────────────────────────────
// Memory Manager
// ─────────────────────────────────────────────

export interface MemoryExtractionResult {
  memories: Array<{
    type: IMemory['type']
    content: string
    confidence: number
    evidence: string
  }>
}

export interface MemoryManager {
  /**
   * Ask the AI to extract new memories from a conversation turn.
   * Called after every meaningful exchange.
   * Core principle: "Did I learn something new about this person?"
   */
  extractFromConversation(
    userMessage: string,
    aiResponse: string,
    existingMemories: IMemory[]
  ): Promise<MemoryExtractionResult>

  /**
   * Update a memory's confidence score.
   * Called when user provides feedback (👍 👎 ✏️)
   */
  updateConfidence(memoryId: string, delta: number, feedback?: IMemory['userFeedback']): Promise<void>

  /**
   * Merge or supersede contradicting memories.
   */
  resolveContradiction(existing: IMemory, newContent: string): Promise<void>
}

// ─────────────────────────────────────────────
// Digital Twin Manager
// ─────────────────────────────────────────────

export interface DigitalTwinManager {
  /**
   * Regenerate the AI narrative summary (Layer 3).
   * Called after significant memory updates.
   */
  regenerateSummary(userId: string): Promise<string>

  /**
   * Update coaching effectiveness after a session.
   * Tracks which style actually led to user action.
   */
  recordCoachingOutcome(
    userId: string,
    style: CoachPersona,
    wasSuccessful: boolean
  ): Promise<void>

  /**
   * Check if a new emotion pattern has been observed
   * enough times to be recorded.
   */
  updateEmotionPatterns(userId: string, recentCheckins: IDailyCheckin[]): Promise<void>
}

// ─────────────────────────────────────────────
// AI Reflection Engine (Phase 3 — interface reserved)
// ─────────────────────────────────────────────

export interface ReflectionInsight {
  discoveredMemories: string[]
  confidenceChanges: Array<{ memory: string; from: number; to: number }>
  patternsSeen: string[]
  coachingLearnings: string
  summary: string
}

export interface ReflectionEngine {
  /**
   * Weekly AI self-reflection.
   * The AI reviews all interactions and asks: "What did I learn this week?"
   *
   * This is what makes the AI feel alive — not just answering, but growing.
   *
   * Implementation: Phase 3 (Vercel Cron, weekly)
   */
  weeklyReflection(userId: string): Promise<ReflectionInsight>

  /**
   * Generate a "relationship milestone" message
   * e.g. "One year ago today, you first came here hoping to..."
   */
  generateMilestoneMessage(userId: string, milestone: 'day7' | 'day30' | 'day90' | 'day365'): Promise<string>
}
