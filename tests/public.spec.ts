import { readFileSync } from 'node:fs'
const expectedProblems = ['practice', 'contests', 'supplement', 'beginner', 'rated'].reduce(
  (n, key) => n + JSON.parse(readFileSync('src/data/' + key + '.json', 'utf8')).length,
  0,
)
import { test, expect } from '@playwright/test'
test('public homepage displays independent preview and loads no heavy workspace', async ({ page }) => {
  const faults: string[] = []
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) =>
      console.error('CSP violation: ' + event.violatedDirective),
    ),
  )
  page.on('pageerror', (err) => faults.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('h1')).toContainText('Algorithms')
  await expect(page.locator('.side, .lab, .editorbox')).toHaveCount(0)
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((e) =>
          /\/(Lab-|Study-|Editor-|gsap-|runner\.html|programs-|problems-|Problems-)/.test(e.name),
        )
        .map((e) => e.name),
    ),
  ).toEqual([])
  await expect(page.locator('.numbers')).toContainText(expectedProblems.toLocaleString('en-US'))
  await page.getByLabel('Next preview step').click()
  await expect(page.locator('.sample-note')).toContainText('Move 36')
  await page.getByLabel('Restart preview').click()
  await expect(page.locator('.sample-note')).toContainText('Insert')
  await page.getByLabel('Play preview').click()
  await page.getByLabel('Pause preview').click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('.calls').getByText('Start Learning').click()
  await expect(page.locator('h1')).toHaveText('Dashboard')
  await page.goBack()
  await page.getByText('Explore Visualizers').click()
  await expect(page.locator('main h1')).toHaveText('Algorithm Visualizers')
  await page.getByLabel('Find a visualizer').fill('bubble')
  await page.getByText('Bubble Sort', { exact: true }).click()
  await expect(page).toHaveURL(/lab\/bubble$/)
  await page.reload()
  await page.getByLabel('Next step').click()
  await expect(page.locator('.insight')).toContainText('Swap')
  expect(faults).toEqual([])
})
