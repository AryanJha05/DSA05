import { test, expect } from '@playwright/test'
test('lift, cross and lower one persistent disk with pause and reverse', async ({ page }) => {
  await page.goto('/lab/hanoi')
  const disk = page.locator('[data-disk="1"]'),
    count = page.getByLabel('Completed disk moves')
  const el = await disk.elementHandle()
  expect((await page.locator('.towers').boundingBox())!.height).toBeGreaterThan(255)
  await page.getByLabel('Playback speed').selectOption('0.5')
  await disk.evaluate((node) => {
    const log: string[] = []
    const observer = new MutationObserver(() => log.push(node.getAttribute('transform')!))
    observer.observe(node, { attributes: true, attributeFilter: ['transform'] })
    Object.assign(node, { log })
  })
  await page.getByRole('button', { name: 'Next move' }).click()
  await expect.poll(() => disk.getAttribute('transform')).not.toBe('translate(94 217)')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const held = await disk.getAttribute('transform')
  await page.waitForTimeout(220)
  expect(await disk.getAttribute('transform')).toBe(held)
  await expect(count).toHaveAttribute('value', '0')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(count).toHaveAttribute('value', '1')
  expect(await el!.evaluate((e) => e.isConnected)).toBe(true)
  const points = await disk.evaluate((node) =>
    (node as unknown as { log: string[] }).log.map((x) => x.slice(10, -1).split(' ').map(Number)),
  )
  expect(points.some(([x, y]) => x === 94 && y > 26 && y < 217)).toBe(true)
  expect(points.some(([x, y]) => x > 94 && x < 462 && y === 26)).toBe(true)
  expect(points.some(([x, y]) => x === 462 && y > 26 && y < 269)).toBe(true)
  expect(points.every(([x, y]) => x === 94 || x === 462 || y === 26)).toBe(true)
  await page.getByLabel('Playback speed').selectOption('4')
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(count).toHaveAttribute('value', '0')
  await expect(disk).toHaveAttribute('transform', 'translate(94 217)')
  await page.getByLabel('Play', { exact: true }).click()
  await expect(count).toHaveAttribute('value', '7')
  await expect(page.locator('.transfer')).toContainText('Result')
})
test('reset, source changes and seeks cancel motion without stale callbacks', async ({ page }) => {
  await page.goto('/lab/hanoi')
  await page.getByRole('button', { name: 'Next move' }).click()
  await page.getByLabel('Restart').click()
  await page.getByRole('button', { name: 'Next move' }).click()
  await page.getByLabel('Disks', { exact: true }).selectOption({ label: '8' })
  await page.getByLabel('Source', { exact: true }).selectOption({ label: 'B' })
  await page.getByLabel('Destination', { exact: true }).selectOption({ label: 'A' })
  await expect(page.locator('.rod-count')).toContainText('0 / 255')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.rod-count')).toContainText('255 / 255')
  await expect(page.locator('[data-disk="8"]')).toHaveAttribute('data-rest', '94,269')
  await page.getByLabel('Timeline').press('Home')
  await page.waitForTimeout(1200)
  await expect(page.locator('.rod-count')).toContainText('0 / 255')
  await page.getByRole('button', { name: 'Next move' }).click()
  await page.getByRole('link', { name: 'Roadmap', exact: true }).click()
  await expect(page.locator('.towers')).toHaveCount(0)
})
test('three rods on a phone, reduced motion, predictions and a separate manual challenge', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await page.goto('/lab/hanoi')
  expect((await page.locator('.towers').boundingBox())!.height).toBeGreaterThan(140)
  await page.getByLabel('Predict', { exact: true }).check()
  await expect(page.getByRole('group', { name: 'Prediction' })).toContainText('optimal')
  await page.getByLabel('Predict', { exact: true }).uncheck()
  await page.getByLabel('Disks', { exact: true }).selectOption({ label: '2' })
  await page.getByText('Try puzzle').tap()
  const dialog = page.getByRole('dialog'),
    rod = (k: string) => dialog.getByRole('button', { name: new RegExp('Rod ' + k) })
  await rod('A').tap()
  await rod('B').press('Enter')
  await rod('A').tap()
  await rod('B').tap()
  await expect(dialog).toContainText('larger disk')
  await expect(dialog).toContainText('Legal moves · 1')
  await rod('C').tap()
  await rod('B').press('Space')
  await rod('C').tap()
  await expect(dialog).toContainText('Solved in 3 moves')
  await page.keyboard.press('Escape')
  await expect(page.locator('.rod-count')).toContainText('0 / 3')
  await page.getByRole('button', { name: 'Next move' }).tap()
  await expect(page.locator('.rod-count')).toContainText('1 / 3')
  await page.getByLabel('Fullscreen', { exact: true }).tap()
  await page.getByText('Exit classroom').tap()
  await page.close()
})

test('the recursive Java view and shared pseudocode both follow the recorded state', async ({
  page,
}) => {
  await page.goto('/lab/hanoi')
  const height = () => page.locator('.player').evaluate((player) => player.clientHeight)
  await page.evaluate(() => document.fonts.ready)
  const closed = await height()
  await page.getByText('Pseudocode and variables', { exact: true }).click()
  expect(await height()).toBe(closed)
  await expect(page.getByLabel('Copy pseudocode')).toBeVisible()
  await page.getByRole('button', { name: 'Next move' }).click()
  await expect(page.locator('.lines .current span')).toHaveText('2')
  await expect(page.locator('.hanoi-code pre code[aria-current]')).toContainText('transfer(n,src,dst)')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.vars')).toBeVisible()
  await expect(page.locator('.vars')).toContainText('result7')
  await expect(page.locator('.rod-count')).toContainText('7 / 7')
})
