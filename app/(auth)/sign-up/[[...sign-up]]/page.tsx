import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="text-5xl mb-3">⭐</div>
        <h1 className="text-2xl font-bold text-white">开始你的成长之旅</h1>
        <p className="text-blue-100 text-sm mt-1">AI Life Companion Coach</p>
      </div>
      <SignUp />
    </div>
  )
}
