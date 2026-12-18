// Run with CHROME_BIN if Playwright's default Chromium is unavailable.
// The optional first argument is a second build's output directory.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
const site = await preview({
  build: { outDir: process.argv[2] || 'dist' },
  preview: { host: '127.0.0.1', port: 4187, strictPort: true },
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  const client = await page.context().newCDPSession(page)
  async function heap() {
    await client.send('HeapProfiler.collectGarbage')
    return (await client.send('Runtime.getHeapUsage')).usedSize
  }
  await page.goto('http://127.0.0.1:4187/lab/bubble', { waitUntil: 'networkidle' })
  const resources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((e) => [new URL(e.name).pathname, e.decodedBodySize]),
  )
  await page.getByLabel('Playback speed').selectOption('4')
  await page.getByLabel('Next step').hover()
  await page.waitForTimeout(450)
  const start = await heap()
  const timings = await page.evaluate(async () => {
    const next = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const press = (label) => document.querySelector('[aria-label="' + label + '"]').click()
    const latency = [],
      frames = []
    for (let i = 0; i < 16; i++) {
      const first = performance.now()
      press('Next step')
      await next()
      await next()
      latency.push(+(performance.now() - first).toFixed(1))
    }
    press('Restart')
    press('Play')
    let t = await next(),
      begin = t
    while (t - begin < 3600) {
      const stamp = await next()
      frames.push(+(stamp - t).toFixed(1))
      t = stamp
    }
    press('Pause')
    const step = Number(document.querySelector('.timeline b').textContent)
    if (step <= 1) throw Error('Playback did not advance')
    press('Restart')
    return { step, latency, frames }
  })
  await page.waitForTimeout(600)
  const end = await heap()
  function describe(values) {
    const sorted = values.slice().sort((a, b) => a - b)
    return {
      samples: sorted.length,
      median: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
      max: sorted.at(-1),
    }
  }
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        resources,
        errors,
        heapBytes: [start, end],
        twoFramesMs: describe(timings.latency),
        frameMs: describe(timings.frames),
        timings,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
  site.httpServer.close()
}
