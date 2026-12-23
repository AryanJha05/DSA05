import { test, expect } from '@playwright/test'
const sample = [
  '/',
  '/learn',
  '/learn/binary',
  '/roadmap',
  '/lab/dijkstra',
  '/problems/LeetCode-1',
  '/problems',
  '/home',
  '/visualizers',
  '/lab/bubble',
  '/about',
  '/privacy',
]
test('static content is usable without scripts and hydrates cleanly', async ({ browser, page }) => {
  const plain = await browser.newPage({ javaScriptEnabled: false })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  for (const path of sample) {
    const res = await plain.goto(path)
    expect(res?.status()).toBe(200)
    await expect(plain.locator('main h1')).toBeVisible()
    await expect(plain.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://dsa05.vercel.app' + (path === '/home' ? '/' : path),
    )
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main h1')).toBeVisible()
  }
  expect(errors).toEqual([])
  await plain.close()
})
test('SEO integrity and private route separation', async ({ request }) => {
  const map = await (await request.get('/sitemap.xml')).text()
  const urls = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1])
  expect(new Set(urls).size).toBe(urls.length)
  expect(urls.length).toBeGreaterThan(300)
  for (const path of ['/profiles', '/dashboard', '/playground/binary', '/settings', '/bookmarks']) {
    const html = await (await request.get(path)).text()
    expect(html).toContain('noindex')
    expect(html).toContain('data-startup-placeholder=""')
    expect(html).toContain('<div inert="" aria-hidden="true">')
    expect(html).toContain('data-skeleton=')
    expect(html).not.toContain('<h1')
    expect(html).not.toContain('<textarea')
    expect(html).not.toContain('id="schema"')
    expect(map).not.toContain(path)
  }
  expect((await request.get('/missing')).status()).toBe(404)
  expect((await request.get('/assets/missing.js')).status()).toBe(404)
  expect((await request.get('/runner.html')).status()).toBe(200)
})
test('compatible slug, breadcrumb and tab history', async ({ page }) => {
  await page.goto('/learn/binary-search')
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(page.getByRole('navigation', { name: 'Breadcrumbs' })).toContainText('Binary Search')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://dsa05.vercel.app/learn/binary',
  )
  await page.getByRole('button', { name: 'Code', exact: true }).click()
  await expect(page).toHaveURL(/view=code/)
  await page.reload()
  await expect(page.getByText('Open editor')).toBeVisible()
  await page.goBack()
  await expect(page.getByText('How it works')).toBeVisible()
  await page.goForward()
  await expect(page.getByText('Open editor')).toBeVisible()
  const missing = await page.goto('/lab/missing-id')
  expect(missing?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('find that page')
})

test('slower hydration leaves content and links available and protects the first input', async ({
  page,
}) => {
  let resume!: () => void
  const hold = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/assets/Lab-*.js', async (route) => {
    await hold
    await route.continue()
  })
  await page.goto('/lab/bubble', { waitUntil: 'commit' })
  const toggle = page.getByLabel('Toggle theme')
  try {
    await expect(page.locator('main h1')).toContainText('Bubble Sort')
    await expect(page.getByRole('link', { name: 'Roadmap', exact: true })).toHaveAttribute(
      'href',
      '/roadmap',
    )
    await expect(toggle).toBeDisabled()
  } finally {
    resume()
  }
  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('brand identity, social preview and breadcrumbs survive static rendering and navigation', async ({
  page,
  request,
}) => {
  const host = 'https://dsa05.vercel.app'
  const home = await request.get('/')
  expect(home.status()).toBe(200)
  const html = await home.text()
  expect(html).toContain('<title>DSA05')
  expect(html).toContain('"@type":"WebSite"')
  expect(html).toContain('"name":"DSA05"')
  expect(html).toContain(host + '/social-preview.png')
  const image = await request.get('/social-preview.png')
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toContain('image/png')
  const proof = await request.get('/google55de79c1352b97ce.html')
  expect(proof.status()).toBe(200)
  expect(await proof.text()).toBe('google-site-verification: google55de79c1352b97ce.html')
  await page.goto('/')
  await expect(page).toHaveTitle(/^DSA05/)
  await page.locator('header nav').getByRole('link', { name: 'Learn DSA' }).click()
  await expect(page).toHaveURL(/\/learn$/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    host + '/social-preview.png',
  )
  await page.goto('/lab/bubble')
  expect(await page.locator('script#schema').textContent()).toContain('BreadcrumbList')
  await page.goto('/profiles')
  await expect(page.locator('script#schema')).toHaveCount(0)
})
