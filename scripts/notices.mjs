import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const lock = JSON.parse(read('package-lock.json')).packages
const meta = JSON.parse(read('package.json'))
assert.equal(meta.license, 'MIT')
assert.equal(lock[''].license, meta.license)
assert.match(read('LICENSE'), /^MIT License\n\nCopyright \(c\) 2026 Aryan Jha/)
const known = new Set([
  'MIT',
  'ISC',
  'OFL-1.1',
  'Apache-2.0',
  '(MPL-2.0 OR Apache-2.0)',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'Python-2.0',
  'CC-BY-4.0',
  'BlueOak-1.0.0',
  'MPL-2.0',
  'MIT-0',
  'CC0-1.0',
])
const notices = [read('THIRD_PARTY_NOTICES.md'), read('LICENSE'), read('public/runner-licenses.txt')]
const runner = [
  '@babel/parser',
  '@babel/types',
  'quickjs-emscripten-core',
  '@jitl/quickjs-ffi-types',
  '@jitl/quickjs-singlefile-cjs-release-sync',
]
for (const name of runner) assert(notices[2].includes(name) && lock['node_modules/' + name], name)
let count = 0
for (const [path, record] of Object.entries(lock)) {
  if (!path) continue
  const name = path.split('node_modules/').at(-1)
  assert(/^(@[\w.-]+\/)?[\w.-]+$/.test(name) && !path.split('/').includes('..'), path)
  assert(
    record.resolved?.startsWith('https://registry.npmjs.org/') && /^sha512-/.test(record.integrity),
    path,
  )
  const gsap =
    name === 'gsap' &&
    record.license === "Standard 'no charge' license: https://gsap.com/standard-license."
  assert(known.has(record.license) || gsap, 'Review changed license for ' + path)
  if (record.dev && !runner.includes(name)) continue
  assert.equal(JSON.parse(read(path + '/package.json')).version, record.version)
  notices.push(name + ' ' + record.version + ' — ' + record.license)
  count++
  if (gsap) {
    for (const file of ['gsap-core.js', 'CSSPlugin.js']) {
      const header = read(path + '/' + file).match(/\/\*![\s\S]*?\*\//)?.[0]
      assert(header?.includes('GreenSock') && header.includes('standard-license'), file)
      notices.push(header)
    }
    continue
  }
  const files = ['react-router', 'react-router-dom', 'marked'].includes(name)
    ? ['LICENSE.md']
    : ['LICENSE']
  if (name === 'monaco-editor') files.push('ThirdPartyNotices.txt')
  if (name === 'dompurify') files.push('LICENSE-MPL')
  for (const filename of files) {
    const body = read(path + '/' + filename)
    assert(body.length > 100, 'Missing license text for ' + name)
    notices.push(body)
  }
}
if (process.argv.includes('--emit')) {
  writeFileSync('dist/third-party-notices.txt', notices.join('\n\n'))
  writeFileSync('dist/LICENSE.txt', read('LICENSE'))
}
console.log(
  'Checked',
  Object.keys(lock).length - 1,
  'lock records and assembled notices for',
  count,
  'packages plus the runner.',
)
