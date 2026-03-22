import OpenAI from 'openai'
import { config } from '../config.js'

export const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY })

export async function chatComplete(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  model: 'gpt-4o-mini' | 'gpt-4o' = 'gpt-4o-mini',
  maxTokens = 512,
): Promise<string> {
  const response = await openai.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature: 0.1,
    response_format: { type: 'json_object' },
  })
  return response.choices[0].message.content ?? '{}'
}
