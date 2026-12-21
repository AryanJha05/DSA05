import { Trace, type Frame, type Graph } from '../algorithms/core'
import { run } from '../algorithms'
import { memoSteps } from '../algorithms/dp'
import { find, inUnit, type Algorithm } from '../data/catalog'
export function choices(d: Algorithm) {
  const groups = [
    ['linear', 'binary', 'recBinary'],
    ['bfs', 'dfs'],
    ['fib', 'fibDP', 'memo'],
  ]
  return (
    d.module === 5 ? inUnit(5).map((x) => x.id) : (groups.find((row) => row.includes(d.id)) ?? [])
  ).filter((x) => x !== d.id)
}
export const describe = (id: string) =>
  id === 'memo' ? { title: 'Memoized Fibonacci', time: 'O(n)', space: 'O(n)' } : find(id)
export function lane(id: string, input: string, g: Graph) {
  if (id !== 'memo') return run(id, input, g)
  const c = new Trace('memo'),
    n = Number(input)
  const steps = memoSteps(n, false)
  c.grid = [Array(n + 1).fill('·')]
  let hits = 0
  for (const { key, value, hit } of steps) {
    if (hit) hits++
    c.grid[0][key] = value
    c.step(
      1,
      (hit ? 'Read cached ' : 'Store ') + `F(${key}) = ${value}`,
      [],
      { row: 0, col: key, hits },
      { kind: hit ? 'read' : 'write' },
    )
  }
  c.finish(steps.at(-1)!.value)
  return c.frames
}

export function metrics(f: Frame) {
  const t = f.event.totals
  return (
    [
      [t.compare, 'comparisons'],
      [t.swap, 'swaps'],
      [t.visit, 'visits'],
      [t.traverse, 'edge steps'],
      [t.compute, 'computations'],
      [t.call, 'calls'],
      [f.event.maxDepth, 'peak depth'],
      [t.read, 'read steps'],
      [t.write, 'write steps'],
      [t.relax, 'relaxations'],
      [t.enqueue, 'enqueues'],
    ]
      .filter(([n]) => n)
      .map(([n, name]) => n + ' ' + (n === 1 ? String(name).replace(/s$/, '') : name))
      .join(' · ') || 'No counted operations yet'
  )
}

export function changes(f: Frame, p?: Frame) {
  if (!p) return []
  const list: string[] = []
  function add(name: string, old: unknown, current: unknown) {
    if (old !== current) list.push(`${name}  ${old ?? '∅'} → ${current ?? '∅'}`)
  }
  for (const key of new Set([...Object.keys(p.v), ...Object.keys(f.v)])) add(key, p.v[key], f.v[key])
  for (let i = 0; i < Math.max(f.values.length, p.values.length); i++)
    add('A[' + i + ']', p.values[i], f.values[i])
  for (let i = 0; i < Math.max(f.grid.length, p.grid.length); i++) {
    const a = p.grid[i] ?? [],
      b = f.grid[i] ?? []
    for (let j = 0; j < Math.max(a.length, b.length); j++) add(`[${i},${j}]`, a[j], b[j])
  }
  for (const [name, target] of Object.entries(f.links?.pointers ?? {})) {
    const before = p.links?.pointers[name]
    add(name, before === null ? 'null' : before, target ?? 'null')
  }
  for (const node of f.links?.nodes ?? []) {
    const old = p.links?.nodes.find((n) => n.id === node.id)
    if (old) add('#' + node.id + '.next', old.next ?? 'null', node.next ?? 'null')
  }
  return list
}

