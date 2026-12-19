import { it, expect } from 'vitest'
import { exerciseTrace } from '../src/algorithms/exercises'
import { exercises, exerciseById } from '../src/data/exercises'
import { catalog } from '../src/data/catalog'
import { problems } from '../src/data/problems'
const trace = (id: string, raw: string) => exerciseTrace(exerciseById(id)!, raw)
for (const d of exercises)
  it(d.id + ' has a distinct bounded repeatable trace and related problem', () => {
    expect(catalog.some((c) => c.id === d.id)).toBe(false)
    expect(problems.some((p) => p.id === d.problem)).toBe(true)
    const frames = trace(d.id, d.input)
    expect(frames).toEqual(trace(d.id, d.input))
    expect(
      frames.every(
        (f, i) =>
          f.line >= 0 && f.line <= d.lines.length && f.event.ordinal === i && f.event.algorithm === d.id,
      ),
    ).toBe(true)
    expect(frames.at(-1)?.event.kind).toBe('complete')
  })
it('rotates or transposes every bounded rectangular shape', () => {
  for (let h = 1; h <= 4; h++)
    for (let w = 1; w <= 4; w++) {
      const a = Array.from({ length: w * h }, (_, i) => i - 6)
      const input = a.join(' ') + ':' + w
      const b = Array.from({ length: w }, (_, col) => a.filter((_, i) => i % w === col))
      expect(trace('transpose', input).at(-1)?.auxiliary).toEqual(b)
      expect(trace('rotateMatrix', input).at(-1)?.auxiliary).toEqual(b.map((r) => r.reverse()))
      const spiral = trace('spiral', input)
      expect(
        spiral
          .at(-1)
          ?.auxiliary?.[0].slice()
          .sort((a, b) => Number(a) - Number(b)),
      ).toEqual(a)
    }
  expect(trace('spiral', '1 2 3 4 5 6 7 8 9 10 11 12:4').at(-1)?.v.result).toBe(
    '[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]',
  )
})
it('rejects incomplete and oversized matrices', () => {
  for (const bad of ['1 2:3', '1 2:0', '3:1:1', '1 2 3 4 5:5', ':1', '1 2:'])
    expect(() => trace('transpose', bad)).toThrow()
})
for (const id of ['probeMap', 'chainMap'])
  it(id + ' resolves collisions, wraps and retains frequencies across multiple resizes', () => {
    const data = [-1, 3, 7, 3, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55]
    const f = trace(id, data.join(' '))
    const last = f.at(-1)!
    expect(last.v.capacity).toBe(32)
    expect(f.some((x) => x.event.kind === 'move')).toBe(true)
    const expected = new Map<number, number>()
    data.forEach((x) => expected.set(x, 1 + (expected.get(x) ?? 0)))
    expect(last.grid.flat().sort()).toEqual([...expected].map(([k, v]) => k + ' × ' + v).sort())
    expect(last.grid.every((row) => row.length <= 1)).toBe(id === 'probeMap')
    expect(f.find((x) => x.event.kind === 'insert' && x.v.key === 3)?.v.bucket).toBe(
      id === 'probeMap' ? 0 : 3,
    )
  })
