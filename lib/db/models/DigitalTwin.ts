import mongoose, { Schema, Model } from 'mongoose'
import { IDigitalTwin } from '@/types/models'

const CoachingStyleScoreSchema = new Schema(
  {
    attempts: { type: Number, default: 0 },
    successCount: { type: Number, default: 0 },
    successRate: { type: Number, default: 0 },
  },
  { _id: false }
)

const DigitalTwinSchema = new Schema<IDigitalTwin>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },

    // Layer 1: Structured Profile
    profile: {
      lifeStage: { type: String, default: 'other' },
      goals: [{ type: String }],
      interests: [{ type: String }],
      communicationStyle: { type: String, default: 'warm' },
      motivationStyle: { type: String, default: 'encouragement' },
      wakeUpTime: { type: String, default: '07:00' },
      bedTime: { type: String, default: '22:30' },
    },

    // Life Events (milestones, not memories)
    lifeEvents: [
      {
        event: { type: String, required: true },
        date: { type: String, required: true },
        impact: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
        notes: { type: String },
      },
    ],

    // Layer 3: AI Narrative Summary
    summary: {
      content: { type: String, default: '' },
      updatedAt: { type: Date, default: Date.now },
      version: { type: Number, default: 0 },
    },

    // Coaching Intelligence — tracks what actually works
    coachingEffectiveness: {
      encouragement: { type: CoachingStyleScoreSchema, default: () => ({}) },
      challenge: { type: CoachingStyleScoreSchema, default: () => ({}) },
      story: { type: CoachingStyleScoreSchema, default: () => ({}) },
      data: { type: CoachingStyleScoreSchema, default: () => ({}) },
    },

    // Emotion Patterns discovered by AI over time
    emotionPatterns: [
      {
        pattern: { type: String, required: true },
        confidence: { type: Number, default: 0.5, min: 0, max: 1 },
        observedCount: { type: Number, default: 1 },
        lastObservedAt: { type: Date, default: Date.now },
      },
    ],

    // Relationship depth
    relationshipDayCount: { type: Number, default: 0 },
    firstSessionAt: { type: Date },
  },
  { timestamps: true }
)

export const DigitalTwin: Model<IDigitalTwin> =
  mongoose.models.DigitalTwin ?? mongoose.model<IDigitalTwin>('DigitalTwin', DigitalTwinSchema)
