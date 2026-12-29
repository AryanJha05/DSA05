import { exerciseUrl, exerciseById } from '../src/data/exercises'
import { test, expect } from '@playwright/test'

test('sorting only replaces the trace after the reordered draft is accepted', async ({ page }) => {
  await page.goto('/lab/bubble')
  const bars = page.locator('.bar')
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  const from = await bars.first().boundingBox()
  const to = await bars.nth(2).boundingBox()
  if (!from || !to) throw Error('Missing sort bars')
  const y = from.y + from.height / 2
  await page.mouse.move(from.x + from.width / 2, y)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, y, { steps: 8 })
  await page.mouse.up()
  const field = page.locator('dialog input[maxlength="160"]')
  await expect(field).toHaveValue(/^34 25 64 /)
  await page.keyboard.press('Escape')
  await expect(bars.first().locator('b')).toHaveText('64')
  await bars.first().press('Enter')
  await page.getByRole('button', { name: 'Move right' }).click()
  await expect(field).toHaveValue(/^34 64 25 /)
  await page.getByRole('button', { name: 'Apply changes' }).click()
  await expect(bars.first().locator('b')).toHaveText('34')
  await expect(page.getByLabel('Timeline')).toHaveValue('0')
})

test('a dragged vertex keeps its position and a tap opens the selected vertex', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } })
  try {
    await page.goto('/lab/dijkstra')
    const v = page.locator('[data-vertex="0"]')
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    await v.scrollIntoViewIfNeeded()
    const before = await v.getAttribute('transform')
    const pos = await v.locator('circle').boundingBox()
    if (!pos) throw Error('Missing vertex')
    const x = pos.x + pos.width / 2,
      y = pos.y + pos.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 24, { steps: 5 })
    await page.mouse.up()
    await expect(v).not.toHaveAttribute('transform', before!)
    await expect(page.locator('dialog')).toHaveCount(0)
    await v.tap()
    await page.getByRole('button', { name: 'Delete vertex 0' }).click()
    await page.getByRole('button', { name: 'Apply changes' }).click()
    await expect(page.locator('[data-vertex]')).toHaveCount(5)
  } finally {
    await page.close()
  }
})

test('matrix coordinates survive resizing and table replay uses the recorded dependencies', async ({
  page,
}) => {
  await page.goto(exerciseUrl(exerciseById('transpose')!))
  await page.getByRole('button', { name: /Edit starting cell 1, 0/ }).click()
  await expect(page.getByLabel('Cell 3', { exact: true })).toBeFocused()
  await page.getByLabel('Cell 3', { exact: true }).fill('88')
  await page.getByLabel('Columns', { exact: true }).selectOption('4')
  await expect(page.getByLabel('Cell 4', { exact: true })).toHaveValue('88')
  await page.getByText('Apply changes').click()
  await expect(page.getByRole('button', { name: /Edit starting cell 1, 0/ })).toHaveText('88')
  await page.goto('/lab/lcs')
  await page.getByRole('button', { name: /Replay cell 1, 1/ }).press('Enter')
  await expect(page.locator('.matrix .hot')).toHaveText('1')
  await expect(page.locator('.matrix [data-input=true]')).toHaveCount(1)
  await page.getByLabel('Previous step').click()
  await expect(page.locator('.matrix .hot')).toHaveCount(0)
})

test('changing traversal carries the custom tree and leaves source data alone', async ({ page }) => {
  await page.goto('/lab/pre')
  await page.getByLabel('Edit input', { exact: true }).click()
  await page.locator('dialog input[maxlength="160"]').fill('9 2 5')
  await page.getByText('Apply changes').click()
  await page.getByLabel('Traversal', { exact: true }).selectOption('in')
  await expect(page).toHaveURL(/\/lab\/in$/)
  await expect(page.locator('[data-vertex="0"] text')).toHaveText('9')
  await page.locator('[data-vertex="0"]').press('Enter')
  await expect(page.locator('.branch-info')).toContainText('2 descendants')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.vars')).toContainText('2, 9, 5')
})
