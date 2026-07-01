# 晨曦 — AI Life Companion Coach

> **Observe → Understand → Remember → Reflect → Coach → Grow Together**

AI Life Companion Coach — powered by your Personal Life OS

---

## What This Is

This is **not** an AI chat application.

This is an AI Coaching Platform powered by a continuously evolving **Digital Twin** — a structured, confidence-scored model of who you are, how you behave, what you feel, and where you're growing.

The AI remembers you. It discovers your patterns. It adapts its coaching style to what actually works for you. Over time, it knows you better than any app you've ever used.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | MongoDB Atlas (Mongoose) |
| Auth | Clerk |
| AI | Claude (model-agnostic — swap to OpenAI via env var) |
| Deployment | Vercel |

---

## Digital Twin Architecture

```
Digital Twin
├── Layer 1: Structured Profile    (goals, lifestyle, preferences)
├── Layer 2: Memory Objects        (AI-discovered, confidence-scored)
│   └── confidence: 0.0 → 1.0
│   └── status: tentative | confirmed | contradicted
│   └── evidence: ["why the AI believes this"]
├── Layer 3: AI Narrative Summary  (periodically regenerated)
├── Life Events                    (retirement, learning piano, ...)
├── Coaching Effectiveness         (encouragement: 84%, challenge: 55%)
└── Emotion Patterns               (anxious on Wednesdays, ...)
```

---

## Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Fill in: Clerk keys, MongoDB URI, Anthropic API key

# Run locally
npm run dev
```

---

## Project Structure

```
app/
  (auth)/          Sign in / Sign up (Clerk)
  (dashboard)/     Main app: home, chat, habits, checkin, growth, twin
  api/             Backend API routes
  onboarding/      First-time user setup

lib/
  ai/              AI Provider abstraction + Coach Engine + Prompts
  db/              MongoDB connection + 6 models
  twin/            Digital Twin Manager, Memory Manager

docs/
  ADR/             Architecture Decision Records
  ENGINEERING_CONSTITUTION.md
```

---

## Engineering Constitution

See [`docs/ENGINEERING_CONSTITUTION.md`](./docs/ENGINEERING_CONSTITUTION.md)

Every feature must answer: **"Does this help the AI understand the user better, or help the user grow?"**

---

## Development Phases

- **Phase 0** ✅ Foundation: Auth, DB models, AI interfaces, folder structure
- **Phase 1** 🔄 Core Identity: Onboarding, Digital Twin, Memory system
- **Phase 2** 📅 AI Conversation: Streaming chat, memory extraction, Twin updates
- **Phase 3** 📅 Daily Rhythm: Check-in, proactive coaching, Vercel Cron
- **Phase 4** 📅 Habits: Tracking, streaks, habit-aware coaching
- **Phase 5** 📅 Growth: Dashboard, Reflection Engine, analytics
