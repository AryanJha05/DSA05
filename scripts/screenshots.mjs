import { chromium, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
const dir = 'docs/website'
const site = await preview({ preview: { host: '127.0.0.1', port: 4185, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
try {
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  for (const [name, path, width = 1440, height = 980] of [
    ['homepage', '/', 1440, 1000],
    ['mobile', '/', 390, 844],
    ['tablet', '/', 768, 1024],
    ['light', '/', 1280, 900],
    ['visualizers', '/visualizers'],
    ['lesson', '/learn/binary'],
    ['laboratory', '/lab/bubble'],
    ['playground', '/playground/bubble', 1440, 1200],
    ['dashboard', '/dashboard'],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('http://127.0.0.1:4185' + path)
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    await page.locator('main h1').waitFor()
    if (name === 'light') await page.getByLabel('Toggle theme').click()
    if (name === 'laboratory') await page.getByLabel('Next step').click()
    if (name === 'playground') {
      await page.getByLabel('Programming language').selectOption('JavaScript')
      await page.getByRole('button', { name: 'Run JavaScript' }).click()
      await expect(page.locator('pre[role=status]')).toHaveText('[1,2,4,7]')
      await page.getByLabel('Next event').click()
      await page.evaluate(() => scrollTo(0, 0))
    }
    await page.evaluate(() => document.fonts.ready)
    await page.mouse.move(1, 1)
    await page.waitForTimeout(300)
    await page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
    if (name === 'light') await page.getByLabel('Toggle theme').click()
  }
} finally {
  await browser.close()
  site.httpServer.close()
}
