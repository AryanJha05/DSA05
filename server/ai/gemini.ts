import { z } from 'zod'

// Private, eligible preview evaluation only. Never enable on anonymous production.
export function geminiAvailable(env: NodeJS.ProcessEnv) {
  return (
    env.VERCEL_ENV === 'preview' &&
    env.GEMINI_ENABLED === 'true' &&
    env.GEMINI_EVALUATION_APPROVED === 'true' &&
    !!env.GEMINI_API_KEY &&
    env.GEMINI_MODEL === 'gemini-4-hydrogen'
  )
}

const interaction = z.object({
  status: z.enum(['completed', 'incomplete']),
  steps: z.array(
    z
      .object({
        type: z.string(),
        content: z
          .array(z.object({ type: z.string(), text: z.string().optional() }).passthrough())
          .optional(),
      })
      .passthrough(),
  ),
})

export async function geminiText(
  messages: { role: string; content: string }[],
  maxTokens: number,
  env: NodeJS.ProcessEnv,
  signal: AbortSignal,
  transport: typeof fetch,
) {
  if (!geminiAvailable(env) || signal.aborted) throw Error('AI fallback unavailable')
  const response = await transport('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY!,
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model: env.GEMINI_MODEL,
      system_instruction: messages[0].content,
      input: messages[1].content,
      store: false,
      stream: false,
      generation_config: { max_output_tokens: maxTokens, thinking_level: 'low' },
    }),
    signal,
    redirect: 'error',
    cache: 'no-store',
  })
  if (!response.ok || !response.body) {
    await response.body?.cancel().catch(() => {})
    throw Error('AI fallback unavailable')
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let raw = '',
    size = 0
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.length
      if (size > 65536) throw Error('Invalid fallback response')
      raw += decoder.decode(next.value, { stream: true })
    }
    raw += decoder.decode()
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
  const data = interaction.parse(JSON.parse(raw))
  const text = data.steps
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content || [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text || '')
    .join('')
    .trim()
  if (!text || signal.aborted) throw Error('AI fallback response incomplete')
  return { text, truncated: data.status === 'incomplete' }
}
