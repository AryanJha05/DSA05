import { check, Trace, seq } from './core'
export function arrays(c: Trace, id: string, a: number[], b: number[]) {
  const s = c.step,
    end = c.finish,
    n = a.length,
    [x, y] = b
  c.values = a
  if (['binary', 'recBinary', 'pair'].includes(id))
    check(
      a.every((v, i) => !i || a[i - 1] <= v),
      'Use a sorted array in ascending order.',
    )
  if (id === 'gcd') {
    check(n === 2)
    let [u, v] = a.map(Math.abs)
    while (v) {
      s(1, 'Divide ' + u + ' by ' + v, [0, 1], { remainder: u % v })
      ;[u, v] = [v, u % v]
      c.values = [u, v]
      s(2, 'Replace the pair.')
    }
    return end(u)
  }
  if (id === 'walk' || id === 'prefix') {
    const p = [0]
    let sum = 0
    s(1, 'Start with an empty prefix.', [], { sum })
    a.forEach((v, i) => {
      sum += v
      if (id === 'prefix') {
        p.push(sum)
        c.grid = [p]
      }
      s(2, 'Add ' + v, [i], { sum })
    })
    return end(id === 'walk' ? sum : p)
  }
  if (id === 'linear') {
    for (let i = 0; i < n; i++) {
      s(1, 'Compare ' + a[i] + ' with ' + x, [i], { target: x, i })
      if (a[i] === x) return end(i)
    }
    return end(-1)
  }
  if (id === 'insert' || id === 'delete') {
    const add = id === 'insert'
    check(
      x >= 0 && x < n + Number(add) && (!add || y !== undefined),
      'Index outside the array or missing new value.',
    )
    c.keys = seq(n + Number(add))
    if (add) a.push(0)
    s(1, add ? 'Open a spare slot.' : 'Remove index ' + x, [x])
    if (add) {
      for (let j = n; j > x; j--) {
        a[j] = a[j - 1]
        c.swapKeys(j - 1, j)
        s(2, 'Move right.', [j - 1, j])
      }
      a[x] = y
      s(3, 'Write ' + y, [x])
    } else {
      for (let j = x; j < n - 1; j++) {
        a[j] = a[j + 1]
        c.swapKeys(j, j + 1)
        s(2, 'Move left.', [j, j + 1])
      }
      a.pop()
      c.keys.pop()
      s(3, 'Release the last slot.')
    }
    return end(a)
  }
  if (id === 'twoSum') {
    const seen = new Map<number, number>()
    for (let i = 0; i < n; i++) {
      const need = x - a[i]
      c.auxiliary = Array.from(seen.entries())
      s(1, 'Look for ' + need, [i], { target: x, need, seen: [...seen.keys()].join(' ') || '∅' })
      if (seen.has(need)) return end([seen.get(need)!, i])
      seen.set(a[i], i)
      c.auxiliary = Array.from(seen.entries())
      s(3, 'Store ' + a[i] + ' at ' + i, [i])
    }
    return end('No pair')
  }
  if (id === 'rotate') {
    const k = ((x % n) + n) % n
    function rev(l: number, r: number, line: number) {
      while (l < r) {
        ;[a[l], a[r]] = [a[r], a[l]]
        c.swapKeys(l, r)
        s(line, 'Reverse pair.', [l++, r--], { k })
      }
    }
    rev(0, n - 1, 1)
    rev(0, k - 1, 2)
    rev(k, n - 1, 3)
    return end(a)
  }
  if (id === 'kadane') {
    check(n)
    let best = -Infinity,
      r = 0
    for (let i = 0; i < n; i++) {
      r = Math.max(r + a[i], a[i])
      s(1, 'Best ending here is ' + r, [i], { ending: r })
      best = Math.max(best, r)
      s(2, 'Best so far is ' + best, [i], { best, ending: r })
    }
    return end(best)
  }
  if (id === 'binary' || id === 'recBinary') {
    function search(l: number, h: number): number {
      const rec = id === 'recBinary'
      if (rec) c.calls.push(`search(${l},${h})`)
      while (l <= h) {
        const m = (l + h) >> 1
        const caller = { lo: l, mid: m, hi: h, target: x }
        c.v = caller
        s(rec ? 1 : 2, 'Check the middle value ' + a[m], [l, m, h])
        if (a[m] === x) {
          s(rec ? 2 : 3, 'Found ' + x, [m])
          return m
        }
        const right = a[m] < x
        c.v = { target: x, lo: right ? m + 1 : l, hi: right ? h : m - 1 }
        s(
          rec ? 3 : right ? 4 : 5,
          right ? 'Discard the left half including mid.' : 'Discard the right half including mid.',
          [m],
        )
        if (right) l = m + 1
        else h = m - 1
        if (rec) {
          const value = search(l, h)
          c.calls.pop()
          c.v = caller
          s(4, 'Return ' + value, [], { return: value })
          return value
        }
      }
      c.v = { lo: l, hi: h, target: x }
      s(rec ? 2 : 6, 'Empty range.')
      return -1
    }
    const answer = search(0, n - 1)
    c.calls = []
    return end(answer)
  }
  if (id === 'pair') {
    let i = 0,
      j = n - 1
    while (i < j) {
      const sum = a[i] + a[j]
      s(1, 'Compare sum with ' + x, [i, j], { sum, left: i, right: j })
      if (sum === x) return end([i, j])
      if (sum < x) i++
      else j--
      s(2, 'Shrink range.', [i, j], { left: i, right: j })
    }
    return end('No pair')
  }
  if (id === 'window') {
    check(x > 0 && x <= n, 'Window must fit the array.')
    let sum = 0,
      best = -Infinity
    a.forEach((v, i) => {
      sum += v
      s(1, 'Add ' + v, [i], { sum })
      if (i >= x) {
        sum -= a[i - x]
        s(2, 'Remove ' + a[i - x], [i - x], { sum })
      }
      if (i >= x - 1) {
        best = Math.max(sum, best)
        s(
          3,
          'Score this window.',
          seq(x).map((j) => i - j),
          { sum, best, left: i - x + 1, right: i },
        )
      }
    })
    return end(best)
  }
  if (id === 'flag') {
    check(
      a.every((v) => v >= 0 && v <= 2),
      'Use only 0, 1 or 2.',
    )
    let l = 0,
      m = 0,
      h = n - 1
    while (m <= h) {
      c.v = { low: l, mid: m, high: h }
      s(1, 'Inspect ' + a[m], [m])
      if (a[m] === 0) {
        ;[a[l], a[m]] = [a[m], a[l]]
        c.swapKeys(l, m)
        s(2, 'Send zero left.', [l++, m++])
      } else if (a[m] === 1) s(3, 'Keep one.', [m++])
      else {
        ;[a[h], a[m]] = [a[m], a[h]]
        c.swapKeys(h, m)
        s(4, 'Send two right.', [m, h--])
      }
    }
    return end(a)
  }
  if (id === 'bits') {
    check(n === 1 && a[0] >= 0)
    let v = a[0],
      count = 0
    while (v) {
      c.values = [...v.toString(2)]
      s(1, 'Find the lowest set bit.', [c.values.lastIndexOf('1')], { count, v })
      v &= v - 1
      count++
      c.values = [...v.toString(2)]
      s(2, 'Clear that bit.', [], { count, v })
    }
    return end(count)
  }
  if (id === 'compress') {
    const keys = [...new Set(a)].sort((a, b) => a - b)
    const ranks = new Map(keys.map((v, i) => [v, i]))
    c.grid = [keys]
    s(1, 'Sort unique values.')
    a.forEach((v, i) => {
      a[i] = ranks.get(v)!
      s(2, v + ' maps to ' + a[i], [i])
    })
    return end(a)
  }
  if (id === 'fenwick') {
    const f = Array(n + 1).fill(0)
    c.grid = [f]
    a.forEach((v, i) => {
      for (let j = i + 1; j <= n; j += j & -j) {
        f[j] += v
        s(2, 'Add ' + v + ' to block ' + j, [i], { block: j, jump: j & -j })
      }
    })
    return end(f)
  }
  if (id === 'interval') {
    check(n % 2 === 0, 'Enter start and finish pairs.')
    const jobs = seq(n / 2)
      .map((i) => a.slice(i * 2, i * 2 + 2))
      .sort((a, b) => a[1] - b[1])
    check(
      jobs.every(([l, h]) => l < h),
      'Each start must precede its finish.',
    )
    c.values = jobs.map((j) => j.join('–'))
    s(1, 'Order by finish time.')
    let last = -Infinity
    jobs.forEach(([l, h], i) => {
      if (l >= last) {
        last = h
        c.done.push(i)
        s(2, 'Accept job.', [i], { last })
      } else s(3, 'Skip overlapping job.', [i], { last })
    })
    return end(c.done.length)
  }
  throw Error('Unknown algorithm')
}
