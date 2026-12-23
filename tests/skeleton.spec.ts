import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ video: process.env.SKELETON_RECORD === '1' ? 'on' : 'off' })

async function holdChunk(page: Page, chunk: string) {
  let release!: () => void
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  const pattern = new RegExp('/assets/' + chunk + '-[^/]+\\.js$')
  await page.route(pattern, async (route) => {
    await hold
    await route.continue()
  })
  return release
}

async function aligned(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const sidebar = document.querySelector('.side')
        const main = document.querySelector('main')
        return (
          !sidebar ||
          getComputedStyle(sidebar).display === 'none' ||
          (main != null &&
            main.getBoundingClientRect().left >= sidebar.getBoundingClientRect().right - 1)
        )
      }),
    )
    .toBe(true)
}

async function ready(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('main h1')).toBeVisible()
}

const cases = [
  { path: '/dashboard', name: 'dashboard', chunk: 'Dashboard', title: 'Dashboard' },
  { path: '/problems', name: 'problem library', chunk: 'Problems', title: 'Problem Library' },
  { path: '/learn/binary', name: 'lesson', chunk: 'Lab', title: 'Binary Search' },
  { path: '/lab/dijkstra', name: 'visualization', chunk: 'Lab', title: 'Dijkstra', family: 'graph' },
  { path: '/lab/bstDel', name: 'visualization', chunk: 'Lab', title: 'BST', family: 'tree' },
  { path: '/lab/hanoi', name: 'visualization', chunk: 'Lab', title: 'Hanoi', family: 'hanoi' },
  { path: '/playground/bubble', name: 'coding playground', chunk: 'Editor', title: 'Coding Playground' },
] as const

for (const item of cases) {
  test(
    'cold ' + item.path + ' shows a real route skeleton and resolves without overflow',
    async ({ page }, info) => {
      await page.goto('/settings')
      await ready(page)
      const release = await holdChunk(page, item.chunk)
      // Navigate within the hydrated router; no full document reload.
      await page.getByRole('button', { name: /^Search anything/ }).click()
      const input = page.getByLabel('Search everything')
      const search =
        item.path === '/learn/binary'
          ? 'Binary Search'
          : item.path === '/lab/dijkstra'
            ? 'Dijkstra'
            : item.path === '/lab/bstDel'
              ? 'BST Deletion'
              : item.path === '/lab/hanoi'
                ? 'Tower of Hanoi'
                : item.path.startsWith('/playground')
                  ? 'Playground'
                  : item.title
      await input.fill(search)
      const link = page.locator(
        '.pick a[href="' + (item.path.startsWith('/playground') ? '/playground' : item.path) + '"]',
      )
      let editorHeight: number | undefined
      try {
        // Some catalog titles use a longer display name; direct href is the invariant.
        if (!(await link.count())) await input.fill('')
        await link.click()
        const skeleton = page.locator('[data-skeleton="' + item.name + '"]')
        await expect(skeleton).toBeVisible()
        await expect(skeleton.getByRole('region')).toHaveAttribute('aria-busy', 'true')
        await expect(skeleton.getByRole('status')).toHaveCount(1)
        await expect(skeleton.locator('button, input, a, [tabindex]')).toHaveCount(0)
        await expect(page.locator('header')).toBeVisible()
        if ('family' in item)
          await expect(skeleton.locator('[data-family]')).toHaveAttribute('data-family', item.family)
        for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
          await page.setViewportSize({ width, height: width <= 414 ? 844 : 980 })
          await expect
            .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
            .toBeLessThanOrEqual(width)
          await aligned(page)
          if (width === 320 || width === 390 || width === 1440)
            await page.screenshot({ path: info.outputPath('loading-' + width + '.png') })
        }
        await page.setViewportSize({ width: 844, height: 390 })
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(844)
        await page.setViewportSize({ width: 390, height: 844 })
        if (item.name === 'coding playground') {
          editorHeight = await skeleton
            .locator('.editorbox')
            .evaluate((el) => el.getBoundingClientRect().height)
        }
        await page.emulateMedia({ reducedMotion: 'reduce' })
        expect(
          await skeleton
            .locator('.sk-shape')
            .first()
            .evaluate((el) => getComputedStyle(el, '::after').animationName),
        ).toBe('none')
        await page.getByLabel('Toggle theme').click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
        await page.screenshot({ path: info.outputPath('loading-light-reduced.png') })
        if (item.name === 'dashboard') {
          const report = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
          expect(report.violations).toEqual([])
        }
      } finally {
        release()
      }
      await expect(page.locator('[data-skeleton="' + item.name + '"]')).toHaveCount(0)
      await ready(page)
      await expect(page.locator('main h1')).toContainText(item.title)
      if (item.name === 'coding playground') {
        await expect(page.locator('.monaco-editor')).toBeVisible()
        const loadedHeight = await page
          .locator('.editorbox')
          .evaluate((el) => el.getBoundingClientRect().height)
        expect(Math.abs(loadedHeight - editorHeight!)).toBeLessThanOrEqual(2)
      }
      await page.screenshot({ path: info.outputPath('complete-light-reduced.png') })
      await page.getByLabel('Toggle theme').click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await page.screenshot({ path: info.outputPath('complete-390.png') })
      await page.setViewportSize({ width: 320, height: 844 })
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(320)
      await page.screenshot({ path: info.outputPath('complete-320.png') })
      await page.setViewportSize({ width: 1440, height: 980 })
      await aligned(page)
      await page.screenshot({ path: info.outputPath('complete-1440.png') })
    },
  )
}

