import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db/connect'
import { User, DigitalTwin, Memory } from '@/lib/db/models'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()

  const user = await User.findOne({ clerkId: userId })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const twin = await DigitalTwin.findOne({ userId: user._id })
  const memories = await Memory.find({ userId: user._id })
    .sort({ confidence: -1, createdAt: -1 })
    .limit(50)
    .lean()

  return NextResponse.json({ twin, memories })
}
