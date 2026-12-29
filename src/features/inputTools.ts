import type { Graph } from '../algorithms/core'

// Dense vertex numbers are part of the Graph contract. Remap surviving endpoints together.
export function withoutVertex(g: Graph, remove: number): Graph {
  if (g.n <= 1 || remove < 0 || remove >= g.n) return g
  const remap = (i: number) => (i === remove ? Math.min(remove, g.n - 2) : i > remove ? i - 1 : i)
  return {
    ...g,
    n: g.n - 1,
    source: remap(g.source),
    target: remap(g.target),
    edges: g.edges
      .filter(([a, b]) => a !== remove && b !== remove)
      .map(([a, b, w]) => [remap(a), remap(b), w]),
  }
}

export function resizeMatrix(cells: string[], width: number, rows: number, cols: number) {
  if (![width, rows, cols].every((n) => Number.isInteger(n) && n >= 1 && n <= 4))
    throw Error('Choose 1–4 rows and columns.')
  return Array.from({ length: rows * cols }, (_, i) =>
    i % cols < width ? (cells[Math.floor(i / cols) * width + (i % cols)] ?? '0') : '0',
  )
}

export function reorder<T>(items: T[], index: number, to: number) {
  const next = items.slice()
  if (index >= 0 && index < items.length && to >= 0 && to < items.length)
    next.splice(to, 0, ...next.splice(index, 1))
  return next
}
