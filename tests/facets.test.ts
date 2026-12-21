import { it, expect } from 'vitest'
import { queryProblems, problems, facets } from '../src/data/problems'
import { blank } from '../src/store'
const [a, b, c] = problems.map((p) => p.id)
const learner = {
  ...blank,
  attempts: [a, b],
  solved: [b],
  saved: [a],
  hard: [c],
  viewed: [b, c],
  review: { [b]: { times: 1, due: 7 }, [a]: { times: 2, due: 12 } },
}
function result(q: string) {
  return queryProblems(learner, new URLSearchParams(q), 10).map((p) => p.id)
}
it('distinguishes attempted, completed, challenging, due and scheduled', () => {
  for (const [name, values] of Object.entries({
    Solved: [b],
    Unsolved: [a],
    Attempted: [a, b],
    Bookmarked: [a],
    Hard: [c],
    Scheduled: [a, b],
    Revision: [b],
  }))
    expect(result('status=' + name)).toEqual(values)
  expect(result('status=Unattempted')).toEqual(problems.slice(2).map((p) => p.id))
  expect(result('status=Unsolved&status=Solved')).toEqual([a, b])
})
it('matches secondary patterns and topic aliases even when the primary tag differs', () => {
  const expected = problems.filter((p) => p.tags.toLowerCase().split(', ').includes('greedy'))
  expect(expected.some((p) => p.pattern !== 'greedy')).toBe(true)
  expect(result('pattern=greedy')).toEqual(expected.map((p) => p.id))
  expect(result('tag=brute+force')).toContain('Codeforces-4A')
  expect(result('module=18')).toContain(expected.find((p) => p.module !== 18)!.id)
  expect(result('algorithm=twoSum')).toContain('LeetCode-1')
  expect(result('platform=LeetCode&q=++TwO+++SuM++')).toEqual(
    problems
      .filter((p) => p.platform === 'LeetCode' && p.name.toLowerCase().includes('two sum'))
      .map((p) => p.id),
  )
  expect(result('q=abc200_')).toContain(problems.find((p) => p.num.startsWith('abc200_'))!.id)
  expect(result('q=Dynamic+Programming')).toContain('AtCoder-dp_a')
})
it('matches the raw inventory across rating, level and platform intersections', () => {
  const cases = [
    ['Codeforces', 'AtCoder'],
    ['CSES', 'HackerRank'],
    ['LeetCode', 'CodeChef', 'GeeksforGeeks'],
  ]
  for (const sites of cases)
    for (const level of facets.level) {
      const q = sites.map((s) => 'platform=' + s).join('&') + '&level=' + level
      expect(result(q)).toEqual(
        problems.filter((p) => sites.includes(p.platform) && p.level === level).map((p) => p.id),
      )
    }
  expect(result('platform=Codeforces&min=900&max=1100&pattern=greedy')).toEqual(
    problems
      .filter(
        (p) =>
          p.platform === 'Codeforces' &&
          p.rating >= 900 &&
          p.rating <= 1100 &&
          p.tags.split(', ').includes('greedy'),
      )
      .map((p) => p.id),
  )
  expect(result('max=800')).toEqual(problems.filter((p) => p.rating === 800).map((p) => p.id))
  expect(result('min=1500&max=800')).toEqual([])
  expect(result('access=Premium')).toEqual([])
})
it('sorts complete matches with viewed records first and stable tail', () => {
  const ids = result('sort=Recent')
  expect(ids.slice(0, 3)).toEqual([b, c, a])
  for (const mode of ['Recent', 'Title', 'Rating', 'Difficulty'])
    expect(new Set(result('sort=' + mode))).toEqual(new Set(problems.map((p) => p.id)))
})
