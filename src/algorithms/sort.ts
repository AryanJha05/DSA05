import { Trace, seq } from './core'
export function sort(c: Trace, id: string, a: number[]) {
  const n = a.length,
    s = c.step
  c.values = a
  c.keys = seq(n)
  const v = (c.v = { comparisons: 0, swaps: 0 } as Record<string, number>)
  function compare(i: number, j: number, line: number, op = '>') {
    v.comparisons++
    s(line, `Compare ${a[i]} and ${a[j]} at indices ${i} and ${j}.`, [i, j])
    return op === '>' ? a[i] > a[j] : a[i] <= a[j]
  }
  function swap(i: number, j: number, line: number) {
    if (i === j) return
    ;[a[i], a[j]] = [a[j], a[i]]
    c.swapKeys(i, j)
    v.swaps++
    s(line, `Swap ${a[j]} and ${a[i]}.`, [i, j], {}, { kind: 'swap' })
  }
  if (id === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      v.i = i
      let moved = false
      for (let j = 0; j < n - i - 1; j++) {
        v.j = j
        if (compare(j, j + 1, 4)) {
          swap(j, j + 1, 5)
          moved = true
        }
      }
      c.done.push(n - 1 - i)
      s(
        7,
        moved
          ? `Pass ${i + 1} complete. ${a[n - 1 - i]} is in place.`
          : 'No swaps this pass. The array is sorted.',
      )
      if (!moved) break
    }
  } else if (id === 'selection') {
    for (let i = 0; i < n; i++) {
      let k = i
      v.i = i
      for (let j = i + 1; j < n; j++) {
        v.minimum = k
        if (compare(k, j, 2)) k = j
      }
      v.minimum = k
      swap(i, k, 3)
      c.done.push(i)
      s(3, 'Lock the minimum at ' + i, [i])
    }
  } else if (id === 'insertion') {
    for (let i = 1; i < n; i++) {
      v.i = i
      for (let j = i; j > 0 && compare(j - 1, j, 2); j--) swap(j - 1, j, 3)
      s(1, 'Prefix sorted through ' + i, seq(i + 1))
    }
  } else if (id === 'merge') {
    function merge(l: number, r: number) {
      if (r - l <= 1) return
      const m = (l + r) >> 1
      Object.assign(v, { lo: l, mid: m, hi: r - 1 })
      s(1, `Divide [${l}, ${r}) at ${m}.`, [l, r - 1])
      merge(l, m)
      merge(m, r)
      let i = l,
        j = m
      const buf: number[] = [],
        keys: number[] = []
      Object.assign(v, { lo: l, mid: m, hi: r - 1 })
      c.auxiliary = [buf]
      while (i < m || j < r) {
        const k = j === r || (i < m && compare(i, j, 2, '<=')) ? i++ : j++
        buf.push(a[k])
        keys.push(c.keys[k])
        s(3, 'Append ' + a[k] + ' to buffer.', [k], { buffer: buf.join(' ') })
      }
      a.splice(l, r - l, ...buf)
      c.keys.splice(l, r - l, ...keys)
      s(
        4,
        'Write the merged range.',
        seq(r - l).map((x) => x + l),
      )
      c.auxiliary = undefined
    }
    merge(0, n)
  } else if (id === 'quick') {
    function quick(l: number, r: number) {
      if (l >= r) return
      let k = l
      Object.assign(v, { lo: l, hi: r, pivotIndex: r, boundary: l })
      v.pivot = a[r]
      s(1, 'Choose pivot ' + a[r], [r])
      for (let j = l; j < r; j++) {
        v.boundary = k
        if (compare(j, r, 2, '<=')) {
          swap(k, j, 3)
          k++
        }
      }
      v.pivotIndex = k
      v.boundary = k
      swap(k, r, 4)
      c.done.push(k)
      s(4, 'Pivot fixed at ' + k, [k])
      quick(l, k - 1)
      quick(k + 1, r)
    }
    quick(0, n - 1)
  } else if (id === 'heap') {
    v.heapSize = n
    function sift(i: number, end: number) {
      while (i * 2 + 1 < end) {
        let k = i * 2 + 1
        if (k + 1 < end && compare(k + 1, k, 1)) k++
        if (!compare(k, i, 2)) break
        swap(k, i, 3)
        i = k
      }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) sift(i, n)
    for (let i = n - 1; i > 0; i--) {
      v.heapSize = i
      swap(0, i, 4)
      c.done.push(i)
      sift(0, i)
    }
  } else if (n) {
    const min = Math.min(...a),
      span = Math.max(...a) - min
    if (id === 'count') {
      const counts = Array(span + 1).fill(0)
      const used = [...new Set(a)].sort((x, y) => x - y)
      for (let i = 0; i < n; i++) {
        const total = ++counts[a[i] - min]
        c.auxiliary = [used.map((x) => x + ' × ' + counts[x - min])]
        s(1, 'Count ' + a[i], [i], { frequency: total })
      }
      let i = 0
      counts.forEach((qty, k) => {
        while (qty-- > 0) {
          a[i] = k + min
          c.done.push(i)
          s(2, 'Write ' + a[i], [i++])
        }
      })
    } else
      for (let p = 1; p <= Math.max(1, span); p *= 10) {
        const ids = seq(10).map(() => [] as number[])
        const bins = seq(10).map(() => [] as number[])
        a.forEach((x, i) => {
          const digit = Math.floor((x - min) / p) % 10
          bins[digit].push(x)
          ids[digit].push(c.keys[i])
          c.auxiliary = [bins.flatMap((b, j) => (b.length ? [j + ' → ' + b.join(', ')] : []))]
          s(1, 'Place ' + x + ' in bin ' + digit, [i], {
            place: p,
            offset: min,
            bin: bins[digit].join(' '),
          })
        })
        a.splice(0, n, ...bins.flat())
        c.keys = ids.flat()
        s(2, 'Gather in digit order.')
      }
  }
  for (const key of Object.keys(v)) if (!['comparisons', 'swaps'].includes(key)) delete v[key]
  c.auxiliary = undefined
  c.finish(a, 'Sorted')
}
