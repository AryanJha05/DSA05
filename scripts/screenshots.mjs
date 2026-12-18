import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
const site = await preview({ preview: { host: '127.0.0.1', port: 4185, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
try {
  await mkdir('docs/screenshots', { recursive: true })
  const page = await browser.newPage()
  for (const [name, path, width = 1440, height = 980] of [
    ['laboratory', '/'],
    ['graph', '/lab/dijkstra'],
    ['lesson', '/learn/binary'],
    ['roadmap', '/roadmap'],
    ['problems', '/problems'],
    ['editor', '/playground/bubble', 1440, 1160],
    ['review', '/revision'],
    ['dashboard', '/dashboard'],
    ['mobile', '/lab/bubble', 390, 844],
    ['light', '/lab/bubble'],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('http://127.0.0.1:4185' + path)
    await page.locator('main h1').waitFor()
    if (name === 'graph') for (let i = 0; i < 6; i++) await page.getByLabel('Next step').click()
    if (name === 'editor') await page.locator('.monaco-editor').first().waitFor()
    if (name === 'light') await page.getByLabel('Toggle theme').click()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(450)
    await page.screenshot({ path: 'docs/screenshots/' + name + '.png', animations: 'disabled' })
  }
} finally {
  await browser.close()
  site.httpServer.close()
}
