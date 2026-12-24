import { createHmac, randomUUID } from 'node:crypto'
import { isIP } from 'node:net'

export type QuotaConfig = {
  redisUrl: string
  redisToken: string
  salt: string
  rpm: number
  rpd: number
  tpm: number
  tpd: number
  concurrent: number
}
export type QuotaResult = { allowed: boolean; reason?: string; release: () => Promise<void> }
export type Provider = 'groq' | 'gemini'
// Shared keys across all preview/production instances using this database.
// A fixed lease expires even if the function is killed. Reservations are never refunded.
export const reserveScript = `
local now = tonumber(ARGV[1])
local lease = ARGV[2]
local reserve = tonumber(ARGV[3])
local requests = tonumber(ARGV[9] or '1')
local client = tonumber(ARGV[10] or '1')
redis.call('ZREMRANGEBYSCORE', KEYS[6], '-inf', now)
local counts = { tonumber(redis.call('GET',KEYS[1]) or '0'), tonumber(redis.call('GET',KEYS[2]) or '0'), tonumber(redis.call('GET',KEYS[3]) or '0'), tonumber(redis.call('GET',KEYS[4]) or '0'), tonumber(redis.call('GET',KEYS[5]) or '0') }
if counts[1]+requests > tonumber(ARGV[4]) then return 2 end
if counts[2]+requests > tonumber(ARGV[5]) then return 3 end
if counts[3]+reserve > tonumber(ARGV[6]) then return 4 end
if counts[4]+reserve > tonumber(ARGV[7]) then return 5 end
if counts[5]+client > 3 then return 6 end
if redis.call('ZCARD',KEYS[6]) >= tonumber(ARGV[8]) then return 7 end
-- Provider-specific keys share a single application ceiling and lease set.
if #KEYS >= 10 then
  local extra = { tonumber(redis.call('GET',KEYS[7]) or '0'), tonumber(redis.call('GET',KEYS[8]) or '0'), tonumber(redis.call('GET',KEYS[9]) or '0'), tonumber(redis.call('GET',KEYS[10]) or '0') }
  if counts[1]+extra[1]+requests > 5 or counts[2]+extra[2]+requests > 45 or counts[3]+extra[3]+reserve > 10000 or counts[4]+extra[4]+reserve > 95000 then return 8 end
end
for i=1,5 do
  local increment=1
  if i==1 or i==2 then increment=requests end
  if i==5 then increment=client end
  if i==3 or i==4 then increment=reserve end
  redis.call('INCRBY', KEYS[i],increment)
  if i==2 or i==4 then redis.call('EXPIRE',KEYS[i],172800) else redis.call('EXPIRE',KEYS[i],120) end
end
redis.call('ZADD',KEYS[6],now+45000,lease)
redis.call('EXPIRE',KEYS[6],90)
return 1
`
export function quotaConfig(env: NodeJS.ProcessEnv): QuotaConfig | undefined {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return
  let url: URL
  try {
    url = new URL(env.UPSTASH_REDIS_REST_URL)
  } catch {
    return
  }
  if (
    url.protocol !== 'https:' ||
    !url.hostname.endsWith('.upstash.io') ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    return
  // Defaults are deliberately below the published GPT-OSS 20B free-plan limits.
  // Overrides may only lower these application budgets, never increase them.
  const defaults = [4, 40, 7000, 80000, 2]
  const values = [env.AI_MAX_RPM, env.AI_MAX_RPD, env.AI_MAX_TPM, env.AI_MAX_TPD, env.AI_MAX_CONCURRENT]
  const limits = values.map((value, i) => (value === undefined ? defaults[i] : Number(value)))
  if (!limits.every((x, i) => Number.isSafeInteger(x) && x > 0 && x <= defaults[i])) return
  const [rpm, rpd, tpm, tpd, concurrent] = limits
  if (rpm > rpd || tpm > tpd) return
  return {
    redisUrl: url.origin,
    redisToken: env.UPSTASH_REDIS_REST_TOKEN,
    salt: createHmac('sha256', env.UPSTASH_REDIS_REST_TOKEN).update('dsa05-ai-ip-v1').digest('hex'),
    rpm,
    rpd,
    tpm,
    tpd,
    concurrent,
  }
}
async function redis(config: QuotaConfig, command: (string | number)[], transport: typeof fetch) {
  const response = await transport(config.redisUrl, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + config.redisToken,
      'Content-Type': 'application/json',
      'User-Agent': 'DSA05-AI-Tutor/1.0',
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3500),
    redirect: 'error',
    cache: 'no-store',
  })
  if (!response.ok) throw Error('Quota service unavailable')
  const result = (await response.json()) as { result?: unknown; error?: unknown }
  if (result.error || typeof result.result !== 'number') throw Error('Invalid quota result')
  return result.result
}
export async function reserveQuota(
  request: Request,
  config: QuotaConfig,
  tokens: number,
  transport: typeof fetch = fetch,
  requests = 1,
  chargeClient = true,
  provider: Provider = 'groq',
): Promise<QuotaResult> {
  if (!Number.isInteger(requests) || requests < 1 || requests > 2) throw Error('Invalid request budget')
  const raw = request.headers.get('x-forwarded-for')?.trim() || ''
  // Vercel overwrites this header at its direct ingress. Never use a client-supplied ID.
  if (!isIP(raw)) throw Error('Trusted client address unavailable')
  const ip = createHmac('sha256', config.salt).update(raw).digest('hex')
  const now = Date.now(),
    minute = Math.floor(now / 60000),
    day = Math.floor(now / 86400000),
    lease = randomUUID()
  const prefix = 'dsa05:{ai-v1}:'
  const p = provider === 'groq' ? prefix : prefix + 'gemini:'
  const other = provider === 'groq' ? prefix + 'gemini:' : prefix
  const keys = [
    p + 'rpm:' + minute,
    p + 'rpd:' + day,
    p + 'tpm:' + minute,
    p + 'tpd:' + day,
    prefix + 'ip:' + ip + ':' + minute,
    prefix + 'active',
    other + 'rpm:' + minute,
    other + 'rpd:' + day,
    other + 'tpm:' + minute,
    other + 'tpd:' + day,
  ]
  const allowed = await redis(
    config,
    [
      'EVAL',
      reserveScript,
      keys.length,
      ...keys,
      now,
      lease,
      tokens,
      provider === 'groq' ? config.rpm : 1,
      provider === 'groq' ? config.rpd : 5,
      provider === 'groq' ? config.tpm : 3000,
      provider === 'groq' ? config.tpd : 15000,
      config.concurrent,
      requests,
      chargeClient ? 1 : 0,
    ],
    transport,
  )
  if (!Number.isInteger(allowed) || allowed < 0 || allowed > 8) throw Error('Invalid quota result')
  const reasons = ['budget', '', 'rpm', 'rpd', 'tpm', 'tpd', 'client', 'concurrency', 'application']
  return {
    allowed: allowed === 1,
    reason: allowed === 1 ? undefined : reasons[allowed],
    release: async () => {
      if (allowed === 1) await redis(config, ['ZREM', keys[5], lease], transport).catch(() => {})
    },
  }
}

