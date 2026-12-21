import { expect, it } from 'vitest'
import { run } from '../src/algorithms'
import { example } from '../src/algorithms/core'
import { distance, graphPoints, links, treePoints } from '../src/features/geometry'
import { catalog } from '../src/data/catalog'
import { operationJava } from '../src/features/operationJava'

it('keeps directed ranks forward, layouts repeatable and opposing arcs apart', () => {
  const g = example(true)
  for (const mode of ['Circle', 'Layers', 'Directed', 'Branches'] as const) {
    const p = graphPoints(g, mode)
    expect(p).toEqual(graphPoints(g, mode))
    for (const [i, a] of p.entries())
      for (const b of p.slice(i + 1)) expect(distance(a, b)).toBeGreaterThan(80)
    if (mode === 'Directed') for (const [i, j] of g.edges) expect(p[i].x).toBeLessThan(p[j].x)
    const arcs = links(
      p,
      [
        [0, 1, 1],
        [1, 0, 2],
      ],
      true,
      false,
    )
    expect(distance(arcs[0].label, arcs[1].label)).toBeGreaterThan(34)
  }
})
it('aligns a lone left child and preserves identity through successor copy and unlink', () => {
  const frames = run('bstDel', '8 5 3 10 9 12:8')
  const p = treePoints(frames[2], true)
  expect(p[2].x).toBeLessThan(p[1].x)
  const copy = frames.find((x) => x.v.successor === 9)!
  expect(copy.values.filter((x) => x === 9)).toHaveLength(2)
  expect(new Set(copy.keys).size).toBe(6)
  const last = frames.at(-1)!
  expect(last.values).toEqual([9, 5, 3, 10, 12])
  expect(last.keys[0]).toEqual(frames[0].keys[0])
  expect(run('bstDel', '4 7:4').at(-1)!.keys).toEqual([1])
})
it('keeps hierarchy clear and teaching fragments synchronized across spatial snapshots', () => {
  for (const d of catalog.filter((d) => d.module >= 13 && d.module <= 17)) {
    for (const f of run(d.id)) {
      if (!f.line) expect(operationJava(f)).toBeUndefined()
      if (!f.tree) continue
      const p = treePoints(f, d.id.startsWith('bst'))
      for (const [a, b] of f.edges) expect(p[a].y).toBeLessThan(p[b].y)
      for (const [i, a] of p.entries())
        for (const b of p.slice(i + 1)) expect(distance(a, b)).toBeGreaterThan(64)
    }
  }
})
it('separates candidate from write and records negative-cycle evidence', () => {
  const frames = run('floyd')
  const i = frames.findIndex((f) => f.event.kind === 'read')
  const [a, k, b] = frames[i].active
  expect(frames[i].grid[a][b]).toBe(frames[i].v.prior)
  expect(frames[i + 1].grid[a][b]).toBe(Number(frames[i].grid[a][k]) + Number(frames[i].grid[k][b]))
  const bad = run('bellman', '', {
    n: 2,
    source: 0,
    target: 1,
    directed: true,
    edges: [
      [0, 1, 1],
      [1, 0, -2],
    ],
  })
  expect(bad.at(-1)!.v.result).toBe('Reachable negative cycle')
  expect(bad.at(-2)!.event.edge).toHaveLength(2)
})
