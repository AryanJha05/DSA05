import { test, expect } from '@playwright/test'

test('homepage counts all simulations and array practice links to a related concept', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.numbers')).toContainText('92')
  await page.goto('/problems/LeetCode-88')
  await expect(page.getByRole('link', { name: 'Study Two Pointers →' })).toBeVisible()
  await expect(page.locator('main a[href="/lab/listMerge"]')).toHaveCount(0)
  await expect(page.getByText('Related learning concept', { exact: false })).toBeVisible()
  await page.goto('/problems/LeetCode-151')
  await expect(page.locator('main a[href="/lab/reverse"]')).toHaveCount(0)
})
