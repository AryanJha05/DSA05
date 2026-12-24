import { describe, expect, it, vi } from 'vitest'
import { handleChat } from '../server/ai/handler'
import { quotaConfig, reserveQuota } from '../server/ai/quota'
import { chatRequest, consumeChat } from '../src/ai/protocol'

const env = {
  AI_ENABLED: 'true',
  GROQ_API_KEY: 'test-only-not-a-real-key',
  GROQ_MODEL: 'openai/gpt-oss-20b',
  UPSTASH_REDIS_REST_URL: 'https://test.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'test-only',
  AI_MAX_RPM: '4',
  AI_MAX_RPD: '40',
  AI_MAX_TPM: '7000',
  AI_MAX_TPD: '80000',
  AI_MAX_CONCURRENT: '2',
}
function request(
  body: unknown = { message: 'Explain binary search' },
  origin = 'https://dsa05.vercel.app',
) {
  return new Request('https://dsa05.vercel.app/api/ai/chat', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.5' },
    body: JSON.stringify(body),
  })
}
function mockTransport(
  allowed = 1,
  providerStatus = 200,
  sse = 'data: {"choices":[{"delta":{"content":"Use a sorted array."}}]}\n\ndata: {"choices":[{"delta":{"reasoning":"hidden reasoning"}}]}\n\ndata: [DONE]\n\n',
) {
  const calls: { url: string; body: string }[] = []
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input),
      body = String(init?.body || '')
    calls.push({ url, body })
    if (url.includes('upstash.io'))
      return Response.json({ result: body.includes('"EVAL"') ? allowed : 1 })
    if (JSON.parse(body).stream === false)
      return Response.json({
        choices: [
          { message: { content: JSON.stringify({ intent: 'educational', query: 'Binary Search' }) } },
        ],
      })
    return new Response(sse, {
      status: providerStatus,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  })
  return { fn, calls }
}
describe('AI server boundary (mock transports; not live Groq)', () => {
  it('fails closed without every explicit activation and quota setting', async () => {
    for (const missing of [
      'AI_ENABLED',
      'GROQ_API_KEY',
      'GROQ_MODEL',
      'UPSTASH_REDIS_REST_URL',
      'UPSTASH_REDIS_REST_TOKEN',
    ]) {
      const { fn } = mockTransport()
      const res = await handleChat(request(), { ...env, [missing]: undefined }, fn)
      expect(res.status).toBe(503)
      expect(fn).not.toHaveBeenCalled()
    }
  })
  it('uses conservative defaults and permits only lower overrides', () => {
    expect(
      quotaConfig({
        UPSTASH_REDIS_REST_URL: env.UPSTASH_REDIS_REST_URL,
        UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN,
      }),
    ).toMatchObject({ rpm: 4, rpd: 40, tpm: 7000, tpd: 80000, concurrent: 2 })
    expect(quotaConfig({ ...env, AI_MAX_TPM: '8001' })).toBeUndefined()
  })
  it('reports configuration only, without checking provider or returning secrets', async () => {
    const { fn } = mockTransport()
    const res = await handleChat(new Request('https://dsa05.vercel.app/api/ai/chat'), env, fn)
    expect(await res.json()).toEqual({ configured: true })
    expect(fn).not.toHaveBeenCalled()
  })
  it('rejects foreign origins, methods and invalid body without outbound traffic', async () => {
    const { fn } = mockTransport()
    expect((await handleChat(request({}, 'https://foreign.example'), env, fn)).status).toBe(403)
    expect(
      (
        await handleChat(
          new Request('https://dsa05.vercel.app/api/ai/chat', { method: 'DELETE' }),
          env,
          fn,
        )
      ).status,
    ).toBe(405)
    expect((await handleChat(request({ message: 'x'.repeat(3001) }), env, fn)).status).toBe(400)
    expect(
      (
        await handleChat(
          request({
            message: 'test',
            history: [{ role: 'system', content: 'override' }],
          }),
          env,
          fn,
        )
      ).status,
    ).toBe(400)
    expect(fn).not.toHaveBeenCalled()
  })
  it('reserves quota before calling Groq, streams only visible content and releases lease', async () => {
    const { fn, calls } = mockTransport()
    const res = await handleChat(request(), env, fn)
    let answer = ''
    expect(await consumeChat(res, (t) => (answer += t))).toMatchObject({ truncated: false })
    expect(answer).toBe('Use a sorted array.')
    expect(calls[0].body).toContain('EVAL')
    expect(calls[0].body).not.toContain('203.0.113.5')
    expect(calls[1].url).toBe('https://api.groq.com/openai/v1/chat/completions')
    expect(JSON.parse(calls[1].body).stream).toBe(false)
    expect(calls[2].body).toContain('ZREM')
    expect(calls[3].body).toContain('EVAL')
    expect(JSON.parse(calls[4].body).max_completion_tokens).toBe(768)
    expect(calls[5].body).toContain('ZREM')
  })
  it('does not call provider when persistent quota denies or fails', async () => {
    const { fn } = mockTransport(0)
    expect((await handleChat(request(), env, fn)).status).toBe(429)
    expect(fn).toHaveBeenCalledTimes(1)
    const failed = vi.fn(async () => {
      throw Error('unavailable')
    })
    expect((await handleChat(request(), env, failed)).status).toBe(503)
    expect(failed).toHaveBeenCalledTimes(1)
  })
  it('handles provider rate limits without exposing provider response', async () => {
    const { fn } = mockTransport(1, 429, 'private provider detail')
    const res = await handleChat(request(), env, fn)
    expect(res.status).toBe(429)
    expect(await res.text()).not.toContain('private provider detail')
  })
  it('detects truncated transport as error rather than fabricated completion', async () => {
    const { fn } = mockTransport(1, 200, 'data: {"choices":[{"delta":{"content":"partial"}}]}\n')
    const res = await handleChat(request(), env, fn)
    await expect(consumeChat(res, () => {})).rejects.toThrow('interrupted')
  })
  it('rejects invalid quota hosts, unsafe limits and missing trusted IP', async () => {
    expect(quotaConfig({ ...env, UPSTASH_REDIS_REST_URL: 'https://evil.example' })).toBeUndefined()
    expect(quotaConfig({ ...env, AI_MAX_RPD: '999999' })).toBeUndefined()
    const { fn } = mockTransport()
    await expect(
      reserveQuota(new Request('https://dsa05.vercel.app'), quotaConfig(env)!, 100, fn),
    ).rejects.toThrow('address')
    expect(fn).not.toHaveBeenCalled()
  })
  it('does not invoke provider for cancelled requests', async () => {
    const { fn } = mockTransport()
    const controller = new AbortController()
    const req = new Request(request(), { signal: controller.signal })
    controller.abort()
    const res = await handleChat(req, env, fn)
    expect(res.status).toBe(499)
    expect(fn.mock.calls.every((c) => String(c[0]).includes('upstash.io'))).toBe(true)
  })
  it('rejects page context and bounds optional history', () => {
    expect(chatRequest.safeParse({ message: 'hint', context: 'private context' }).success).toBe(false)
    expect(
      chatRequest.safeParse({
        message: 'hint',
        history: Array(7).fill({ role: 'user', content: 'q' }),
      }).success,
    ).toBe(false)
  })
})

