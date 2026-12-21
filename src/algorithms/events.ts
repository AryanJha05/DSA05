// One-based teaching line mappings. Explicit producer details take precedence
// when a line emits more than one kind of operation. No prose parsing.
export type Point = [number, number]
export type Kind =
  | 'inspect'
  | 'compare'
  | 'swap'
  | 'read'
  | 'write'
  | 'insert'
  | 'delete'
  | 'move'
  | 'pointer'
  | 'range'
  | 'visit'
  | 'traverse'
  | 'relax'
  | 'call'
  | 'return'
  | 'push'
  | 'pop'
  | 'enqueue'
  | 'dequeue'
  | 'allocate'
  | 'release'
  | 'compute'
  | 'backtrack'
  | 'complete'
  | 'reject'
  | 'emit'
  | 'lock'
export type Detail = { kind?: Kind; edge?: Point; dependencies?: Point[] }
export type Operation = Detail & {
  version: 1
  algorithm: string
  ordinal: number
  kind: Kind
  totals: Partial<Record<Kind, number>>
  maxDepth: number
}
export interface Links {
  nodes: { id: number; value: number; next: number | null }[]
  pointers: Record<string, number | null>
}
const mapping: Record<string, Kind[]> = {
  bubble: ['range', 'write', 'range', 'compare', 'swap', 'write', 'lock'],
  selection: ['range', 'compare', 'lock'],
  insertion: ['range', 'compare', 'swap'],
  quick: ['range', 'compare', 'swap', 'lock'],
  merge: ['range', 'compare', 'push', 'write'],
  heap: ['compare', 'compare', 'swap', 'swap'],
  count: ['read', 'write'],
  radix: ['enqueue', 'write'],
  gcd: ['compute', 'write'],
  walk: ['allocate', 'read'],
  prefix: ['allocate', 'write'],
  insert: ['allocate', 'move', 'insert'],
  delete: ['inspect', 'move', 'delete'],
  rotate: ['swap', 'swap', 'swap'],
  twoSum: ['read', 'return', 'write'],
  kadane: ['compute', 'write'],
  linear: ['compare', 'return'],
  binary: ['range', 'compare', 'return', 'range', 'range', 'return'],
  recBinary: ['compare', 'inspect', 'range', 'return'],
  pair: ['compare', 'range'],
  window: ['insert', 'delete', 'compare'],
  flag: ['read', 'swap', 'pointer', 'swap'],
  palindrome: ['pointer', 'compare'],
  factorial: ['call', 'return', 'return'],
  fib: ['call', 'return', 'return'],
  hanoi: ['call', 'move', 'inspect', 'return'],
  subseq: ['call', 'range', 'insert', 'emit'],
  perms: ['call', 'insert', 'emit', 'backtrack'],
  subsets: ['call', 'emit', 'insert', 'backtrack'],
  combo: ['call', 'emit', 'reject', 'insert', 'backtrack'],
  maze: ['call', 'move', 'emit', 'backtrack'],
  listAdd: ['traverse', 'allocate', 'insert'],
  listDel: ['traverse', 'inspect', 'delete'],
  reverse: ['read', 'pointer', 'move'],
  middle: ['pointer', 'pointer'],
  cycleList: ['pointer', 'pointer'],
  listMerge: ['compare', 'pointer'],
  stack: ['push', 'pop'],
  balance: ['push', 'compare', 'pop'],
  queue: ['enqueue', 'dequeue'],
  circular: ['inspect', 'dequeue', 'enqueue'],
  mono: ['pop', 'read', 'push'],
  greater: ['read', 'pop', 'push'],
  maxWindow: ['dequeue', 'pop', 'enqueue', 'read'],
  tree: ['insert', 'insert'],
  level: ['enqueue', 'visit'],
  bstAdd: ['compare', 'move', 'insert'],
  bstDel: ['compare', 'delete', 'read', 'pointer'],
  bstFind: ['compare'],
  heapAdd: ['insert', 'compare', 'swap'],
  heapDel: ['read', 'delete', 'compare', 'swap'],
  heapify: ['read', 'compare', 'swap'],
  trie: ['allocate', 'traverse', 'write'],
  trieFind: ['insert', 'traverse'],
  dfs: ['visit', 'traverse', 'return'],
  cycle: ['visit', 'traverse', 'reject', 'return'],
  dijkstra: ['allocate', 'visit', 'relax'],
  bellman: ['allocate', 'range', 'relax'],
  floyd: ['allocate', 'range', 'compute'],
  prim: ['visit', 'compare', 'insert'],
  kruskal: ['range', 'read', 'pointer', 'reject'],
  dsu: ['allocate', 'read', 'pointer', 'reject'],
  interval: ['range', 'insert', 'reject'],
  bits: ['read', 'write'],
  fenwick: ['read', 'write'],
  compress: ['range', 'write'],
}
for (const id of ['pre', 'in', 'post']) mapping[id] = ['call', 'visit', 'visit', 'visit', 'return']
for (const id of ['bfs', 'bipartite', 'topo']) mapping[id] = ['enqueue', 'visit', 'traverse', 'reject']
for (const id of ['queens', 'sudoku', 'word', 'rat'])
  mapping[id] = ['call', 'read', 'reject', 'write', 'backtrack']
export function operation(
  id: string,
  line: number,
  ordinal: number,
  depth: number,
  prior?: Operation,
  detail: Detail = {},
): Operation {
  const kind = line === 0 ? 'complete' : (detail.kind ?? mapping[id]?.[line - 1] ?? 'inspect')
  return {
    ...detail,
    version: 1,
    algorithm: id,
    ordinal,
    kind,
    totals: { ...prior?.totals, [kind]: (prior?.totals[kind] ?? 0) + 1 },
    maxDepth: Math.max(depth, prior?.maxDepth ?? 0),
  }
}
