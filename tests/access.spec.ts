import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('keyboard focus, search selection and step announcements', async ({ page }) => {
  await page.goto('/lab/bubble')
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  const trigger = page.getByRole('button', { name: /^Search anything/ })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const input = page.getByLabel('Search everything')
  await expect(input).toBeFocused()
  await expect(page.locator('#selection')).toContainText('Dashboard')
  await input.press('ArrowDown')
  await expect(page.locator('#selection')).toContainText('Roadmap')
  await input.press('Escape')
  await expect(trigger).toBeFocused()
  const next = page.getByLabel('Next step')
  await next.focus()
  await page.keyboard.press('Enter')
  const region = page.locator('.insight')
  await expect(region.getByRole('status')).toContainText('Swap')
  expect(await region.ariaSnapshot()).toContain('Step insight')
  expect(await region.ariaSnapshot()).toContain('Swap')
})
test('profile, playground and graph accessibility in both themes', async ({ page }) => {
  const issues: string[] = []
  for (const path of [
    '/profiles',
    '/playground/bubble',
    '/lab/dijkstra',
    '/lab/fib',
    '/revision',
    '/patterns',
    '/interview',
    '/problems/LeetCode-1',
    '/home',
    '/bookmarks',
  ]) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    await expect(page.locator('main h1')).toBeVisible()
    if (path.includes('playground')) await page.locator('.monaco-editor').first().waitFor()
    for (const theme of ['dark', 'light']) {
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      for (const issue of report.violations)
        for (const node of issue.nodes)
          issues.push([path, theme, issue.id, node.target, node.failureSummary].join(' '))
      await page.getByLabel('Toggle theme').click()
      await page.waitForTimeout(250)
    }
  }
  expect(issues).toEqual([])
})
test('corrupt or denied storage stays protected, quota edits remain exportable', async ({ page }) => {
  await page.addInitScript(() => {
    if (location.search === '?broken') localStorage.setItem('yuktie.profiles.v2', 'corrupt')
    if (location.search === '?denied')
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('Denied')
        },
      })
    if (location.search === '?full')
      Storage.prototype.setItem = () => {
        throw new Error('Quota')
      }
  })
  for (const type of ['denied', 'broken']) {
    await page.goto('/profiles?' + type)
    await expect(page.getByRole('alert')).toContainText('protected')
    await page.getByLabel('Toggle theme').click()
    if (type === 'broken')
      expect(await page.evaluate(() => localStorage.getItem('yuktie.profiles.v2'))).toBe('corrupt')
  }
  await page.evaluate(() => localStorage.removeItem('yuktie.profiles.v2'))
  await page.goto('/settings?full')
  await expect(page.locator('main h1')).toBeVisible()
  await page.getByLabel('Toggle theme').click()
  await expect(page.getByRole('alert')).toContainText('Unsaved')
  const file = page.waitForEvent('download')
  await page.getByText('Export JSON').click()
  const stream = await (await file).createReadStream()
  let json = ''
  for await (const chunk of stream) json += chunk
  expect(JSON.parse(json).theme).toBe('light')
})
test('only isolated results appear as text and outgoing practice links are protected', async ({
  page,
}) => {
  await page.goto('/problems/LeetCode-1')
  const link = page.locator('main a[target="_blank"]').first()
  await expect(link).toHaveAttribute('href', /^https:\/\//)
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  await page.goto('/playground/bubble')
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /script-src 'self';/,
  )
  await expect(page.getByRole('heading', { level: 2, name: 'Actual execution' })).toBeVisible()
  await page.getByLabel('Programming language').selectOption('JavaScript')
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts')
  await page.evaluate(() => {
    const key = 'yuktie.profiles.v2',
      profile = JSON.parse(localStorage.getItem(key)!)
    profile.profiles[0].data.drafts['bubble-3'] = 'function solve(){return "<b id=probe>text</b>"}'
    localStorage.setItem(key, JSON.stringify(profile))
  })
  await page.reload()
  await page.getByRole('button', { name: 'Run JavaScript' }).click()
  const result = page.locator('pre[role=status]')
  await expect(result).toContainText('<b id=probe>text</b>')
  await expect(page.locator('#probe')).toHaveCount(0)
  await page.evaluate(() =>
    window.postMessage({ version: 1, type: 'result', token: 'fake', text: 'fake' }, '*'),
  )
  await expect(result).toContainText('id=probe')
})

test('mobile public pages and an active execution trace retain contrast in both themes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const issues: string[] = []
  for (const path of ['/', '/about', '/privacy', '/visualizers', '/learn', '/playground/bubble']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    await expect(page.locator('h1')).toBeVisible()
    if (path.startsWith('/playground')) {
      await page.getByLabel('Programming language').selectOption('JavaScript')
      await page.getByRole('button', { name: 'Run JavaScript' }).click()
      await expect(page.locator('.tracebox')).toBeVisible()
      await expect(page.locator('.trace-line').first()).toBeAttached()
    }
    for (const theme of ['dark', 'light']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      for (const v of report.violations)
        issues.push([path, theme, v.id, v.nodes[0].failureSummary].join(' '))
      await page.getByLabel('Toggle theme').click()
      await page.waitForTimeout(250)
    }
  }
  expect(issues).toEqual([])
})
