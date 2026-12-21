import { it, expect } from 'vitest'
import { run } from '../src/algorithms'
import { transfer } from '../src/features/Hanoi'
import { prediction } from '../src/features/session'
for (let n = 1; n <= 8; n++)
  it('solves ' + n + ' disks optimally for each ordered pair of rods', () => {
    for (const source of [0, 1, 2])
      for (const target of [0, 1, 2]) {
        if (source === target) continue
        const list = run('hanoi', [n, source, target].join(' '))
        const state: number[][] = [[], [], []],
          disks = Array.from({ length: n }, (_, i) => n - i)
        state[source] = disks.slice()
        let moves = 0
        for (const f of list) {
          if (f.event.kind === 'move') {
            const u = 'ABC'.indexOf(String(f.v.src)),
              v = 'ABC'.indexOf(String(f.v.dst))
            const disk = state[u].pop()!
            // Disk d moves when the low bit of the one-based move number is 2^(d-1).
            moves++
            expect(disk).toBe(1 + Math.log2(moves & -moves))
            expect(f.v.disk).toBe(disk)
            expect(state[v].at(-1) ?? Infinity).toBeGreaterThan(disk)
            state[v].push(disk)
          }
          expect(f.grid).toEqual(state)
          expect(f.v.moves).toBe(moves)
          expect(f.calls.length).toBeLessThanOrEqual(n)
        }
        expect(moves).toBe(2 ** n - 1)
        expect(state[target]).toEqual(disks)
        expect(list[0].grid[source]).toEqual(disks)
        expect(list.at(-1)!.calls).toHaveLength(0)
        expect(list.at(-1)!.event.totals.return).toBe(moves)
      }
  })
it('rejects invalid or oversized stacks and impossible endpoints', () => {
  for (const bad of ['-1', '0', '9', '3.5', '9 0 1', '8 2 2', '2 3 1', '3 1', '3 1 2 3'])
    expect(() => run('hanoi', bad)).toThrow()
})
it('manual transfers preserve source state and enforce top order', () => {
  const a = [[3, 2], [], [1]]
  expect(transfer(a, 0, 2)).toBeUndefined()
  expect(transfer(a, 1, 2)).toBeUndefined()
  expect(transfer(a, 2, 1)).toEqual([[3, 2], [1], []])
  expect(a).toEqual([[3, 2], [], [1]])
})
it('derives prediction choices from deterministic operation arguments', () => {
  const list = run('hanoi')
  expect(prediction(list, 0, 0)?.answer).toBe('7')
  expect(prediction(list, 1, 1)?.answer).toBe('move(1,A,C,B)')
  expect(prediction(list, 2, 0)?.answer).toBe('C')
})
