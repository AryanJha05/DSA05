import { z } from 'zod'
import { SCOPE_PROMPT } from './prompt.js'
import type { ChatRequest } from '../../src/ai/protocol.js'

export const verdict = z.strictObject({
  intent: z.enum([
    'educational',
    'problem',
    'lesson',
    'visualization',
    'navigation',
    'code',
    'complexity',
    'recommendation',
    'interview',
    'greeting',
    'unsupported',
  ]),
  query: z.string().max(300),
})
export function scopeMessages(input: ChatRequest) {
  const history = (input.history || [])
    .filter((m) => m.role === 'user')
    .slice(-3)
    .map((m) => m.content.slice(0, 240))
  return [
    { role: 'system', content: SCOPE_PROMPT },
    { role: 'user', content: JSON.stringify({ history, message: input.message }) },
  ]
}
export async function classify(
  messages: ReturnType<typeof scopeMessages>,
  env: NodeJS.ProcessEnv,
  signal: AbortSignal,
  transport: typeof fetch,
) {
  const response = await transport('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env.GROQ_MODEL,
      messages,
      stream: false,
      response_format: { type: 'json_object' },
      reasoning_effort: 'low',
      include_reasoning: false,
      temperature: 0,
      max_completion_tokens: 256,
    }),
    signal,
    redirect: 'error',
    cache: 'no-store',
  })
  if (!response.ok) {
    await response.body?.cancel().catch(() => {})
    throw Error(response.status === 429 ? 'Scope rate limited' : 'Scope check unavailable')
  }
  const raw = await response.text()
  if (raw.length > 30000) throw Error('Invalid scope response')
  const payload = JSON.parse(raw)
  if (Number.isSafeInteger(payload.usage?.total_tokens))
    console.info(
      JSON.stringify({
        component: 'aryan',
        event: 'classification_usage',
        total: payload.usage.total_tokens,
      }),
    )
  const result = verdict.safeParse(JSON.parse(payload.choices[0].message.content))
  if (!result.success || (result.data.intent !== 'unsupported' && !result.data.query.trim()))
    throw Error('Invalid scope response')
  return result.data
}
