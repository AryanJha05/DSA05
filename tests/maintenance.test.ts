import { expect, it } from 'vitest'
import { run } from '../src/algorithms'
import { inUnit, find } from '../src/data/catalog'
import type { Graph } from '../src/algorithms/core'

const result = (id: string, input: string) => run(id, input).at(-1)!.v.result
it('restores parent bounds, midpoint and target while recursive search returns', () => {
  for (const key of [7, 1, 8, 0]) {
    const frames = run('recBinary', '1 2 3 4 5 6 7:' + key)
    const returns = frames.filter((f) => f.line === 4)
    expect(returns.length).toBeGreaterThan(1)
    for (const f of returns) {
      const caller = f.calls.at(-1)
      expect(caller).toBe('search(' + f.v.lo + ',' + f.v.hi + ')')
      expect(f.v.mid).toBe(Math.floor((Number(f.v.lo) + Number(f.v.hi)) / 2))
      expect(f.v.target).toBe(key)
      expect(f.v.return).toBe([1, 2, 3, 4, 5, 6, 7].indexOf(key))
    }
  }
})
it('orders each ternary vector up to length four, including negative duplicate keys', () => {
  for (let n = 0; n <= 4; n++)
    for (let seed = 0; seed < 3 ** n; seed++) {
      const a = Array.from({ length: n }, (_, i) => (Math.floor(seed / 3 ** i) % 3) - 1)
      for (const d of inUnit(5))
        expect(run(d.id, a.join(' ')).at(-1)?.values, d.id).toEqual([...a].sort((x, y) => x - y))
    }
})
it('checks sorted and recursive searches against membership instead of assuming a duplicate position', () => {
  for (const a of [[], [0], [-9, -3, 0, 0, 1, 5, 9]]) {
    for (const key of [-9, -8, 0, 3, 5, 9, 10]) {
      for (const id of ['linear', 'binary', 'recBinary']) {
        const index = Number(result(id, a.join(' ') + ':' + key))
        if (a.includes(key)) expect(a[index]).toBe(key)
        else expect(index).toBe(-1)
      }
    }
  }
  expect(() => run('binary', '2 1:2')).toThrow(/sorted/)
  expect(() => run('walk', Array(17).fill(1).join(' '))).toThrow()
})
it('distinguishes unweighted BFS and weighted shortest paths on the same graph', () => {
  const g: Graph = {
    n: 5,
    source: 0,
    target: 3,
    directed: true,
    edges: [
      [0, 3, 9],
      [0, 1, 1],
      [1, 2, 0],
      [2, 3, 2],
    ],
  }
  for (const id of ['bfs', 'dfs', 'dijkstra']) expect(run(id, '', g).at(-1)?.done).not.toContain(4)
  expect(run('bfs', '', g).at(-1)?.v.result).toBe('1')
  for (const id of ['dijkstra', 'bellman', 'floyd']) expect(run(id, '', g).at(-1)?.v.result).toBe('3')
  expect(find('dijkstra').time).toBe('O(V² + E)')
})
it('retains queue order, stack order, reference IDs and binary-tree traversal', () => {
  const a = '3 3 -2'
  expect(result('queue', a)).toBe('[3, 3, -2]')
  expect(result('stack', a)).toBe('[-2, 3, 3]')
  expect(
    run('reverse', a)
      .at(-1)
      ?.links?.nodes.map((n) => n.next),
  ).toEqual([null, 0, 1])
  expect(result('in', '2 1 3')).toEqual('[1, 2, 3]')
  expect(run('bstDel', '2 1 3:2').at(-1)?.values).toEqual([3, 1])
  expect(result('trieFind', 'cat car:ca')).toBe('Prefix only')
})
it('cross-checks Fibonacci implementations, backtracking, and DP table values', () => {
  const expected = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
  for (const [n, v] of expected.entries())
    for (const id of ['fib', 'fibDP']) expect(result(id, String(n))).toBe(String(v))
  expect(result('queens', '3')).toBe('No solution')
  const f = run('knapsack', '2 3 4:4 5 7:6').at(-1)!
  expect(f.grid[3][6]).toBe(11)
  expect(f.grid[2][6]).toBe(9)
  expect(find('lcs').space).toBe('O(mn)')
  expect(find('reverse').space).toBe('O(1)')
})
