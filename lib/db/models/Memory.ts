import mongoose, { Schema, Model } from 'mongoose'
import { IMemory } from '@/types/models'

const MemorySchema = new Schema<IMemory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    type: {
      type: String,
      enum: ['identity', 'behavior', 'emotion', 'goal', 'pattern', 'preference'],
      required: true,
    },
    content: { type: String, required: true },
    evidence: [{ type: String }],

    // The confidence system — core differentiator
    confidence: { type: Number, required: true, min: 0, max: 1, default: 0.5 },
    status: {
      type: String,
      enum: ['tentative', 'confirmed', 'contradicted'],
      default: 'tentative',
    },

    // User feedback closes the loop
    userFeedback: { type: String, enum: ['confirmed', 'denied', 'modified'] },
    userModifiedContent: { type: String },

    source: {
      type: String,
      enum: ['onboarding', 'checkin', 'conversation', 'habit', 'observation', 'reflection'],
      required: true,
    },
    sourceSessionId: { type: Schema.Types.ObjectId, ref: 'ConversationSession' },

    lastReferencedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

// Index for fast memory retrieval by confidence (AI context building)
MemorySchema.index({ userId: 1, confidence: -1 })
MemorySchema.index({ userId: 1, type: 1 })

export const Memory: Model<IMemory> =
  mongoose.models.Memory ?? mongoose.model<IMemory>('Memory', MemorySchema)
