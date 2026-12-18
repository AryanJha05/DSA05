import { describe, it, expect } from 'vitest'
import { catalog, inUnit } from '../src/data/catalog'
import { programs } from '../src/data/programs'
import { run } from '../src/algorithms'
import { example, type Graph } from '../src/algorithms/core'
import { compareFib } from '../src/algorithms/dp'
import { runInNewContext } from 'node:vm'
const result = (id: string, input?: string, g?: Graph) => run(id, input, g).at(-1)!.v.result
describe.each(catalog)('$title', (d) => {
  it('replays deterministically and terminates', () => {
    const frames = run(d.id)
    expect(run(d.id)).toEqual(frames)
    expect(frames.length).toBeLessThanOrEqual(1600)
    expect(frames.at(-1)?.line).toBe(0)
    expect(frames.every((f) => f.line >= 0 && f.line <= d.lines.length && f.text)).toBeTruthy()
  })
})
for (const d of inUnit(5))
  it(d.id + ' handles boundaries', () => {
    for (const a of [[], [0], [-4, 5, -4, 3, 1], [1, 1, 2, 3], [5, 4, 3, 2, 1], [7, 7, 7]]) {
      expect(run(d.id, a.join(' ')).at(-1)!.values).toEqual([...a].sort((x, y) => x - y))
    }
  })
const outputs: Record<string, string> = {
  walk: '517',
  gcd: '6',
  insert: '[3, 5, 6, 8, 11]',
  delete: '[3, 8, 11]',
  twoSum: '[0, 1]',
  rotate: '[4, 5, 1, 2, 3]',
  kadane: '6',
  binary: '6',
  linear: '2',
  pair: '[1, 3]',
  window: '9',
  prefix: '[0, 2, 7, 6, 10, 13]',
  flag: '[0, 0, 0, 1, 1, 2, 2]',
  palindrome: 'true',
  factorial: '120',
  fib: '8',
  recBinary: '5',
  maze: '[DDRR, DRDR, DRRD, RDDR, RDRD, RRDD]',
  hanoi: '7',
  queens: '[1, 3, 0, 2]',
  sudoku: 'Solved',
  rat: '[0, 3, 4, 7, 8]',
  combo: '[[2,2,3], [7]]',
  word: '[0, 1, 5, 6]',
  listAdd: '[4, 5, 6, 9]',
  listDel: '[4, 9]',
  reverse: '[5, 9, 2, 7, 4]',
  cycleList: 'Cycle',
  middle: '2',
  listMerge: '[1, 2, 3, 4, 7, 9]',
  stack: '[5, 3, 9, 4]',
  balance: 'true',
  greater: '[4, 4, 6, 6, -1]',
  mono: '[-1, -1, 1, 1, 2]',
  queue: '[7, 3, 9, 1]',
  circular: '[8, 3, 5]',
  maxWindow: '[3, 3, 5, 5, 6, 7]',
  tree: '[6, 4, 9, 1, 5, 7, 12]',
  pre: '[6, 4, 1, 5, 9, 7, 12]',
  in: '[1, 4, 5, 6, 7, 9, 12]',
  post: '[1, 5, 4, 7, 12, 9, 6]',
  level: '[6, 4, 9, 1, 5, 7, 12]',
  bstFind: 'Found',
  bstDel: '[7, 4, 1, 5, 9, 12]',
  bstAdd: '[6, 4, 1, 5, 9, 7, 12]',
  heapAdd: '[1, 6, 3, 7, 9, 5]',
  heapDel: '[3, 6, 5, 7, 9]',
  heapify: '[1, 6, 3, 7, 9, 5]',
  trie: '3',
  trieFind: 'Prefix only',
  bfs: '3',
  dfs: '[0, 1, 3, 2, 4, 5]',
  dijkstra: '8',
  bellman: '8',
  floyd: '8',
  prim: '13',
  kruskal: '13',
  topo: '[0, 1, 2, 3, 4, 5]',
  cycle: 'Cycle',
  bipartite: 'Bipartite',
  dsu: '1',
  interval: '2',
  fibDP: '13',
  stairs: '13',
  rob: '12',
  knapsack: '11',
  coin: '2',
  paths: '15',
  subset: 'true',
  lcs: '3',
  lis: '4',
  edit: '3',
  mcm: '4000',
  bits: '4',
  fenwick: '[0, 1, 4, 2, 11, 4]',
  compress: '[3, 0, 3, 2, 1]',
}
for (const [id, want] of Object.entries(outputs))
  it(id + ' returns expected output', () => expect(result(id)).toBe(want))
it('enumerates choices', () => {
  expect(result('subsets', '1 2')).toBe('[[], [1], [1,2], [2]]')
  expect(result('subseq', 'ab')).toBe('[∅, b, a, ab]')
  expect(result('perms', 'xy')).toBe('[xy, yx]')
})
it('preserves snapshots and counters', () => {
  const f = run('bubble', '3 2 1')
  expect(f[0].values).toEqual([3, 2, 1])
  expect(f.at(-1)?.v.swaps).toBe(3)
  expect(f.at(-1)?.v.comparisons).toBe(3)
})
it('checks edge weights, cycles and disconnected graphs', () => {
  const g: Graph = {
    ...example(),
    directed: true,
    n: 3,
    edges: [
      [0, 1, -1],
      [1, 0, -1],
    ],
    target: 2,
  }
  expect(() => run('dijkstra', '', g)).toThrow()
  expect(result('bellman', '', g)).toContain('negative')
  expect(result('topo', '', g)).toContain('cycle')
  g.directed = false
  g.edges = [[0, 1, 1]]
  expect(result('prim', '', g)).toBe('Disconnected')
  expect(result('bfs', '', g)).toBe('Infinity')
  expect(result('cycle', '', g)).toBe('Acyclic')
})
it('validates ranges and limits', () => {
  for (const [id, input] of [
    ['fib', '-1'],
    ['bubble', '1 a'],
    ['binary', '7 1:2'],
    ['factorial', '500'],
    ['window', '1:0'],
    ['combo', '0 1:2'],
    ['sudoku', '1 2'],
    ['walk', '1 '.repeat(100)],
  ])
    expect(() => run(id, input)).toThrow()
  expect(result('kadane', '-3 -1 -2')).toBe('-1')
  expect(result('binary', ':2')).toBe('-1')
  expect(result('binary', '1:1')).toBe('0')
  expect(result('coin', '2:3')).toBe('-1')
})
it('matches all recurrence methods', () => {
  for (const s of [true, false])
    for (let n = 0; n <= 12; n++) expect(new Set(compareFib(n, s).map((row) => row[1])).size).toBe(1)
})
for (const [id, p] of Object.entries(programs))
  it('runs JS reference ' + id, () =>
    expect(
      runInNewContext(p.code[3] + '; JSON.stringify(solve(' + p.input + '))', {}, { timeout: 500 }),
    ).toBe(p.expected),
  )
