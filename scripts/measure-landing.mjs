import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const server = await preview({ preview: { host: '127.0.0.1', port: 4195, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const dev = await page.context().newCDPSession(page)
  const issues = [],
    errors = []
  dev.on('Audits.issueAdded', ({ issue }) => issues.push(issue))
  await dev.send('Audits.enable')
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('http://127.0.0.1:4195/', { waitUntil: 'networkidle' })
  const names = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((r) => new URL(r.name).pathname),
  )
  const assets = {}
  for (const name of new Set(names)) assets[name] = gzipSync(await readFile('dist' + name)).length
  const scripts = Object.entries(assets)
    .filter(([name]) => name.endsWith('.js'))
    .reduce((n, [, bytes]) => n + bytes, 0)
  const timings = await page.evaluate(async () => {
    const twoFrames = () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const values = []
    for (let i = 0; i < 16; i++) {
      const start = performance.now()
      document.querySelector('.sample [aria-label="Next preview step"]').click()
      await twoFrames()
      values.push(+(performance.now() - start).toFixed(1))
    }
    return values
  })
  const routes = {}
  for (const [path, selector] of [
    ['/learn', '.course-progress'],
    ['/visualizers', '.lab-link'],
    ['/playground', '.monaco-editor'],
    ['/lab/dijkstra', '.network'],
  ]) {
    await page.goto('http://127.0.0.1:4195' + path, { waitUntil: 'commit' })
    await page.locator('html[data-ready]').waitFor()
    await page.locator(selector).first().waitFor()
    routes[path] = Math.round(await page.evaluate(() => performance.now()))
  }
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        gzipBytes: assets,
        scriptGzipBytes: scripts,
        twoFrameMs: timings,
        navigationToInteractiveMs: routes,
        errors,
        issues,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
  server.httpServer.close()
}
