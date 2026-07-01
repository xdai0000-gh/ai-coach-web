import Anthropic from '@anthropic-ai/sdk'
import { AIProvider, AIMessage, AIStreamChunk } from '@/types/ai'

export class ClaudeProvider implements AIProvider {
  readonly name = 'claude'
  private client: Anthropic

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }

  async complete(messages: AIMessage[], systemPrompt: string): Promise<string> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    })

    const block = response.content[0]
    return block.type === 'text' ? block.text : ''
  }

  async *stream(messages: AIMessage[], systemPrompt: string): AsyncIterable<AIStreamChunk> {
    const stream = this.client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield { delta: event.delta.text, done: false }
      }
    }

    yield { delta: '', done: true }
  }

  countTokens(text: string): number {
    // Approximation: 1 token ≈ 4 chars for Chinese/English mixed content
    return Math.ceil(text.length / 4)
  }
}
