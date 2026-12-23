import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ video: process.env.SKELETON_RECORD === '1' ? 'on' : 'off' })

async function hold(page: Page, chunk: string) {
  let release!: () => void
  const until = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(new RegExp('/assets/' + chunk + '-[^/]+\\.js$'), async (route) => {
    await until
    await route.continue()
  })
  return release
}

async function initialized(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('main h1')).toBeVisible()
}

for (const path of [
  '/dashboard',
  '/revision',
  '/bookmarks',
  '/profiles',
  '/settings',
  '/playground/bubble',
]) {
  test('private startup is not blank: ' + path, async ({ page }, info) => {
    const release = await hold(page, 'index')
    try {
      await page.goto(path, { waitUntil: 'commit' })
      const placeholder = page.locator('[data-startup-placeholder]')
      await expect(placeholder).toBeVisible()
      await expect(placeholder.locator('[data-skeleton]')).toBeVisible()
      await expect(placeholder.locator('[inert]')).toHaveCount(1)
      await expect(placeholder.getByRole('status')).toHaveCount(1)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex,follow')
      await expect(page.locator('.shell')).toHaveCount(1)
      await page.screenshot({ path: info.outputPath('startup.png') })
    } finally {
      release()
    }
    await initialized(page)
    await expect(page.locator('[data-startup-placeholder]')).toHaveCount(0)
    await expect(page.locator('.shell')).toHaveCount(1)
  })
}

test('entry failure clears static skeleton and shows accessible recovery', async ({ page }) => {
  await page.route(/\/assets\/index-[^/]+\.js$/, (route) => route.abort())
  await page.goto('/dashboard')
  await expect(page.locator('#recovery')).toBeVisible()
  await expect(page.locator('[data-startup-placeholder], [data-skeleton]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Reload this page' })).toBeFocused()
})

