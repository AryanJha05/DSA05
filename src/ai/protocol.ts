import { z } from 'zod'

export const modes = ['Tutor', 'Hint', 'Debug', 'Dry run', 'Complexity', 'Interview'] as const
export type Mode = (typeof modes)[number]
export const MAX_MESSAGE = 3000
export const MAX_CONTEXT = 8000
export const MAX_ATTACHMENT = 5000
export const MAX_RESPONSE = 16000
export const MAX_REQUEST_BYTES = 24576
export const MAX_OUTPUT_TOKENS = 768
export const chatRequest = z
  .strictObject({
    mode: z.enum(modes),
    message: z.string().trim().min(1).max(MAX_MESSAGE),
    context: z.string().max(MAX_CONTEXT).optional(),
    history: z
      .array(
        z.strictObject({
          role: z.enum(['user', 'assistant']),
          content: z.string().min(1).max(MAX_MESSAGE),
        }),
      )
      .max(6)
      .optional(),
  })
  .refine((v) => (v.history || []).reduce((n, m) => n + m.content.length, 0) <= 6000)
export type ChatRequest = z.infer<typeof chatRequest>
export type ChatEvent =
  | { type: 'delta'; text: string }
  | { type: 'done'; truncated?: boolean }
  | { type: 'error'; message: string }
export async function consumeChat(response: Response, onDelta: (text: string) => void) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw Error(typeof body.error === 'string' ? body.error : 'AI unavailable. Try again later.')
  }
  if (!response.body || !response.headers.get('content-type')?.includes('application/x-ndjson'))
    throw Error('AI endpoint unavailable.')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let pending = '',
    total = 0,
    done = false,
    truncated = false
  function line(raw: string) {
    if (!raw.trim()) return
    const event = JSON.parse(raw) as ChatEvent
    if (event.type === 'delta' && typeof event.text === 'string' && !done) {
      total += event.text.length
      if (total > MAX_RESPONSE) throw Error('Response exceeded the safe display limit.')
      onDelta(event.text)
    } else if (event.type === 'done') {
      done = true
      truncated = !!event.truncated
    } else if (event.type === 'error') throw Error(event.message)
    else throw Error('Invalid AI stream.')
  }
  try {
    while (!done) {
      const next = await reader.read()
      if (next.done) break
      pending += decoder.decode(next.value, { stream: true })
      if (pending.length > MAX_RESPONSE * 4) throw Error('Invalid AI stream.')
      let end: number
      while ((end = pending.indexOf('\n')) >= 0) {
        line(pending.slice(0, end))
        pending = pending.slice(end + 1)
      }
    }
    if (!done) {
      pending += decoder.decode()
      line(pending)
    }
    if (!done || !total) throw Error('AI response interrupted. Please retry.')
    return { truncated }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