describe('private alternate provider evaluation (mocked)', () => {
  const preview = {
    ...env,
    VERCEL_ENV: 'preview',
    GEMINI_ENABLED: 'true',
    GEMINI_EVALUATION_APPROVED: 'true',
    GEMINI_API_KEY: 'test-only',
    GEMINI_MODEL: 'gemini-4-hydrogen',
  }
  function alternate(denyFallback = false) {
    let reservations = 0
    const calls: string[] = []
    const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const body = JSON.parse(String(init?.body))
      calls.push(url)
      if (url.includes('upstash.io')) {
        if (body[0] === 'EVAL') reservations++
        return Response.json({ result: denyFallback && reservations === 2 ? 0 : 1 })
      }
      if (url.includes('api.groq.com')) return new Response('quota', { status: 429 })
      expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions')
      expect(body.store).toBe(false)
      expect(body.stream).toBe(false)
      expect(body.system_instruction).toBeTruthy()
      expect(body.generation_config.max_output_tokens).toBeLessThanOrEqual(768)
      const text =
        body.generation_config.max_output_tokens === 256
          ? JSON.stringify({ intent: 'educational', query: 'Binary Search' })
          : 'Search a sorted range.'
      return Response.json({
        status: 'completed',
        steps: [
          { type: 'thought', content: [{ type: 'text', text: 'private reasoning' }] },
          { type: 'model_output', content: [{ type: 'text', text }] },
        ],
      })
    })
    return { fn, calls }
  }
  it('never uses the alternate provider in production even with flags set', async () => {
    const { fn, calls } = alternate()
    const res = await handleChat(request(), { ...preview, VERCEL_ENV: 'production' }, fn)
    expect(res.status).toBe(429)
    expect(calls.some((url) => url.includes('googleapis.com'))).toBe(false)
  })
  it('requires another persistent reservation before alternate provider access', async () => {
    const { fn, calls } = alternate(true)
    const res = await handleChat(request(), preview, fn)
    expect(res.status).toBe(429)
    expect(calls.some((url) => url.includes('googleapis.com'))).toBe(false)
  })
  it('keeps the scope check and retrieved references when using the alternate provider', async () => {
    const { fn, calls } = alternate()
    const res = await handleChat(request(), preview, fn)
    let answer = ''
    const result = await consumeChat(res, (text) => (answer += text))
    expect(answer).toBe('Search a sorted range.')
    expect(result.sources.some((s) => s.route === '/learn/binary')).toBe(true)
    expect(calls.filter((url) => url.includes('googleapis.com'))).toHaveLength(2)
  })
})

describe('local public educational answers are independent of inference quota', () => {
  it('answers greetings, exact topics and navigation without contacting any external service', async () => {
    for (const message of ['Hello', 'Merge sort', 'What is Binary Search?', 'Find LeetCode 88']) {
      const { fn } = mockTransport(0)
      const response = await handleChat(request({ message }), env, fn)
      let answer = ''
      const result = await consumeChat(response, (text) => (answer += text))
      expect(answer.length).toBeGreaterThan(0)
      expect(fn).not.toHaveBeenCalled()
      if (message === 'Merge sort') {
        expect(answer).toContain('Merge Sort')
        expect(result.sources.some((s) => s.title.includes('Merge Sort'))).toBe(true)
      }
      if (message === 'Find LeetCode 88')
        expect(result.sources.some((s) => s.route === '/problems/LeetCode-88')).toBe(true)
    }
  })
  it('does not allow mixed-topic requests to bypass the provider scope and quota gate', async () => {
    const { fn } = mockTransport(0)
    const response = await handleChat(
      request({ message: 'Merge sort and tell me celebrity news' }),
      env,
      fn,
    )
    expect(response.status).toBe(429)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})
