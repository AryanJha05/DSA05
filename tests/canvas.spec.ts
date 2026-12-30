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
  await page.getByRole('combobox', { name: 'Columns', exact: true }).selectOption('4')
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

test('each merge node edits its own source list and a new insertion edits its own key', async ({
  page,
}) => {
  await page.goto('/lab/listMerge')
  await page.getByRole('button', { name: '3 #4 · Edit node', exact: true }).press('Enter')
  await expect(page.getByLabel('Cell 1', { exact: true })).toBeFocused()
  await expect(page.getByLabel('Cell 1', { exact: true })).toHaveValue('3')
  await page.getByText('Remove selected').click()
  await expect(page.locator('dialog input[maxlength="160"]')).toHaveValue('1 4 7:2 9')
  await page.getByText('Apply changes').click()
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.vars')).toContainText('1, 2, 4, 7, 9')
  await page.goto('/lab/listAdd')
  await page.getByLabel('Timeline').press('End')
  await page.getByRole('button', { name: '5 #3 · Edit node', exact: true }).press('Enter')
  await expect(page.getByLabel('Inserted value')).toBeFocused()
  await page.getByLabel('Inserted value').fill('8')
  await expect(page.locator('dialog input[maxlength="160"]')).toHaveValue('4 6 9:1 8')
})

test('phone bar gestures stage a reorder and classroom exit restores focus', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  try {
    await page.goto('/lab/bubble')
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
    const cdp = await page.context().newCDPSession(page)
    const bars = page.locator('.bar')
    const start = await bars.first().boundingBox(),
      end = await bars.nth(2).boundingBox()
    if (!start || !end) throw Error('Bars missing')
    const y = start.y + start.height / 2
    for (let i = 0; i <= 11; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : i === 11 ? 'touchEnd' : 'touchMove',
        touchPoints:
          i === 11 ? [] : [{ x: start.x + start.width / 2 + ((end.x - start.x) * i) / 10, y }],
      })
    }
    await expect(page.locator('dialog input[maxlength="160"]')).toHaveValue(/^34 25 64 /)
    await page.keyboard.press('Escape')
    const full = page.getByLabel('Fullscreen', { exact: true })
    await full.tap()
    await page.keyboard.press('Escape')
    await expect(full).toBeFocused()
    await full.press('Enter')
    await page.getByText('Exit classroom').tap()
    await expect(full).toBeFocused()
  } finally {
    await page.close()
  }
})

test('choosing an insertion index preserves a comma-delimited key', async ({ page }) => {
  await page.goto('/lab/insert')
  await page.getByLabel('Edit input', { exact: true }).click()
  const raw = page.locator('dialog input[maxlength="160"]')
  await raw.fill('1 2 3:1,9')
  await page.getByLabel('Cell 2', { exact: true }).focus()
  await page.getByText('Use index 2').click()
  await expect(raw).toHaveValue('1 2 3:2 9')
})

test('extracting a selected key clears heap branch actions', async ({ page }) => {
  await page.goto('/lab/heap')
  await page.locator('[data-vertex="8"]').press('Enter')
  await expect(page.locator('.branch-info')).toBeVisible()
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.branch-info')).toHaveCount(0)
})

test('counting sort edits the original occurrence even after a write', async ({ page }) => {
  await page.goto('/lab/count')
  await page.getByLabel('Timeline').press('End')
  await page.locator('.bar').nth(3).press('Enter')
  const source = page.getByLabel('Cell 9', { exact: true })
  await expect(source).toBeFocused()
  await expect(source).toHaveValue('38')
  await page.locator('dialog input[maxlength="160"]').fill('7 2 7 3')
  await page.getByText('Apply changes').click()
  await page.getByLabel('Timeline').press('End')
  await page.locator('.bar').nth(2).press('Enter')
  await expect(page.getByLabel('Cell 0', { exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await page.locator('.bar').nth(3).press('Enter')
  await expect(page.getByLabel('Cell 2', { exact: true })).toBeFocused()
})

test('focus returns to a graph vertex after dismissing its editor', async ({ page }) => {
  await page.goto('/lab/dijkstra')
  const node = page.locator('[data-vertex="0"]')
  await node.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(node).toBeFocused()
})

test('scrolling a list from its keyboard region leaves playback alone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/lab/listMerge')
  const region = page.getByRole('region', { name: 'Next references' })
  await region.press('ArrowRight')
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
  await expect(page.getByLabel('Timeline')).toHaveValue('0')
  const node = page.getByRole('button', { name: '3 #4 · Edit node', exact: true })
  await node.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(node).toBeFocused()
})

test('recorded step keeps focus and follows a replacement trace at the same index', async ({ page }) => {
  await page.goto('/lab/bubble')
  await page.locator('.studio-history summary').click()
  const step = page.getByLabel('Recorded step')
  await step.fill('7')
  await step.press('Enter')
  await expect(page.getByLabel('Timeline')).toHaveValue('6')
  await expect(step).toBeFocused()
  await page.getByLabel('Restart', { exact: true }).click()
  await step.fill('5')
  await page.getByLabel('Edit input', { exact: true }).click()
  await page.getByRole('button', { name: 'Empty', exact: true }).click()
  await page.getByText('Apply changes').click()
  await expect(step).toHaveAttribute('max', '1')
  await expect(step).toHaveValue('1')
})
