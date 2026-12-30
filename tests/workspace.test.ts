import { describe, expect, it } from 'vitest'
import { example, type Graph } from '../src/algorithms/core'
import { run } from '../src/algorithms'
import { resizeMatrix, reorder, withoutVertex } from '../src/features/inputTools'
import { catalog } from '../src/data/catalog'
import { exercises, exerciseById } from '../src/data/exercises'
import { exerciseTrace } from '../src/algorithms/exercises'

describe('workspace drafts', () => {
  it('remaps both endpoints without changing surviving edge weights or the original graph', () => {
    const original: Graph = {
      n: 5,
      source: 3,
      target: 4,
      directed: true,
      edges: [
        [3, 0, 2],
        [1, 4, 5],
        [4, 2, -1],
        [2, 1, 6],
      ],
    }
    expect(withoutVertex(original, 1)).toEqual({
      n: 4,
      source: 2,
      target: 3,
      directed: true,
      edges: [
        [2, 0, 2],
        [3, 1, -1],
      ],
    })
    expect(original.edges).toHaveLength(4)
    for (const d of catalog.filter((d) => d.module === 17)) {
      const g = example(d.id === 'topo')
      for (let i = 0; i < g.n; i++) expect(() => run(d.id, d.input, withoutVertex(g, i))).not.toThrow()
    }
  })
  it('preserves coordinates when growing or cropping a rectangular board', () => {
    expect(resizeMatrix(['1', '2', '3', '4'], 2, 3, 3)).toEqual([
      '1',
      '2',
      '0',
      '3',
      '4',
      '0',
      '0',
      '0',
      '0',
    ])
    expect(resizeMatrix(['1', '2', '3', '4'], 2, 2, 1)).toEqual(['1', '3'])
    expect(() => resizeMatrix([], 0, 4, 5)).toThrow()
  })
  it('moves one duplicate by identity and rejects crossing the ends', () => {
    const a = [{ v: 2 }, { v: 2 }, { v: 3 }]
    expect(reorder(a, 0, 1)[1]).toBe(a[0])
    expect(reorder(a, 1, -1)).toEqual(a)
    expect(reorder(a, 0, 3)).toEqual(a)
  })
  it('replays identical default traces for every catalog and exercise route', () => {
    for (const d of [...catalog, ...exercises]) {
      const exercise = exerciseById(d.id)
      const build = () => (exercise ? exerciseTrace(exercise, d.input) : run(d.id, d.input))
      const frames = build()
      expect(frames.length, d.id).toBeGreaterThan(1)
      expect(build(), d.id).toEqual(frames)
    }
  })
})
