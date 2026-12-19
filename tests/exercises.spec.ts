import { test, expect } from '@playwright/test'
import { exercises, exerciseUrl } from '../src/data/exercises'
test('extra exercises share lab controls, valid parent canonicals and separate Java examples', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const d of exercises) {
    await page.goto('/visualizers')
    await page.locator('[data-exercise="' + d.id + '"]').click()
    await expect(page).toHaveURL(new RegExp(exerciseUrl(d).replace('?', '\\?') + '$'))
    await page.reload()
    await expect(page.locator('main h1')).toContainText(d.title)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://dsa05.vercel.app/lab/' + d.parent,
    )
    await page.getByLabel('Timeline').press('End')
    await expect(page.locator('.vars')).toContainText('result')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await page.getByLabel('Previous step').click()
    await page.getByLabel('Edit input').click()
    await page.getByText(d.module === 2 ? 'Rectangle' : 'Collisions', { exact: true }).click()
    await page.getByText('Apply changes').click()
    await expect(page.getByLabel('Timeline')).toHaveValue('0')
    await page.getByRole('button', { name: 'Code', exact: true }).click()
    await expect(page.locator('pre code')).toContainText('solve(')
    await page.getByRole('button', { name: 'Practice', exact: true }).click()
    await expect(page.getByText(/Related practice/)).toHaveAttribute('href', '/problems/' + d.problem)
  }
  expect(errors).toEqual([])
})
