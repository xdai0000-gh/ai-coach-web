# ADR-001: Digital Twin Architecture

**Date:** 2026-07-01
**Status:** Accepted
**Deciders:** Founder + Claude Code

---

## Context

The core product promise is: "An AI that truly understands you over time."

This requires more than chat history. The AI needs a structured, evolving model of each user — their identity, behavioral patterns, emotion patterns, and life events.

## Decision

Implement a 3-layer Digital Twin stored in MongoDB:

**Layer 1 — Structured Profile** (stable, user-defined)
- Life stage, goals, interests, communication/motivation style, sleep schedule

**Layer 2 — Memory Objects** (separate collection, AI-discovered, confidence-scored)
- Individual insights extracted after every meaningful conversation
- Each memory has: type, content, confidence (0–1), status, user feedback, evidence trail

**Layer 3 — AI Narrative Summary** (periodically regenerated)
- A 100–200 word third-person summary of who this person is
- Updated after significant memory changes
- Used directly in system prompt

**Additional Twin fields:**
- `lifeEvents[]` — life milestones (retirement, starting piano, etc.)
- `coachingEffectiveness` — tracks which coaching style actually works for this user
- `emotionPatterns[]` — AI-discovered emotional patterns over time

## Rationale

- **No vector database in MVP**: MongoDB is sufficient. Semantic search can be added later if needed.
- **Confidence system**: Every memory has a confidence score. This enables the AI to distinguish "I'm 90% sure" from "I suspect". Low-confidence memories trigger gentle questions rather than assumptions.
- **User transparency**: All memories are visible and editable by the user. Trust is built through transparency.

## Consequences

- Every new feature must ask: "Does this improve the Digital Twin?"
- The summary regeneration must be triggered carefully (not after every message — too expensive)
- Memory extraction runs server-side after each conversation turn

## Alternatives Considered

- **Single JSON blob per user**: Simple but not queryable, hard to update individual memories
- **Pinecone vector DB**: Powerful for semantic retrieval but unnecessary complexity for MVP
- **Chat history only**: Misses the point — the AI needs structured understanding, not just scrollback
