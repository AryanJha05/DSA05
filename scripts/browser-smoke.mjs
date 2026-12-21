// Optional local cross-engine smoke, after npm run build. No remote traffic required.
import { chromium, firefox, webkit, expect } from '@playwright/test'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4197, strictPort: true } })
const paths = [
  '/',
  '/learn',
  '/learn/binary',
  '/roadmap',
  '/visualizers',
  '/lab/bubble',
  '/lab/reverse',
  '/lab/dijkstra',
  '/lab/bstDel',
  '/lab/hanoi',
  '/lab/lcs',
  '/problems',
  '/problems/LeetCode-1',
  '/playground/bubble',
  '/dashboard',
  '/revision',
  '/interview',
  '/bookmarks',
  '/settings',
  '/profiles',
  '/patterns',
  '/privacy',
  '/about',
  '/unknown-phase-check',
]
try {
  for (const type of [chromium, firefox, webkit]) {
    let browser
    try {
      browser = await type.launch(
        type === chromium ? { executablePath: process.env.CHROME_BIN, args: ['--disable-gpu'] } : {},
      )
      const page = await browser.newPage({
        baseURL: 'http://127.0.0.1:4197',
        viewport: { width: 1280, height: 860 },
        reducedMotion: 'reduce',
      })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      for (const path of paths) {
        const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
        const missing = path === '/unknown-phase-check'
        expect(response?.status(), path).toBe(missing ? 404 : 200)
        if (missing) {
          await expect(page.locator('body')).toContainText('404')
          continue
        }
        await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 20000 })
        await expect(page.locator('main h1').first(), path).toBeVisible()
        if (path === '/') {
          await expect(page.locator('.lab')).toHaveCount(0)
          await page.getByLabel('Toggle theme').click()
          await page.reload()
          await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
        }
        if (path === '/lab/bubble') {
          await page.getByLabel('Next step').click()
          await expect(page.locator('.insight')).toContainText('Swap')
          await page.getByLabel('Timeline').press('Home')
          await expect(page.getByLabel('Timeline')).toHaveValue('0')
        }
        if (path === '/playground/bubble') {
          await expect(page.locator('.editorbox .monaco-editor').first()).toBeVisible({ timeout: 20000 })
          await page.getByLabel('Programming language').selectOption('JavaScript')
          await page.getByRole('button', { name: 'Run JavaScript' }).click()
          await expect(page.locator('pre[role=status]')).toHaveText('[1,2,4,7]', { timeout: 15000 })
        }
        for (const width of [390, 1280]) {
          await page.setViewportSize({ width, height: 860 })
          await page.evaluate(() => document.fonts.ready)
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            path + ' ' + width,
          ).toBeLessThanOrEqual(width)
        }
      }
      expect(errors).toEqual([])
      console.log(type.name(), browser.version(), paths.length, 'routes passed')
    } catch (error) {
      console.error(type.name(), browser?.version(), error)
      process.exitCode = 1
    } finally {
      await browser?.close()
    }
  }
} finally {
  server.httpServer.close()
}
