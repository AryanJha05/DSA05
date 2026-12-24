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
export type QuotaResult = { allowed: boolean; release: () => Promise<void> }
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
if counts[1]+requests > tonumber(ARGV[4]) or counts[2]+requests > tonumber(ARGV[5]) or counts[3]+reserve > tonumber(ARGV[6]) or counts[4]+reserve > tonumber(ARGV[7]) or counts[5]+client > 3 or redis.call('ZCARD',KEYS[6]) >= tonumber(ARGV[8]) then return 0 end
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
  const keys = [
    prefix + 'rpm:' + minute,
    prefix + 'rpd:' + day,
    prefix + 'tpm:' + minute,
    prefix + 'tpd:' + day,
    prefix + 'ip:' + ip + ':' + minute,
    prefix + 'active',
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
      config.rpm,
      config.rpd,
      config.tpm,
      config.tpd,
      config.concurrent,
      requests,
      chargeClient ? 1 : 0,
    ],
    transport,
  )
  if (allowed !== 0 && allowed !== 1) throw Error('Invalid quota result')
  return {
    allowed: allowed === 1,
    release: async () => {
      if (allowed === 1) await redis(config, ['ZREM', keys[5], lease], transport).catch(() => {})
    },
  }
}
