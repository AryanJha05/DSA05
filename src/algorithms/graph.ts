import { type Graph, type Edge, Trace, seq, check } from './core'
export function graph(c: Trace, id: string, g: Graph) {
  const { n, source: r, target: t, edges, directed } = g
  const valid = (u: number) => Number.isInteger(u) && u >= 0 && u < n
  check(
    Number.isInteger(n) && n >= 1 && n <= 9 && valid(r) && valid(t) && edges.length <= 36,
    'Use 1–9 nodes and up to 36 edges.',
  )
  const keys = new Set<string>()
  for (const [u, v, w] of edges) {
    const key = directed ? u + ':' + v : [u, v].sort().join(':')
    check(
      valid(u) && valid(v) && u !== v && !keys.has(key),
      'Use distinct edges with different endpoints.',
    )
    keys.add(key)
    check(
      Number.isInteger(w) && Math.abs(w) <= 99 && (id !== 'dijkstra' || w >= 0),
      'Weights must be integers from −99 to 99. Dijkstra needs nonnegative weights.',
    )
  }
  if (['dsu', 'prim', 'kruskal', 'bipartite'].includes(id))
    check(!directed, 'Switch to undirected edges.')
  if (id === 'topo') check(directed, 'Switch to directed edges.')
  const arcs: Edge[] = directed
    ? edges
    : edges.flatMap(
        ([u, v, w]) =>
          [
            [u, v, w],
            [v, u, w],
          ] as Edge[],
      )
  const nodes = seq(n),
    adj = nodes.map(() => [] as Edge[])
  for (const e of arcs) adj[e[0]].push(e)
  c.edges = edges
  c.values = nodes
  c.v = {
    vertices: n,
    edges: edges.length,
    ...(['bfs', 'dijkstra', 'floyd', 'bellman'].includes(id) ? { source: r, target: t } : {}),
  }
  const s = c.step,
    end = c.finish,
    visited = c.done,
    seen = new Set<number>()
  function visit(u: number) {
    visited.push(u)
    seen.add(u)
  }
  const q: number[] = [],
    dest = 'Distance to ' + t
  const parents = nodes.map(() => -1)
  if (['bfs', 'dfs', 'dijkstra', 'bellman'].includes(id)) c.parents = parents
  function destination(cost: number) {
    const path: number[] = []
    for (let i = t; i >= 0 && path.length < n; i = parents[i]) path.unshift(i)
    if (path[0] === r) {
      c.v.path = path.join(' → ')
      c.selected = path.slice(1).map((v, i) => arcs.find(([a, b]) => a === path[i] && b === v)!)
    }
    end(cost, dest)
  }
  const dist = nodes.map((v) => (v === r ? 0 : Infinity))
  if (id === 'bfs' || id === 'bipartite' || id === 'topo') {
    const color = nodes.map(() => -1),
      degree = nodes.map(() => 0),
      bip = id === 'bipartite',
      top = id === 'topo'
    arcs.forEach(([, v]) => degree[v]++)
    c.grid = [top ? degree : bip ? color : dist]
    if (top) q.push(...nodes.filter((u) => !degree[u]))
    for (const root of bip ? nodes : [r]) {
      if (!top) {
        if (color[root] !== -1) continue
        color[root] = 0
        q.push(root)
      }
      s(1, 'Initialize frontier.', q, { queue: q.join(' ') || '∅' })
      let head = 0
      while (head < q.length) {
        const u = q[head++]
        visit(u)
        s(2, 'Process vertex ' + u, [u], { queue: q.slice(head).join(' ') || '∅' })
        for (const [, v] of adj[u]) {
          if (top) {
            degree[v]--
            if (degree[v] === 0) q.push(v)
          } else if (color[v] === -1) {
            color[v] = 1 - color[u]
            parents[v] = u
            dist[v] = dist[u] + 1
            q.push(v)
          } else if (bip && color[v] === color[u]) {
            s(4, 'Adjacent vertices share a color.', [u, v])
            return end('Not bipartite')
          } else continue
          s(
            3,
            'Update neighbor ' + v,
            [u, v],
            { queue: q.slice(head).join(' ') || '∅' },
            { edge: [u, v] },
          )
        }
      }
      q.length = 0
    }
    if (top) {
      s(
        4,
        visited.length < n
          ? 'Vertices remain with positive indegree. The graph contains a directed cycle.'
          : 'Every vertex was processed.',
        [],
        { order: visited.join(' → ') },
      )
      return end(visited.length < n ? 'Directed cycle' : visited)
    }
    if (bip) return end('Bipartite')
    c.v = { order: visited.join(' → ') }
    return destination(dist[t])
  }
  if (id === 'dfs' || id === 'cycle') {
    const path = new Set<number>(),
      detect = id === 'cycle'
    function dfs(u: number, p = -1): boolean {
      parents[u] = p
      visit(u)
      path.add(u)
      c.calls.push(String(u))
      s(1, 'Enter ' + u, [u])
      for (const [, v] of adj[u]) {
        if (!directed && p === v) continue
        s(2, 'Inspect edge ' + u + ' → ' + v, [u, v], {}, { edge: [u, v] })
        if (detect && path.has(v)) {
          s(3, 'Edge returns to an active ancestor.', [u, v])
          return true
        }
        if (!seen.has(v) && dfs(v, u)) return true
      }
      path.delete(u)
      c.calls.pop()
      s(detect ? 4 : 3, 'Leave ' + u, [u])
      return false
    }
    for (const root of detect ? nodes : [r]) if (!seen.has(root) && dfs(root)) return end('Cycle')
    return end(detect ? 'Acyclic' : visited)
  }
  if (id === 'floyd') {
    const d = nodes.map((i) => nodes.map((j) => (i === j ? 0 : Infinity)))
    arcs.forEach(([u, v, w]) => (d[u][v] = w))
    c.grid = d
    s(1, 'Set direct costs.')
    for (const k of nodes) {
      s(2, 'Allow routes via ' + k, [k], { via: k })
      for (const i of nodes)
        for (const j of nodes) {
          const via = d[i][k] + d[k][j]
          if (d[i][j] > via) {
            s(
              3,
              'Read the two costs through ' + k,
              [i, k, j],
              { via: k, prior: d[i][j], candidate: via },
              {
                kind: 'read',
                dependencies: [
                  [i, k],
                  [k, j],
                ],
              },
            )
            d[i][j] = via
            s(
              3,
              'Improve ' + i + ' → ' + j,
              [i, k, j],
              { via: k, cost: via, row: i, col: j },
              {
                dependencies: [
                  [i, k],
                  [k, j],
                ],
              },
            )
          }
        }
      if (nodes.some((i) => d[i][i] < 0)) return end('Negative cycle')
    }
    return end(d[r][t], dest)
  }
  if (id === 'dijkstra' || id === 'bellman') {
    c.grid = [dist]
    s(1, 'Start from ' + r, [r])
    function relax([u, v, w]: Edge) {
      if (dist[u] + w >= dist[v]) return false
      const prior = dist[v]
      parents[v] = u
      dist[v] = dist[u] + w
      s(3, 'Improve distance to ' + v, [u, v], { cost: dist[v], prior, weight: w }, { edge: [u, v] })
      return true
    }
    if (id === 'dijkstra')
      for (let k = 0; k < n; k++) {
        const u = nodes
          .filter((v) => !seen.has(v) && Number.isFinite(dist[v]))
          .reduce((i, v) => (i < 0 || dist[v] < dist[i] ? v : i), -1)
        if (u < 0) break
        visit(u)
        s(2, 'Settle ' + u, [u], { distance: dist[u] })
        adj[u].forEach(relax)
      }
    else {
      for (let pass = 1; pass < n; pass++) {
        let changed = false
        c.v.pass = pass
        s(2, 'Relax all edges.', [], { pass })
        for (const e of arcs) if (relax(e)) changed = true
        if (!changed) break
      }
      const conflict = arcs.find(([u, v, w]) => dist[u] + w < dist[v])
      if (conflict) {
        const [u, v] = conflict
        s(
          4,
          'A reachable edge still improves after n − 1 passes. Repeating the cycle can reduce cost without limit.',
          [u, v],
          {},
          { edge: [u, v] },
        )
        return end('Reachable negative cycle')
      }
    }
    return destination(dist[t])
  }
  let total = 0
  if (id === 'prim') {
    visit(r)
    s(1, 'Start the tree.', [r])
    while (seen.size < n) {
      let best: Edge | undefined
      for (const e of arcs) if (seen.has(e[0]) && !seen.has(e[1]) && (!best || best[2] > e[2])) best = e
      if (!best) return end('Disconnected')
      const [u, v, w] = best
      s(2, 'Choose lightest crossing edge.', [u, v], { weight: w }, { edge: [u, v] })
      visit(v)
      c.selected.push(best)
      total += w
      s(3, 'Extend tree.', [u, v], { total }, { edge: [u, v] })
    }
    return end(total, 'Tree cost')
  }
  const parent = seq(n),
    size = nodes.map(() => 1)
  c.grid = [parent, size]
  function root(x: number): number {
    return parent[x] === x ? x : (parent[x] = root(parent[x]))
  }
  const mst = id === 'kruskal'
  s(1, mst ? 'Order edges by weight.' : 'Initialize parent and size rows.')
  for (const e of mst ? [...edges].sort((a, b) => a[2] - b[2]) : edges) {
    const [u, v, w] = e
    let a = root(u),
      b = root(v)
    s(2, 'Find representatives.', [u, v], { a, b }, { edge: [u, v] })
    if (a === b) {
      s(
        4,
        'Already connected.',
        [u, v],
        { total, components: n - c.selected.length },
        { kind: 'reject', edge: [u, v] },
      )
      continue
    }
    if (size[a] < size[b]) [a, b] = [b, a]
    parent[b] = a
    size[a] += size[b]
    total += w
    c.selected.push(e)
    s(
      3,
      'Attach ' + b + ' under ' + a,
      [a, b],
      { total, components: n - c.selected.length },
      { edge: [u, v] },
    )
  }
  if (mst) return end(total, c.selected.length === n - 1 ? 'Tree cost' : 'Forest cost')
  return end(n - c.selected.length, 'Components')
}
