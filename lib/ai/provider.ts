/**
 * AI Provider Factory
 *
 * Returns the active AI provider based on ACTIVE_AI_PROVIDER env var.
 * Business logic never imports Claude or OpenAI directly — always via this factory.
 */

import { AIProvider } from '@/types/ai'

let _provider: AIProvider | null = null

export async function getAIProvider(): Promise<AIProvider> {
  if (_provider) return _provider

  const active = process.env.ACTIVE_AI_PROVIDER ?? 'claude'

  if (active === 'openai') {
    const { OpenAIProvider } = await import('./openai')
    _provider = new OpenAIProvider()
  } else {
    const { ClaudeProvider } = await import('./claude')
    _provider = new ClaudeProvider()
  }

  return _provider
}

/** Reset the cached provider (useful in tests) */
export function resetProvider() {
  _provider = null
}
