import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sourceSchema } from '../../src/ai/protocol.js'
import type { Entry, Index } from './knowledge-types.js'

let cached: Index | undefined
export function knowledge(): Index {
  if (cached) return cached
  const data = JSON.parse(
    readFileSync(resolve(process.cwd(), 'server/ai/generated/knowledge.json'), 'utf8'),
  ) as Index
  if (data.version !== 1 || !Array.isArray(data.entries) || !data.entries.length)
    throw Error('Knowledge unavailable')
  return (cached = data)
}
const stop = new Set(
  'a an the what is are can you me my i please how does do to of in on for and or with about find show open take where learn explain again why code java implementation question questions problem problems lesson lessons visualization visualizer algorithm algorithms dsa dsa05 practice give five three two one beginner beginners medium easy hard'.split(
    ' ',
  ),
)
export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\bdp\b/g, 'dynamic programming')
    .replace(/\bbreadth first search\b/g, 'bfs')
    .replace(/\bdepth first search\b/g, 'dfs')
    .replace(/\bhashmap\b/g, 'hashing')
    .replace(/\bgraphs\b/g, 'graph')
    .replace(/\btrees\b/g, 'tree')
    .replace(/\barrays\b/g, 'array')
    .replace(/\bleet code\b|\blc\b/g, 'leetcode')
}
function tokens(s: string) {
  return normalize(s)
    .split(' ')
    .filter((x) => x.length > 1 && !stop.has(x))
}
export function near(a: string, b: string) {
  if (a === b) return true
  if (a.length === b.length && a.length >= 5) {
    const diffs = [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0)
    if (
      diffs.length === 2 &&
      diffs[1] === diffs[0] + 1 &&
      a[diffs[0]] === b[diffs[1]] &&
      a[diffs[1]] === b[diffs[0]]
    )
      return true
  }
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0,
    j = 0,
    edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
      continue
    }
    if (++edits > 1) return false
    if (a.length >= b.length) i++
    if (b.length >= a.length) j++
  }
  return edits + a.length - i + b.length - j <= 1
}
export function search(index: Index, query: string, kind?: Entry['kind'], limit = 5): Entry[] {
  const q = normalize(query),
    words = [...new Set(tokens(query).filter((w) => !/^\d+$/.test(w)))]
  const number =
    /\b(leetcode|codeforces|codechef|hackerrank|geeksforgeeks|cses|atcoder)\s+(?:question |problem )?(.+)$/.exec(
      q,
    )
  if (number) {
    const exact = index.entries.filter(
      (e) =>
        e.kind === 'problem' &&
        normalize(e.platform || '') === number[1] &&
        normalize(e.number || '') === number[2],
    )
    if (exact.length || /^(?:\d+[a-z]?|[a-z]+\d+[a-z]?(?: [a-z0-9]+)?)$/.test(number[2]))
      return exact.slice(0, limit)
  }
  const level = /\b(easy|medium|hard|beginners?)\b/.exec(q)?.[1]
  const band = level?.startsWith('beginner') ? 'easy' : level
  const platform = [
    'leetcode',
    'codeforces',
    'codechef',
    'hackerrank',
    'geeksforgeeks',
    'cses',
    'atcoder',
  ].find((p) => q.includes(p))
  const topicAliases: Record<string, number[]> = {
    graph: [17],
    tree: [13, 14],
    'dynamic programming': [19],
    array: [2],
    sorting: [5],
    'binary search': [6],
    'linked list': [10],
    stack: [11],
    queue: [12],
    hashing: [4],
    string: [3],
    recursion: [8],
    backtracking: [9],
  }
  const requestedTopic =
    kind === 'problem' && /\b(problems|questions|practice|easy|medium|hard|beginner|beginners)\b/.test(q)
      ? Object.entries(topicAliases)
          .sort((a, b) => b[0].length - a[0].length)
          .find(([name]) => (' ' + q + ' ').includes(' ' + name + ' '))?.[1]
      : undefined
  const records = index.entries.filter(
    (e) =>
      (!kind || e.kind === kind) &&
      (!requestedTopic || e.topics?.some((t) => requestedTopic.includes(t))) &&
      (!band || e.kind !== 'problem' || e.level?.toLowerCase() === band) &&
      (!platform || e.kind !== 'problem' || normalize(e.platform || '') === platform),
  )
  const rows = records.map((e) => ({
    e,
    title: normalize(e.title),
    key: normalize(e.keywords),
    ts: tokens(e.title),
    ks: tokens(e.keywords),
  }))
  const dfs = new Map(words.map((w) => [w, rows.filter((r) => r.ks.includes(w)).length]))
  return rows
    .map(({ e, title, key, ts, ks }) => {
      let score = 0,
        matched = 0
      for (const w of words) {
        const weight = 1 + Math.log((records.length + 1) / ((dfs.get(w) || 0) + 1))
        if (ts.includes(w)) {
          score += 5 * weight
          matched++
        } else if (ks.includes(w)) {
          score += 2 * weight
          matched++
        } else if (ts.some((t) => near(w, t))) {
          score += 2 * weight
          matched++
        }
      }
      if (title && q === title) score += 100
      else if (title && (' ' + q + ' ').includes(' ' + title + ' ')) score += 30
      if (key === q) score += 25
      if (e.kind === 'lesson') score += matched ? 3 : 0
      if (e.kind === 'visualization' && !kind) score -= matched ? 2 : 0
      if (
        !matched &&
        score === 0 &&
        kind === 'problem' &&
        (band || platform || requestedTopic) &&
        words.every((w) => w === platform || /^\d+$/.test(w))
      )
        score = 1
      return { e, score, matched }
    })
    .filter(
      (x) =>
        x.score > 0 && (words.length < 3 || x.matched >= Math.ceil(words.length / 2) || x.score >= 30),
    )
    .sort((a, b) => b.score - a.score || a.e.id.localeCompare(b.e.id))
    .slice(0, limit)
    .map((x) => x.e)
}
// Educational retrieval must not rank unrelated contest titles above a named lesson.
export function educationalSearch(index: Index, query: string, kind?: Entry['kind']) {
  const q = ' ' + normalize(query) + ' '
  const explicit = /\b(leetcode|codeforces|codechef|hackerrank|geeksforgeeks|cses|atcoder)\b/.test(q)
  const exact = index.entries.filter(
    (e) => e.kind === 'lesson' && q.includes(' ' + normalize(e.title) + ' '),
  )
  if (exact.length && !explicit && !kind)
    return exact.sort((a, b) => b.title.length - a.title.length).slice(0, 2)
  const records = index.entries.filter(
    (e) =>
      e.kind !== 'visualization' &&
      (e.kind !== 'problem' ||
        explicit ||
        (!exact.length && normalize(e.title).length >= 5 && q.includes(' ' + normalize(e.title) + ' '))),
  )
  return search({ version: 1, entries: records }, query, kind, 5)
}
export function relatedProblems(index: Index, selected: Entry[]) {
  const ids = new Set(selected.map((e) => e.id))
  const titles = new Set(
    selected.filter((e) => e.kind === 'lesson' || e.kind === 'pattern').map((e) => normalize(e.title)),
  )
  return index.entries
    .filter(
      (e) =>
        e.kind === 'problem' &&
        (e.related?.some((id) => ids.has(id)) || e.tags?.some((tag) => titles.has(normalize(tag)))),
    )
    .sort(
      (a, b) =>
        Number(b.platform === 'LeetCode') - Number(a.platform === 'LeetCode') ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 2)
}
export function references(index: Index, selected: Entry[]) {
  const ids = new Set<string>()
  const result: { id: string; title: string; route: string; detail: string }[] = []
  for (const candidate of selected) {
    const e = index.entries.find((x) => x.id === candidate.id)
    if (!e) continue
    if (ids.has(e.id) || result.length >= 6) continue
    ids.add(e.id)
    result.push({
      id: e.id,
      title:
        e.title +
        (e.kind === 'visualization' ? ' · Visualization' : e.kind === 'lesson' ? ' · Lesson' : ''),
      route: e.route,
      detail: [
        e.platform,
        e.number,
        e.level,
        e.kind === 'problem' ? e.tags?.slice(0, 3).join(', ') : undefined,
      ]
        .filter(Boolean)
        .join(' · '),
    })
  }
  // Resolve only IDs from the authoritative index; no model URLs are accepted.
  return result.filter((r) => sourceSchema.safeParse(r).success)
}
export function direct(index: Index, message: string) {
  const q = normalize(message)
  if (/^(hi|hello|hey|thanks|thank you|good morning|good evening)$/.test(q))
    return {
      text: 'Hi! I am Aryan, your DSA05 AI assistant. How can I help with DSA?',
      entries: [] as Entry[],
    }
  if (/^(who are you|what is your name|are you aryan|are you aryan jha)$/.test(q))
    return {
      text: 'I am Aryan, the AI learning assistant of DSA05, created by Aryan Jha. I am not the human creator.',
      entries: [] as Entry[],
    }
  // Only exact lesson titles (or a narrow definition request) qualify. Never
  // extract a topic from an arbitrary mixed-topic or instruction-bearing message.
  const topic = q.replace(/^what (?:is|are) (?:the )?/, '')
  const lessons = index.entries.filter((e) => e.kind === 'lesson' && normalize(e.title) === topic)
  if (lessons.length === 1) {
    const lesson = lessons[0]
    const related = index.entries.filter((e) => lesson.related?.includes(e.id))
    return {
      text: lesson.title + '\n\n' + lesson.content,
      entries: [lesson, ...related, ...relatedProblems(index, [lesson])],
    }
  }
  const nav =
    /^(?:please )?(?:open|take me to|where (?:is|can i (?:find|change|practice|learn))|show(?: me)?|find|go to)\s+(.+)$/.exec(
      q,
    )
  if (!nav) return
  const target = nav[1]
    .replace(/\b(easy|medium|hard) difficulty\b/g, '$1')
    .replace(/^the /, '')
    .replace(/\bpage$/, '')
    .trim()
  const pages: Record<string, string> = {
    playground: '/playground',
    revision: '/revision',
    'interview preparation': '/interview',
    'interview prep': '/interview',
    'my profile': '/profiles',
    profile: '/profiles',
    profiles: '/profiles',
    settings: '/settings',
    dashboard: '/dashboard',
    roadmap: '/roadmap',
    bookmarks: '/bookmarks',
    'problem library': '/problems',
    visualizers: '/visualizers',
  }
  const page = Object.hasOwn(pages, target) ? pages[target] : undefined
  if (page)
    return {
      text: 'Open this DSA05 resource:',
      entries: index.entries.filter((e) => e.id === 'page:' + page),
    }
  const exact = index.entries.filter(
    (e) =>
      normalize(e.title) === target &&
      (e.kind === 'lesson' || e.kind === 'problem' || e.kind === 'visualization'),
  )
  const provider =
    /^(leetcode|codeforces|codechef|hackerrank|geeksforgeeks|cses|atcoder) (?:question |problem )?(.+)$/.exec(
      target,
    )
  if (provider) {
    const hits = index.entries.filter(
      (e) =>
        e.kind === 'problem' &&
        normalize(e.platform || '') === provider[1] &&
        normalize(e.number || '') === provider[2],
    )
    if (hits.length || /^(?:\d+[a-z]?|[a-z]+\d+[a-z]?(?: [a-z0-9]+)?)$/.test(provider[2]))
      return { text: 'Matching DSA05 practice records:', entries: hits.slice(0, 5) }
  }
  if (exact.length) {
    const chosen = nav[0].startsWith('find')
      ? exact.filter((e) => e.kind === 'problem')
      : exact.filter((e) => e.kind === 'lesson' || e.kind === 'visualization')
    return { text: 'Matching DSA05 resources:', entries: (chosen.length ? chosen : exact).slice(0, 6) }
  }
  const vis = /^(.+) visualization$/.exec(target)
  const group = index.entries.find((e) => e.kind === 'module' && normalize(e.title) === target)
  if (group && !q.startsWith('where can i practice '))
    return { text: 'Explore this DSA05 module:', entries: [group] }
  const list =
    /^(?:(?:[1-6]|one|two|three|four|five|six) )?(?:(easy|medium|hard|beginner) )?(graph|tree|dynamic programming|binary search|array|sorting|linked list|stack|queue|hashing|recursion|backtracking)(?: questions| problems| practice problems| questions for beginners)?$/.exec(
      target,
    )
  if (list && /questions|problems|practice/.test(q)) {
    const countWords: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }
    const first = target.split(' ')[0]
    const hits = search(
      index,
      target + ' problems',
      'problem',
      /^[1-6]$/.test(first) ? Number(first) : countWords[first] || 5,
    )
    return { text: 'Matching DSA05 practice records:', entries: hits }
  }
  if (vis) {
    const hits = index.entries
      .filter(
        (e) =>
          e.kind === 'visualization' &&
          (normalize(e.title) === vis[1] || normalize(e.id.replace('visual:', '')) === vis[1]),
      )
      .slice(0, 3)
    if (hits.length) return { text: 'Matching DSA05 visualizations:', entries: hits }
  }
}
