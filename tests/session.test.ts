import { it, expect } from 'vitest'
import { catalog, find } from '../src/data/catalog'
import { choices, lane, changes, metrics, prediction } from '../src/features/session'
import { run } from '../src/algorithms'
import { example } from '../src/algorithms/core'

it('offers unique answers with actual next-step feedback on every default trace', () => {
  for (const d of catalog) {
    const frames = run(d.id)
    for (const i of [0, 1, Math.floor(frames.length / 2), frames.length - 2]) {
      for (const wins of [0, 2, 5]) {
        const question = prediction(frames, i, wins)
        if (!question) continue
        expect(new Set(question.options).size).toEqual(question.options.length)
        expect(question.options).toContain(question.answer)
        expect(question.explanation).toBe(frames[i + 1].text)
      }
    }
  }
})
it('answers follow the inequality and matching search or DP state', () => {
  expect(prediction(run('bubble', '1 1 3'), 0, 0)?.answer).toBe('No')
  expect(prediction(run('bubble', '2 1'), 0, 0)?.answer).toBe('Yes')
  expect(prediction(run('reverse', '2 2 2'), 0, 0)?.answer).toBe('null')
  expect(prediction(run('middle', '2 2 2'), 0, 0)?.answer).toBe('#1')
  expect(prediction(run('binary', '1 3 5 7 9:7'), 0, 3)?.answer).toBe('[3, 4]')
  expect(prediction(run('lcs', 'ab:ac'), 1, 2)?.answer).toBe('1')
})
it('compares equivalent tasks with independent operation counts and bounded recursion', () => {
  expect(lane('recBinary', ':0', example()).at(-1)?.v.result).toBe('-1')
  expect(choices(find('bfs'))).toEqual(['dfs'])
  expect(choices(find('linear'))).toEqual(['binary', 'recBinary'])
  expect(() => lane('binary', '4 3 1:4', example())).toThrow(/sorted/)
  for (let n = 0; n <= 10; n++) {
    const results = ['fib', 'fibDP', 'memo'].map((id) => lane(id, String(n), example()).at(-1)?.v.result)
    expect(new Set(results).size).toBe(1)
  }
  const frames = run('bubble', '3 2 1')
  expect(changes(frames[1], frames[0])).toContain('A[0]  3 → 2')
  expect(metrics(frames.at(-1)!)).toContain('3 swaps')
  expect(metrics(run('selection', '3 2 1').at(-1)!)).toContain('1 swap')
})
