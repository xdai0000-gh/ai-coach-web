# ADR-002: Memory Confidence System

**Date:** 2026-07-01
**Status:** Accepted
**Deciders:** Founder + Claude Code + ChatGPT (Product Architect)

---

## Context

Generic AI products say: "I know you."
This product should say: "I'm 85% confident you prefer encouragement over challenge."

The difference is trust, transparency, and epistemic honesty.

## Decision

Every memory object includes:

```typescript
{
  confidence: number        // 0.0 – 1.0
  status: 'tentative' | 'confirmed' | 'contradicted'
  userFeedback?: 'confirmed' | 'denied' | 'modified'
  evidence: string[]        // Why the AI believes this
}
```

**Confidence thresholds:**
- `>= 0.9`: Confirmed — AI can state this as fact in conversation
- `0.7–0.9`: Likely — AI uses hedged language ("I've noticed you tend to...")
- `0.5–0.7`: Tentative — AI asks gentle confirmation questions
- `< 0.5`: Not extracted — too uncertain to store

**Confidence evolution:**
- Starts at extraction confidence (set by memory extraction prompt)
- Increases when: user confirms, behavior is observed again, AI references successfully
- Decreases when: user denies, contradicting behavior observed

**System prompt rule:**
Memories with confidence < 0.7 are not stated as facts in coaching responses.
They may be used to inform questions instead.

## Rationale

This confidence system is the product's biggest differentiator vs generic chatbots.
It makes the AI epistemically honest and builds genuine user trust.

## Consequences

- Memory extraction prompt must output confidence scores
- Coach Engine must respect confidence thresholds in how it uses memories
- UI must display confidence to users (Digital Twin transparency page)
- Requires a feedback loop (👍 👎 ✏️) on all displayed memories
