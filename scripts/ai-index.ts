import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog, modules, unit } from '../src/data/catalog'
import { problems } from '../src/data/problems'
import { programs } from '../src/data/programs'
import { teaching } from '../src/data/teaching'
import { coaching } from '../src/data/coaching'
import { patterns } from '../src/data/patterns'
import { paths } from '../src/data/paths'
import { exercises, exerciseUrl } from '../src/data/exercises'
import { exerciseCode } from '../src/data/exerciseCode'
import { basicRoutes, metadata } from '../src/seo'
import type { Entry, Index, Section } from '../server/ai/knowledge-types'

export function buildIndex(): Index {
  const entries: Entry[] = []
  for (const d of catalog) {
    const program = programs[d.id]
    const info = teaching[d.module - 1]
    const sections: Section[] = (
      [
        ['concept', d.concept],
        ['steps', d.lines.join('\n')],
        [
          'complexity',
          'Time: ' +
            d.time +
            '; Space: ' +
            d.space +
            ' (bounds for the catalog implementation, not necessarily a single operation).',
        ],
        ['mistake', d.tip],
        [
          'example',
          program
            ? 'Example input: ' +
              program.input +
              '\nExpected output: ' +
              program.expected +
              (program.note ? '\n' + program.note : '')
            : '',
        ],
        ['approach', info.question + '\n' + info.answer + '\n' + info.extra],
        ['code', program?.code[0] || ''],
      ] as [Section['type'], string][]
    )
      .filter(([, content]) => !!content)
      .map(([type, content]) => ({
        id: 'lesson:' + d.id + ':' + type,
        parent: 'lesson:' + d.id,
        type,
        content,
      }))
    const common = {
      title: d.title,
      module: d.module,
      level: d.level,
      keywords: d.title + ' ' + unit(d.module).title + ' ' + d.id,
      content: [d.concept, 'Time: ' + d.time, 'Space: ' + d.space, d.tip, d.lines.join('; ')].join('\n'),
      java: program?.code[0],
      sections,
    }
    entries.push({
      ...common,
      id: 'lesson:' + d.id,
      kind: 'lesson',
      route: '/learn/' + d.id,
      related: ['visual:' + d.id],
    })
    entries.push({
      ...common,
      id: 'visual:' + d.id,
      kind: 'visualization',
      route: '/lab/' + d.id,
      related: ['lesson:' + d.id],
      sections: undefined,
    })
  }
  for (const d of exercises) {
    entries.push({
      id: 'visual:' + d.id,
      title: d.title,
      kind: 'visualization',
      route: exerciseUrl(d),
      keywords: d.title + ' ' + unit(d.module).title,
      module: d.module,
      level: d.level,
      content: [d.concept, d.time, d.space, d.tip, d.lines.join('; ')].join('\n'),
      java: exerciseCode(d.id),
      related: ['lesson:' + d.parent, 'problem:' + d.problem],
    })
  }
  for (const p of problems) {
    const guide = coaching[p.id]
    entries.push({
      id: 'problem:' + p.id,
      title: p.name,
      kind: 'problem',
      route: '/problems/' + p.id,
      keywords: p.search,
      module: p.module,
      level: p.level,
      platform: p.platform,
      number: p.num,
      topics: p.topics,
      tags: [...p.patterns, ...p.subtopics],
      related: p.labs.map((x) => 'lesson:' + x),
      content: [p.platform + ' ' + p.num, p.level, p.tags, ...(guide ? guide.slice(1) : [])].join('\n'),
      sections: guide
        ? guide
            .slice(1)
            .map((content, n) => ({
              id: 'problem:' + p.id + ':coaching-' + n,
              parent: 'problem:' + p.id,
              type: n === 0 ? 'concept' : n === 1 ? 'approach' : 'steps',
              content,
            }))
        : undefined,
    })
  }
  for (const m of modules) {
    const n = teaching[m.id - 1]
    entries.push({
      id: 'module:' + m.id,
      title: m.title,
      kind: 'module',
      module: m.id,
      route: '/learn?q=' + encodeURIComponent(m.title),
      keywords: [m.title, ...m.topics].join(' '),
      content: [n.intro, n.question, n.answer, n.extra, 'Syllabus: ' + m.topics.join(', ')].join('\n'),
      sections: (
        [
          ['concept', n.intro],
          ['approach', n.question + '\n' + n.answer + '\n' + n.extra],
        ] as [Section['type'], string][]
      ).map(([type, content]) => ({
        id: 'module:' + m.id + ':' + type,
        parent: 'module:' + m.id,
        type,
        content,
      })),
    })
  }
  for (const p of patterns)
    entries.push({
      id: 'pattern:' + p.id + ':' + p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: p.title,
      kind: 'pattern',
      route: '/patterns?q=' + encodeURIComponent(p.title),
      keywords: p.title,
      content: [p.when, p.avoid, p.template, p.example].join('\n'),
      related: ['lesson:' + p.id],
    })
  paths.forEach(([title, order, days], i) =>
    entries.push({
      id: 'roadmap:' + i,
      title,
      kind: 'roadmap',
      route: '/roadmap?path=' + i,
      keywords: title,
      content: (days ? days + ' days. ' : '') + order.map((n) => unit(n).title).join(' → '),
    }),
  )
  const aliases: Record<string, string> = {
    '/': 'home homepage',
    '/home': 'study workspace',
    '/profiles': 'profile change switch learner',
    '/playground': 'playground editor coding sandbox',
    '/interview': 'interview preparation placement',
    '/revision': 'revision review flashcards cheat sheets',
    '/problems': 'practice problem library',
    '/learn': 'learn lessons',
    '/visualizers': 'visualizations visualizers labs',
    '/settings': 'settings preferences backup',
    '/roadmap': 'roadmap study plan',
    '/patterns': 'patterns library',
    '/bookmarks': 'bookmarks saved',
    '/dashboard': 'dashboard progress',
  }
  // Index only selected, public learning and feature sections of README, not repository
  // operations, contribution instructions, private data or arbitrary files.
  const readme = readFileSync('README.md', 'utf8')
  const publicSections = [
    'Learn, demonstrate or contribute',
    'A first study session',
    'Keep your progress',
  ]
  const platformFacts = publicSections.map((section) => {
    const text = readme.split('## ' + section + '\n')[1]?.split('\n## ')[0] || ''
    return text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .trim()
  })
  for (const route of basicRoutes.filter((x) => x !== '/404')) {
    const m = metadata(route)
    entries.push({
      id: 'page:' + route,
      title: m.title.replace(/ \| DSA05$/, ''),
      kind: 'page',
      route,
      keywords: aliases[route] || route.slice(1),
      content:
        m.description +
        (route === '/about'
          ? '\n' + platformFacts.slice(0, 2).join('\n')
          : ['/profiles', '/settings', '/privacy'].includes(route)
            ? '\n' + platformFacts[2]
            : ''),
    })
  }
  const ids = new Set(entries.map((e) => e.id))
  assert.equal(ids.size, entries.length)
  assert.equal(entries.filter((e) => e.kind === 'problem').length, problems.length)
  assert.equal(
    entries.filter((e) => e.kind === 'visualization').length,
    catalog.length + exercises.length,
  )
  const routes = new Set([
    ...basicRoutes,
    ...catalog.flatMap((d) => ['/learn/' + d.id, '/lab/' + d.id, '/playground/' + d.id]),
    ...problems.map((p) => '/problems/' + p.id),
  ])
  for (const e of entries) {
    assert(routes.has(e.route.split('?')[0]), e.route)
    e.related = e.related?.filter((id) => ids.has(id))
    e.sections = e.sections?.map((s) => ({
      ...s,
      topic: e.title,
      route: e.route,
      keywords: e.keywords,
      related: e.related || [],
    }))
  }
  const chunks = entries.flatMap((e) => e.sections || [])
  assert.equal(new Set(chunks.map((s) => s.id)).size, chunks.length)
  assert(chunks.every((s) => ids.has(s.parent) && routes.has(s.route!.split('?')[0])))
  console.log('Aryan section count:', chunks.length)
  return { version: 1, entries }
}
const index = buildIndex()
mkdirSync('server/ai/generated', { recursive: true })
writeFileSync('server/ai/generated/knowledge.json', JSON.stringify(index))
console.log(
  'Aryan public knowledge index:',
  index.entries.length,
  'entries;',
  problems.length,
  'problems;',
  catalog.length + exercises.length,
  'visualizations',
)