const localScript = `
local client=tonumber(redis.call('GET',KEYS[1]) or '0')
local global=tonumber(redis.call('GET',KEYS[2]) or '0')
local daily=tonumber(redis.call('GET',KEYS[3]) or '0')
if client>=20 or global>=120 or daily>=3000 then return 0 end
for i=1,3 do
  redis.call('INCR',KEYS[i])
  redis.call('EXPIRE',KEYS[i],i==3 and 172800 or 120)
end
return 1
`
// Only public, deterministic answers may degrade to a bounded per-instance guard.
// Inference always requires a successful atomic Redis reservation.
let windowMinute = -1,
  count = 0
const clients = new Map<string, number>()
function emergencyLocal(ip: string) {
  const minute = Math.floor(Date.now() / 60000)
  if (minute !== windowMinute) {
    windowMinute = minute
    count = 0
    clients.clear()
  }
  const n = clients.get(ip) || 0
  if (count >= 120 || n >= 20 || (!clients.has(ip) && clients.size >= 120)) return false
  count++
  clients.set(ip, n + 1)
  return true
}
export async function protectLocal(request: Request, env: NodeJS.ProcessEnv, transport: typeof fetch) {
  const ip = request.headers.get('x-forwarded-for')?.trim() || ''
  if (!isIP(ip)) return { allowed: false, redis: false }
  // Invalid inference settings must not prevent independent local protection.
  const config = quotaConfig({
    ...env,
    AI_MAX_RPM: undefined,
    AI_MAX_RPD: undefined,
    AI_MAX_TPM: undefined,
    AI_MAX_TPD: undefined,
    AI_MAX_CONCURRENT: undefined,
  })
  if (config) {
    const minute = Math.floor(Date.now() / 60000),
      day = Math.floor(Date.now() / 86400000)
    const hash = createHmac('sha256', config.salt).update(ip).digest('hex')
    const p = 'dsa05:{ai-local-v1}:'
    try {
      const result = await redis(
        config,
        [
          'EVAL',
          localScript,
          3,
          p + 'ip:' + hash + ':' + minute,
          p + 'minute:' + minute,
          p + 'day:' + day,
        ],
        transport,
      )
      if (result !== 0 && result !== 1) throw Error('Invalid local quota')
      return { allowed: result === 1, redis: true }
    } catch {
      /* Local-only degraded mode; no provider requests. */
    }
  }
  return { allowed: emergencyLocal(ip), redis: false }
}
