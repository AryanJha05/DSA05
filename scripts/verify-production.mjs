import { chromium, expect as check } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const expect = check.configure({ timeout: 35000 })
const origin = 'https://dsa05.vercel.app'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
const errors = []
try {
  const ctx = await browser.newContext({
    baseURL: origin,
    viewport: { width: 1440, height: 980 },
    hasTouch: true,
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(70000)
  const seen = new Set()
  // Optional transport for browsers outside the system's HTTPS trust store.
  if (process.argv.includes('--relay'))
    await ctx.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || route.request().method() !== 'GET') {
        errors.push('Unexpected request ' + url.origin)
        return route.abort()
      }
      try {
        const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(70000) })
        const body = Buffer.from(await r.arrayBuffer())
        const headers = Object.fromEntries(r.headers)
        delete headers['content-encoding']
        delete headers['content-length']
        const name = url.pathname
        if (r.status !== 200) throw Error('status ' + r.status)
        if (name === '/' || name === '/runner.html')
          assert.match(headers['content-security-policy'], /frame-ancestors 'self'/)
        if (!/^\/[a-zA-Z0-9_/.-]+$/.test(name) && name !== '/') throw Error('Unexpected path')
        if (!body.equals(await readFile('dist' + name + (name.includes('.') ? '' : '/index.html'))))
          throw Error('Different bytes')
        seen.add(name)
        await route.fulfill({ status: r.status, headers, body })
      } catch (error) {
        errors.push(url.pathname + ': ' + error.message)
        console.log(errors.at(-1))
        await route.abort()
      }
    })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 220))
  })
  const go = async (path) => {
    const r = await page.goto(path, { timeout: 100000 })
    assert.equal(r.status(), 200)
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true', { timeout: 70000 })
    await page.locator('main h1').waitFor()
    console.log(path, await page.title())
  }
  await go('/')
  await expect(page.locator('h1')).toContainText('Algorithms')
  await expect(page.locator('.lab,.side')).toHaveCount(0)
  await page.getByLabel('Next preview step').click()
  await expect(page.locator('.sample-note')).toContainText('Move 36')
  await page.locator('.calls').getByText('Start Learning').click()
  await expect(page.locator('main h1')).toHaveText('Dashboard', { timeout: 70000 })
  await page.goBack()
  await page.getByText('Explore Visualizers').click()
  await expect(page.locator('.lab-link:not([data-exercise])')).toHaveCount(87, { timeout: 70000 })
  await expect(page.locator('.lab-link[data-exercise]')).toHaveCount(5)
  await page.getByText('Bubble Sort', { exact: true }).click()
  await page.waitForURL('**/lab/bubble')
  await page.getByLabel('Next step').waitFor()
  await page.getByLabel('Next step').click()
  await expect(page.locator('.insight')).toContainText('Swap')
  await page.getByRole('button', { name: 'Mark complete', exact: true }).click()
  const legacy = await page.evaluate(() => {
    const key = 'yuktie.profiles.v2',
      raw = JSON.stringify(JSON.parse(localStorage.getItem(key)).profiles[0].data)
    localStorage.setItem('yuktie.v1', raw)
    localStorage.removeItem(key)
    return raw
  })
  await go('/lab/bubble')
  await expect(page.getByRole('button', { name: 'Completed' })).toBeVisible()
  const [old, data] = await page.evaluate(() => [
    localStorage.getItem('yuktie.v1'),
    JSON.parse(localStorage.getItem('yuktie.profiles.v2')),
  ])
  assert.equal(legacy, old)
  assert.equal(data.active, 'guest')
  assert(data.profiles[0].data.done.includes('bubble'))
  console.log('Migration PASS')
  await go('/learn/binary-search')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + '/learn/binary')
  await go('/problems/LeetCode-1')
  await go('/roadmap')
  await go('/problems')
  const results = page.locator('strong[role=status]')
  await expect(results).toContainText('4708 results')
  await page.getByLabel('Recommended').selectOption('Recent')
  await expect(results).toContainText('4708 results')
  await page.getByLabel('All platforms').selectOption('AtCoder')
  await expect(results).toContainText('1000 results')
  await go('/lab/bstDel')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.timeline b')).toHaveText('2')
  await go('/lab/hanoi')
  await page.getByRole('button', { name: 'Next move' }).click()
  await expect(page.locator('.rod-count')).toContainText('1 / 7')
  assert.ok((await page.locator('.towers').boundingBox()).height > 200)
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(page.locator('.rod-count')).toContainText('0 / 7')
  await go('/privacy')
  await go('/visualizers')
  await expect(page.locator('.lab-link:not([data-exercise])')).toHaveCount(87)
  await expect(page.locator('.lab-link[data-exercise]')).toHaveCount(5)
  await page.locator('[data-exercise="spiral"]').click()
  await expect(page.locator('main h1')).toContainText('Spiral Traversal')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.insight')).toContainText('1, 2, 3, 6, 9, 8, 7, 4, 5')
  await go('/lab/twoSum?exercise=probeMap')
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.studio-hash')).toContainText('5 × 2')
  await go('/lab/reverse')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.studio-chain svg')).toHaveAttribute(
    'aria-label',
    /Node 0 value 4 points to null/,
  )
  await page.getByLabel('Previous step').click()
  await expect(page.locator('.studio-chain svg')).toHaveAttribute(
    'aria-label',
    /Node 0 value 4 points to 1/,
  )
  await go('/lab/lcs')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.matrix [data-input=true]')).toHaveCount(1)
  await page.getByLabel('Next step').click()
  await expect(page.locator('.matrix .hot')).toHaveText('1')
  await go('/lab/bubble')
  await page.getByLabel('Predict', { exact: true }).check()
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await expect(page.locator('.studio-question')).toContainText('Correct. Swap')
  await page.getByRole('button', { name: 'Compare', exact: true }).click()
  await page.getByText('Add third lane').click()
  await expect(page.locator('.studio-lane')).toHaveCount(3)
  await page.getByText('End comparison').click()
  await page.getByLabel('Fullscreen', { exact: true }).click()
  await page.getByLabel('Stage zoom').selectOption('1.5')
  await page.keyboard.press('Escape')
  await expect(page.locator('.lab.full')).toHaveCount(0)
  console.log('Phase 21 exercises, reversal, dependencies, prediction, comparison and classroom PASS')
  await go('/playground/bubble')
  await page.getByLabel('Programming language').selectOption('JavaScript')
  await page.getByRole('button', { name: 'Run JavaScript' }).click()
  await expect(page.locator('pre[role=status]')).toHaveText('[1,2,4,7]')
  await expect(page.locator('.tracebox')).toContainText('Execution trace')
  console.log('JS sample and trace PASS')
  await page.getByLabel('Programming language').selectOption('TypeScript')
  await page.evaluate(() => {
    const key = 'yuktie.profiles.v2',
      v = JSON.parse(localStorage.getItem(key))
    v.profiles[0].data.drafts['bubble-4'] =
      'function solve(a: number[]){trace("read",a,[0]);return a[0]+100}'
    localStorage.setItem(key, JSON.stringify(v))
  })
  await go('/playground/bubble')
  await page.getByRole('button', { name: 'Run TypeScript' }).click()
  await expect(page.locator('pre[role=status]')).toHaveText('107')
  console.log('Edited TypeScript PASS')
  await page.setViewportSize({ width: 390, height: 844 })
  await go('/')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  await page.getByLabel('Open navigation').tap()
  await page.getByRole('dialog').getByText('About', { exact: true }).tap()
  await expect(page.locator('h1')).toContainText('About')
  await go('/lab/dijkstra')
  await page.getByLabel('Next step').tap()
  await expect(page.locator('.timeline b')).toHaveText('2')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  await page.getByLabel('Open navigation').tap()
  await page.getByRole('dialog').getByRole('link', { name: 'Dashboard', exact: true }).tap()
  await expect(page.locator('main h1')).toHaveText('Dashboard')
  console.log('Mobile graph and navigation PASS')
  if (seen.size) console.log(seen.size, 'distinct live files matched the build')
  assert.deepEqual(errors, [])
  console.log('No console or page errors')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
