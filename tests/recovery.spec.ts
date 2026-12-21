import { test, expect, chromium } from '@playwright/test'
test('unavailable entry chunk never causes a reload loop or loses learner data', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/learn/binary')
  await page.getByText('Mark complete', { exact: true }).click()
  await expect(page.getByText('Completed', { exact: true })).toBeVisible()
  let hits = 0
  const asset = /\/assets\/index-[^/]+\.js$/
  await page.route(asset, async (route) => {
    hits++
    await route.fulfill({ status: 404, body: 'Missing' })
  })
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Reload this page' })
  await expect(button).toBeVisible()
  await context.setOffline(true)
  await expect(button).toBeDisabled()
  await context.setOffline(false)
  await expect(button).toBeEnabled()
  expect(hits).toBe(1)
  await page.unroute(asset)
  await button.click()
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.goto('/learn/binary')
  await expect(page.getByText('Completed', { exact: true })).toBeVisible()
})
test('open workspace recovers from a removed build chunk, then hydrates slowly', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  const asset = /\/assets\/Problems-[^/]+\.js$/
  await page.route(asset, (route) => route.abort('internetdisconnected'))
  await page.getByRole('link', { name: 'Problem Library', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Workspace unavailable' })).toBeVisible()
  await page.unroute(asset)
  await page.route(asset, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    await route.continue()
  })
  await page.getByRole('button', { name: 'Reload this page' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(page.getByLabel('Find problems')).toBeEnabled()
  await expect(page.locator('#recovery')).toHaveCount(0)
})
test('normal browser profile retains preferences across restarts', async ({ baseURL }, testInfo) => {
  const launch = () =>
    chromium.launchPersistentContext(testInfo.outputPath('profile'), {
      baseURL,
      executablePath: process.env.CHROME_BIN,
      args: ['--disable-gpu'],
      viewport: { width: 390, height: 844 },
    })
  const first = await launch()
  try {
    const page = first.pages()[0]
    await page.goto('/')
    await page.getByLabel('Toggle theme').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  } finally {
    await first.close()
  }
  const second = await launch()
  try {
    const page = second.pages()[0]
    await page.goto('/lab/dijkstra')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('.network')).toBeVisible()
  } finally {
    await second.close()
  }
})

test('a failed initial lab import leaves the static lesson readable with one recovery action', async ({
  page,
}) => {
  const asset = /\/assets\/Lab-[^/]+\.js$/
  await page.route(asset, (route) => route.abort())
  await page.goto('/learn/binary')
  await expect(page.locator('main h1')).toContainText('Binary Search')
  await expect(page.locator('#recovery')).toHaveCount(1)
  await page.unroute(asset)
  await page.getByRole('button', { name: 'Reload this page' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('#recovery')).toHaveCount(0)
})
