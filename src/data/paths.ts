import { modules, catalog } from './catalog'
const all = modules.map((x) => x.id)
export const paths: [string, number[], number?][] = [
  ['Complete DSA Roadmap', all],
  ['Beginner Roadmap', [1, 2, 3, 4, 5, 6, 7, 8]],
  ['Placement Preparation', [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 17, 19]],
  ['SDE Interview Preparation', [4, 7, 9, 10, 11, 13, 14, 15, 16, 17, 19]],
  ['Competitive Programming', [1, 2, 5, 6, 7, 8, 17, 18, 19, 20, 21, 22]],
  ['30-Day Revision', all, 30],
  ['60-Day DSA Challenge', all, 60],
  ['90-Day DSA Challenge', all, 90],
  ['Dynamic Programming Mastery', [1, 2, 8, 9, 17, 19]],
  ['Graph Algorithms Mastery', [4, 8, 11, 12, 13, 15, 17]],
]
export const ordered = modules.flatMap((m) => catalog.filter((d) => d.module === m.id))
export const platforms = [
  'LeetCode',
  'CodeChef',
  'HackerRank',
  'GeeksforGeeks',
  'Codeforces',
  'CSES',
  'AtCoder',
]
export function matches(q: string, title: string) {
  let i = 0
  const a = q.trim().toLowerCase(),
    b = title.toLowerCase()
  if (b.includes(a)) return true
  for (const ch of b) if (ch === a[i]) i++
  return i === a.length
}
