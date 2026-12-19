import type { Point } from './events'
import { Trace, seq, check } from './core'
export function dp(c: Trace, id: string, a: number[], b: number[], k: number, u: string, v: string) {
  const s = c.step,
    end = c.finish
  function table(h: number, w: number, base = 0) {
    const grid = seq(h).map(() => Array<number>(w).fill(base))
    c.grid = grid
    return grid
  }
  function cell(
    evaluate: () => number,
    line: number,
    row: number,
    col: number,
    reason: string,
    dependencies: Point[],
  ) {
    if (dependencies.length)
      s(
        line,
        'Read ' +
          dependencies.map(([r, c]) => '[' + r + ', ' + c + ']').join(' and ') +
          ' for [' +
          row +
          ', ' +
          col +
          '].',
        [],
        { row, col },
        { kind: 'read', dependencies },
      )
    const val = evaluate()
    c.grid[row][col] = val
    s(line, reason + ' → ' + val, [], { row, col, value: val }, { kind: 'compute', dependencies })
  }
  if (id === 'edit' || id === 'lcs') {
    check(/^[a-z]{1,10}$/i.test(u) && /^[a-z]{1,10}$/i.test(v), 'Use two words up to 10 letters each.')
    const edit = id === 'edit',
      m = u.length,
      n = v.length,
      d = table(m + 1, n + 1)
    if (edit) {
      for (let i = 0; i <= m; i++) d[i][0] = i
      for (let j = 0; j <= n; j++) d[0][j] = j
    }
    c.v = { rows: u, columns: v }
    s(1, 'Initialize empty prefixes.')
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++) {
        const match = u[i - 1] === v[j - 1],
          diag = d[i - 1][j - 1],
          up = d[i - 1][j],
          left = d[i][j - 1]
        cell(
          () =>
            match ? diag + Number(!edit) : edit ? 1 + Math.min(diag, up, left) : Math.max(up, left),
          match ? 2 : 3,
          i,
          j,
          match ? 'Use matching diagonal' : edit ? 'Pay one edit' : 'Keep the longer prefix result',
          match
            ? [[i - 1, j - 1]]
            : edit
              ? [
                  [i - 1, j - 1],
                  [i - 1, j],
                  [i, j - 1],
                ]
              : [
                  [i - 1, j],
                  [i, j - 1],
                ],
        )
      }
    return end(d[m][n])
  }
  const n = a.length,
    [x, y] = a,
    T = b[0]
  if (id === 'paths') {
    check(n === 2 && x > 0 && x <= 10 && y > 0 && y <= 10, 'Use dimensions 1–10.')
    const d = table(x, y)
    for (let i = 0; i < x; i++)
      for (let j = 0; j < y; j++) {
        cell(
          () => (i && j ? d[i - 1][j] + d[i][j - 1] : 1),
          i && j ? 2 : 1,
          i,
          j,
          i && j ? 'Add above and left' : 'One border route',
          i && j
            ? [
                [i - 1, j],
                [i, j - 1],
              ]
            : [],
        )
      }
    return end(d[x - 1][y - 1])
  }
  if (id === 'fibDP' || id === 'stairs') {
    check(n === 1 && x >= 0 && x <= 18, 'Use one number from 0 to 18.')
    const d = table(1, x + 1)[0]
    d[0] = +(id === 'stairs')
    if (x) d[1] = 1
    s(1, 'Seed base cases.')
    for (let i = 2; i <= x; i++) {
      cell(() => d[i - 1] + d[i - 2], 2, 0, i, d[i - 1] + ' + ' + d[i - 2], [
        [0, i - 1],
        [0, i - 2],
      ])
    }
    return end(d[x])
  }
  c.values = a
  if (id === 'rob') {
    const d = table(1, n + 1)[0]
    s(1, 'Empty street earns zero.')
    a.forEach((v, i) => {
      const take = v + (d[i - 1] || 0)
      cell(
        () => Math.max(take, d[i]),
        2,
        0,
        i + 1,
        `Take ${take} or skip ${d[i]}`,
        i
          ? [
              [0, i - 1],
              [0, i],
            ]
          : [[0, i]],
      )
    })
    return end(d[n])
  }
  if (id === 'lis') {
    const d = table(1, n, 1)[0]
    s(1, 'Each single value is a chain.')
    for (let i = 1; i < n; i++)
      for (let j = 0; j < i; j++)
        if (a[j] < a[i]) {
          cell(() => Math.max(d[i], 1 + d[j]), 2, 0, i, 'Consider earlier index ' + j, [
            [0, i],
            [0, j],
          ])
        }
    return end(Math.max(0, ...d))
  }
  check(
    a.every((v) => v > 0),
    'Use positive values.',
  )
  if (id === 'mcm') {
    check(n > 1 && n <= 10, 'Use 2–10 dimensions.')
    const d = table(n - 1, n - 1)
    s(1, 'Single matrices need no multiplication.')
    for (let len = 2; len < n; len++) {
      s(2, 'Consider chains of length ' + len)
      for (let i = 0; i < n - len; i++) {
        const j = i + len - 1
        d[i][j] = Infinity
        for (let h = i; h < j; h++) {
          const cost = d[i][h] + d[h + 1][j] + a[i] * a[h + 1] * a[j + 1]
          cell(() => Math.min(cost, d[i][j]), 3, i, j, `Split after ${h} costs ${cost}. Best`, [
            [i, h],
            [h + 1, j],
            [i, j],
          ])
        }
      }
    }
    return end(d[0][n - 2])
  }
  const bag = id === 'knapsack',
    w = bag ? k : T
  check(
    w >= 0 && w <= 20 && (!bag || b.length === n),
    'Use target or capacity 0–20 and one value per weight.',
  )
  if (id === 'coin') {
    const d = table(1, w + 1, Infinity)[0]
    d[0] = 0
    s(1, 'Zero coins for zero.')
    for (let i = 1; i <= w; i++)
      for (const value of a)
        if (i >= value) {
          cell(() => Math.min(d[i], 1 + d[i - value]), 2, 0, i, 'Try coin ' + value, [
            [0, i],
            [0, i - value],
          ])
        }
    return end(isFinite(d[w]) ? d[w] : -1)
  }
  const d = table(n + 1, w + 1)
  if (!bag) d[0][0] = 1
  s(1, bag ? 'No items earn zero.' : 'Only sum zero is reachable.')
  for (let i = 1; i <= n; i++)
    for (let j = 0; j <= w; j++) {
      const prev = d[i - 1],
        rem = j - a[i - 1],
        take = rem < 0 ? 0 : prev[rem] + (bag ? b[i - 1] : 0)
      cell(
        () => Math.max(prev[j], take),
        2,
        i,
        j,
        'Compare skipping and taking ' + a[i - 1],
        rem < 0
          ? [[i - 1, j]]
          : [
              [i - 1, j],
              [i - 1, rem],
            ],
      )
    }
  return end(bag ? d[n][w] : String(!!d[n][w]))
}
export function compareFib(n: number, stairs = false) {
  check(Number.isInteger(n) && n >= 0 && n <= 18)
  const start = Number(stairs),
    memo = new Map<number, number>()
  let plain = 0,
    cached = 0
  function F(i: number, use: boolean): number {
    if (use) cached++
    else plain++
    if (use && memo.has(i)) return memo.get(i)!
    const v = i < 2 ? i || start : F(i - 1, use) + F(i - 2, use)
    if (use) memo.set(i, v)
    return v
  }
  const a = F(n, false),
    b = F(n, true),
    table = [start, 1]
  let l = start,
    r = 1
  for (let i = 2; i <= n; i++) {
    table.push(table[i - 1] + table[i - 2])
    ;[l, r] = [r, l + r]
  }
  return [
    ['Plain recursion', a, plain + ' calls', 'O(φⁿ)', 'O(n)'],
    ['Memoization', b, cached + ' calls', 'O(n)', 'O(n)'],
    ['Tabulation', table[n], Math.max(0, n - 1) + ' sums', 'O(n)', 'O(n)'],
    ['Rolling pair', n ? r : l, Math.max(0, n - 1) + ' sums', 'O(n)', 'O(1)'],
  ]
}
export function memoSteps(n: number, stairs: boolean) {
  check(n >= 0 && n <= 18 && Number.isInteger(n))
  const memo = new Map<number, number>(),
    steps: { key: number; value: number; hit: boolean }[] = []
  function solve(i: number): number {
    const hit = memo.has(i)
    const value = hit ? memo.get(i)! : i < 2 ? i || Number(stairs) : solve(i - 1) + solve(i - 2)
    memo.set(i, value)
    steps.push({ key: i, value, hit })
    return value
  }
  solve(n)
  return steps
}