for (const view of ['visualization', 'concept', 'examples', 'approaches', 'code', 'practice', 'notes']) {
  test('direct lesson view: ' + view, async ({ page }, info) => {
    const release = await hold(page, 'Lab')
    try {
      await page.goto('/learn/binary?view=' + view, { waitUntil: 'commit' })
      if (view === 'concept') {
        await expect(page.locator('main h1')).toContainText('Binary Search')
        await expect(page.locator('[data-skeleton]')).toHaveCount(0)
      } else {
        await expect(page.locator('[data-skeleton="lesson"] [data-study-view]')).toHaveAttribute(
          'data-study-view',
          view,
        )
        await expect(page.locator('header')).toBeVisible()
      }
      await page.screenshot({ path: info.outputPath('loading.png') })
    } finally {
      release()
    }
    await initialized(page)
    await expect(page.getByRole('button', { name: new RegExp('^' + view + '$', 'i') })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
    await page.screenshot({ path: info.outputPath('complete.png') })
  })
}

test('tracking query preserves educational content; filters and back context remain correct', async ({
  page,
}) => {
  const release = await hold(page, 'Lab')
  try {
    await page.goto('/learn/binary?utm_source=qa', { waitUntil: 'commit' })
    await expect(page.locator('main h1')).toContainText('Binary Search')
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
  } finally {
    release()
  }
  await initialized(page)
  await page.getByRole('button', { name: 'Examples', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Examples', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goBack()
  await expect(page.getByRole('button', { name: 'Concept', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goForward()
  await expect(page.getByRole('button', { name: 'Examples', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.reload()
  await initialized(page)
  await expect(page.getByRole('button', { name: 'Examples', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goto('/problems?q=sort')
  await initialized(page)
  await expect(page.getByLabel('Find problems')).toHaveValue('sort')
  await page.locator('.prow a').first().click()
  await expect(page.locator('main a[href="/problems?q=sort"]')).toBeVisible()
})

test('cold public navigation renders real public chrome and education, without a fallback', async ({
  page,
}) => {
  await page.goto('/settings')
  await initialized(page)
  await page.getByRole('button', { name: /^Search anything/ }).click()
  await page.getByLabel('Search everything').fill('About DSA05')
  await page.locator('.pick a[href="/about"]').click()
  await expect(page.locator('main h1')).toHaveText('About DSA05')
  await expect(page.locator('header')).toBeVisible()
  await expect(page.locator('footer')).toBeVisible()
  await expect(page.getByText('Loading DSA05…')).toHaveCount(0)
  await expect(page.getByText("A beginner's DSA study guide")).toBeVisible()
})

for (const width of [390, 1440]) {
  for (const item of [
    { path: '/lab/hanoi', query: 'Tower of Hanoi', chunk: 'Lab', region: '.towers' },
    {
      path: '/lab/bstDel',
      query: 'BST Deletion',
      chunk: 'Lab',
      region: '.network',
      skRegion: '.sk-network',
    },
    { path: '/playground', query: 'Playground', chunk: 'Editor', region: '.editorbox' },
  ]) {
    test('fixed canvas geometry ' + width + ' ' + item.path, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 980 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/settings')
      await initialized(page)
      const release = await hold(page, item.chunk)
      const sk = page.locator('[data-skeleton]')
      let before!: { width: number; height: number }
      try {
        await page.getByRole('button', { name: /^Search anything/ }).click()
        await page.getByLabel('Search everything').fill(item.query)
        await page.locator('.pick a[href="' + item.path + '"]').click()
        await expect(sk).toBeVisible()
        before = (await sk.locator(item.skRegion || item.region).boundingBox())!
        await page.screenshot({ path: info.outputPath('loading.png') })
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
        if (item.path === '/lab/hanoi') {
          const audit = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
          expect(audit.violations).toEqual([])
        }
      } finally {
        release()
      }
      await initialized(page)
      await expect(sk).toHaveCount(0)
      const after = (await page.locator(item.region).first().boundingBox())!
      expect(Math.abs(before.width - after.width) / after.width).toBeLessThanOrEqual(0.05)
      expect(Math.abs(before.height - after.height) / after.height).toBeLessThanOrEqual(0.05)
      await page.screenshot({ path: info.outputPath('complete.png') })
    })
  }
}

test('interrupted loading cannot replace a newer route', async ({ page }) => {
  await page.goto('/settings')
  await initialized(page)
  const release = await hold(page, 'Dashboard')
  try {
    await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
    await expect(page.locator('[data-skeleton="dashboard"]')).toBeVisible()
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page.locator('main h1')).toHaveText('Settings')
  } finally {
    release()
  }
  await expect(page.locator('[data-skeleton]')).toHaveCount(0)
  await expect(page).toHaveURL(/\/settings$/)
})

test('short asynchronous loading settles without waiting for shimmer', async ({ page }) => {
  await page.goto('/settings')
  await initialized(page)
  await page.route(/\/assets\/Dashboard-[^/]+\.js$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 60))
    await route.continue()
  })
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  await expect(page.locator('[data-skeleton], [aria-busy="true"]')).toHaveCount(0)
})

test('query-specific startup masks stale tab content before entry initialization', async ({ page }) => {
  const release = await hold(page, 'index')
  try {
    await page.goto('/learn/binary?view=code', { waitUntil: 'commit' })
    await expect(page.locator('#root')).toHaveAttribute('data-query-pending', 'lesson')
    await expect(page.locator('main h1')).toContainText('Binary Search')
    await expect(page.locator('main')).toHaveAttribute('aria-busy', 'true')
    await expect(page.getByRole('button', { name: 'Code', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('.lab > .tabs + *').first()).toBeHidden()
  } finally {
    release()
  }
  await initialized(page)
  await expect(page.getByRole('button', { name: 'Code', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('[data-skeleton], [data-query-pending]')).toHaveCount(0)
})

for (const item of [
  {
    path: '/dashboard',
    label: 'dashboard',
    chunk: 'Dashboard',
    query: 'Dashboard',
    region: '.dash-top',
  },
  { path: '/profiles', label: 'profiles', chunk: 'Profiles', query: 'Profiles', region: '.grid2' },
  {
    path: '/interview',
    label: 'interview preparation',
    chunk: 'PracticeWorkspace',
    query: 'Interview Prep',
    region: '.card.pad.stack',
  },
  {
    path: '/revision',
    label: 'revision',
    chunk: 'PracticeWorkspace',
    query: 'Revision',
    region: '.grid2',
  },
]) {
  test('personal layout and invisible decorative copy ' + item.path, async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/settings')
    await initialized(page)
    const release = await hold(page, item.chunk)
    const sk = page.locator('[data-skeleton="' + item.label + '"]')
    let before!: { x: number; y: number; width: number; height: number }
    try {
      await page.getByRole('button', { name: /^Search anything/ }).click()
      await page.getByLabel('Search everything').fill(item.query)
      await page.locator('.pick a[href="' + item.path + '"]').click()
      await expect(sk).toBeVisible()
      before = (await sk.locator(item.region).first().boundingBox())!
      const colors = await sk
        .locator('.sk-paragraph, .sk-copy, .sk-control')
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color))
      expect(colors.length).toBeGreaterThan(0)
      expect(colors.every((color) => color === 'rgba(0, 0, 0, 0)')).toBe(true)
      await expect(sk.locator('button, input, select, a, [tabindex]')).toHaveCount(0)
      await page.screenshot({ path: info.outputPath('loading.png') })
    } finally {
      release()
    }
    await initialized(page)
    await expect(sk).toHaveCount(0)
    const after = (await page
      .locator('main ' + item.region)
      .first()
      .boundingBox())!
    expect(Math.abs(before.width - after.width)).toBeLessThanOrEqual(2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    console.log('PERSONAL_GEOMETRY ' + JSON.stringify({ path: item.path, before, after }))
    await page.screenshot({ path: info.outputPath('complete.png') })
  })
}
