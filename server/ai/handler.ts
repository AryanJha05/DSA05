import {
  chatRequest,
  MAX_REQUEST_BYTES,
  MAX_OUTPUT_TOKENS,
  MAX_RESPONSE,
  type ChatEvent,
} from '../../src/ai/protocol.js'
import { SYSTEM_PROMPT } from './prompt.js'
import { quotaConfig, reserveQuota } from './quota.js'

const headers = {
  'Cache-Control': 'no-store, private',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
}
const unavailable = 'AI is not configured or temporarily unavailable. Your workspace is unaffected.'
const json = (data: object, status = 200, extra: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { ...headers, ...extra } })
async function boundedBody(request: Request) {
  if (!request.body || Number(request.headers.get('content-length') || 0) > MAX_REQUEST_BYTES)
    throw Error('Body too large')
  const reader = request.body.getReader(),
    decoder = new TextDecoder('utf-8', { fatal: true })
  let count = 0,
    text = ''
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      count += next.value.length
      if (count > MAX_REQUEST_BYTES) throw Error('Body too large')
      text += decoder.decode(next.value, { stream: true })
    }
    return JSON.parse(text + decoder.decode())
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
function configured(env: NodeJS.ProcessEnv) {
  return (
    env.AI_ENABLED === 'true' &&
    !!env.GROQ_API_KEY &&
    env.GROQ_MODEL === 'openai/gpt-oss-20b' &&
    !!quotaConfig(env)
  )
}
export async function handleChat(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
  transport: typeof fetch = fetch,
): Promise<Response> {
  if (request.method === 'GET') return json({ configured: configured(env) })
  if (request.method !== 'POST')
    return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' })
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return json({ error: 'Request origin not allowed' }, 403)
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
    return json({ error: 'Expected JSON' }, 415)
  if (!configured(env)) return json({ error: unavailable }, 503)
  let parsed: unknown
  try {
    parsed = await boundedBody(request)
  } catch {
    return json({ error: 'Invalid or oversized request' }, 400)
  }
  const data = chatRequest.safeParse(parsed)
  if (!data.success) return json({ error: 'Invalid or oversized request' }, 400)
  const input = data.data
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(input.history || []),
    { role: 'user', content: input.message },
  ]
  // Reserve conservatively by UTF-8 bytes plus message framing allowance and max output.
  // This is an application estimate, not a provider tokenizer guarantee.
  const tokens = new TextEncoder().encode(JSON.stringify(messages)).length + 512 + MAX_OUTPUT_TOKENS
  if (tokens > quotaConfig(env)!.tpm)
    return json(
      {
        error:
          'This message is too large for the current AI budget. Try a shorter question or start a new chat.',
      },
      400,
    )
  let quota: Awaited<ReturnType<typeof reserveQuota>>
  try {
    quota = await reserveQuota(request, quotaConfig(env)!, tokens, transport)
  } catch {
    return json({ error: 'Quota protection unavailable. AI access is paused.' }, 503)
  }
  if (request.signal.aborted) {
    await quota.release()
    return json({ error: 'Request cancelled' }, 499)
  }
  if (!quota.allowed)
    return json({ error: 'AI quota or concurrency limit reached. Try again later.' }, 429, {
      'Retry-After': '60',
    })
  const timeout = AbortSignal.timeout(30000)
  const cancel = new AbortController()
  const signal = AbortSignal.any([request.signal, timeout, cancel.signal])
  let upstream: Response
  try {
    upstream = await transport('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.GROQ_MODEL,
        messages,
        stream: true,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        temperature: 0.2,
        reasoning_effort: 'low',
        include_reasoning: false,
      }),
      signal,
      redirect: 'error',
      cache: 'no-store',
    })
  } catch {
    await quota.release()
    return json({ error: 'AI connection failed or timed out. Try again.' }, 503)
  }
  if (!upstream.ok || !upstream.body) {
    await upstream.body?.cancel().catch(() => {})
    await quota.release()
    if (upstream.status === 429)
      return json({ error: 'Groq rate limit reached. Try again later.' }, 429, { 'Retry-After': '60' })
    return json({ error: unavailable }, 503)
  }
  if (!upstream.headers.get('content-type')?.includes('text/event-stream')) {
    await upstream.body.cancel().catch(() => {})
    await quota.release()
    return json({ error: unavailable }, 503)
  }
  const reader = upstream.body.getReader(),
    decoder = new TextDecoder(),
    encoder = new TextEncoder()
  let pending = '',
    length = 0,
    ended = false,
    truncated = false
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: ChatEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'))
      function parse(line: string) {
        if (!line.startsWith('data:')) return
        const payload = line.slice(5).trim()
        if (payload === '[DONE]') {
          ended = true
          return
        }
        const data = JSON.parse(payload) as {
          error?: unknown
          choices?: { delta?: { content?: unknown }; finish_reason?: string }[]
        }
        if (data.error) throw Error('Provider stream failed')
        const choice = data.choices?.[0]
        if (choice?.finish_reason === 'length') truncated = true
        // Do not forward reasoning, tool calls, system prompt, or provider metadata.
        const value = choice?.delta?.content
        if (typeof value === 'string' && value) {
          const text = value.slice(0, MAX_RESPONSE - length)
          length += text.length
          if (text) emit({ type: 'delta', text })
          if (length >= MAX_RESPONSE) {
            truncated = true
            ended = true
          }
        }
      }
      try {
        while (!ended) {
          const next = await reader.read()
          if (next.done) break
          pending += decoder.decode(next.value, { stream: true })
          if (pending.length > 65536) throw Error('Invalid stream')
          let index: number
          while (!ended && (index = pending.indexOf('\n')) >= 0) {
            parse(pending.slice(0, index))
            pending = pending.slice(index + 1)
          }
        }
        if (!ended) {
          pending += decoder.decode()
          parse(pending)
        }
        if (!ended || !length) throw Error('Incomplete stream')
        emit({ type: 'done', truncated })
      } catch {
        if (!signal.aborted || timeout.aborted) {
          try {
            emit({
              type: 'error',
              message: 'AI response interrupted or timed out. Retry your question.',
            })
          } catch {
            /* disconnected */
          }
        }
      } finally {
        cancel.abort()
        await reader.cancel().catch(() => {})
        reader.releaseLock()
        await quota.release()
        try {
          controller.close()
        } catch {
          /* client disconnected */
        }
      }
    },
    cancel() {
      cancel.abort()
    },
  })
  return new Response(stream, {
    headers: {
      ...headers,
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'X-Accel-Buffering': 'no',
    },
  })
}
