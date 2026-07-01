import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db/connect'
import { User, Memory } from '@/lib/db/models'

export async function PATCH(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const user = await User.findOne({ clerkId: userId })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { memoryId, feedback, modifiedContent } = await req.json()

  const memory = await Memory.findOne({ _id: memoryId, userId: user._id })
  if (!memory) return NextResponse.json({ error: 'Memory not found' }, { status: 404 })

  memory.userFeedback = feedback
  if (feedback === 'confirmed') {
    memory.confidence = Math.min(memory.confidence + 0.1, 1.0)
    memory.status = 'confirmed'
  } else if (feedback === 'denied') {
    memory.confidence = Math.max(memory.confidence - 0.3, 0)
    memory.status = 'contradicted'
  } else if (feedback === 'modified' && modifiedContent) {
    memory.userModifiedContent = modifiedContent
    memory.confidence = Math.min(memory.confidence + 0.05, 1.0)
    memory.status = 'confirmed'
  }

  await memory.save()
  return NextResponse.json({ memory })
}
