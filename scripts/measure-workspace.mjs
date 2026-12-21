// Compare production builds locally. Measure DOM readiness and two-paint latency, never field INP.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
const site = await preview({
  preview: { host: '127.0.0.1', port: 4195, strictPort: true },
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]
try {
  for (const path of ['/dashboard', '/problems', '/lab/dijkstra', '/lab/bstDel', '/lab/hanoi']) {
    const load = [],
      filter = []
    for (let i = 0; i < 5; i++) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
      await page.addInitScript(() => {
        const observer = new MutationObserver(() => {
          if (document.documentElement.dataset.ready && document.querySelector('main h1')) {
            performance.mark('app-ready')
            observer.disconnect()
          }
        })
        observer.observe(document, { subtree: true, attributes: true, childList: true })
      })
      await page.goto('http://127.0.0.1:4195' + path)
      await page.waitForFunction(() => performance.getEntriesByName('app-ready').length)
      load.push(
        Math.round(await page.evaluate(() => performance.getEntriesByName('app-ready')[0].startTime)),
      )
      if (path === '/problems') {
        const search = page.getByLabel('Find problems')
        if (await search.count()) {
          await search.evaluate((input) =>
            input.addEventListener('input', () => performance.mark('search-start'), { once: true }),
          )
          await search.fill('two sum')
          await page.waitForURL(/two\+sum/i)
          filter.push(
            await page.evaluate(async () => {
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
              return Math.round(performance.measure('input-to-paint', 'search-start').duration)
            }),
          )
        }
      }
      await page.close()
    }
    console.log(
      path,
      median(load),
      'ms ready',
      load,
      filter.length ? median(filter) + ' ms search through two frames' : '',
    )
  }
} finally {
  await browser.close()
  site.httpServer.close()
}
