import { it, expect } from 'vitest'
import { catalog, inUnit } from '../src/data/catalog'
import { run } from '../src/algorithms'
import { example } from '../src/algorithms/core'
it('every default event has deterministic isolated state, bounded dependencies and prefix totals', () => {
  for (const d of catalog) {
    const frames = run(d.id)
    const counts: Record<string, number> = {}
    for (const [i, f] of frames.entries()) {
      const e = f.event
      if (
        e.algorithm !== d.id ||
        e.version !== 1 ||
        e.ordinal !== i ||
        f.values.length !== new Set(f.keys).size
      )
        throw Error(d.id + ' ' + i)
      counts[e.kind] = (counts[e.kind] || 0) + 1
      if (counts[e.kind] !== e.totals[e.kind]) throw Error(d.id + ' counter')
      for (const [r, c] of e.dependencies ?? []) expect(f.grid[r][c]).toBeDefined()
      for (const p of f.links?.nodes ?? [])
        if (p.next !== null) expect(f.links?.nodes.some((x) => x.id === p.next)).toBe(true)
    }
    expect(frames.at(-1)?.event.kind).toBe('complete')
    const original = run(d.id)
    expect(frames).toEqual(original)
    frames.at(-1)!.values.push(777)
    expect(frames[0]).toEqual(original[0])
  }
})
it('tracks duplicate keys even when an unstable selection swaps across one', () => {
  const f = run('selection', '3 3 1')
  expect(f.at(-1)?.keys).toEqual([2, 1, 0])
  for (const d of inUnit(5)) {
    const values = [3, -4, 3, 1, 3, 0]
    for (const f of run(d.id, values.join(' '))) {
      if (d.id !== 'count') expect(f.keys.map((k) => values[k])).toEqual(f.values)
    }
  }
})
it('saves a successor before reversal and keeps cycle links unambiguous with equal values', () => {
  const frames = run('reverse', '2 2 2')
  expect(frames[0].links?.nodes[0].next).toBe(1)
  expect(frames[1].links?.nodes[0].next).toBeNull()
  expect(frames[1].links?.pointers.next).toBe(1)
  expect(frames.at(-1)?.links?.pointers.head).toBe(2)
  expect(run('cycleList', '1 1 1:0')[0].links?.nodes[2].next).toBe(0)
})
it('uses real relaxations and only highlights reachable paths', () => {
  const g = example(true)
  g.edges = [
    [0, 2, 4],
    [2, 5, 2],
    [0, 5, 9],
  ]
  const f = run('dijkstra', '', g)
  expect(f.at(-1)?.v.path).toBe('0 → 2 → 5')
  expect(f.at(-1)?.done).toEqual([0, 2, 5])
  expect(f.at(-1)?.event.totals.relax).toBe(3)
  g.target = 1
  expect(run('bfs', '', g).at(-1)?.v.path).toBeUndefined()
})
it('records DP dependencies on match and mismatch branches', () => {
  const f = run('lcs', 'ab:ac')
  expect(f[1].event.dependencies).toEqual([[0, 0]])
  expect(f.at(-2)?.event.dependencies).toEqual([
    [1, 2],
    [2, 1],
  ])
})
