import { operation, type Links, type Detail, type Operation } from './events'
export type Cell = number | string
export type Edge = [number, number, number]
export interface Graph {
  n: number
  edges: Edge[]
  directed: boolean
  source: number
  target: number
}
export type Vars = Record<string, Cell>
export type Frame = {
  event: Operation
  keys: number[]
  links?: Links
  parents?: number[]
  auxiliary?: Cell[][]
  line: number
  text: string
  values: Cell[]
  active: number[]
  done: number[]
  v: Vars
  grid: Cell[][]
  edges: Edge[]
  tree: boolean
  calls: string[]
  selected: Edge[]
}
export function check(condition: unknown, msg = 'Check the number and range of values.') {
  if (!condition) throw Error(msg)
}
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
export function numbers(s: string, max = 16) {
  if (!s.trim()) return []
  const a = s.trim().split(/[,\s]+/)
  check(
    a.length <= max && a.every((x) => /^-?\d{1,4}$/.test(x) && Math.abs(+x) <= 999),
    'Use up to ' + max + ' integers from −999 to 999.',
  )
  return a.map(Number)
}
export class Trace {
  constructor(readonly id = '') {}
  frames: Frame[] = []
  keys: number[] = []
  links?: Links
  parents?: number[]
  auxiliary?: Cell[][]
  swapKeys(i: number, j: number) {
    if (!this.keys.length) this.keys = seq(this.values.length)
    ;[this.keys[i], this.keys[j]] = [this.keys[j], this.keys[i]]
  }
  values: Cell[] = []
  done: number[] = []
  v: Vars = {}
  grid: Cell[][] = []
  edges: Edge[] = []
  tree = false
  calls: string[] = []
  selected: Edge[] = []
  step = (line: number, text: string, active: number[] = [], vars: Vars = {}, detail: Detail = {}) => {
    check(this.frames.length < 1600, 'This example exceeds 1,600 steps. Try a smaller input.')
    const { values, done, grid, edges, tree, calls, selected, v } = this
    this.frames.push(
      structuredClone({
        event: operation(
          this.id,
          line,
          this.frames.length,
          calls.length,
          this.frames.at(-1)?.event,
          detail,
        ),
        keys: this.keys.length ? this.keys : seq(values.length),
        links: this.links,
        parents: this.parents,
        auxiliary: this.auxiliary,
        line,
        text,
        values,
        active,
        done,
        v: { ...v, ...vars },
        grid,
        edges,
        tree,
        calls,
        selected,
      }),
    )
  }
  finish = (result: Cell | Cell[], label = 'Result') => {
    const out = Array.isArray(result) ? '[' + result.join(', ') + ']' : String(result)
    if (
      ![
        'interval',
        'bfs',
        'dfs',
        'cycle',
        'bellman',
        'dijkstra',
        'topo',
        'prim',
        'bipartite',
        'floyd',
        'kruskal',
        'dsu',
        'bstFind',
        'trieFind',
      ].includes(this.id)
    )
      this.done = seq(this.values.length)
    this.step(0, label + ' · ' + out, [], { result: out })
  }
}
export function example(directed = false): Graph {
  return {
    n: 6,
    edges: [
      [0, 1, 3],
      [0, 2, 1],
      [1, 3, 4],
      [2, 3, 2],
      [2, 4, 6],
      [3, 5, 5],
      [4, 5, 2],
    ],
    directed,
    source: 0,
    target: 5,
  }
}
