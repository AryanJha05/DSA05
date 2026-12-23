import { coaching } from '../src/data/coaching'
import { teaching } from '../src/data/teaching'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { catalog, modules, inUnit, find, unit } from '../src/data/catalog'
import { problems } from '../src/data/problems'
import { programs } from '../src/data/programs'
import { patterns } from '../src/data/patterns'
import { platforms, paths } from '../src/data/paths'
import { run } from '../src/algorithms'
function unique(ids: unknown[]) {
  assert.equal(ids.length, new Set(ids).size, 'Duplicate ID, title or URL')
}
unique(modules.map((m) => m.id))
unique(catalog.map((d) => d.id))
unique(problems.map((p) => p.id))
unique(problems.map((p) => p.url))
unique(problems.map((p) => p.name))
function visit(i: number, path: number[]) {
  assert(unit(i) && !path.includes(i), 'Invalid or circular prerequisites')
  unit(i).needs.forEach((n) => visit(n, [...path, i]))
}
for (const m of modules) {
  visit(m.id, [])
  assert(m.title && m.topics.length && inUnit(m.id).length)
}
for (const [name, ns] of paths) {
  assert(name && ns.length && ns.every((n) => unit(n)))
  unique(ns)
}
const difficulties = ['Easy', 'Medium', 'Hard']
for (const d of catalog) {
  assert(
    unit(d.module) &&
      d.title &&
      d.input &&
      d.concept.length > 35 &&
      d.tip.length > 20 &&
      d.lines.length > 1 &&
      d.time &&
      d.space &&
      difficulties.includes(d.level),
    d.id,
  )
  const f = run(d.id)
  assert(
    f.length > 1 &&
      f.at(-1)?.v.result !== undefined &&
      f.every((v) => v.text && v.line <= d.lines.length),
    d.id,
  )
}
for (const p of patterns) assert(find(p.id) && p.title && p.when && p.avoid && p.example && p.template)
assert.equal(Object.keys(programs).length, catalog.length)
for (const [id, p] of Object.entries(programs))
  assert(find(id) && p.code.length === 4 && p.code.every((x) => x.length > 25))
const hosts = [
  'leetcode.com',
  'www.codechef.com',
  'www.hackerrank.com',
  'www.geeksforgeeks.org',
  'codeforces.com',
  'cses.fi',
  'atcoder.jp',
]
for (const p of problems) {
  const url = new URL(p.url)
  assert(
    url.protocol === 'https:' &&
      url.hostname === hosts[platforms.indexOf(p.platform)] &&
      p.name &&
      p.num &&
      p.tags &&
      unit(p.module) &&
      difficulties.includes(p.level),
    p.id,
  )
}
assert.equal(teaching.length, modules.length)
for (const [id, [lab, description, first, second]] of Object.entries(coaching)) {
  assert((!lab || find(lab)) && description && first && second && problems.some((p) => p.id === id), id)
}
for (const p of problems.filter((p) => p.platform === 'LeetCode')) assert(coaching[p.id])
const summary = `# Content coverage

${modules.length} modules, ${catalog.length} lesson guides, ${catalog.length} deterministic visualizers, ${Object.keys(programs).length} reference programs in four languages, ${patterns.length} patterns, ${paths.length} study paths and ${problems.length} distinct problem records.

| Module | Syllabus topics | Guides | Four-language examples | Problems |
| --- | ---: | ---: | ---: | ---: |
${modules.map((m) => [m.title, m.topics.length, inUnit(m.id).length, inUnit(m.id).filter((d) => programs[d.id]).length, problems.filter((p) => p.module === m.id).length].join(' | ')).join('\n')}

${Object.keys(coaching).length} LeetCode guides have exercise-specific coaching. Other sources use topic prompts or matching lesson notes.

## Platforms

${platforms.map((p) => '- ' + p + ' · ' + problems.filter((x) => x.platform === p).length).join('\n')}

This check verifies metadata and runs the default traces. See SOURCES.md for evidence and limits of link verification.
`
writeFileSync('docs/COVERAGE.md', summary)
console.log(summary)
