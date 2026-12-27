import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ video: process.env.AI_RECORD === '1' ? 'on' : 'off' })
const response =
  [
    { type: 'delta', text: '**Binary Search** halves the sorted search range.\n' },
    {
      type: 'delta',
      text: '\x60\x60\x60java\nint mid = low + (high - low) / 2;\n\x60\x60\x60\n<img src="https://example.com/x">',
    },
    { type: 'done' },
  ]
    .map((x) => JSON.stringify(x))
    .join('\n') + '\n'
async function setup(page: Page, path = '/settings') {
  const bodies: unknown[] = []
  await page.route('**/api/ai/chat', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { configured: true } })
    bodies.push(route.request().postDataJSON())
    return route.fulfill({ body: response, contentType: 'application/x-ndjson' })
  })
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.getByRole('button', { name: 'Ask Aryan' }).click()
  await expect(page.getByRole('dialog', { name: 'Aryan' })).toBeVisible()
  return bodies
}
const input = (page: Page) => page.getByRole('textbox', { name: 'Ask Aryan about DSA' })
test('widget is lazy, responsive, theme-native and does not shift underlying main', async ({
  page,
}, info) => {
  await page.route('**/api/ai/chat', (r) => r.fulfill({ json: { configured: false } }))
  await page.goto('/dashboard')
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  const before = await page.locator('main').boundingBox()
  await expect(page.locator('.ai-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Ask Aryan' }).click()
  const panel = page.getByRole('dialog', { name: 'Aryan' })
  await expect(panel).toBeVisible()
  await expect(panel).toHaveCSS('width', '380px')
  await expect(panel).toHaveCSS('height', '500px')
  await expect(panel.locator('.ai-feed')).toHaveCSS('opacity', '1')
  await expect(panel.locator('.ai-feed')).toHaveCSS('pointer-events', 'auto')
  await expect(panel.locator('.ai-feed')).toHaveCSS('overflow-y', 'auto')
  await expect(panel.locator('.ai-composer')).toHaveCSS('display', 'grid')
  await expect(panel.locator('.ai-input-row')).toHaveCSS('display', 'flex')
  await expect
    .poll(async () => {
      const outer = await panel.boundingBox()
      const composer = await panel.locator('.ai-composer').boundingBox()
      return !!outer && !!composer && Math.abs(outer.y + outer.height - composer.y - composer.height) < 3
    })
    .toBe(true)
  expect(await page.locator('main').boundingBox()).toEqual(before)
  await page.setViewportSize({ width: 1440, height: 980 })
  await expect.poll(() => panel.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1)
  await page.screenshot({ path: info.outputPath('desktop-dark.png'), animations: 'disabled' })
  await page.getByLabel('Toggle theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page
    .locator('.ai-panel')
    .evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))),
    )
  await page.screenshot({ path: info.outputPath('desktop-light.png'), animations: 'disabled' })
  for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: width <= 414 ? 844 : 980 })
    await expect
      .poll(async () => {
        const r = await panel.boundingBox()
        return !!r && r.x >= -1 && r.y >= -1 && r.x + r.width <= width + 1
      })
      .toBe(true)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width)
    await expect(input(page)).toBeVisible()
    if (width === 390 || width === 320)
      await page.screenshot({ path: info.outputPath('mobile-' + width + '.png') })
  }
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(input(page)).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await panel.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
  await expect(panel).toHaveCSS('transition-duration', '0s')
  await page.getByRole('button', { name: 'Close AI' }).click()
  await expect(panel).toBeHidden()
  await page.getByRole('button', { name: 'Ask Aryan' }).click()
  await expect(panel).toBeVisible()
  expect(await panel.evaluate((el) => el.getAnimations().length)).toBe(0)
  await page.setViewportSize({ width: 1440, height: 980 })
  const axe = await new AxeBuilder({ page })
    .include('.ai-panel')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(axe.violations).toEqual([])
  await page.getByRole('button', { name: 'Close AI' }).click()
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Ask Aryan' })).toBeFocused()
})
test('send and follow up naturally without consent or private page context', async ({ page }, info) => {
  const bodies = await setup(page, '/learn/binary')
  await expect(
    page.getByText(
      'Ask about a DSA problem or find a lesson. Try “Why does binary search need a sorted array?”',
    ),
  ).toBeVisible()
  await expect(
    page.locator('.ai-panel input[type=checkbox], .ai-panel select, .ai-panel input[type=file]'),
  ).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled()
  await input(page).fill('Explain midpoint')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.locator('.ai-assistant').last()).toContainText('halves the sorted search range')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  await expect(page.locator('.ai-greeting')).toHaveCount(0)
  expect(bodies[0]).toEqual({ message: 'Explain midpoint' })
  await expect(page.locator('.ai-assistant img')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible()
  await expect(page.locator('.ai-feed')).toHaveCSS('opacity', '1')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copy code' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('int mid')
  await input(page).fill('Why?')
  await input(page).press('Enter')
  await expect(page.locator('.ai-user')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  expect(bodies[1]).toMatchObject({
    message: 'Why?',
    history: [
      { role: 'user', content: 'Explain midpoint' },
      { role: 'assistant', content: expect.stringContaining('Binary Search') },
    ],
  })
  await page.screenshot({ path: info.outputPath('mock-response.png') })
  await input(page).fill('unsent draft')
  await page.getByRole('button', { name: 'Close AI' }).click()
  await expect(page.getByRole('dialog', { name: 'Aryan' })).toBeHidden()
  await page.getByRole('button', { name: 'Ask Aryan' }).click()
  await expect(input(page)).toHaveValue('unsent draft')
  await page.getByRole('button', { name: 'New chat' }).click()
  await expect(input(page)).toHaveValue('')
  await expect(page.locator('.ai-user')).toHaveCount(0)
  await input(page).fill('New question')
  await input(page).press('Enter')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  expect(bodies[2]).toEqual({ message: 'New question' })
})
test('rate limits retain draft and cancellation stops generation', async ({ page }) => {
  await setup(page)
  await page.unroute('**/api/ai/chat')
  await page.route('**/api/ai/chat', (r) =>
    r.fulfill({ status: 429, json: { error: 'AI quota reached' } }),
  )
  await input(page).fill('help me')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('alert')).toContainText('quota reached')
  await expect(input(page)).toHaveValue('help me')
  await page.unroute('**/api/ai/chat')
  let release!: () => void
  const hold = new Promise<void>((r) => (release = r))
  let sends = 0
  await page.route('**/api/ai/chat', async (r) => {
    sends++
    await hold
    await r.fulfill({ body: response, contentType: 'application/x-ndjson' }).catch(() => {})
  })
  await page.getByRole('button', { name: 'Send message' }).click()
  try {
    await expect(page.getByRole('button', { name: 'Stop generation' })).toBeVisible()
    await page.getByRole('button', { name: 'Stop generation' }).click()
    await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
    await expect(input(page)).toHaveValue('help me')
    expect(sends).toBe(1)
  } finally {
    release()
  }
})
test('new chat leaves learner vault and legacy AI history untouched; profile switch isolates session', async ({
  page,
}) => {
  await setup(page, '/profiles')
  await page.evaluate(() => localStorage.setItem('dsa05.ai.v1.guest', 'legacy history'))
  await input(page).fill('guest private question')
  const before = await page.evaluate(() => localStorage.getItem('yuktie.profiles.v2'))
  await page.getByRole('button', { name: 'New chat' }).click()
  expect(await page.evaluate(() => localStorage.getItem('yuktie.profiles.v2'))).toBe(before)
  expect(await page.evaluate(() => localStorage.getItem('dsa05.ai.v1.guest'))).toBe('legacy history')
  await input(page).fill('guest question')
  await page.getByRole('button', { name: 'Close AI' }).click()
  await expect(page.getByRole('dialog', { name: 'Aryan' })).toBeHidden()
  await page.getByPlaceholder('Enter a new name').fill('QA Learner')
  await page.getByRole('button', { name: 'Create profile' }).click()
  await page.getByRole('button', { name: 'Ask Aryan' }).click()
  await expect(input(page)).toHaveValue('')
})

