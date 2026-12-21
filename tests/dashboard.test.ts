import { expect, it } from 'vitest'
import { blank, day, epoch } from '../src/store'
import { metrics } from '../src/features/Dashboard'
it('separates attempted and solved, due reviews, first predictions and rolling activity', () => {
  const m = metrics({
    ...blank,
    done: ['binary', 'binary', 'missing'],
    solved: ['a', 'a'],
    attempts: ['a', 'b'],
    review: { a: { due: epoch(), times: 0 }, b: { due: epoch() + 1, times: 1 } },
    activity: { [day()]: 2, [day(1)]: 3, [day(7)]: 1 },
    quizzes: { 'predict/bfs': [3, 4], binary: [5, 6] },
  })
  expect(m).toMatchObject({
    completed: 1,
    percent: 1,
    left: ['b'],
    week: 5,
    month: 6,
    streak: 2,
    solved: 1,
    due: ['a'],
    wins: 3,
    total: 4,
  })
  expect(metrics(blank).completed).toBe(0)
})