test('cached route navigation leaves no skeleton and failed lazy loading clears busy state', async ({
  page,
}) => {
  await page.goto('/settings')
  await ready(page)
  const nav = page.getByRole('link', { name: 'Dashboard', exact: true })
  await nav.click()
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await ready(page)
  await page.evaluate(() => {
    const root = document.querySelector('main')!
    const observer = new MutationObserver(() => {
      if (root.querySelector('[data-skeleton]')) root.dataset.skeletonFlash = 'true'
    })
    observer.observe(root, { childList: true, subtree: true })
  })
  await nav.click()
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  await expect(page.locator('main')).not.toHaveAttribute('data-skeleton-flash', 'true')
  await page.route('**/assets/Problems-*.js', (route) => route.abort())
  await page.getByRole('link', { name: 'Problem Library', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Workspace unavailable' })).toBeVisible()
  await expect(page.locator('[data-skeleton], [aria-busy="true"]')).toHaveCount(0)
  await expect(page.locator('header')).toBeVisible()
})

test('prerendered educational content is retained during delayed hydration', async ({ page }) => {
  const release = await holdChunk(page, 'Lab')
  try {
    await page.goto('/learn/binary', { waitUntil: 'commit' })
    await expect(page.locator('main h1')).toContainText('Binary Search')
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
  } finally {
    release()
  }
  await ready(page)
})

test('lesson example uses a localized skeleton and leaves the lesson shell intact', async ({ page }) => {
  await page.goto('/lab/bubble')
  await ready(page)
  const release = await holdChunk(page, 'LessonCode')
  try {
    await page.getByRole('button', { name: 'Code', exact: true }).click()
    await expect(page.locator('[data-skeleton="code example"]')).toBeVisible()
    await expect(page.locator('main h1')).toContainText('Bubble Sort')
    await expect(page.getByRole('button', { name: 'Visualization', exact: true })).toBeVisible()
  } finally {
    release()
  }
  await expect(page.locator('[data-skeleton]')).toHaveCount(0)
  await expect(page.getByText('Open editor')).toBeVisible()
})

test('deferred practice statistics keep the populated dashboard and its controls available', async ({
  page,
}, info) => {
  await page.goto('/problems/LeetCode-88')
  await ready(page)
  await page.goto('/settings')
  await ready(page)
  const release = await holdChunk(page, 'PracticeStats')
  try {
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page.locator('main h1')).toHaveText('Dashboard')
    await expect(page.locator('[data-skeleton="practice statistics"]')).toBeVisible()
    await expect(page.locator('.dash-top')).toHaveCount(2)
    await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible()
    await page.screenshot({ path: info.outputPath('stats-loading.png') })
  } finally {
    release()
  }
  await expect(page.locator('[data-skeleton]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Last opened/ })).toBeVisible()
  await page.screenshot({ path: info.outputPath('stats-complete.png') })
})
