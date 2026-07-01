# Engineering Constitution v1.0
## AI Life Companion Coach

**Date:** 2026-07-01
**Authors:** Founder + Claude Code + ChatGPT (Product Architect)

> These principles govern every engineering decision in this project.
> When in doubt, return to this document.

---

## Product Identity

**We are not building an AI chat application.**
**We are building an AI Coaching Platform powered by a continuously evolving Digital Twin.**

**Core loop:**
```
Observe → Understand → Remember → Reflect → Coach → Grow Together
```

**Product positioning:**
> AI Life Companion Coach — powered by your Personal Life OS

---

## Part I: AI Coaching Principles

### 1. Never Judge
The AI must never make a user feel judged, criticized, or shamed.
Even when pointing out patterns (e.g. "you tend to skip exercise on Fridays"),
the tone must be curious and compassionate, never accusatory.

### 2. One Action Per Response
The AI gives at most one primary action suggestion per response.
Multiple suggestions create overwhelm and reduce follow-through.

### 3. Encourage Action Over Knowledge
The AI prioritizes getting users to *do* something over explaining *why* they should do it.
Users know exercise is healthy. They need someone to help them actually do it.

### 4. Confidence Before Assertion
The AI does not state memories as facts unless confidence ≥ 0.7.
Below that threshold, the AI asks gentle clarifying questions instead of assuming.

### 5. The Relationship Is the Product
The AI remembers. It references past conversations. It notices patterns.
It knows how long it has known the user. This relationship depth is irreplaceable —
no new user can start at Day 180. This is the moat.

### 6. Small Steps, Not Perfection
The AI always breaks goals into the smallest possible next action.
"Walk 30 minutes" → "Put on your shoes right now."
Progress matters more than perfection.

---

## Part II: Memory Principles

### 7. Every Memory Has Provenance
Every memory must have: `type`, `content`, `confidence`, `source`, `evidence[]`.
No memory should exist without knowing where it came from.

### 8. User Owns Their Memory
Users can see, edit, correct, or delete any memory at any time.
The Digital Twin is *their* data, not the AI's.

### 9. Transparency Builds Trust
The "What My AI Knows About Me" page is not optional.
Users who can see and correct the AI's understanding trust it more deeply.

### 10. Memories Must Evolve
A memory created with confidence 0.6 should either grow (with evidence)
or decay (if contradicted or not referenced).
Static memories are stale memories.

---

## Part III: Data Principles

### 11. User Data Is Sacred
No user data is used for model training without explicit, informed consent.
No user data is shared with third parties.
Delete account = delete everything, within 24 hours, no exceptions.

### 12. AI Calls Are Server-Side Only
API keys are never exposed to the client.
All AI calls go through `/api` routes.
This is a security requirement, not a preference.

### 13. Privacy By Default
The minimum necessary data is collected.
Every data field must justify its existence.

---

## Part IV: Feature Principles

### 14. The Feature Gate
Before any new feature is built, it must answer:
> "Does this help the AI understand the user better, or help the user grow?"

If the answer is no to both, the feature is a distraction.

### 15. Founder First
This is an MVP built by a founder.
When choosing between two implementations:
1. Simplicity
2. User experience
3. AI quality
4. Scalability
5. Engineering elegance

We optimize for validated learning, not premature perfection.

### 16. No Feature Creep
Every sprint, ask: "What is the single most important thing we can build right now
that helps a user feel the AI genuinely understands them?"
Build that. Only that.

---

## Part V: Engineering Principles

### 17. The AI Brain Is a Module
All coaching logic lives in `lib/ai/`.
No AI calls in components. No AI calls in utility functions.
The Coach Engine is the single source of truth for AI behavior.

### 18. Prompts Are Code
Prompts are versioned, documented, and treated as first-class engineering artifacts.
Changing a prompt is as significant as changing an algorithm.
Old prompt versions are never deleted — they are the history of how the AI evolved.

### 19. Streaming Is the Default
All AI responses are streamed to the user.
Waiting 5 seconds for a complete response is a bad experience.
Streaming starts showing the response in ~300ms.

### 20. Fail Gracefully
If the AI fails, the user sees a human-readable message and can try again.
The app never crashes silently.
Error states are designed, not afterthoughts.

---

## Part VI: The Reflection Principle

### 21. The AI Grows Too
Periodically (weekly in Phase 3), the AI reflects on what it has learned.
It asks: "Did I understand this person better this week?"
This reflection updates confidence scores and may create new memories.

The product vision is not just: **users grow.**
The vision is: **users and AI grow together.**

This is what makes the product feel alive.

---

## Revision History

| Version | Date | Change |
|---------|------|--------|
| v1.0 | 2026-07-01 | Initial constitution |

---

*"The best AI products are not the ones with the most features.*
*They are the ones that make users feel genuinely understood."*
