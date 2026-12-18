import { Trace, seq, check } from './core'
export function structures(c: Trace, id: string, a: number[], b: number[], raw: string) {
  const s = c.step,
    end = c.finish,
    n = a.length,
    [k, y] = b,
    out: number[] = []
  c.values = a
  if (id === 'palindrome' || id === 'balance') {
    check(
      id === 'balance' ? /^[(){}[\]]{1,20}$/.test(raw) : /^[a-z0-9]{1,20}$/i.test(raw),
      'Use 1–20 brackets or alphanumeric characters for a palindrome.',
    )
    c.values = [...raw]
    if (id === 'palindrome') {
      for (let l = 0, r = raw.length - 1; l < r; l++, r--) {
        s(2, 'Compare mirrored characters.', [l, r], { left: l, right: r })
        if (raw[l] !== raw[r]) return end('false')
      }
      return end('true')
    }
    const st: string[] = []
    c.grid = [st]
    for (const [i, x] of [...raw].entries()) {
      if ('([{'.includes(x)) {
        st.push(x)
        s(1, 'Push ' + x, [i])
      } else {
        s(2, 'Match ' + x, [i])
        if (st.pop() !== '([{'[')]}'.indexOf(x)]) return end('false')
        s(3, 'Pop matched opener.', [i])
      }
    }
    return end(String(st.length === 0))
  }
  if (['stack', 'queue', 'circular', 'mono', 'greater', 'maxWindow'].includes(id)) {
    const q: number[] = []
    c.grid = [q]
    if (id === 'queue' || id === 'stack') {
      a.forEach((x, i) => {
        q.push(x)
        s(1, 'Add ' + x, [i], { size: q.length })
      })
      let head = 0
      while (head < q.length) {
        const x = id === 'stack' ? q.pop()! : q[head++]
        out.push(x)
        c.grid = [q.slice(head)]
        s(2, 'Remove ' + x, [], { output: out.join(' ') })
      }
      return end(out)
    }
    if (id === 'circular' || id === 'maxWindow')
      check(k > 0 && k <= n, 'Choose a size between 1 and the input length.')
    if (id === 'circular') {
      let head = 0,
        tail = 0,
        size = 0
      const ring: (number | string)[] = Array(k).fill('·')
      c.grid = [ring]
      a.forEach((x, i) => {
        if (size === k) {
          ring[head] = '·'
          head = (head + 1) % k
          size--
          s(2, 'Free the oldest slot.', [i], { head, tail, size })
        }
        ring[tail] = x
        tail = (tail + 1) % k
        size++
        s(3, 'Add ' + x, [i], { head, tail, size })
      })
      return end(seq(size).map((i) => ring[(head + i) % k]))
    }
    const win = id === 'maxWindow',
      next = id === 'greater'
    let front = 0
    if (!win) out.push(...a.map(() => -1))
    a.forEach((x, i) => {
      if (win && front < q.length && q[front] <= i - k) {
        front++
        c.grid = [q.slice(front)]
        s(1, 'Expire old front.', [i])
      }
      while (
        q.length > front &&
        (next ? a[q.at(-1)!] < x : win ? a[q.at(-1)!] <= x : a[q.at(-1)!] >= x)
      ) {
        const j = q.pop()!
        if (next) out[j] = x
        c.grid = [q.slice(front)]
        s(win || next ? 2 : 1, 'Pop index ' + j, [i, j], { output: out.join(' ') })
      }
      if (id === 'mono' && q.length) out[i] = a[q.at(-1)!]
      q.push(i)
      c.grid = [q.slice(front)]
      s(3, 'Push index ' + i, [i], { indices: q.slice(front).join(' '), output: out.join(' ') })
      if (win && i >= k - 1) {
        out.push(a[q[front]])
        s(4, 'Read maximum ' + a[q[front]], [q[front]], { output: out.join(' ') })
      }
    })
    return end(out)
  }
  type Node = { val: number; next: Node | null }
  const nodes: Node[] = a.map((val) => ({ val, next: null }))
  nodes.slice(1).forEach((x, i) => (nodes[i].next = x))
  function read(node: Node | null) {
    const arr: number[] = []
    while (node && arr.length <= 32) {
      arr.push(node.val)
      node = node.next
    }
    return arr
  }
  const head: Node = { val: 0, next: nodes[0] || null }
  if (id === 'listAdd' || id === 'listDel') {
    const add = id === 'listAdd'
    check(k >= 0 && k < n + Number(add), 'Index outside list.')
    let p = head
    for (let i = 0; i < k; i++) {
      p = p.next!
      s(1, 'Follow next.', [i])
    }
    s(2, add ? 'Point new node at the suffix.' : 'Choose victim.', [k])
    p.next = add ? { val: y, next: p.next } : p.next!.next
    c.values = read(head.next)
    s(3, 'Relink predecessor.', [k])
    return end(c.values)
  }
  if (id === 'reverse') {
    let prev: Node | null = null,
      cur = head.next
    while (cur) {
      const next: Node | null = cur.next
      s(1, 'Save the successor of ' + cur.val, [0])
      cur.next = prev
      prev = cur
      cur = next
      c.grid = [read(prev)]
      c.values = read(cur)
      s(2, 'Reversed prefix shown below.', [], { head: prev.val })
    }
    return end(read(prev))
  }
  if (id === 'cycleList' || id === 'middle') {
    if (id === 'cycleList') {
      check(k >= -1 && k < n)
      nodes[n - 1].next = nodes[k] || null
      c.v = { tailLink: k }
    }
    let slow = head.next,
      fast = head.next
    s(1, 'Start at head.', [0])
    while (fast?.next) {
      slow = slow!.next
      fast = fast.next.next
      const i = nodes.indexOf(slow!),
        j = nodes.indexOf(fast!)
      s(2, 'Advance both runners.', [i, j], { slow: i, fast: j })
      if (id === 'cycleList' && slow === fast) return end('Cycle')
    }
    return end(id === 'middle' ? slow!.val : 'No cycle')
  }
  check(
    id === 'listMerge' && [a, b].every((ar) => ar.every((v, i) => i === 0 || ar[i - 1] <= v)),
    'Use two sorted lists.',
  )
  let right: Node | null = null
  for (let i = b.length - 1; i >= 0; i--) right = { val: b[i], next: right }
  let left = head.next,
    tail = head
  while (left || right) {
    c.values = read(left)
    c.grid = [read(right), out]
    s(1, 'Compare the remaining heads.')
    if (left && (!right || left.val <= right.val)) {
      tail.next = left
      left = left.next
    } else {
      tail.next = right
      right = right!.next
    }
    tail = tail.next!
    out.push(tail.val)
    s(2, 'Attach ' + tail.val)
  }
  c.values = out
  c.grid = []
  return end(out)
}
