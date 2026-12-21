import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, resolve, dirname, relative } from 'node:path'
import { strict as assert } from 'node:assert'
import { marked } from 'marked'
import { load, JSON_SCHEMA } from 'js-yaml'
const read = (path) => readFileSync(path, 'utf8')
const yaml = (path) => load(read(path), { schema: JSON_SCHEMA })
const forms = '.github/ISSUE_TEMPLATE'
const intake = yaml(join(forms, 'config.yml'))
assert.equal(intake.blank_issues_enabled, false)
assert(intake.contact_links.some((x) => x.url.endsWith('/security/policy')))
const templates = readdirSync(forms).filter((n) => n.endsWith('.yml') && n !== 'config.yml')
const names = new Set()
for (const file of templates) {
  const spec = yaml(join(forms, file))
  assert(spec.name && spec.description && spec.title && spec.labels?.length, file)
  assert(!names.has(spec.name), file)
  names.add(spec.name)
  const ids = new Set()
  assert(
    spec.body.some(
      (item) => item.type === 'markdown' && item.attributes.value.includes('/security/policy'),
    ),
    file,
  )
  for (const field of spec.body) {
    if (field.type === 'markdown') continue
    assert(['input', 'textarea', 'dropdown', 'checkboxes'].includes(field.type), file)
    assert(field.attributes.label && /^[a-zA-Z0-9_-]+$/.test(field.id) && !ids.has(field.id), file)
    assert.equal(typeof field.validations.required, 'boolean')
    ids.add(field.id)
  }
  assert(ids.has('context') && ids.has('expected') && ids.has('environment'), file)
}
for (const name of [
  'bug',
  'feature',
  'algorithm',
  'education',
  'visualization',
  'accessibility',
  'docs',
])
  assert(templates.includes(name + '.yml'), name)
const bot = yaml('.github/dependabot.yml')
assert.equal(bot.version, 2)
for (const ecosystem of ['github-actions', 'npm'])
  assert(
    bot.updates.some(
      (u) =>
        u['package-ecosystem'] === ecosystem && u.directory === '/' && u.schedule.interval === 'weekly',
    ),
    ecosystem,
  )
assert.match(read('.github/CODEOWNERS'), /^\* @AryanJha05$/m)
for (const file of readdirSync('.github/workflows').filter((path) => /\.ya?ml$/.test(path))) {
  const spec = yaml(join('.github/workflows', file))
  assert.deepEqual(spec.permissions, { contents: 'read' }, file)
  const triggers = Array.isArray(spec.on) ? spec.on : Object.keys(spec.on)
  assert(!triggers.includes('pull_request_target'), file)
  for (const job of Object.values(spec.jobs)) {
    assert(job['timeout-minutes'] > 0 && job['timeout-minutes'] <= 30, file)
    assert(!job.permissions, file)
    for (const step of job.steps)
      if (step.uses) {
        assert.match(step.uses, /^actions\/[\w-]+@[0-9a-f]{40}$/, file)
        if (step.uses.startsWith('actions/checkout@'))
          assert.equal(step.with?.['persist-credentials'], false)
      }
  }
}
const documents = ['.', 'docs', '.github'].flatMap((dir) =>
  readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(dir, name)),
)
const errors = []
let checked = 0
for (const file of documents) {
  marked.walkTokens(marked.lexer(read(file)), (token) => {
    if (!['link', 'image'].includes(token.type)) return
    const href = token.href
    if (href.startsWith('https://')) return
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) {
      errors.push([file, href])
      return
    }
    const target = href.split(/[?#]/)[0]
    if (!target) return
    const path = resolve(dirname(file), decodeURIComponent(target))
    if (relative('.', path).startsWith('..') || !existsSync(path)) errors.push([file, href])
    checked++
  })
}
assert.deepEqual(errors, [], 'Broken or unsafe links ' + JSON.stringify(errors))
console.log(
  templates.length,
  'issue forms, Dependabot, CODEOWNERS, workflow policy and',
  checked,
  'relative file references checked.',
)
