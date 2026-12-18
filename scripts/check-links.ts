import { problems } from '../src/data/problems'
import { appendFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
const last = new Map<string, number>(),
  blocked = new Set<string>()
const cap = Math.min(problems.length, Number(process.env.LIMIT || 21))
let checked = 0
for (const p of problems) {
  if (checked >= cap) break
  const site = p.platform
  if (blocked.has(site)) continue
  if (!process.env.LIMIT && (last.get(site) || 0) >= 3) continue
  await setTimeout(1400)
  let result = 'unverifiable'
  try {
    const r = await fetch(p.url, {
      signal: AbortSignal.timeout(10000),
      redirect: 'manual',
      headers: { 'User-Agent': 'DSAverse link audit/1.0' },
    })
    result =
      r.status === 404 || r.status === 410
        ? 'reported missing — review manually'
        : [401, 403, 429].includes(r.status)
          ? 'blocked'
          : r.ok
            ? 'HTTP OK'
            : 'unverifiable'
    await r.body?.cancel()
    if (result === 'blocked') blocked.add(site)
    result = r.status + ' ' + result
  } catch {
    blocked.add(site)
  }
  last.set(site, (last.get(site) || 0) + 1)
  checked++
  console.log(p.id, result)
  appendFileSync(
    'link-check.jsonl',
    JSON.stringify({ url: p.url, result, time: new Date().toISOString() }) + '\n',
  )
}