export function prediction(frames: Frame[], index: number, wins: number) {
  const f = frames[index],
    next = frames[index + 1]
  if (!next) return
  const kind = next.event.kind
  if (kind === 'complete' && next.text.length > 100) return
  let prompt = 'Which operation is recorded next?',
    answer: string = kind
  let pool = frames.map((s) => String(s.event.kind))
  const precise = wins >= 2
  if (f.event.algorithm === 'hanoi') {
    const n = Number(f.v.count)
    const move = frames.slice(index + 1).find((step) => step.event.kind === 'move')
    if (!index) {
      prompt = 'How many moves does the optimal solution need?'
      answer = String(2 ** n - 1)
      pool = [String(2 ** n), String(2 ** n + 1), String(2 ** (n + 1) - 1)]
    } else if (kind === 'call') {
      prompt = 'Which recursive call opens next?'
      answer = next.calls.at(-1)!
      pool = frames.filter((x) => x.event.kind === 'call').map((x) => x.calls.at(-1)!)
    } else if (move && (Number(f.v.moves) % 2 === 0 || n === 1)) {
      prompt = 'Which rod will receive the next disk?'
      answer = String(move.v.dst)
      pool = ['A', 'B', 'C']
    } else if (move) {
      prompt = 'Which disk moves next?'
      answer = String(move.v.disk)
      pool = Array.from({ length: n }, (_, i) => String(i + 1))
    }
  } else if (f.event.kind === 'compare' && ['bubble', 'insertion'].includes(f.event.algorithm)) {
    prompt = 'Will this comparison cause a swap?'
    answer = kind === 'swap' ? 'Yes' : 'No'
    pool = ['Yes', 'No']
  } else if (next.links && f.links && kind !== 'complete') {
    const rewired = next.links.nodes.find((n) =>
      f.links!.nodes.some((old) => old.id === n.id && old.next !== n.next),
    )
    const pointer = Object.keys(next.links.pointers).find(
      (k) => k in f.links!.pointers && f.links!.pointers[k] !== next.links!.pointers[k],
    )
    if (rewired || pointer) {
      const target = rewired ? rewired.next : next.links.pointers[pointer!]
      prompt =
        'Where will ' + (rewired ? '#' + rewired.id + '.next' : pointer) + ' point after this step?'
      answer = target === null ? 'null' : '#' + target
      pool = ['null', ...next.links.nodes.map((n) => '#' + n.id)]
    }
  } else if (
    precise &&
    kind === 'range' &&
    typeof next.v.lo === 'number' &&
    typeof next.v.hi === 'number' &&
    ['binary', 'recBinary'].includes(f.event.algorithm)
  ) {
    prompt = 'Which inclusive bounds remain after this decision?'
    answer = '[' + next.v.lo + ', ' + next.v.hi + ']'
    pool = frames.flatMap((s) =>
      typeof s.v.lo === 'number' ? ['[' + s.v.lo + ', ' + s.v.hi + ']'] : [],
    )
  } else if (precise && next.event.edge) {
    prompt = 'Which edge is active next?'
    answer = next.event.edge.join(' → ')
    pool = frames.flatMap((s) => (s.event.edge ? [s.event.edge.join(' → ')] : []))
  } else if (precise && kind === 'compute' && next.v.value !== undefined) {
    prompt = `What value will be written at [${next.v.row}, ${next.v.col}]?`
    answer = String(next.v.value)
    pool = [
      ...new Set([
        ...f.grid.flat().map(String),
        ...frames.flatMap((s) => (s.v.value === undefined ? [] : [String(s.v.value)])),
      ]),
    ]
  } else if (precise && kind === 'call' && next.calls.length) {
    prompt = 'Which call opens next?'
    answer = next.calls.at(-1)!
    pool = frames.flatMap((s) => s.calls)
  } else if (precise && kind === 'visit' && next.active.length === 1) {
    prompt = 'Which vertex index is visited next?'
    answer = String(next.active[0])
    pool = frames.flatMap((s) => s.active.map(String))
  } else if (precise && kind === 'compare' && next.active.length === 2) {
    prompt = 'Which indices will be compared next, in order?'
    answer = next.active.join(' and ')
    pool = frames
      .filter((s) => s.event.kind === 'compare' && s.active.length === 2)
      .map((s) => s.active.join(' and '))
  }
  const options = [...new Set(pool)].filter((x) => x !== answer).slice(0, wins >= 5 ? 3 : 1)
  if (!options.length) return
  options.splice((index * 7 + answer.length) % (options.length + 1), 0, answer)
  return {
    prompt,
    answer,
    options,
    explanation: next.text,
  }
}

export function checkpoint(frames: Frame[], index: number) {
  const f = frames[index],
    next = frames[index + 1]
  return (
    !!next &&
    (index % 4 === 0 ||
      (f.event.algorithm === 'hanoi' && next.event.kind === 'move') ||
      f.event.kind === 'compare' ||
      (f.event.kind === 'read' && !!f.event.dependencies?.length) ||
      next.event.kind === 'pointer' ||
      next.event.kind === 'complete')
  )
}
