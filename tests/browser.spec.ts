import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { run } from '../src/algorithms'
import { catalog } from '../src/data/catalog'
const routes = [
  '/',
  '/home',
  '/about',
  '/privacy',
  '/visualizers',
  '/profiles',
  '/lab/bubble',
  '/dashboard',
  '/roadmap',
  '/learn',
  '/learn/binary',
  '/problems',
  '/problems/LeetCode-1',
  '/patterns',
  '/revision',
  '/interview',
  '/bookmarks',
  '/settings',
  '/playground',
  '/lab/dijkstra',
  '/lab/mcm',
]
for (const width of [320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
  test('navigation and viewport ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto(route)
      await expect(page.locator('main h1')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(
        width,
      )
      await expect(page.getByText('Workspace unavailable')).toHaveCount(0)
    }
    if (width <= 1024) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await page.getByRole('link', { name: 'Dashboard' }).click()
      await expect(page).toHaveURL(/dashboard/)
    }
    expect(errors).toEqual([])
  })
}
test('play, pause, reverse, scrub, custom input, compare and reset', async ({ page }) => {
  await page.goto('/lab/bubble')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Next step').click()
  await expect(page.locator('.insight')).toContainText('Swap')
  await button('Previous step').click()
  await expect(page.locator('.insight')).toContainText('Compare')
  await button('Play').click()
  await page.waitForTimeout(1050)
  await button('Pause').click()
  await expect(page.locator('.timeline b')).not.toHaveText('1')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.insight')).toContainText('Sorted')
  await button('Restart').click()
  await button('Edit input').click()
  await page.getByRole('dialog').getByRole('textbox').fill('bad')
  await button('Apply changes').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('dialog').getByRole('textbox').fill('3 2 1')
  await button('Apply changes').click()
  await button('Compare').click()
  await expect(page.locator('.bars')).toHaveCount(2)
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.compare')).toContainText('3 swaps')
})
test('all laboratory routes render a final result', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const d of catalog) {
    const trace = run(d.id)
    await page.goto('/lab/' + d.id)
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    const bar = page.getByLabel('Timeline')
    await expect(bar).toHaveAttribute('max', String(trace.length - 1))
    const mid = Math.floor((trace.length - 1) / 2)
    await bar.fill(String(mid))
    const state = trace[mid]
    await expect(page.locator('.insight [role=status]'), d.id).toHaveText(state.text)
    if (state.line)
      await expect(page.locator('.lines .current span'), d.id).toHaveText(String(state.line))
    await bar.press('End')
    await expect(page.locator('.vars')).toContainText('result')
    await expect(page.locator('.insight [role=status]')).toHaveText(trace.at(-1)!.text)
    await bar.press('Home')
    await expect(page.locator('.insight [role=status]')).toHaveText(trace[0].text)
  }
  expect(errors).toEqual([])
})
test('keyboard search, theme and study history persist', async ({ page }) => {
  await page.goto('/lab/bubble')
  await page.getByLabel('Toggle theme').click()
  await page.keyboard.press('Control+k')
  await page.getByRole('dialog').getByRole('textbox').fill('binary search')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/lab\/binary/)
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('button', { name: 'Completed' })).toBeVisible()
})
test('problem status, notes and filters', async ({ page }) => {
  await page.goto('/problems')
  await page.getByLabel('Find problems').fill('Two Sum')
  await page.getByLabel('All platforms').selectOption('LeetCode')
  await page.locator('.prow a').filter({ hasText: 'LeetCode · 1' }).first().click()
  await page.getByRole('button', { name: 'Solved' }).click()
  await page.locator('textarea').fill('Check complement before insertion')
  await page.reload()
  await expect(page.locator('textarea')).toHaveValue('Check complement before insertion')
  await expect(page.getByRole('button', { name: 'Solved' })).toHaveAttribute('aria-pressed', 'true')
})
test('sandboxed JavaScript runs, cannot see localStorage and times out', async ({ page }) => {
  await page.goto('/playground/bubble')
  await page.getByLabel('Programming language').selectOption('JavaScript')
  const run = page.getByRole('button', { name: 'Run JavaScript' })
  const out = page.locator('pre[role=status]')
  await run.click()
  await expect(out).toHaveText('[1,2,4,7]')
  for (const [code, expected] of [
    ['function solve(){return typeof localStorage}', '"undefined"'],
    ['function solve(){while(true){}}', 'Time limit exceeded'],
  ]) {
    await page.evaluate((text) => {
      const p = JSON.parse(localStorage.getItem('yuktie.profiles.v2')!)
      p.profiles[0].data.drafts['bubble-3'] = text
      localStorage.setItem('yuktie.profiles.v2', JSON.stringify(p))
    }, code)
    await page.reload()
    await run.click()
    await expect(out).toContainText(expected)
  }
})
test('graph editing and validation', async ({ page }) => {
  await page.goto('/lab/dijkstra')
  await page.getByLabel('Edit input').click()
  await page.getByLabel('Weight 0 to 1').fill('-2')
  await page.getByText('Apply changes').click()
  await expect(page.getByRole('alert')).toContainText('nonnegative')
  await page.getByLabel('Weight 0 to 1').fill('2')
  await page.getByLabel('Add node').click()
  await page.getByText('Apply changes').click()
  await expect(page.locator('.network circle')).toHaveCount(7)
})
test('automated accessibility', async ({ page }) => {
  const violations: string[] = []
  for (const path of [
    '/',
    '/lab/bubble',
    '/roadmap',
    '/dashboard',
    '/problems',
    '/learn/binary',
    '/settings',
  ]) {
    await page.goto(path)
    await page.locator('main h1').waitFor()
    for (const mode of ['dark', 'light']) {
      if (mode === 'light') await page.getByLabel('Toggle theme').click()
      await page.waitForTimeout(200)
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      for (const v of result.violations)
        violations.push([path, mode, v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary].join(' '))
      if (mode === 'light') await page.getByLabel('Toggle theme').click()
    }
  }
  expect(violations).toEqual([])
})
test('recursive tree, memoization and light mode', async ({ page }) => {
  await page.goto('/lab/fib')
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.calltree g')).toHaveCount(25)
  await expect(page.getByText('Memoization trace')).toBeVisible()
  await page.locator('.calltree g').first().click()
  await expect(page.locator('.timeline b')).toHaveText('1')
})
test('export and validated import with user confirmation', async ({ page }) => {
  await page.goto('/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export JSON' }).click()
  const file = await (await download).path()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await expect(page.getByRole('status')).toContainText('Invalid backup')
  page.once('dialog', (d) => d.accept())
  await input.setInputFiles(file)
  await expect(page.getByRole('status')).toContainText('Imported successfully')
})

test('legacy same-origin learner data survives the rebrand', async ({ page }) => {
  await page.goto('/settings')
  await page.getByLabel('Toggle theme').click()
  await page.evaluate(() => {
    const raw = JSON.stringify(JSON.parse(localStorage.getItem('yuktie.profiles.v2')!).profiles[0].data)
    localStorage.setItem('dsaverse.v1', raw)
    localStorage.removeItem('yuktie.profiles.v2')
  })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByLabel('Toggle theme').click()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('yuktie.profiles.v2')!).profiles[0].data.theme,
    ),
  ).toBe('dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})
