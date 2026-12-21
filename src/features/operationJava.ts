import type { Frame } from '../algorithms/core'
// Short expressions for the active pseudocode operation. The full examples stay lazy.
const relax = 'dist[v] = dist[u] + w; parent[v] = u;'
const init = 'dist[source] = 0;'
const next = 'int u = queue.remove();'
const mark = 'order.add(node.key);'
const pop = 'return;'
const compare = 'int cmp = Integer.compare(key, node.key);'
const join = 'parent[b] = a; size[a] += size[b];'
const roots = 'int a = find(u), b = find(v);'
const swap = 'swap(heap, i, j);'
const child = 'int j = smallerChild(i);'
const operations: Record<string, string[]> = {
  bfs: ['queue.add(source);', next, 'parent[v] = u; queue.add(v);'],
  dfs: ['seen[u] = true;', 'if (!seen[v]) dfs(v, u);', pop],
  cycle: [
    'active[u] = true;',
    'for (int v : adj[u])',
    'if (active[v]) return true;',
    'active[u] = false;',
  ],
  topo: [
    'if (degree[u] == 0) queue.add(u);',
    next,
    'if (--degree[v] == 0) queue.add(v);',
    'boolean cycle = order.size() < n;',
  ],
  bipartite: [
    'color[root] = 0;',
    next,
    'color[v] = 1 - color[u];',
    'if (color[u] == color[v]) return false;',
  ],
  dijkstra: [init, 'settled[u] = true;', relax],
  bellman: [init, 'for (Edge e : edges)', relax, 'if (dist[u] + w < dist[v]) return false;'],
  floyd: ['d[u][v] = w;', 'for (int k = 0; k < n; k++)', 'd[i][j] = d[i][k] + d[k][j];'],
  prim: ['seen[source] = true;', 'Edge best = lightestCrossing(seen);', 'seen[v] = true; total += w;'],
  kruskal: ['edges.sort(byWeight);', roots, join, 'if (a == b) continue;'],
  dsu: ['parent[u] = u;', roots, join, 'if (a == b) continue;'],
  tree: ['root = new Node(a[0]);', 'int parent = (i - 1) / 2;'],
  pre: ['pre(node);', mark, '', '', 'return;'],
  in: ['inorder(node);', '', mark, '', pop],
  post: ['post(node);', '', '', mark, pop],
  level: ['queue.add(0);', next, 'queue.add(j);'],
  bstAdd: [compare, '', 'new Node(key);'],
  bstFind: [compare],
  bstDel: [
    compare,
    '',
    'Node next = minimum(node.right);',
    'return node.left != null ? node.left : node.right;',
  ],
  heapAdd: ['heap.add(x);', 'int j = (i - 1) / 2;', swap],
  heapDel: ['', 'int min = extractMin();', child, swap],
  heapify: ['', child, swap],
  trie: ['root = new Node();', 'node = node.child.get(ch);', 'node.terminal = true;'],
  trieFind: ['insert(word);', 'node = node.child.get(ch);', 'return node.terminal;'],
}
export function operationJava(f: Frame) {
  const id = f.event.algorithm
  if (!f.line) return
  if (id === 'floyd' && f.event.kind === 'read') return 'double via = d[i][k] + d[k][j];'
  if (id.startsWith('bst')) {
    if (f.event.kind === 'insert') return 'root = insert(root, key);'
    if (f.text.startsWith('Ignore')) return 'if (key == node.key) return node;'
    if (f.v.successor !== undefined) return 'node.key = next.key;'
    if (f.text.startsWith('Reconnect')) return 'root = remove(root, key);'
  }
  return operations[id]?.[f.line - 1]
}
