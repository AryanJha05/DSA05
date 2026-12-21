import { test, expect } from '@playwright/test'
test('public header, mobile drawer, footer and workspace retain navigation history', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('/home')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://dsa05.vercel.app/')
  await page.getByLabel('Toggle theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('footer').getByText('Privacy', { exact: true }).click()
  await expect(page.locator('h1')).toContainText('Privacy')
  await page.locator('footer').getByText('About', { exact: true }).click()
  await expect(page.locator('h1')).toContainText('About')
  await page.goBack()
  await expect(page.locator('h1')).toContainText('Privacy')
  await page.goForward()
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await page.getByLabel('Search DSA05').click()
  await page.getByLabel('Search everything').fill('binary search')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/lab\/binary$/)
  await page.getByLabel('Breadcrumbs').getByText('Visualizers').click()
  await page.getByLabel('Visualizer category').selectOption('5')
  await expect(page.locator('.lab-link')).toHaveCount(8)
  await page.reload()
  await expect(page.locator('.lab-link')).toHaveCount(8)
  await page.getByText('Reset filters', { exact: true }).click()
  await expect(page.locator('.lab-link:not([data-exercise])')).toHaveCount(87)
  await expect(page.locator('.lab-link[data-exercise]')).toHaveCount(5)
  await page.getByRole('link', { name: 'DSA05 workspace' }).click()
  await expect(page).toHaveURL(/dashboard$/)
  await page.getByLabel('Settings', { exact: true }).first().click()
  await page.getByText('Return to website').click()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByLabel('Open navigation').click()
  await page.getByRole('dialog').getByText('Roadmap', { exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Learning Roadmap')
  await page.getByLabel('Open navigation').click()
  await page.getByRole('dialog').getByText('Dashboard', { exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(errors).toEqual([])
})
test('public shortcuts and aliases retain specific destinations', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Show all 22 modules').click()
  await expect(page.locator('.topic-grid a')).toHaveCount(22)
  await page.getByText('Arrays and Matrices', { exact: true }).click()
  await expect(page.locator('main .topic')).toHaveCount(7)
  await page.goto('/lab')
  await expect(page.locator('h1')).toContainText('Bubble Sort')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://dsa05.vercel.app/lab/bubble',
  )
  const r = await page.goto('/playground/binary-search')
  expect(r?.status()).toBe(200)
  await expect(page.getByLabel('Choose a starter')).toHaveValue('binary')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://dsa05.vercel.app/playground/binary',
  )
})
