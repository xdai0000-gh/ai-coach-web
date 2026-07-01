import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { connectDB } from '@/lib/db/connect'
import { User, DigitalTwin, Memory } from '@/lib/db/models'
import TwinClient from './TwinClient'

export default async function TwinPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  await connectDB()
  const user = await User.findOne({ clerkId: userId })
  if (!user || !user.onboardingCompleted) redirect('/onboarding')

  const twin = await DigitalTwin.findOne({ userId: user._id }).lean()
  const memories = await Memory.find({ userId: user._id })
    .sort({ confidence: -1, createdAt: -1 })
    .lean()

  return (
    <TwinClient
      userName={user.name}
      twin={JSON.parse(JSON.stringify(twin))}
      memories={JSON.parse(JSON.stringify(memories))}
    />
  )
}
