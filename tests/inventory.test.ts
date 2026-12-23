import { it, expect } from 'vitest'
import base from '../src/data/practice.json'
import legacy from '../src/data/contests.json'
import { problems, byId } from '../src/data/problems'
it('retains every legacy identity, URL and title', () => {
  for (const [site, num, title, url] of [...base, ...legacy]) {
    const p = byId.get(site + '-' + num)
    expect([p?.name, p?.url]).toEqual([title, url])
  }
})
it('has unique destinations and normalized titles, dates and canonical source URLs', () => {
  expect(byId.size).toBe(problems.length)
  expect(new Set(problems.map((p) => p.url)).size).toBe(problems.length)
  expect(new Set(problems.map((p) => p.name.trim().toLowerCase().replace(/\s+/g, ' '))).size).toBe(
    problems.length,
  )
  for (const p of problems) {
    expect(p.checked).toMatch(/^\d{4}-\d\d-\d\d$/)
    if (p.checked === '2026-12-18') continue
    const url = new URL(p.url)
    expect(url.protocol).toBe('https:')
    expect(url.search + url.hash).toBe('')
    if (p.platform === 'AtCoder')
      expect(url.pathname).toBe('/contests/' + p.num.split('_')[0] + '/tasks/' + p.num)
    else if (p.platform === 'Codeforces')
      expect(url.pathname.replace('/problemset/problem/', '').replace('/', '')).toBe(p.num)
    else if (p.platform === 'LeetCode') {
      expect(p.num).toMatch(/^\d+$/)
      expect(url.pathname).toMatch(/^\/problems\/[a-z0-9-]+\/$/)
    } else expect(url.pathname.split('/')).toContain(p.num)
  }
})