test('verified source navigation keeps the SPA and conversation', async ({ page }) => {
  await setup(page, '/learn/binary')
  await page.unroute('**/api/ai/chat')
  await page.route('**/api/ai/chat', (r) =>
    r.fulfill({
      contentType: 'application/x-ndjson',
      body:
        [
          { type: 'delta', text: 'Open the visualizer.' },
          {
            type: 'sources',
            sources: [
              {
                id: 'visual:binary',
                title: 'Binary Search · Visualization',
                detail: 'Easy',
                route: '/lab/binary',
              },
            ],
          },
          { type: 'done' },
        ]
          .map((x) => JSON.stringify(x))
          .join('\n') + '\n',
    }),
  )
  await page.evaluate(() => {
    document.documentElement.dataset.aiNavigationMarker = 'same-document'
  })
  await input(page).fill('Show me Binary Search visualization')
  await input(page).press('Enter')
  await page.getByRole('link', { name: /Binary Search · Visualization/ }).click()
  await expect(page).toHaveURL(/\/lab\/binary$/)
  await expect(page.locator('html')).toHaveAttribute('data-ai-navigation-marker', 'same-document')
  await expect(page.locator('.ai-user')).toContainText('Show me Binary Search visualization')
})

test('phone lab bookmarks and Aryan are independently reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/lab/hanoi')
  const ask = page.getByRole('button', { name: 'Ask Aryan', exact: true })
  await expect(ask).toBeVisible()
  const bookmark = page.getByRole('button', { name: 'Bookmark', exact: true })
  await bookmark.click({ timeout: 4000 })
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible()
  await ask.click()
  await expect(page.getByRole('dialog', { name: 'Aryan' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(ask).toBeFocused()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible()
})

test('the launcher clears the phone sorting preview and the menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/')
  const ask = page.getByRole('button', { name: 'Ask Aryan', exact: true })
  await expect(ask).toBeVisible()
  for (const [width, height] of [
    [320, 700],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    const preview = await page.locator('.sample').boundingBox()
    const button = await ask.boundingBox()
    expect(button!.y + button!.height).toBeLessThanOrEqual(preview!.y)
    await page.getByLabel('Open navigation').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})
