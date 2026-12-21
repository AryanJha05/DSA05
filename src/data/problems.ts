import local from './practice.json'
import contests from './contests.json'
import supplement from './supplement.json'
import beginner from './beginner.json'
import rated from './rated.json'
import { type RecordData } from '../store'
export const problems = [...local, ...contests, ...supplement, ...beginner, ...rated].map((row) => {
  const [platform, num, name, url, module, level, tags, rating, checked] = row as [
    string,
    string,
    string,
    string,
    number,
    string,
    string,
    number,
    string?,
  ]
  return {
    id: platform + '-' + num,
    platform,
    num,
    name,
    url,
    module,
    level,
    tags,
    rating,
    pattern: tags.split(', ')[0],
    checked: checked || '2026-12-18',
    source:
      platform === 'Codeforces'
        ? 'Codeforces problemset API'
        : platform === 'AtCoder' && checked
          ? 'AtCoder Problems indexes'
          : platform === 'CSES'
            ? 'CSES problem set'
            : platform + ' official listing',
    original: platform === 'LeetCode' || (platform === 'HackerRank' && !checked) ? level : undefined,
    access: 'Unknown',
  }
})
export const byId = new Map(problems.map((p) => [p.id, p]))
export type Problem = (typeof problems)[number]
export function filterProblems(
  data: RecordData,
  q: string,
  platform: string,
  level: string,
  module: string,
  pattern: string,
  status: string,
) {
  const lookup = new Set(
    status === 'Solved'
      ? data.solved
      : status === 'Bookmarked'
        ? data.saved
        : status === 'Revision'
          ? Object.keys(data.review)
          : data.attempts,
  )
  return problems.filter(
    (p) =>
      (!q || (p.name + ' ' + p.tags + ' ' + p.id).toLowerCase().includes(q.toLowerCase().trim())) &&
      (!platform || p.platform === platform) &&
      (!level || p.level === level) &&
      (!module || p.module === +module) &&
      (!pattern || p.pattern === pattern) &&
      (!status || lookup.has(p.id) === (status !== 'Unattempted')),
  )
}
