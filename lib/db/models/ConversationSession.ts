import mongoose, { Schema, Model } from 'mongoose'
import { IConversationSession } from '@/types/models'

const MessageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    persona: { type: String, enum: ['companion', 'coach', 'mentor'] },
    tokenCount: { type: Number },
  },
  { _id: false }
)

const ConversationSessionSchema = new Schema<IConversationSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    date: { type: String, required: true },        // "2026-07-01"
    startedAt: { type: Date, default: Date.now },
    lastMessageAt: { type: Date, default: Date.now },

    // Messages embedded — one session per day, ~20–30 msgs max
    messages: [MessageSchema],

    // Context at session start
    relationshipDay: { type: Number, default: 1 },
    coachPersona: { type: String, enum: ['companion', 'coach', 'mentor'], default: 'coach' },

    // Post-session processing
    memoriesExtracted: [{ type: Schema.Types.ObjectId, ref: 'Memory' }],
    sessionInsight: { type: String },
  },
  { timestamps: true }
)

// One session per user per day
ConversationSessionSchema.index({ userId: 1, date: 1 }, { unique: true })

export const ConversationSession: Model<IConversationSession> =
  mongoose.models.ConversationSession ??
  mongoose.model<IConversationSession>('ConversationSession', ConversationSessionSchema)
