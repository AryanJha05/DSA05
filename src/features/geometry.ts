import type { Frame, Graph, Edge } from '../algorithms/core'
export type Point = { x: number; y: number }
export type Layout = 'Layers' | 'Circle' | 'Directed' | 'Branches'
export function graphPoints(g: Graph, layout: Layout): Point[] {
  const nodes = Array.from({ length: g.n }, (_, i) => i)
  if (layout === 'Circle') {
    const r = g.n === 1 ? 0 : Math.max(112, g.n * 17)
    return nodes.map((i) => ({
      x: r * Math.cos((i * 2 * Math.PI) / g.n - Math.PI / 2),
      y: r * Math.sin((i * 2 * Math.PI) / g.n - Math.PI / 2),
    }))
  }
  const levels = nodes.map(() => -1)
  const rows: number[][] = []
  const depth = (id: number, level: number) => {
    levels[id] = level
    ;(rows[level] ??= []).push(id)
  }
  const neighbors = (i: number) =>
    g.edges.flatMap(([a, b]) => (a === i ? [b] : !g.directed && b === i ? [a] : []))
  // Kahn ranks place every forward DAG arc in a later column. Cycle leftovers
  // fall back to a bounded traversal of their own component.
  if (layout === 'Directed' && g.directed) {
    const pending = nodes.map((i) => g.edges.filter((e) => e[1] === i).length)
    let layer = nodes.filter((i) => !pending[i])
    while (layer.length) {
      const rank = rows.length,
        next: number[] = []
      for (const u of layer) {
        depth(u, rank)
        for (const v of neighbors(u)) if (!--pending[v]) next.push(v)
      }
      layer = next
    }
  }
  for (const root of [g.source, ...nodes]) {
    if (levels[root] >= 0) continue
    depth(root, rows.length)
    const q = [root]
    for (const u of q)
      for (const v of neighbors(u))
        if (levels[v] < 0) {
          depth(v, levels[u] + 1)
          q.push(v)
        }
  }
  return nodes.map((i) => {
    const row = rows[levels[i]],
      offset = (row.indexOf(i) - (row.length - 1) / 2) * 126
    return layout === 'Branches' ? { x: offset, y: levels[i] * 106 } : { x: levels[i] * 134, y: offset }
  })
}
// Compose subtrees from their contours. A missing sibling still occupies a side.
export function treePoints(f: Pick<Frame, 'values' | 'edges'>, bst: boolean) {
  const points: Point[] = [],
    children = f.values.map(() => [] as number[])
  for (const [u, v] of f.edges) children[u].push(v)
  function place(u: number, d: number): number[] {
    const sub = children[u].map((v) => place(v, d + 1))
    const groups: number[][] = []
    let right = -Infinity
    for (const ids of sub) {
      const dx = Number.isFinite(right) ? right + 86 - Math.min(...ids.map((i) => points[i].x)) : 0
      for (const i of ids) points[i].x += dx
      right = Math.max(...ids.map((i) => points[i].x))
      groups.push(ids)
    }
    const kids = children[u],
      first = kids[0],
      last = kids.at(-1)
    let x = last === undefined ? 0 : (points[first].x + points[last].x) / 2
    if (kids.length === 1 && (bst || typeof f.values[u] === 'number')) {
      const left = bst ? Number(f.values[first]) < Number(f.values[u]) : first === 2 * u + 1
      x += left ? 46 : -46
    }
    points[u] = { x, y: d * 94 }
    return [u, ...groups.flat()]
  }
  if (f.values.length) place(0, 0)
  return points
}
export const distance = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y)
export function bounds(points: Point[]) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const minX = Math.min(...xs),
    minY = Math.min(...ys)
  const width = Math.max(...xs) - minX,
    height = Math.max(...ys) - minY
  return {
    x: minX + width / 2,
    y: minY + height / 2,
    w: Math.max(340, width + 118),
    h: Math.max(218, height + 132),
  }
}
// Pick a small quadratic bend and a label slot using node and previous label clearance.
export function links(points: Point[], edges: Edge[], directed: boolean, tree: boolean) {
  const labels: Point[] = []
  return edges.map(([a, b]) => {
    const p = points[a],
      q = points[b],
      len = distance(p, q) || 1
    const nx = (p.y - q.y) / len,
      ny = (q.x - p.x) / len
    const reverse = directed && edges.some(([u, v]) => a === v && b === u)
    const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
    let best = Infinity,
      control = mid,
      label = mid
    for (const bend of tree ? [0] : reverse ? [52, 94, 140] : [0, 58, -58, 110, -110, 160, -160]) {
      const c = { x: mid.x + nx * bend, y: mid.y + ny * bend }
      const at = (t: number) => ({
        x: p.x * (1 - t) ** 2 + 2 * (1 - t) * t * c.x + q.x * t * t,
        y: p.y * (1 - t) ** 2 + 2 * (1 - t) * t * c.y + q.y * t * t,
      })
      let risk = Math.abs(bend) * 0.1
      for (let j = 1; j < 15; j++) {
        const here = at(j / 15)
        for (let i = 0; i < points.length; i++)
          if (i !== a && i !== b) risk += Math.max(0, 44 - distance(here, points[i])) * 3
      }
      for (const t of [0.5, 0.37, 0.63, 0.25, 0.75]) {
        const pt = at(t)
        const score =
          risk +
          Math.abs(t - 0.5) * 22 +
          [...points, ...labels].reduce((s, n) => s + Math.max(0, 54 - distance(n, pt)) * 6, 0)
        if (score < best) {
          best = score
          control = c
          label = pt
        }
      }
      if (best === 0) break
    }
    labels.push(label)
    const trim = (r: Point, n: number) => {
      const k = n / (distance(r, control) || 1)
      return r.x + (control.x - r.x) * k + ' ' + (r.y + (control.y - r.y) * k)
    }
    const curve = ' Q' + control.x + ' ' + control.y + ' '
    return {
      label,
      path: 'M' + trim(p, 24) + curve + trim(q, directed ? 32 : 24),
      reverse: 'M' + trim(q, 24) + curve + trim(p, 32),
    }
  })
}
