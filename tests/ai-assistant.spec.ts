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
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  await expect(page.getByRole('dialog', { name: 'DSA05 AI Tutor' })).toBeVisible()
  return bodies
}
const input = (page: Page) => page.getByRole('textbox', { name: 'Ask anything about DSA' })
const consent = (page: Page) =>
  page.getByLabel('Send my message and approved context to Groq for processing')
test('widget is lazy, responsive, theme-native and does not shift underlying main', async ({
  page,
}, info) => {
  await page.route('**/api/ai/chat', (r) => r.fulfill({ json: { configured: false } }))
  await page.goto('/dashboard')
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  const before = await page.locator('main').boundingBox()
  await expect(page.locator('.ai-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  const panel = page.getByRole('dialog', { name: 'DSA05 AI Tutor' })
  await expect(panel).toBeVisible()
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
  await page.setViewportSize({ width: 1440, height: 980 })
  const axe = await new AxeBuilder({ page })
    .include('.ai-panel')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(axe.violations).toEqual([])
  await page.getByRole('button', { name: 'Close AI Tutor' }).click()
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Ask DSA05 AI' })).toBeFocused()
})
test('mocked response, consent, markdown, local draft and history restoration', async ({
  page,
}, info) => {
  const bodies = await setup(page, '/learn/binary')
  await expect(page.locator('.ai-context-label')).toContainText('Binary Search')
  await input(page).fill('Explain midpoint')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled()
  await consent(page).check()
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.locator('.ai-assistant')).toContainText('halves the sorted search range')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
  expect(bodies).toEqual([{ mode: 'Tutor', message: 'Explain midpoint' }])
  await expect(page.locator('.ai-assistant img')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('mock-response.png') })
  await input(page).fill('unsent draft')
  await page.getByRole('button', { name: 'Minimize AI Tutor' }).click()
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  await expect(input(page)).toHaveValue('unsent draft')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  await expect(input(page)).toHaveValue('unsent draft')
  await expect(page.locator('.ai-assistant')).toContainText('Binary Search')
  await page.getByRole('button', { name: 'New chat' }).click()
  await page.getByRole('button', { name: 'Conversation history' }).click()
  await page.getByRole('textbox', { name: 'Search conversations' }).fill('Explain midpoint')
  await page.getByRole('button', { name: /^Explain midpoint/ }).click()
  await expect(input(page)).toHaveValue('unsent draft')
})
test('code snapshot is only transmitted after explicit attachment and consent', async ({ page }) => {
  const bodies = await setup(page, '/playground/bubble')
  await expect(page.locator('.monaco-editor')).toBeVisible()
  await page.getByRole('button', { name: 'Share current code' }).click()
  await expect(page.locator('.ai-chip')).toContainText('Java')
  await expect(page.locator('.ai-inspect pre')).toBeVisible()
  await input(page).fill('Review this code')
  await consent(page).check()
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.locator('.ai-assistant')).toContainText('Binary Search')
  expect(bodies).toHaveLength(1)
  expect(JSON.stringify(bodies[0])).toContain('Bubble Sort')
  expect(JSON.stringify(bodies[0])).not.toContain('drafts')
})
test('rate limits retain draft, text attachment rejects images, and cancellation stops generation', async ({
  page,
}) => {
  await setup(page)
  await page.unroute('**/api/ai/chat')
  await page.route('**/api/ai/chat', (r) =>
    r.fulfill({ status: 429, json: { error: 'AI quota reached' } }),
  )
  await input(page).fill('help me')
  await consent(page).check()
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('alert')).toContainText('quota reached')
  await expect(input(page)).toHaveValue('help me')
  await page
    .locator('.ai-panel input[type=file]')
    .setInputFiles({ name: 'image.png', mimeType: 'image/png', buffer: Buffer.from([1, 2, 3]) })
  await expect(page.getByRole('alert')).toContainText('Only supported')
  await page.unroute('**/api/ai/chat')
  let release!: () => void
  const hold = new Promise<void>((r) => (release = r))
  await page.route('**/api/ai/chat', async (r) => {
    await hold
    await r.fulfill({ body: response, contentType: 'application/x-ndjson' }).catch(() => {})
  })
  await page.getByRole('button', { name: 'Send message' }).click()
  try {
    await expect(page.getByRole('button', { name: 'Stop generation' })).toBeVisible()
    await page.getByRole('button', { name: 'Stop generation' }).click()
    await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible()
    await expect(input(page)).toHaveValue('help me')
  } finally {
    release()
  }
})
test('profile isolation and clearing history do not delete learner progress', async ({ page }) => {
  await setup(page, '/profiles')
  await input(page).fill('guest private question')
  await page.getByRole('button', { name: 'Close AI Tutor' }).click()
  await page.getByPlaceholder('Enter a new name').fill('QA Learner')
  await page.getByRole('button', { name: 'Create profile' }).click()
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  await expect(input(page)).toHaveValue('')
  await input(page).fill('separate question')
  const before = await page.evaluate(() => localStorage.getItem('yuktie.profiles.v2'))
  await page.getByRole('button', { name: 'Conversation history' }).click()
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Clear AI history' }).click()
  expect(await page.evaluate(() => localStorage.getItem('yuktie.profiles.v2'))).toBe(before)
  await page.getByRole('button', { name: 'Close AI Tutor' }).click()
  await page.getByRole('button', { name: 'Guest · default' }).click()
  await page.getByRole('button', { name: 'Ask DSA05 AI' }).click()
  await expect(input(page)).toHaveValue('guest private question')
})
