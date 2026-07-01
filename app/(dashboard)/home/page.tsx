import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { connectDB } from '@/lib/db/connect'
import { User, DigitalTwin } from '@/lib/db/models'
import HomeClient from './HomeClient'

export default async function HomePage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  await connectDB()
  const user = await User.findOne({ clerkId: userId })

  if (!user || !user.onboardingCompleted) redirect('/onboarding')

  const twin = await DigitalTwin.findOne({ userId: user._id })
  const primaryGoal = twin?.profile?.goals?.[0] || ''

  return (
    <HomeClient
      user={{
        name: user.name,
        primaryGoal,
        relationshipDay: twin?.relationshipDayCount || 1,
      }}
    />
  )
}
