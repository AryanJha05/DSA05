import { describe, expect, it } from 'vitest'
import base from '../src/data/practice.json'
import { byId, problems, queryProblems } from '../src/data/problems'
import { blank, guest, parseRecord, parseVault } from '../src/store'
import { calendarDate, epoch, reviewEntry } from '../src/calendar'
import { metrics } from '../src/features/Dashboard'
import { run } from '../src/algorithms'

describe('DSA-QA-001 and 002: educational facets and related concepts', () => {
  const affected = base.filter((r) => r[0] === 'LeetCode' && r[6] === 'Array / String')
  it('reviews every affected row, retaining IDs, provider heading and URLs', () => {
    expect(affected).toHaveLength(24)
    for (const row of affected) {
      const p = byId.get('LeetCode-' + row[1])!
      const strings = row[4] === 3
      expect(p.url).toBe(row[3])
      expect(p.providerCategory).toBe('Array / String')
      expect(p.subtopics).toContain(strings ? 'string' : 'array')
      expect(p.topics).toContain(strings ? 3 : 2)
      expect(p.topics).not.toContain(strings ? 2 : 3)
      expect(p.subtopics).not.toContain(strings ? 'array' : 'string')
      expect(p.pattern).not.toBe('Array / String')
    }
  })
  it('filters reviewed array and string tasks independently', () => {
    const ids = (q: string) =>
      queryProblems(blank, new URLSearchParams(q)).map((p) => p.id)
    const strings = ids('platform=LeetCode&module=3')
    for (const n of [121, 238, 42, 45, 88]) {
      expect(strings).not.toContain('LeetCode-' + n)
      expect(ids('platform=LeetCode&module=2')).toContain('LeetCode-' + n)
    }
    expect(strings).toContain('LeetCode-151')
    expect(ids('platform=LeetCode&module=2')).not.toContain('LeetCode-151')
  })
  it('links sorted-array merging to two pointers, not linked lists', () => {
    const p = byId.get('LeetCode-88')!
    expect(p.labs).toEqual(['pair'])
    expect(p.topics).not.toContain(10)
    expect(byId.get('LeetCode-112')!.labs).toEqual(['pre'])
    expect(byId.get('LeetCode-199')!.topics).not.toContain(17)
    expect(byId.get('LeetCode-151')!.labs).toEqual([])
    expect(byId.get('LeetCode-61')!.labs).toEqual([])
  })
  it('preserves a unique inventory', () => {
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length)
    expect(new Set(problems.map((p) => p.url)).size).toBe(problems.length)
  })
})

describe('DSA-QA-003: local calendar day boundaries', () => {
  const cases = [
    ['Asia/Kolkata', -330, '2026-12-20T18:29:59Z', '2026-12-20T18:30:00Z'],
    ['UTC', 0, '2026-12-20T23:59:59Z', '2026-12-21T00:00:00Z'],
    ['UTC-08:00', 480, '2026-12-21T07:59:59Z', '2026-12-21T08:00:00Z'],
  ] as const
  for (const [zone, offset, before, after] of cases)
    it('keeps activity, review and due filters aligned at ' + zone + ' midnight', () => {
      const first = epoch(new Date(before), offset)
      const next = epoch(new Date(after), offset)
      expect(calendarDate(first)).toBe('2026-12-20')
      expect(calendarDate(next)).toBe('2026-12-21')
      expect(next).toBe(first + 1)
      const id = 'LeetCode-88'
      const data = {
        ...blank,
        activity: { [calendarDate(first)]: 1, [calendarDate(next)]: 2 },
        review: { [id]: reviewEntry(1, first) },
      }
      const due = new URLSearchParams('status=Revision')
      expect(metrics(data, first).due).toEqual([])
      expect(queryProblems(data, due, first)).toEqual([])
      expect(metrics(data, next).due).toEqual([id])
      expect(metrics(data, next).streak).toBe(2)
      expect(queryProblems(data, due, next).map((p) => p.id)).toEqual([id])
      expect(reviewEntry(2, next).due).toBe(next + 2)
    })
  it('preserves old backup date values and schema versions without rewriting them', () => {
    const old = {
      ...blank,
      activity: { '2026-12-20': 3 },
      review: { 'LeetCode-88': { due: 20808, times: 2 } },
    }
    expect(parseRecord(JSON.stringify(old))).toEqual(old)
    const archive = guest(old)
    expect(parseVault(JSON.stringify(archive))).toEqual(archive)
    expect(reviewEntry(20, 100).due).toBe(160)
  })
})

it('checks the requested independent algorithm outputs', () => {
  expect(run('binary', '1 3 7 9:7').at(-1)?.v.result).toBe('2')
  expect(run('bubble', '5 1 4 2 8').at(-1)?.values).toEqual([1, 2, 4, 5, 8])
  expect(run('coin', '1 3 4:6').at(-1)?.v.result).toBe('2')
  expect(run('dijkstra').at(-1)?.grid[0]).toEqual([0, 3, 1, 3, 7, 8])
  expect(run('bfs').at(-1)?.grid[0]).toEqual([0, 1, 1, 2, 2, 3])
  expect(run('in').at(-1)?.v.result).toBe('[1, 4, 5, 6, 7, 9, 12]')
})
