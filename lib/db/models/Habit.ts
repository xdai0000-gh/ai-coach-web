import mongoose, { Schema, Model } from 'mongoose'
import { IHabit } from '@/types/models'

const HabitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    name: { type: String, required: true },
    emoji: { type: String, default: '⭐' },
    category: {
      type: String,
      enum: ['health', 'fitness', 'nutrition', 'mind', 'learning', 'social'],
      required: true,
    },
    frequency: { type: String, enum: ['daily', 'weekdays', 'custom'], default: 'daily' },
    targetDaysPerWeek: { type: Number, default: 7 },

    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    totalCompletions: { type: Number, default: 0 },
    completedDates: [{ type: String }],   // ["2026-07-01", ...] — MVP simplicity

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Habit: Model<IHabit> =
  mongoose.models.Habit ?? mongoose.model<IHabit>('Habit', HabitSchema)
