import mongoose, { Schema, Model } from 'mongoose'
import { IDailyCheckin } from '@/types/models'

const DailyCheckinSchema = new Schema<IDailyCheckin>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true },

    energyLevel: { type: Number, required: true, min: 1, max: 5 },
    moodLevel: { type: Number, required: true, min: 1, max: 5 },
    sleepHours: { type: Number, required: true, min: 0, max: 24 },
    sleepQuality: { type: Number, required: true, min: 1, max: 5 },

    gratitude: { type: String, default: '' },
    intention: { type: String, default: '' },
    notes: { type: String },
    aiResponse: { type: String },
  },
  { timestamps: true }
)

// One check-in per user per day
DailyCheckinSchema.index({ userId: 1, date: 1 }, { unique: true })

export const DailyCheckin: Model<IDailyCheckin> =
  mongoose.models.DailyCheckin ?? mongoose.model<IDailyCheckin>('DailyCheckin', DailyCheckinSchema)
