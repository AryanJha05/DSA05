import { Trace, seq, check } from './core'
export function recurse(c: Trace, id: string, a: number[], k: number, raw: string, arg: string) {
  const s = c.step,
    end = c.finish,
    n = a[0],
    out: string[] = []
  function enter(label: string) {
    c.calls.push(label)
    s(1, 'Enter ' + label, [], { depth: c.calls.length })
  }
  function leave() {
    c.calls.pop()
  }
  if (id === 'fib' || id === 'factorial') {
    check(a.length === 1 && n >= 0 && n <= 10, 'Use an integer from 0 to 10.')
    const fib = id === 'fib'
    function f(i: number): number {
      enter('F(' + i + ')')
      const ans = i < 2 ? (fib ? i : 1) : fib ? f(i - 1) + f(i - 2) : i * f(i - 1)
      s(i < 2 ? 2 : 3, `F(${i}) returns ${ans}.`, [], { n: i, return: ans })
      leave()
      return ans
    }
    return end(f(n))
  }
  if (id === 'hanoi') {
    const [, source = 0, target = 2] = a
    check(
      (a.length === 1 || a.length === 3) && Number.isInteger(n) && n >= 1 && n <= 8,
      'Choose 1–8 disks.',
    )
    check(
      [source, target].every((r) => [0, 1, 2].includes(r)) && source !== target,
      'Choose two different rods A, B or C.',
    )
    const pegs: number[][] = [[], [], []]
    pegs[source] = seq(n).map((i) => n - i)
    c.grid = pegs
    const rods = 'ABC'
    let moves = 0
    c.v = { count: n, source, target, moves }
    function move(i: number, u: number, v: number) {
      const w = 3 - u - v
      const call = `move(${i},${rods[u]},${rods[v]},${rods[w]})`
      c.calls.push(call)
      const args = { n: i, src: rods[u], dst: rods[v], spare: rods[w], depth: c.calls.length }
      s(
        1,
        i === 1
          ? `Base case · move disk 1 directly from ${rods[u]} to ${rods[v]}.`
          : `${call} · move the top ${i - 1} to ${rods[w]} first.`,
        [],
        args,
      )
      if (i > 1) move(i - 1, u, w)
      check(pegs[u].at(-1) === i && (pegs[v].at(-1) ?? Infinity) > i, 'Illegal disk transfer')
      pegs[v].push(pegs[u].pop()!)
      c.v.moves = ++moves
      s(2, `Disk ${i} · ${rods[u]} → ${rods[v]}.`, [], { ...args, disk: i })
      if (i > 1) {
        s(3, `Restore the ${i - 1} smaller disks from ${rods[w]} to ${rods[v]}.`, [], args, {
          kind: 'inspect',
        })
        move(i - 1, w, v)
      }
      s(
        4,
        `Return from ${call}. The top ${i} ${i === 1 ? 'disk is' : 'disks are'} on ${rods[v]}.`,
        [],
        args,
      )
      leave()
    }
    move(n, source, target)
    return end(moves)
  }
  if (id === 'subseq' || id === 'perms') {
    check(
      /^[a-z]{1,6}$/i.test(raw) &&
        (id !== 'perms' || (raw.length <= 5 && new Set(raw).size === raw.length)),
      'Use up to six letters, or five distinct letters for permutations.',
    )
    c.values = [...raw]
    function strings(i: number, p: string) {
      enter(`f(${i}, ${p || '∅'})`)
      if (i === raw.length) {
        out.push(p || '∅')
        s(id === 'perms' ? 3 : 4, 'Emit ' + (p || '∅'), [], { count: out.length })
      } else if (id === 'subseq') {
        s(2, 'Skip ' + raw[i], [i])
        strings(i + 1, p)
        s(3, 'Take ' + raw[i], [i])
        strings(i + 1, p + raw[i])
      } else
        [...raw].forEach((ch, j) => {
          if (!p.includes(ch)) {
            s(2, 'Choose ' + ch, [j])
            strings(i + 1, p + ch)
            s(4, 'Release ' + ch, [j])
          }
        })
      leave()
    }
    strings(0, '')
    return end(out)
  }
  if (id === 'subsets' || id === 'combo') {
    const combo = id === 'combo'
    check(
      a.length <= 7 &&
        new Set(a).size === a.length &&
        (!combo || (Math.min(...a) > 0 && k >= 0 && k <= 10)),
      'Use up to seven distinct keys. For combinations use positive keys and target 0–10.',
    )
    c.values = a
    function choose(start: number, p: number[], left: number) {
      enter(`[${p}]`)
      if (!combo || left === 0) {
        out.push('[' + p + ']')
        s(2, 'Record [' + p + ']', [], { count: out.length })
      }
      if (!combo || left > 0)
        for (let i = start; i < a.length; i++) {
          if (combo && a[i] > left) {
            s(3, 'Too large for remainder ' + left, [i])
            continue
          }
          s(combo ? 4 : 3, 'Include ' + a[i], [i])
          choose(i + Number(!combo), [...p, a[i]], left - a[i])
          s(combo ? 5 : 4, 'Undo ' + a[i], [i])
        }
      leave()
    }
    choose(0, [], k)
    return end(out)
  }
  if (id === 'queens') {
    check(a.length === 1 && n >= 1 && n <= 6, 'Use board size 1–6.')
    const q: number[] = []
    c.grid = seq(n).map(() => seq(n).map(() => '·'))
    function place(r: number): boolean {
      if (r === n) return true
      enter('Row ' + r)
      for (let col = 0; col < n; col++) {
        c.v = { row: r, col }
        if (q.some((v, i) => v === col || Math.abs(v - col) === r - i)) {
          s(3, 'Reject attacked square.')
          continue
        }
        q.push(col)
        c.grid[r][col] = '♛'
        s(4, 'Place queen.')
        if (place(r + 1)) return true
        q.pop()
        c.grid[r][col] = '·'
        s(5, 'Remove queen.')
      }
      leave()
      return false
    }
    return end(place(0) ? q : 'No solution')
  }
  if (id === 'sudoku') {
    check(a.length === 16 && a.every((v) => v >= 0 && v <= 4), 'Use 16 digits from 0–4. Zero is blank.')
    const conflict = (i: number, j: number) =>
      i >> 2 === j >> 2 || i % 4 === j % 4 || (i >> 3 === j >> 3 && (i % 4) >> 1 === (j % 4) >> 1)
    const fits = (i: number, v: number) => !a.some((x, j) => i !== j && x === v && conflict(i, j))
    check(
      a.every((x, i) => !x || fits(i, x)),
      'Conflicting clues.',
    )
    function draw() {
      c.grid = seq(4).map((r) => a.slice(4 * r, 4 * r + 4).map((x) => x || '·'))
    }
    function solve(): boolean {
      const i = a.indexOf(0)
      if (i < 0) return true
      enter('Cell ' + i)
      for (let v = 1; v <= 4; v++) {
        c.v = { row: i >> 2, col: i % 4, digit: v }
        if (!fits(i, v)) {
          s(3, 'Reject ' + v)
          continue
        }
        a[i] = v
        draw()
        s(4, 'Try ' + v)
        if (solve()) return true
        a[i] = 0
        draw()
        s(5, 'Erase ' + v)
      }
      leave()
      return false
    }
    draw()
    return end(solve() ? 'Solved' : 'No solution')
  }
  const word = id === 'word',
    maze = id === 'maze',
    rows = raw.split(/\s+/),
    h = word ? rows.length : maze ? n : Math.sqrt(a.length),
    w = word ? rows[0].length : maze ? a[1] : h
  check(
    Number.isInteger(h) &&
      h > 0 &&
      h <= 4 &&
      w > 0 &&
      w <= 4 &&
      (word
        ? rows.every((r) => r.length === w && /^[a-z]+$/i.test(r)) && /^[a-z]{1,8}$/i.test(arg)
        : maze
          ? a.length === 2
          : a.every((x) => x === 0 || x === 1)),
    'Use a board up to 4×4. Word search needs equal letter rows and a word of up to eight letters. Rat needs a square of zeros and ones.',
  )
  const cells = word ? [...rows.join('')] : maze ? seq(h * w).map(() => 1) : a
  const path: number[] = []
  function draw() {
    c.grid = seq(h).map((r) =>
      seq(w).map((j) => {
        const i = r * w + j
        return path.includes(i) ? (word ? '✓' + cells[i] : '●') : cells[i] || '×'
      }),
    )
  }
  function go(i: number, p: string): boolean {
    const r = Math.floor(i / w),
      col = i % w
    c.v = { row: r, col, path: p || 'start' }
    if (!maze && (path.includes(i) || !cells[i] || (word && cells[i] !== arg[path.length]))) {
      s(3, 'Reject cell ' + i)
      return false
    }
    path.push(i)
    draw()
    enter(r + ',' + col)
    if (word ? path.length === arg.length : i === h * w - 1) {
      out.push(p || '∅')
      s(maze ? 3 : 4, 'Goal reached.')
      if (!maze) return true
    } else
      for (const [j, d] of [
        [i + w, 'D'],
        [i + 1, 'R'],
        [i - w, 'U'],
        [i - 1, 'L'],
      ] as const) {
        if (
          j < 0 ||
          j >= w * h ||
          (d === 'R' && col === w - 1) ||
          (d === 'L' && col === 0) ||
          (maze && (d === 'U' || d === 'L'))
        )
          continue
        c.v = { row: r, col }
        s(maze ? 2 : 4, 'Try ' + d)
        if (go(j, p + d)) return true
      }
    path.pop()
    draw()
    leave()
    s(maze ? 4 : 5, 'Return from ' + i)
    return false
  }
  draw()
  for (const start of word ? seq(w * h) : [0]) if (go(start, '')) return end(path, 'Cell indices')
  return end(maze ? out : 'No path')
}
