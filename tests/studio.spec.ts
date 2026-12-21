import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('prediction feedback, retry and first-attempt counts are isolated by learner', async ({ page }) => {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  const open = async () => {
    await page.goto('/lab/bubble')
    await page.getByLabel('Predict', { exact: true }).check()
  }
  await open()
  await click('No')
  await expect(page.locator('.studio-question')).toContainText('0/1')
  await click('Retry')
  await click('Yes')
  await expect(page.locator('.studio-question')).toContainText('Correct. Swap')
  await click('Continue')
  await expect(page.getByLabel('Timeline')).toHaveValue('1')
  await open()
  await expect(page.locator('.studio-question')).toContainText('0/1')
  await page.goto('/profiles')
  await page.getByLabel('Profile name').fill('Study')
  await click('Create profile')
  await open()
  await expect(page.locator('.studio-question')).toContainText('0/0')
  await click('Yes')
  await expect(page.locator('.studio-question')).toContainText('1/1')
  await click('Continue')
  await page.getByLabel('Play', { exact: true }).click()
  await expect(page.locator('.studio-question')).toBeVisible()
  await expect(page.getByLabel('Timeline')).toHaveValue('2')
})
test('compare two or three compatible traces through independent completion', async ({ page }) => {
  for (const [id, num] of [
    ['bubble', 3],
    ['binary', 3],
    ['bfs', 2],
    ['fib', 3],
  ] as const) {
    await page.goto('/lab/' + id)
    await page.getByRole('button', { name: 'Compare', exact: true }).click()
    if (num === 3) await page.getByText('Add third lane').click()
    await expect(page.locator('.studio-lane')).toHaveCount(num)
    await page.getByLabel('Timeline').press('End')
    for (const p of await page.locator('.studio-lane p').all()) await expect(p).toContainText('·')
    await page.getByText('End comparison').click()
    await expect(page.getByLabel('Timeline')).toHaveValue('0')
  }
  await page.goto('/lab/linear')
  await page.getByRole('button', { name: 'Compare', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('sorted')
})
test('edit presets and cells, inspect changes, jump and use classroom shortcuts on touch width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 815 })
  await page.goto('/lab/bubble')
  await page.getByLabel('Edit input').click()
  await page.getByRole('button', { name: 'Duplicates', exact: true }).click()
  await page.getByLabel('Cell 0', { exact: true }).fill('9')
  await page.getByLabel('Cell 0', { exact: true }).blur()
  await page.getByText('Apply changes').click()
  await expect(page.locator('.bar b').first()).toHaveText('9')
  await page.getByText('Inspect operation', { exact: false }).click()
  await page.getByLabel('Recorded step').fill('2')
  await page.getByText('Go to step').click()
  await expect(page.locator('.studio-history')).toContainText('9 → 2')
  await page.getByLabel('Fullscreen', { exact: true }).click()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByLabel('Timeline')).toHaveValue('0')
  await page.getByLabel('Stage zoom').selectOption('1.5')
  await page.getByRole('button', { name: 'Explanation' }).click()
  await expect(page.locator('.insight')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('.lab.full')).toHaveCount(0)
  await expect(page.locator('.insight')).toBeVisible()
})
test('the same key moves between measured positions and snaps cleanly after seek', async ({ page }) => {
  await page.goto('/lab/bubble')
  const next = page.getByLabel('Next step')
  await next.hover()
  await page.waitForTimeout(350)
  await next.click()
  const moved = page.locator('.bar:nth-child(2) [data-origin="0"]')
  await expect(moved).toHaveText('64')
  await expect(moved).toHaveAttribute('style', /transform:/, { timeout: 400 })
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.bar span[style*=transform],.depart')).toHaveCount(0)
})
test('studio keyboard and contrast checks in light and dark modes', async ({ page }) => {
  const issues: string[] = []
  for (const route of ['reverse', 'lcs', 'bubble', 'queue', 'bfs', 'hanoi']) {
    await page.goto('/lab/' + route)
    await page.getByLabel('Next step').click()
    if (route === 'bubble') await page.getByLabel('Predict', { exact: true }).check()
    for (let k = 0; k < 2; k++) {
      await page.getByLabel('Toggle theme').click()
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished),
        )
      })
      await page.waitForTimeout(550)
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      for (const v of report.violations)
        issues.push(
          route +
            ' ' +
            v.id +
            ' ' +
            v.nodes.map((n) => n.target.join(' ') + ' ' + n.failureSummary).join(' / '),
        )
    }
  }
  expect(issues).toEqual([])
})

test('replacing input cancels playback and resets the recorded run', async ({ page }) => {
  await page.goto('/lab/bubble')
  await page.getByLabel('Playback speed').selectOption('4')
  await page.getByLabel('Play', { exact: true }).click()
  await page.getByLabel('Edit input').click()
  await page.getByRole('button', { name: 'Negatives' }).click()
  await page.getByText('Apply changes').click()
  await page.waitForTimeout(640)
  await expect(page.getByLabel('Timeline')).toHaveValue('0')
  await expect(page.locator('.bar b').first()).toHaveText('-3')
  await expect(page.locator('.bar span[style*=transform],.depart')).toHaveCount(0)
  await expect(page.locator('.lines .current')).toContainText('if A[j]')
})
test('equal list values still have unambiguous pointer predictions', async ({ page }) => {
  await page.goto('/lab/reverse')
  await page.getByLabel('Edit input').click()
  await page.getByText('Equal nodes').click()
  await page.getByText('Apply changes').click()
  await page.getByLabel('Predict', { exact: true }).check()
  await expect(page.locator('.studio-question')).toContainText('#0.next')
  await page.getByRole('button', { name: 'null', exact: true }).click()
  await expect(page.locator('.studio-question')).toContainText('Correct.')
})

test('comparison keeps multi-digit keys together on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 })
  await page.goto('/lab/bubble')
  await page.getByRole('button', { name: 'Compare', exact: true }).click()
  await page.getByText('Add third lane').click()
  await expect(page.locator('.bar b')).toHaveCount(30)
  expect(
    await page
      .locator('.bar b')
      .evaluateAll((nodes) => nodes.every((el) => el.getBoundingClientRect().height < 20)),
  ).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
