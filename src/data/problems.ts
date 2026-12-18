import local from './practice.json'
import contests from './contests.json'
import { type RecordData } from '../store'
export const problems = [...local, ...contests].map((row) => {
  const [platform, num, name, url, module, level, tags, rating] = row as [
    string,
    string,
    string,
    string,
    number,
    string,
    string,
    number,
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
  }
})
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
