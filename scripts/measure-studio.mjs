import { chromium } from '@playwright/test'
import { preview } from 'vite'
const site = await preview({ preview: { host: '127.0.0.1', port: 4191, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
const samples = []
try {
  const errors = []
  for (const [id, width, height] of [
    ['bubble', 1440, 900],
    ['bfs', 1440, 900],
    ['dijkstra', 390, 844],
    ['bstDel', 1440, 900],
    ['hanoi', 390, 844],
    ['lcs', 390, 844],
    ['reverse', 390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const client = await page.context().newCDPSession(page)
    await client.send('Performance.enable')
    const task = async () =>
      (await client.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value
    const heap = async () => {
      await client.send('HeapProfiler.collectGarbage')
      return (await client.send('Runtime.getHeapUsage')).usedSize
    }
    await page.goto('http://127.0.0.1:4191/lab/' + id, { waitUntil: 'networkidle' })
    await page.getByLabel('Playback speed').selectOption('4')
    await page.getByLabel('Next step').hover()
    await page.waitForTimeout(450)
    const before = await heap()
    const t0 = await task()
    const result = await page.evaluate(async () => {
      const press = (s) => document.querySelector('[aria-label="' + s + '"]').click()
      const next = () => new Promise((r) => requestAnimationFrame(r))
      const ms = []
      let last = await next(),
        start = last
      press('Play')
      while (last - start < 2100) {
        const stamp = await next()
        ms.push(stamp - last)
        last = stamp
      }
      const step = Number(document.querySelector('.timeline b').textContent)
      press('Pause')
      ms.sort((a, b) => a - b)
      return {
        step,
        duration: Math.round(last - start),
        samples: ms.length,
        median: +ms[Math.floor(ms.length / 2)].toFixed(2),
        p95: +ms[Math.floor(ms.length * 0.95)].toFixed(2),
        max: +ms.at(-1).toFixed(2),
        missed: ms.reduce((total, v) => total + Math.max(0, Math.round((v * 60) / 1000) - 1), 0),
      }
    })
    const cpuMs = Math.round(1000 * ((await task()) - t0))
    await page.getByLabel('Restart').click()
    await page.waitForTimeout(100)
    const after = await heap()
    await page.goto('http://127.0.0.1:4191/roadmap')
    await page.waitForSelector('.lab', { state: 'detached' })
    samples.push({ id, width, height, ...result, cpuMs, before, after })
    await page.close()
  }
  console.log(JSON.stringify({ browser: browser.version(), samples, errors }, null, 2))
  if (errors.length || samples.some((s) => s.step < 2)) throw Error('Playback verification failed')
} finally {
  await browser.close()
  site.httpServer.close()
}
