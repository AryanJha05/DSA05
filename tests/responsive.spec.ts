import { test, expect } from '@playwright/test'
test.use({ hasTouch: true })
for (const width of [320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
  test('touch and keyboard in both orientations and themes at ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    for (const route of [
      '/',
      '/visualizers',
      '/lab/bubble',
      '/lab/dijkstra',
      '/lab/bstDel',
      '/lab/hanoi',
      '/dashboard',
      '/lab/mcm',
      '/learn/binary?view=code',
      '/playground/binary',
      '/problems',
      '/profiles',
    ]) {
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
      await expect(page.locator('main h1')).toBeVisible()
      if (route.includes('view')) await expect(page.getByText('Open editor')).toBeVisible()
      if (route.includes('playground'))
        await expect(page.locator('.editorbox .monaco-editor').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      for (const height of [Math.max(640, Math.ceil(width * 1.3)), Math.floor(width * 0.65)]) {
        await page.setViewportSize({ width, height })
        for (const mode of ['light', 'dark']) {
          await page.getByLabel('Toggle theme').tap()
          await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            [route, width, height, mode].join('/'),
          ).toBeLessThanOrEqual(width)
          if (route === '/') {
            const boxes = await page.evaluate(() =>
              Array.from(document.querySelectorAll('.hero>*')).map((n) =>
                n.getBoundingClientRect().toJSON(),
              ),
            )
            expect(boxes[0].right <= boxes[1].left + 1 || boxes[0].bottom <= boxes[1].top + 1).toBe(true)
            await expect(page.locator('footer').getByText('Documentation')).toBeVisible()
            if (width <= 1024) {
              await page.getByLabel('Open navigation').tap()
              await expect(page.getByRole('dialog').getByText('Learn DSA')).toBeVisible()
              await page.keyboard.press('Escape')
            }
          }
          if (route === '/lab/dijkstra') {
            await page.getByLabel('Next step').tap()
            await page.getByLabel('Timeline').press('Home')
            const node = page.locator('.network g[tabindex]').first()
            const pos = await node.getAttribute('transform')
            await node.press('ArrowRight')
            await expect(node).not.toHaveAttribute('transform', pos!)
            await expect(page.getByLabel('Timeline')).toHaveValue('0')
          }
        }
      }
    }
    expect(errors).toEqual([])
  })
}
test('lab defers lesson code, editor, GSAP, runner and problems until needed', async ({ page }) => {
  await page.goto('/lab/bubble', { waitUntil: 'networkidle' })
  const names = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name))
  expect(
    names.filter((name) => /\/(Editor-|gsap-|runner\.html|programs-|problems-)/.test(name)),
  ).toEqual([])
  await page.getByRole('button', { name: 'Code', exact: true }).click()
  await expect(page.getByText('Open editor')).toBeVisible()
})
