import { AIProvider, AIMessage, AIStreamChunk } from '@/types/ai'

export class OpenAIProvider implements AIProvider {
  readonly name = 'openai'

  async complete(messages: AIMessage[], systemPrompt: string): Promise<string> {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.filter((m) => m.role !== 'system').map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    })

    return response.choices[0]?.message?.content ?? ''
  }

  async *stream(messages: AIMessage[], systemPrompt: string): AsyncIterable<AIStreamChunk> {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const stream = await client.chat.completions.create({
      model: 'gpt-4o',
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.filter((m) => m.role !== 'system').map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    })

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? ''
      if (delta) yield { delta, done: false }
    }

    yield { delta: '', done: true }
  }

  countTokens(text: string): number {
    return Math.ceil(text.length / 4)
  }
}
