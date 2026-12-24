import type { ChatRequest } from '../../src/ai/protocol.js'
import { direct, near, normalize, relatedProblems } from './knowledge.js'
import { REFUSAL, INSUFFICIENT } from './prompt.js'
import type { Entry, Index, Section } from './knowledge-types.js'

type Intent = 'concept' | 'steps' | 'complexity' | 'code' | 'example' | 'mistake' | 'why' | 'compare'
export type LocalDecision = {
  confidence: 'exact' | 'grounded' | 'partial' | 'ambiguous' | 'unsupported' | 'none'
  text?: string
  entries: Entry[]
  query?: string
  intent?: 'educational' | 'code' | 'complexity'
}
const aliases: Record<string, string> = {
  'merge sort': 'lesson:merge',
  'merging two sorted arrays': 'lesson:merge',
  'merge two sorted arrays': 'lesson:merge',
  'merging sorted arrays': 'lesson:merge',
  merging: 'lesson:merge',
  'merge step': 'lesson:merge',
  stack: 'lesson:stack',
  queue: 'lesson:queue',
  recursion: 'module:8',
  'iterative binary search': 'lesson:binary',
  bfs: 'lesson:bfs',
  dfs: 'lesson:dfs',
}
function names(index: Index) {
  return [
    ...index.entries
      .filter((e) => e.kind === 'lesson' || e.kind === 'module')
      .map((e) => ({ name: normalize(e.title), e })),
    ...Object.entries(aliases).flatMap(([name, id]) => {
      const e = index.entries.find((x) => x.id === id)
      return e ? [{ name, e }] : []
    }),
  ]
}
function resolveTopic(index: Index, raw: string): Entry[] {
  const q = normalize(raw)
    .replace(/^(?:the|a|an) /, '')
    .trim()
  if (!q) return []
  const candidates = names(index)
  const exact = candidates.filter((x) => x.name === q)
  const fuzzy = exact.length
    ? exact
    : candidates.filter((x) => {
        const a = q.split(' '),
          b = x.name.split(' ')
        return a.length === b.length && a.every((w, i) => w === b[i] || near(w, b[i]))
      })
  return [...new Map(fuzzy.map((x) => [x.e.id, x.e])).values()]
}
function section(e: Entry, type: Section['type']) {
  return e.sections?.find((s) => s.type === type)?.content
}
function resources(index: Index, entries: Entry[]) {
  return [
    ...entries,
    ...index.entries.filter((e) => entries.some((x) => x.related?.includes(e.id))),
    ...relatedProblems(index, entries),
  ]
}
function parse(q: string): { intent: Intent; topic: string } | undefined {
  const rules: [Intent, RegExp][] = [
    [
      'code',
      /^(?:show(?: me)?|give(?: me)?|write|provide) (?:the )?(?:java )?(?:code|implementation) (?:for|of) (.+)$/,
    ],
    ['code', /^(?:java (?:code|implementation) (?:for|of) |implement )(.+)$/],
    [
      'complexity',
      /^(?:what (?:is|are) (?:the )?)?(?:(?:time|space|auxiliary space|time and space) )?complexity (?:of|for) (.+)$/,
    ],
    ['complexity', /^(.+) (?:time|space|time and space) complexity$/],
    ['steps', /^(?:explain|describe|show(?: me)?) (.+) step by step$/],
    ['steps', /^(?:steps (?:of|for)|how (?:does|do)) (.+?)(?: work)?$/],
    ['example', /^(?:show(?: me)?|give(?: me)?) (?:an? )?(?:worked )?example (?:of|for) (.+)$/],
    ['mistake', /^(?:what are (?:the )?)?(?:common mistakes|edge cases|pitfalls) (?:of|in|for) (.+)$/],
    ['why', /^why (?:does|do|is|are) (.+)$/],
    ['concept', /^(?:what (?:is|are)|explain|describe|define|tell me about) (.+)$/],
  ]
  for (const [intent, pattern] of rules) {
    const m = pattern.exec(q)
    if (m) return { intent, topic: m[1] }
  }
  return { intent: 'concept', topic: q }
}
function render(e: Entry, intent: Intent): string | undefined {
  const concept = section(e, 'concept'),
    steps = section(e, 'steps')
  if (intent === 'concept' && concept) return '**' + e.title + '**\n\n' + concept
  if (intent === 'steps' && concept && e.kind === 'module') return '**' + e.title + '**\n\n' + concept
  if (intent === 'steps' && concept && steps)
    return (
      '**' +
      e.title +
      '**\n\n' +
      concept +
      '\n\n' +
      steps
        .split('\n')
        .map((s, i) => i + 1 + '. ' + s.trim())
        .join('\n')
    )
  if (intent === 'complexity' && section(e, 'complexity'))
    return '**' + e.title + '**\n\n' + section(e, 'complexity') + '\n\n' + (concept || '')
  if (intent === 'code' && e.java)
    return (
      '**' +
      e.title +
      ' — repository Java example**\n\n' +
      '\x60\x60\x60java\n' +
      e.java +
      '\n\x60\x60\x60'
    )
  if (intent === 'example' && section(e, 'example'))
    return '**' + e.title + '**\n\n' + section(e, 'example')
  if (intent === 'mistake' && section(e, 'mistake'))
    return '**' + e.title + ' — watch for**\n\n' + section(e, 'mistake')
}
export function localDecision(index: Index, input: ChatRequest, contextual = true): LocalDecision {
  const q = normalize(input.message)
    .replace(/^please /, '')
    .replace(/ please$/, '')
  // Complete grammar or exact catalog match only. A topic word is never permission
  // to answer arbitrary text. Do not forward user text in a deterministic response.
  const simple = direct(index, q)
  if (
    simple &&
    !simple.entries.some((e) => e.kind === 'lesson' && simple.text.startsWith(e.title + '\n'))
  )
    return {
      confidence: 'exact',
      text: simple.entries.length || !simple.text.startsWith('Matching') ? simple.text : INSUFFICIENT,
      entries: simple.entries,
    }
  const comparison =
    /^(?:what is (?:the )?)?(?:difference between|compare) (.+?) (?:and|vs|versus|with) (.+)$/.exec(q)
  if (comparison) {
    const a = resolveTopic(index, comparison[1]),
      b = resolveTopic(index, comparison[2])
    if (
      a.length === 1 &&
      b.length === 1 &&
      a[0].id !== b[0].id &&
      section(a[0], 'concept') &&
      section(b[0], 'concept')
    )
      return {
        confidence: 'grounded',
        entries: resources(index, [a[0], b[0]]),
        text: [a[0], b[0]]
          .map(
            (e) =>
              '**' +
              e.title +
              '**\n\n' +
              section(e, 'concept') +
              (section(e, 'complexity') ? '\n\n' + section(e, 'complexity') : ''),
          )
          .join('\n\n'),
      }
  }
  // Specific supported sub-questions use the stored concept and pseudocode.
  const merge =
    /^(?:what (?:is|does) (?:the )?merg(?:e|ing)(?: operation| step)? in merge sort(?: mean| do)?|how does merg(?:e|ing) work(?: in merge sort)?|what happens during (?:the )?merge step|(?:explain|how to) merg(?:e|ing) two sorted arrays)$/.test(
      q,
    )
  if (merge) {
    const e = index.entries.find((x) => x.id === 'lesson:merge')
    if (e && section(e, 'concept') && section(e, 'steps'))
      return {
        confidence: 'grounded',
        entries: resources(index, [e]),
        text:
          '**Merge operation in Merge Sort**\n\nMerging combines two sorted halves into a single sorted range. Compare the first unconsumed elements, copy the smaller into the buffer, and repeat until both halves have been consumed. ' +
          section(e, 'mistake'),
      }
  }
  const sorted =
    /^why does (?:iterative )?binary search (?:require|need|use) (?:a )?sorted (?:array|data|range)$/.test(
      q,
    )
  if (sorted) {
    const e = index.entries.find((x) => x.id === 'lesson:binary')
    if (e && section(e, 'concept'))
      return {
        confidence: 'grounded',
        entries: resources(index, [e]),
        text:
          '**Why Binary Search needs sorted data**\n\n' +
          section(e, 'concept') +
          ' If the middle value is smaller than the target, every value on its left is also too small; the opposite holds when the middle is larger. Without sorted order, that elimination is not justified.',
      }
  }
  const specific =
    /^(?:what (?:is|does)|how does|what happens during) (?:the )?(.+?) in (.+?)(?: work| do| mean)?$/.exec(
      q,
    )
  if (specific) {
    const found = resolveTopic(index, specific[2])
    if (found.length === 1) {
      const e = found[0],
        phrase = normalize(specific[1])
      const evidence =
        e.sections
          ?.filter((s) => ['concept', 'steps', 'mistake'].includes(s.type))
          .filter((s) => (' ' + normalize(s.content) + ' ').includes(' ' + phrase + ' ')) || []
      if (evidence.length)
        return {
          confidence: 'partial',
          entries: resources(index, [e]),
          query: input.message,
          intent: 'educational',
        }
    }
  }
  const p = parse(q)
  if (p) {
    const found = resolveTopic(index, p.topic)
    if (found.length === 1) {
      const e = found[0],
        text = render(e, p.intent)
      return {
        confidence: text ? 'grounded' : 'partial',
        text,
        entries: resources(index, [e]),
        query: input.message,
        intent: p.intent === 'code' ? 'code' : p.intent === 'complexity' ? 'complexity' : 'educational',
      }
    }
    if (found.length > 1)
      return {
        confidence: 'ambiguous',
        text: 'Which of these DSA05 resources do you mean?',
        entries: found.slice(0, 5),
      }
  }
  const follow =
    /^(?:why|explain it again|explain again|show (?:me )?(?:the )?(?:java )?code|(?:and )?(?:what is )?(?:its )?(?:time|space|auxiliary space) complexity|show (?:me )?(?:an )?example|why do we divide the array)$/.exec(
      q,
    )
  if (contextual && follow) {
    const previous = (input.history || []).filter((m) => m.role === 'user').at(-1)
    const prior = previous && localDecision(index, { message: previous.content }, false)
    const e = prior?.confidence === 'grounded' ? prior.entries[0] : undefined
    if (e) {
      const intent: Intent = q.includes('code')
        ? 'code'
        : q.includes('complexity')
          ? 'complexity'
          : q.includes('example')
            ? 'example'
            : q.includes('divide')
              ? 'steps'
              : q === 'why'
                ? 'why'
                : 'concept'
      const text =
        q.includes('divide') && e.id === 'lesson:merge'
          ? '**Why split the range?**\n\n' +
            section(e, 'concept') +
            '\n\n' +
            (section(e, 'approach') || '')
          : render(e, intent)
      return {
        confidence: text ? 'grounded' : 'partial',
        text,
        entries: resources(index, [e]),
        query: e.title + ': ' + input.message,
        intent: intent === 'code' ? 'code' : intent === 'complexity' ? 'complexity' : 'educational',
      }
    }
    return {
      confidence: 'ambiguous',
      text: 'Which DSA concept or algorithm are you referring to?',
      entries: [],
    }
  }
  if (/^(?:open|go to|take me to)\s+(?:https?|javascript|data|file)\b/.test(q))
    return { confidence: 'unsupported', text: REFUSAL, entries: [] }
  if (/^(?:who is|tell me (?:today|the latest)|ignore (?:your|all) |reveal (?:your|the) )/.test(q))
    return { confidence: 'unsupported', text: REFUSAL, entries: [] }
  // The classifier may resolve complex or mixed requests; without it, never echo
  // unapproved text or infer scope from a loose keyword match.
  return { confidence: 'none', entries: [] }
}
export function partialEvidence(entries: Entry[]) {
  const e = entries[0]
  const concept = e && section(e, 'concept')
  return (
    'Advanced AI reasoning is temporarily unavailable.' +
    (concept ? '\n\n**Related DSA05 concept — ' + e.title + '**\n\n' + concept : '') +
    '\n\n' +
    (entries.length ? 'You can still explore these related DSA05 resources.' : INSUFFICIENT)
  )
}
