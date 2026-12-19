import { Trace, numbers, check, seq, type Cell } from './core'
import type { Exercise } from '../data/exercises'
export function exerciseTrace(d: Exercise, input: string) {
  check(input.length <= 160, 'Keep input within 160 characters.')
  const c = new Trace(d.id)
  if (d.module === 2) matrix(c, input)
  else frequency(c, numbers(input), d.id === 'probeMap')
  return c.frames
}

function matrix(c: Trace, input: string) {
  const parts = input.split(':')
  check(parts.length === 2, 'Enter row values followed by a colon and column count.')
  const a = numbers(parts[0]),
    width = numbers(parts[1], 1)[0],
    height = a.length / width
  check(
    width >= 1 && width <= 4 && height > 0 && height <= 4 && Number.isInteger(height),
    'Use 1–4 complete rows and 1–4 columns, up to 16 cells.',
  )
  c.grid = seq(height).map((r) => a.slice(r * width, (r + 1) * width))
  c.v = { height, width }
  if (c.id === 'spiral') {
    const out: number[] = []
    c.auxiliary = [out]
    let top = 0,
      bottom = height - 1,
      left = 0,
      right = width - 1
    c.step(1, 'Start at the top left.', [], { top, bottom, left, right }, { kind: 'range' })
    function visit(line: number, row: number, col: number) {
      const x = a[row * width + col]
      out.push(x)
      c.step(
        line,
        'Append ' + x + ' from [' + row + ', ' + col + '].',
        [],
        { top, bottom, left, right, row, col, count: out.length },
        { kind: 'emit' },
      )
    }
    while (top <= bottom && left <= right) {
      for (let j = left; j <= right; j++) visit(2, top, j)
      top++
      for (let i = top; i <= bottom; i++) visit(3, i, right)
      right--
      if (top <= bottom) {
        for (let j = right; j >= left; j--) visit(4, bottom, j)
        bottom--
      }
      if (left <= right) {
        for (let i = bottom; i >= top; i--) visit(5, i, left)
        left++
      }
    }
    return c.finish(out)
  }
  const output: Cell[][] = seq(width).map(() => Array(height).fill('·'))
  c.auxiliary = output
  c.step(1, 'Reserve ' + width + ' rows of ' + height + ' cells.', [], {}, { kind: 'allocate' })
  for (let row = 0; row < height; row++)
    for (let col = 0; col < width; col++) {
      const value = c.grid[row][col],
        target = c.id === 'transpose' ? row : height - 1 - row
      c.step(2, `Read ${value} from [${row}, ${col}].`, [], { row, col, value }, { kind: 'read' })
      output[col][target] = value
      c.step(
        3,
        `Write ${value} to [${col}, ${target}].`,
        [],
        { row, col, toRow: col, toCol: target, value },
        { kind: 'write' },
      )
    }
  c.finish(output.map((r) => '[' + r.join(', ') + ']'))
}

type Entry = { key: number; count: number }
function frequency(c: Trace, a: number[], probe: boolean) {
  c.values = a
  let capacity = 4,
    size = 0,
    slots = seq(capacity).map(() => [] as Entry[])
  const index = (key: number) => ((key % capacity) + capacity) % capacity
  const show = (
    line: number,
    kind: 'read' | 'compare' | 'insert' | 'write' | 'move' | 'allocate',
    i: number,
    key: number,
    bucket: number,
    text: string,
  ) => {
    c.grid = slots.map((row) => row.map((e) => e.key + ' × ' + e.count))
    c.v = { capacity, size, load: size + '/' + capacity }
    c.step(line, text, [i], { key, home: index(key), bucket }, { kind })
  }
  a.forEach((key, i) => {
    let pos = index(key)
    show(1, 'read', i, key, pos, `floorMod(${key}, ${capacity}) = ${pos}.`)
    let hit: Entry | undefined
    if (probe) {
      while (slots[pos].length && slots[pos][0].key !== key) {
        show(2, 'compare', i, key, pos, `Collision at ${pos}. Probe ${(pos + 1) % capacity}.`)
        pos = (pos + 1) % capacity
      }
      hit = slots[pos][0]
    } else {
      for (const e of slots[pos]) {
        show(2, 'compare', i, key, pos, `Compare ${key} with ${e.key} in bucket ${pos}.`)
        if (e.key === key) {
          hit = e
          break
        }
      }
    }
    if (hit) {
      hit.count++
      show(3, 'write', i, key, pos, `Found ${key}. Frequency is now ${hit.count}.`)
      return
    }
    if ((size + 1) * 4 > capacity * 3) {
      const entries = slots.flat()
      capacity *= 2
      slots = seq(capacity).map(() => [])
      size = 0
      c.auxiliary = [entries.map((e) => e.key)]
      show(4, 'allocate', i, key, index(key), 'Next insert would exceed ¾ load. Double the capacity.')
      for (const entry of entries) {
        let j = index(entry.key)
        while (probe && slots[j].length) j = (j + 1) % capacity
        slots[j].push(entry)
        size++
        c.auxiliary[0].shift()
        show(4, 'move', i, entry.key, j, `Rehash ${entry.key} into bucket ${j}, keeping its count.`)
      }
      c.auxiliary = undefined
      pos = index(key)
      while (probe && slots[pos].length) pos = (pos + 1) % capacity
    }
    slots[pos].push({ key, count: 1 })
    size++
    show(5, 'insert', i, key, pos, `Store ${key} in bucket ${pos} with count 1.`)
  })
  const all = slots.flat()
  c.finish(
    all.map((e) => e.key + ' × ' + e.count),
    'Frequencies',
  )
}
