import { Trace, seq, check } from './core'
export function trees(c: Trace, id: string, a: number[], k: number, raw: string, arg: string) {
  c.tree = true
  const s = c.step,
    end = c.finish,
    n = a.length,
    out: number[] = []
  function dense(data: number[]) {
    c.values = data
    c.edges = seq(data.length - 1 < 0 ? 0 : data.length - 1).map((i) => [i >> 1, i + 1, 1])
  }
  if (id.startsWith('trie')) {
    const words = raw.split(/\s+/)
    check(
      raw.length <= 20 &&
        words.every((w) => /^[a-z]{1,7}$/.test(w)) &&
        (id === 'trie' || /^[a-z]{1,7}$/.test(arg)),
      'Use lowercase words up to 7 letters each, 20 characters in total.',
    )
    const map = [new Map<string, number>()],
      terminal = new Set<number>()
    c.values = ['•']
    for (const word of words) {
      let u = 0
      for (const ch of word) {
        if (!map[u].has(ch)) {
          map[u].set(ch, map.length)
          c.edges.push([u, map.length, 1])
          map.push(new Map())
          c.values.push(ch)
        }
        u = map[u].get(ch)!
        s(id === 'trie' ? 2 : 1, 'Follow ' + ch, [u], { word })
      }
      terminal.add(u)
      c.values[u] = word.at(-1) + '✓'
      s(id === 'trie' ? 3 : 1, 'Mark word end.', [u])
    }
    if (id === 'trie') return end(terminal.size, 'Stored words')
    let u = 0
    for (const ch of arg) {
      if (!map[u].has(ch)) return end('Missing prefix')
      u = map[u].get(ch)!
      s(2, 'Follow ' + ch, [u])
    }
    return end(terminal.has(u) ? 'Exact match' : 'Prefix only')
  }
  if (id.startsWith('bst')) {
    type N = { v: number; l?: N; r?: N }
    let root: N | undefined
    const ids = new Map<N, number>()
    function draw(node?: N) {
      c.keys = []
      c.edges = []
      c.values = []
      let focus = -1
      function walk(p?: N, parent = -1) {
        if (!p) return
        const i = c.values.length
        if (!ids.has(p)) ids.set(p, ids.size)
        c.keys.push(ids.get(p)!)
        c.values.push(p.v)
        if (p === node) focus = i
        if (parent >= 0) c.edges.push([parent, i, 1])
        walk(p.l, i)
        walk(p.r, i)
      }
      walk(root)
      return focus < 0 ? [] : [focus]
    }
    for (const v of a) {
      let added: N | undefined
      if (!root) root = added = { v }
      else {
        let node: N = root
        while (node.v !== v) {
          if (id === 'bstAdd') s(1, 'Compare against ' + node.v, draw(node), { key: v })
          const dir: 'l' | 'r' = v < node.v ? 'l' : 'r'
          if (!node[dir]) {
            node[dir] = added = { v }
            break
          }
          node = node[dir]!
        }
      }
      s(
        id === 'bstAdd' ? 3 : 1,
        added ? 'Tree after inserting ' + v : 'Ignore duplicate ' + v,
        draw(added),
        { key: v },
        { kind: added ? 'insert' : 'inspect' },
      )
    }
    if (id === 'bstAdd') return end(c.values)
    function remove(p: N | undefined, x: number): N | undefined {
      if (!p) return
      s(1, 'Compare ' + x + ' with ' + p.v, draw(p))
      if (x === p.v) {
        if (!p.l || !p.r) {
          const promoted = p.l ?? p.r
          s(
            4,
            promoted ? 'Promote ' + promoted.v + ' in place of ' + p.v : 'Detach leaf ' + p.v,
            draw(p),
            { key: x },
          )
          return promoted
        }
        let succ = p.r
        while (succ.l) succ = succ.l
        s(3, 'Use successor ' + succ.v, draw(succ))
        p.v = succ.v
        s(3, 'Copy the successor key. The original node keeps its identity.', draw(p), {
          successor: succ.v,
        })
        p.r = remove(p.r, succ.v)
      } else if (x < p.v) p.l = remove(p.l, x)
      else p.r = remove(p.r, x)
      return p
    }
    if (id === 'bstDel') {
      root = remove(root, k)
      s(4, 'Reconnect tree.', draw(root), { root: root?.v ?? '∅' })
      return end(c.values)
    }
    let p = root
    while (p) {
      s(1, 'Compare with ' + p.v, draw(p), { key: k })
      if (p.v === k) return end('Found')
      p = k < p.v ? p.l : p.r
    }
    return end('Absent')
  }
  if (id.startsWith('heap')) {
    if (id === 'heapAdd') {
      const h: number[] = []
      for (const x of a) {
        c.keys.push(h.length)
        h.push(x)
        dense(h)
        let i = h.length - 1
        s(1, 'Add leaf ' + x, [i])
        while (i > 0) {
          const j = (i - 1) >> 1
          s(2, 'Compare parent.', [i, j])
          if (h[i] >= h[j]) break
          ;[h[i], h[j]] = [h[j], h[i]]
          c.swapKeys(i, j)
          s(3, 'Exchange upward.', [i, j])
          i = j
        }
      }
      return end(h)
    }
    dense(a)
    c.keys = seq(n)
    function sift(i: number) {
      while (2 * i + 1 < a.length) {
        let j = i * 2 + 1
        if (a[j + 1] < a[j]) j++
        s(id === 'heapify' ? 2 : 3, 'Check smaller child.', [i, j])
        if (a[i] <= a[j]) return
        ;[a[i], a[j]] = [a[j], a[i]]
        c.swapKeys(i, j)
        s(id === 'heapify' ? 3 : 4, 'Sift down.', [i, j])
        i = j
      }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) sift(i)
    if (id === 'heapDel') {
      const min = a[0],
        last = a.pop()!
      const key = c.keys.pop()!
      if (a.length) {
        a[0] = last
        c.keys[0] = key
      }
      dense(a)
      s(2, 'Remove ' + min, [], { minimum: min })
      sift(0)
    }
    return end(a)
  }
  if (id === 'tree') {
    for (let i = 1; i <= n; i++) {
      dense(a.slice(0, i))
      s(i === 1 ? 1 : 2, 'Attach ' + a[i - 1], [i - 1])
    }
    return end(a)
  }
  dense(a)
  if (id === 'level') {
    const q = [0]
    s(1, 'Enqueue root.', [0], { queue: '0' })
    for (let i = 0; i < q.length; i++) {
      const u = q[i]
      out.push(a[u])
      c.done.push(u)
      s(2, 'Visit ' + a[u], [u], { queue: q.slice(i + 1).join(' ') || '∅', order: out.join(' ') })
      for (const j of [2 * u + 1, 2 * u + 2])
        if (j < n) {
          q.push(j)
          s(3, 'Enqueue child at index ' + j, [u, j], {
            queue: q.slice(i + 1).join(' '),
            order: out.join(' '),
          })
        }
    }
  } else {
    function visit(i: number) {
      if (i >= n) return
      c.calls.push(String(a[i]))
      s(1, 'Enter ' + a[i], [i])
      function record(line: number) {
        out.push(a[i])
        c.done.push(i)
        s(line, 'Record ' + a[i], [i], { order: out.join(' ') })
      }
      if (id === 'pre') record(2)
      visit(i * 2 + 1)
      if (id === 'in') record(3)
      visit(i * 2 + 2)
      if (id === 'post') record(4)
      c.calls.pop()
      s(5, 'Leave ' + a[i], [i])
    }
    visit(0)
  }
  end(out)
}
