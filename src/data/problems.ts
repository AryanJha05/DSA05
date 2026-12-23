import local from './practice.json'
import contests from './contests.json'
import supplement from './supplement.json'
import beginner from './beginner.json'
import rated from './rated.json'
import { type RecordData } from '../store'
import { epoch } from '../calendar'
import { reviewedTags } from './problemTags'
import { catalog, unit, find } from './catalog'
import { coaching } from './coaching'
export const normalize = (v: string) => v.trim().replace(/\s+/g, ' ').toLowerCase()
const distinct = <T>(all: T[]) => Array.from(new Set(all))
const algorithms = new Map(catalog.map((d) => [normalize(d.title), d]))
const synonyms: Record<string, string> = {
  dp: 'dynamic programming',
  'educational dp': 'dynamic programming',
  hashmap: 'hashing',
  dsu: 'union-find',
  sortings: 'sorting',
  'prefix sums': 'prefix sum',
  'two-pointer': 'two pointers',
  'sliding window problems': 'sliding window',
  bitmasks: 'bit manipulation',
  'binary tree bfs': 'bfs',
  'binary tree dfs': 'dfs',
}
const topicTags: Record<string, number> = {
  strings: 3,
  string: 3,
  array: 2,
  arrays: 2,
  matrices: 2,
  hashing: 4,
  sorting: 5,
  'binary search': 6,
  'two pointers': 7,
  'sliding window': 7,
  'prefix sum': 7,
  'divide and conquer': 8,
  recursion: 8,
  backtracking: 9,
  'linked list': 10,
  stack: 11,
  queue: 12,
  trees: 13,
  'binary tree': 13,
  'binary search tree': 14,
  heap: 15,
  trie: 16,
  graphs: 17,
  'union-find': 17,
  'shortest paths': 17,
  'dfs and similar': 17,
  dfs: 17,
  bfs: 17,
  greedy: 18,
  'dynamic programming': 19,
  'bit manipulation': 20,
  'data structures': 21,
}
const methods = new Map(
  Object.entries({
    'binary search': 'binary',
    'union-find': 'dsu',
    bfs: 'bfs',
    dfs: 'dfs',
    'topological sorting': 'topo',
    'two pointers': 'pair',
    'sliding window': 'window',
    'prefix sum': 'prefix',
    'monotonic stack': 'greater',
    'heap sort': 'heap',
    'longest common subsequence': 'lcs',
  }),
)
// Keep the original curated LeetCode detail pages in the existing sitemap.
const indexedPractice = new Set(local.filter((row) => row[0] === 'LeetCode').map((row) => row[1]))
export const problems = [...local, ...contests, ...supplement, ...beginner, ...rated].map((row) => {
  const [platform, num, name, url, module, level, providerCategory, rating, checked] = row as [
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
  const id = platform + '-' + num
  const tags = reviewedTags[id] ?? providerCategory
  const subtopics = distinct(
    tags
      .split(/,\s*/)
      .map(normalize)
      .filter(Boolean),
  )
  const patterns = distinct(subtopics.map((t) => synonyms[t] ?? t))
  const custom = coaching[id]
  const match = algorithms.get(normalize(name))
  const tree = module === 13 || module === 14
  const related = patterns.map((t) => {
    if (tree && t === 'bfs') return 'level'
    if (tree && t === 'dfs') return 'pre'
    return methods.get(t)
  })
  const candidates = custom ? [custom[0]] : [match?.id, ...related]
  const labs = distinct(candidates.filter((id): id is string => !!id && !!find(id)))
  // A related learning example is not evidence that a problem belongs to its module.
  const topics = distinct([
    module,
    ...patterns
      .map((t) => {
        if ((t === 'bfs' || t === 'dfs') && module !== 17) return undefined
        return topicTags[t]
      })
      .filter((n): n is number => n !== undefined),
  ])
  const search = normalize(
    [name, id, platform, num, tags, ...patterns, ...topics.map((n) => unit(n).title)].join(' '),
  )
  return {
    id,
    indexable: platform === 'LeetCode' && indexedPractice.has(num),
    patterns,
    subtopics,
    labs,
    topics,
    search,
    platform,
    num,
    name,
    url,
    module,
    level,
    tags,
    providerCategory,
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
  return queryProblems(data, new URLSearchParams({ q, platform, level, module, pattern, status }))
}

export const sites = distinct(problems.map((p) => p.platform)).sort()
export const facets = {
  pattern: distinct(problems.flatMap((p) => p.patterns)).sort(),
  tag: distinct(problems.flatMap((p) => p.subtopics)).sort(),
  algorithm: distinct(problems.flatMap((p) => p.labs)).sort((a, b) =>
    find(a).title.localeCompare(find(b).title),
  ),
  module: distinct(problems.flatMap((p) => p.topics))
    .sort((a, b) => a - b)
    .map(String),
  level: ['Easy', 'Medium', 'Hard'].filter((l) => problems.some((p) => p.level === l)),
  platform: sites,
  status: [
    'Unattempted',
    'Unsolved',
    'Attempted',
    'Solved',
    'Bookmarked',
    'Revision',
    'Scheduled',
    'Hard',
  ],
  access: distinct(problems.map((p) => p.access)).filter((a) => a !== 'Unknown'),
}
export function queryProblems(data: RecordData, params: URLSearchParams, today = epoch()) {
  const all = (k: string) => params.getAll(k).filter(Boolean)
  const q = normalize(params.get('q') || '')
  const modules = all('module').map(Number),
    sites = all('platform'),
    bands = all('level'),
    tags = all('tag').map(normalize),
    labs = all('algorithm'),
    patterns = all('pattern').map((v) => synonyms[normalize(v)] ?? normalize(v)),
    access = all('access'),
    states = all('status'),
    sort = params.get('sort')
  const lo = params.get('min'),
    hi = params.get('max')
  const solved = new Set(data.solved),
    attempted = new Set([...data.attempts, ...solved]),
    saved = new Set(data.saved),
    hard = new Set(data.hard)
  function matches(status: string, id: string) {
    switch (status) {
      case 'Unattempted':
        return !attempted.has(id)
      case 'Unsolved':
        return attempted.has(id) && !solved.has(id)
      case 'Attempted':
        return attempted.has(id)
      case 'Solved':
        return solved.has(id)
      case 'Bookmarked':
        return saved.has(id)
      case 'Revision':
        return data.review[id]?.due <= today
      case 'Scheduled':
        return !!data.review[id]
      case 'Hard':
        return hard.has(id)
      default:
        return false
    }
  }
  const list = problems.filter(
    (p) =>
      (!q || p.search.includes(q)) &&
      (!sites.length || sites.includes(p.platform)) &&
      (!bands.length || bands.includes(p.level)) &&
      (!modules.length || modules.some((m) => p.topics.includes(m))) &&
      (!tags.length || tags.some((t) => p.subtopics.includes(t))) &&
      (!labs.length || labs.some((l) => p.labs.includes(l))) &&
      (!patterns.length || patterns.some((t) => p.patterns.includes(t) || normalize(p.pattern) === t)) &&
      (!states.length || states.some((v) => matches(v, p.id))) &&
      (!access.length || access.includes(p.access)) &&
      (!lo || (p.rating > 0 && p.rating >= Number(lo))) &&
      (!hi || (p.rating > 0 && p.rating <= Number(hi))),
  )
  if (sort === 'Title') list.sort((a, b) => a.name.localeCompare(b.name, 'en'))
  if (sort === 'Difficulty')
    list.sort((a, b) => facets.level.indexOf(a.level) - facets.level.indexOf(b.level))
  if (sort === 'Rating') list.sort((a, b) => (a.rating || Infinity) - (b.rating || Infinity))
  if (sort === 'Recent') {
    const rank = new Map(data.viewed.map((id, i) => [id, i]))
    list.sort((a, b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size))
  }
  return list
}
