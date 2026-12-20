import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const root = 'dist/'
const files = await readdir(root, { recursive: true, withFileTypes: true })
const site = 'https://dsa05.vercel.app'
const map = await readFile(root + 'sitemap.xml', 'utf8')
const sitemap = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const publicPages = new Set()
const socialImage = site + '/social-preview.png'
assert(
  (await readFile(root + 'social-preview.png'))
    .subarray(0, 8)
    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
)
let breadcrumbs = 0
let count = 0
const linkedPages = new Set()
const urls = new Set(),
  titles = new Set(),
  descriptions = new Set()
for (const file of files) {
  if (!file.isFile()) continue
  const name = file.parentPath.replaceAll(String.fromCharCode(92), '/') + '/' + file.name
  assert(!/\.env|\.map$|id_rsa|\.log$/.test(name), name)
  if (!/\.(js|css|html|txt|svg|xml)$/.test(name)) continue
  const body = await readFile(name, 'utf8')
  assert(
    !/(?:-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|github_pat_[a-zA-Z0-9_]{40,}|gh[pousr]_[a-zA-Z0-9]{32,}|AKIA[0-9A-Z]{16}|Bearer [A-Za-z0-9_-]{35,}|[\w.]+@paruluniversity\.ac\.in|Guest only|Learner only|dsa05-storage-recovery\.json":)/.test(
      body,
    ),
    name,
  )
  if (!name.endsWith('.html')) continue
  // Google ownership proof is a static text asset, not an application page.
  if (name.replaceAll('//', '/') === 'dist/google55de79c1352b97ce.html') {
    assert.equal(body, 'google-site-verification: google55de79c1352b97ce.html')
    assert(!sitemap.includes(site + '/google55de79c1352b97ce.html'))
    continue
  }
  if (name.endsWith('/runner.html')) {
    const script = body.match(/<script>([\s\S]+)<\/script>/)[1]
    const digest = createHash('sha256').update(script).digest('base64')
    assert(body.includes("script-src 'sha256-" + digest + "' 'wasm-unsafe-eval'"))
    assert(body.includes("connect-src 'none'"))
    continue
  }
  count++
  for (const link of body.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) {
    const destination = new URL(link[1], site)
    assert.equal(destination.origin, site)
    linkedPages.add(destination.pathname)
  }
  for (const tag of [
    'og:title',
    'og:description',
    'og:url',
    'og:image',
    'og:image:alt',
    'twitter:title',
    'twitter:description',
    'twitter:image',
  ])
    assert(body.includes('"' + tag + '"'), name)
  assert(body.includes('property="og:image" content="' + socialImage + '"'), name)
  assert(body.includes('name="twitter:card" content="summary_large_image"'), name)
  assert(body.includes("script-src 'self';"))
  const canonical = body.match(/rel="canonical" href="([^"]+)"/)[1]
  assert(canonical.startsWith(site + '/'))
  for (const match of body.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) urls.add(match[1])
  const schemaText = body.match(
    /<script id="schema" type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )?.[1]
  if (canonical === site + '/') {
    const schema = JSON.parse(schemaText)
    assert.equal(schema['@type'], 'WebSite')
    assert.equal(schema.name, 'DSA05')
    assert.equal(schema.url, site + '/')
    assert(body.includes('<title>DSA05'), name)
  }
  if (body.includes('content="index,follow"')) {
    assert(schemaText, name)
    const schema = JSON.parse(schemaText)
    const detail = new URL(canonical).pathname.match(/^\/(learn|lab|problems)\/[^/]+$/)
    if (detail) {
      const graph = schema['@graph']
      assert(Array.isArray(graph), name)
      const trail = graph.find((entry) => entry['@type'] === 'BreadcrumbList')?.itemListElement
      assert.equal(trail?.length, 3, name)
      assert.deepEqual(
        trail.map((entry) => entry.position),
        [1, 2, 3],
        name,
      )
      assert.equal(trail[0].item, site + '/')
      assert.equal(trail[1].item, site + (detail[1] === 'lab' ? '/visualizers' : '/' + detail[1]))
      assert.equal(trail[2].item, canonical)
      breadcrumbs++
    }
    assert(!/\/(settings|revision|bookmarks|dashboard|profiles|playground)/.test(canonical))
    assert(body.includes('<h1'))
    assert.equal(
      canonical,
      site +
        name.replace(/^dist/, '').replace(/\/index.html$/, '') +
        (name === 'dist/index.html' ? '/' : ''),
    )
    publicPages.add(canonical)
    titles.add(body.match(/<title>(.*?)<\/title>/)[1])
    descriptions.add(body.match(/name="description" content="([^"]+)"/)[1])
  } else {
    assert(body.includes('content="noindex,follow"'))
    if (canonical !== site + '/') assert(!schemaText, name)
  }
}
assert.equal(sitemap.length, 333)
assert.equal(titles.size, sitemap.length)
assert.equal(descriptions.size, sitemap.length)
assert.equal(publicPages.size, sitemap.length)
for (const url of sitemap) assert(publicPages.has(url))
for (const href of linkedPages) await readFile('dist' + href + '/index.html')
for (const url of urls) await readFile('dist' + url)
assert((await readFile(root + 'robots.txt', 'utf8')).includes('Sitemap: ' + site + '/sitemap.xml'))
console.log({
  html: count,
  linkedAssets: urls.size,
  linkedPages: linkedPages.size,
  canonical: publicPages.size,
  breadcrumbs,
  socialImage: 'valid PNG',
  uniqueTitles: titles.size,
  uniqueDescriptions: descriptions.size,
  runnerHash: 'valid',
  scan: 'no matches',
})
