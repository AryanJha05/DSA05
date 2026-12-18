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
  frames: Frame[] = []
  values: Cell[] = []
  done: number[] = []
  v: Vars = {}
  grid: Cell[][] = []
  edges: Edge[] = []
  tree = false
  calls: string[] = []
  selected: Edge[] = []
  step = (line: number, text: string, active: number[] = [], vars: Vars = {}) => {
    check(this.frames.length < 1600, 'This example exceeds 1,600 steps. Try a smaller input.')
    const { values, done, grid, edges, tree, calls, selected, v } = this
    this.frames.push(
      structuredClone({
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
