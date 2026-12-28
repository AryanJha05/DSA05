import {
  chatRequest,
  MAX_REQUEST_BYTES,
  MAX_OUTPUT_TOKENS,
  MAX_RESPONSE,
  type ChatEvent,
} from '../../src/ai/protocol.js'
import { SYSTEM_PROMPT, REFUSAL, INSUFFICIENT } from './prompt.js'
import { classify, scopeMessages, verdict } from './scope.js'
import { geminiAvailable, geminiText } from './gemini.js'
import {
  direct,
  educationalSearch,
  knowledge,
  references,
  relatedProblems,
  search,
} from './knowledge.js'
import type { Entry } from './knowledge-types.js'
import { localDecision, partialEvidence } from './local.js'
import { quotaConfig, reserveQuota, protectLocal } from './quota.js'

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
  return !!env.GROQ_API_KEY && env.GROQ_MODEL === 'openai/gpt-oss-20b' && !!quotaConfig(env)
}
export async function handleChat(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
  transport: typeof fetch = fetch,
): Promise<Response> {
  if (request.method === 'GET') {
    let ready = env.AI_ENABLED === 'true'
    if (ready) {
      try {
        knowledge()
      } catch {
        ready = false
      }
    }
    return json({ configured: ready })
  }
  if (request.method !== 'POST')
    return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' })
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return json({ error: 'Request origin not allowed' }, 403)
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
    return json({ error: 'Expected JSON' }, 415)
  if (env.AI_ENABLED !== 'true') return json({ error: unavailable }, 503)
  let parsed: unknown
  try {
    parsed = await boundedBody(request)
  } catch {
    return json({ error: 'Invalid or oversized request' }, 400)
  }
  const data = chatRequest.safeParse(parsed)
  if (!data.success) return json({ error: 'Invalid or oversized request' }, 400)
  const input = data.data
  let index: ReturnType<typeof knowledge>
  try {
    index = knowledge()
  } catch {
    return json({ error: 'Aryan knowledge base unavailable.' }, 503)
  }
  const diag = (event: string, category?: string) =>
    console.info(JSON.stringify({ component: 'aryan', event, ...(category ? { category } : {}) }))
  const streamHeaders = {
    ...headers,
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'X-Accel-Buffering': 'no',
  }
  function answer(text: string, sources: ReturnType<typeof references>, truncated = false) {
    const events: ChatEvent[] = [
      { type: 'delta', text: text.slice(0, MAX_RESPONSE) },
      { type: 'sources', sources },
      { type: 'done', truncated: truncated || text.length > MAX_RESPONSE },
    ]
    return new Response(events.map((e) => JSON.stringify(e)).join('\n') + '\n', {
      headers: streamHeaders,
    })
  }
  if (request.signal.aborted) return json({ error: 'Request cancelled' }, 499)
  const protection = await protectLocal(request, env, transport)
  if (request.signal.aborted) return json({ error: 'Request cancelled' }, 499)
  if (!protection.allowed) {
    diag('local_limit')
    return json({ error: 'Too many requests. Please try again later.' }, 429)
  }
  const local = localDecision(index, input)
  diag('retrieval', local.confidence)
  if (local.text) {
    diag('local_answer', local.confidence)
    return answer(local.text, references(index, local.entries))
  }
  const safeFallback = (entries: Entry[] = local.entries) => {
    diag('local_fallback', entries.length ? 'partial' : 'none')
    return answer(entries.length ? partialEvidence(entries) : REFUSAL, references(index, entries))
  }
  if (!protection.redis || !configured(env)) return safeFallback()
  const trustedPartial = local.confidence === 'partial' && !!local.query && !!local.intent
  const classification = scopeMessages(input)
  const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length
  const tokens = bytes(classification) + 256 + 256
  const config = quotaConfig(env)!
  if (!trustedPartial && tokens > config.tpm) return safeFallback()
  let quota: Awaited<ReturnType<typeof reserveQuota>> = { allowed: false, release: async () => {} }
  try {
    if (!trustedPartial) quota = await reserveQuota(request, config, tokens, transport)
  } catch {
    diag('redis_unavailable')
    return safeFallback()
  }
  if (request.signal.aborted) {
    await quota.release()
    return json({ error: 'Request cancelled' }, 499)
  }
  // A denied Groq reservation does not spend its allowance. Eligible private
  // alternate provider can reserve independently, subject to shared ceilings.
  if (!trustedPartial && !quota.allowed) diag('application_quota', quota.reason)
  if (
    !trustedPartial &&
    !quota.allowed &&
    (!geminiAvailable(env) || !['rpm', 'rpd', 'tpm', 'tpd', 'budget'].includes(quota.reason || ''))
  )
    return safeFallback()
  const timeout = AbortSignal.timeout(30000)
  const cancel = new AbortController()
  const signal = AbortSignal.any([request.signal, timeout, cancel.signal])
  async function completedAnswer(
    text: string,
    sources: ReturnType<typeof references>,
    truncated = false,
  ) {
    await quota.release()
    return answer(text, sources, truncated)
  }
  function localAnswer(text: string, entries: Entry[] = []) {
    return completedAnswer(text, references(index, entries))
  }

  // Each attempted provider request consumes its own reservation; failed calls are
  // never refunded. The shared application limits still apply to both providers.
  async function fallback(
    messages: { role: string; content: string }[],
    maxTokens: number,
    budget: number,
    chargeClient = false,
  ) {
    if (!geminiAvailable(env) || signal.aborted) throw Error('AI fallback unavailable')
    await quota.release()
    quota = await reserveQuota(request, config, budget, transport, 1, chargeClient, 'gemini')
    if (!quota.allowed || signal.aborted) {
      await quota.release()
      throw Error('AI fallback unavailable')
    }
    return geminiText(messages, maxTokens, env, signal, transport)
  }

  let decision: Awaited<ReturnType<typeof classify>>
  if (trustedPartial) {
    decision = { intent: local.intent!, query: local.query!.slice(0, 300) }
  } else
    try {
      diag('classification_required')
      if (!quota.allowed) throw Error('Scope rate limited')
      decision = await classify(classification, env, signal, transport)
    } catch (e) {
      try {
        // Never use another provider to reinterpret a successful refusal or invalid verdict.
        if (
          !(e instanceof Error) ||
          !['Scope rate limited', 'Scope check unavailable'].includes(e.message)
        )
          throw Error('Scope fallback unavailable')
        const alternate = await fallback(classification, 256, tokens, !quota.allowed)
        if (alternate.truncated) throw Error('Incomplete scope verdict')
        decision = verdict.parse(JSON.parse(alternate.text))
        if (decision.intent !== 'unsupported' && !decision.query.trim())
          throw Error('Invalid scope verdict')
      } catch {
        await quota.release()
        diag(
          e instanceof Error && e.message === 'Scope rate limited'
            ? quota.reason
              ? 'application_quota'
              : 'provider_quota'
            : signal.aborted
              ? 'provider_timeout'
              : 'classification_unavailable',
        )
        return safeFallback()
      }
    }
  if (decision.intent === 'unsupported') return localAnswer(REFUSAL)
  const approvedMessage =
    decision.intent === 'code'
      ? 'Show Java code for ' + decision.query
      : decision.intent === 'complexity'
        ? 'Complexity of ' + decision.query
        : decision.query
  const approvedLocal = localDecision(index, { message: approvedMessage })
  if (
    !trustedPartial &&
    approvedLocal.text &&
    approvedLocal.confidence === 'grounded' &&
    ['educational', 'complexity', 'code'].includes(decision.intent)
  )
    return localAnswer(approvedLocal.text, approvedLocal.entries)
  if (decision.intent === 'greeting')
    return localAnswer(
      'I am Aryan, the DSA05 AI assistant created by Aryan Jha, not the human creator. How can I help with DSA?',
    )
  const kind =
    decision.intent === 'problem'
      ? 'problem'
      : decision.intent === 'visualization'
        ? 'visualization'
        : decision.intent === 'lesson'
          ? 'lesson'
          : decision.intent === 'recommendation'
            ? 'roadmap'
            : undefined
  const count = Math.min(
    6,
    Number(/\b([1-6])\s+(?:\w+\s+){0,3}(?:problems|questions)\b/i.exec(decision.query)?.[1] || 5),
  )
  const resolved = direct(index, 'open ' + decision.query)
  const matches = search(index, decision.query, kind, count)
  const isSearch = ['problem', 'lesson', 'visualization', 'navigation'].includes(decision.intent)
  if (isSearch) {
    const exact = resolved?.entries.filter((e) => !kind || e.kind === kind) || []
    const found = exact.length ? exact : matches
    return localAnswer(found.length ? 'Here are the matching DSA05 resources:' : INSUFFICIENT, found)
  }
  const educational = trustedPartial
    ? local.entries.filter((e) => e.kind === 'lesson' || e.kind === 'module').slice(0, 2)
    : educationalSearch(index, decision.query, kind)
  if (!educational.length) return localAnswer(INSUFFICIENT)
  const selected = educational.slice(0, 2)
  const context: { id: string; title: string; kind: string; content: string }[] = []
  const contextBudget = decision.intent === 'code' ? 1800 : 900
  for (const entry of selected) {
    const content =
      entry.sections
        ?.filter((s) =>
          decision.intent === 'code'
            ? ['concept', 'code'].includes(s.type)
            : decision.intent === 'complexity'
              ? ['concept', 'complexity'].includes(s.type)
              : ['concept', 'steps', 'mistake'].includes(s.type),
        )
        .map((s) => s.content)
        .join('\n') || entry.content
    const remaining = contextBudget - 50 - bytes(context)
    if (remaining < 200) break
    // Bound UTF-8 bytes including JSON framing, not just character count.
    let excerpt = content.slice(0, Math.min(content.length, remaining - 100))
    while (
      excerpt &&
      bytes([...context, { id: entry.id, title: entry.title, kind: entry.kind, content: excerpt }]) >
        contextBudget
    )
      excerpt = excerpt.slice(0, -32)
    if (excerpt) context.push({ id: entry.id, title: entry.title, kind: entry.kind, content: excerpt })
  }
  if (!context.length) return localAnswer(INSUFFICIENT)
  const grounded = selected.filter((e) => context.some((c) => c.id === e.id))
  const sources = references(index, [
    ...grounded,
    ...grounded.flatMap((e) =>
      (e.related || [])
        .map((id) => index.entries.find((x) => x.id === id))
        .filter((x): x is Entry => !!x),
    ),
    ...relatedProblems(index, grounded),
  ])
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: JSON.stringify({ approvedQuestion: decision.query, records: context }) },
  ]
  await quota.release()
  const outputBudget = decision.intent === 'code' ? MAX_OUTPUT_TOKENS : 512
  const generationTokens = bytes(messages) + 256 + outputBudget
  if (generationTokens > config.tpm) return safeFallback(grounded)
  if (signal.aborted) return json({ error: 'Request cancelled' }, 499)
  try {
    quota = await reserveQuota(request, config, generationTokens, transport, 1, trustedPartial)
  } catch {
    diag('redis_unavailable')
    return safeFallback(grounded)
  }
  if (!quota.allowed) {
    diag('application_quota', quota.reason)
    if (geminiAvailable(env) && ['rpm', 'rpd', 'tpm', 'tpd', 'budget'].includes(quota.reason || '')) {
      try {
        const result = await fallback(messages, outputBudget, generationTokens, trustedPartial)
        return completedAnswer(result.text, sources, result.truncated)
      } catch {
        await quota.release()
      }
    }
    return safeFallback(grounded)
  }
  if (signal.aborted) {
    await quota.release()
    return json({ error: 'Request cancelled' }, 499)
  }
  let upstream: Response
  try {
    diag('generation_required')
    upstream = await transport('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.GROQ_MODEL,
        messages,
        stream: true,
        max_completion_tokens: outputBudget,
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
    diag(signal.aborted ? 'provider_timeout' : 'provider_unavailable')
    return safeFallback(grounded)
  }
  if (!upstream.ok || !upstream.body) {
    await upstream.body?.cancel().catch(() => {})
    if ([429, 500, 502, 503, 504].includes(upstream.status) && geminiAvailable(env) && !signal.aborted) {
      try {
        const result = await fallback(messages, outputBudget, generationTokens)
        return completedAnswer(result.text, sources, result.truncated)
      } catch {
        // Never expose raw upstream details or start another retry.
      }
    }
    await quota.release()
    diag(upstream.status === 429 ? 'provider_quota' : 'provider_unavailable')
    return safeFallback(grounded)
  }
  if (!upstream.headers.get('content-type')?.includes('text/event-stream')) {
    await upstream.body.cancel().catch(() => {})
    await quota.release()
    return safeFallback(grounded)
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
          usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }
          x_groq?: { usage?: { total_tokens?: number } }
          choices?: { delta?: { content?: unknown }; finish_reason?: string }[]
        }
        if (data.error) throw Error('Provider stream failed')
        const usage = data.usage?.total_tokens ?? data.x_groq?.usage?.total_tokens
        if (Number.isSafeInteger(usage))
          console.info(
            JSON.stringify({
              component: 'aryan',
              event: 'usage',
              total: usage,
              reserved: generationTokens,
            }),
          )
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
        emit({ type: 'sources', sources })
        emit({ type: 'done', truncated })
      } catch {
        if (!signal.aborted || timeout.aborted) {
          try {
            if (!length) {
              diag('local_fallback', 'stream_failure')
              emit({ type: 'delta', text: partialEvidence(grounded) })
              emit({ type: 'sources', sources })
              emit({ type: 'done' })
            } else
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
