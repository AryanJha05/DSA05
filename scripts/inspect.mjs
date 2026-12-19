import { readdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const root = 'dist/'
const files = await readdir(root, { recursive: true, withFileTypes: true })
const site = 'https://dsa05.vercel.app'
const map = await readFile(root + 'sitemap.xml', 'utf8')
const sitemap = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const publicPages = new Set()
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
  for (const tag of ['og:title', 'og:description', 'og:url', 'twitter:title', 'twitter:description'])
    assert(body.includes('"' + tag + '"'), name)
  assert(body.includes("script-src 'self';"))
  const canonical = body.match(/rel="canonical" href="([^"]+)"/)[1]
  assert(canonical.startsWith(site + '/'))
  for (const match of body.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) urls.add(match[1])
  if (body.includes('content="index,follow"')) {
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
  } else assert(body.includes('content="noindex,follow"'))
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
  uniqueTitles: titles.size,
  uniqueDescriptions: descriptions.size,
  runnerHash: 'valid',
  scan: 'no matches',
})
