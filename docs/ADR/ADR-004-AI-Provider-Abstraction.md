# ADR-004: AI Provider Abstraction Layer

**Date:** 2026-07-01
**Status:** Accepted
**Deciders:** Founder + Claude Code

---

## Context

The AI landscape is changing rapidly. Claude 4, GPT-5, Gemini Ultra — new models emerge every few months. Locking the application to a single provider creates fragility.

## Decision

Create an `AIProvider` interface that all AI calls go through:

```typescript
interface AIProvider {
  complete(messages, systemPrompt): Promise<string>
  stream(messages, systemPrompt): AsyncIterable<AIStreamChunk>
  countTokens(text): number
  readonly name: string
}
```

A factory (`lib/ai/provider.ts`) returns the active provider based on `ACTIVE_AI_PROVIDER` env var.

Business logic never imports Claude or OpenAI directly.

## Active Provider: Claude (claude-sonnet-4-6)

Claude is preferred for MVP because:
- Superior long-form reasoning (better for coaching)
- Better at maintaining persona across a conversation
- We already have an API key
- Context window sufficient for Digital Twin + history

## Switching Providers

To switch to OpenAI: set `ACTIVE_AI_PROVIDER=openai` in `.env.local`.
No code changes required.

## Rationale

- Zero switching cost when better models emerge
- Can A/B test providers in the future
- Keeps AI logic cleanly separated from provider-specific SDKs

## Consequences

- All AI calls go through `getAIProvider()` 
- Provider implementations must match the `AIProvider` interface exactly
- Streaming implementation differs per provider (both are abstracted)
