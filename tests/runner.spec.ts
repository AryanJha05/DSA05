import { test, expect, type Page } from '@playwright/test'
async function open(page: Page, code: string) {
  await page.goto('/playground/bubble')
  await page.getByLabel('Programming language').selectOption('TypeScript')
  await page.evaluate((text) => {
    const key = 'yuktie.profiles.v2'
    const v = JSON.parse(localStorage.getItem(key)!)
    v.profiles[0].data.drafts['bubble-4'] = text
    localStorage.setItem(key, JSON.stringify(v))
  }, code)
  await page.reload()
  const run = page.getByRole('button', { name: 'Run TypeScript' })
  await expect(run).toBeEnabled({ timeout: 10000 })
  await run.click()
  return page.locator('pre[role=status]')
}
test('trace follows edited TypeScript, source lines, console and user cancellation', async ({
  page,
}) => {
  const out = await open(
    page,
    'function solve(a: number[]): number {\nlet i: number=0;\ntrace("read",a,[i],{i});\nconsole.log("seen");return a[i]+100}',
  )
  await expect(out).toHaveText('107')
  await expect(page.getByText('Execution trace')).toBeVisible()
  await expect(page.locator('.tracebox pre')).toContainText('seen')
  await page.getByLabel('Next event').click()
  await page.getByLabel('Next event').click()
  await expect(page.locator('.tracebox')).toContainText('Line 3')
  await expect(page.locator('.tracebox .hot b')).toHaveText('7')
  const next = await open(page, 'function solve(){while(true){}}')
  await page.getByRole('button', { name: 'Stop', exact: true }).click()
  await expect(next).toHaveText('Stopped')
})
test('untrusted programs cannot access network, page or profiles and fail honestly', async ({
  page,
}) => {
  const outside: string[] = []
  page.on('request', (r) => {
    if (r.url().startsWith('https://')) outside.push(r.url())
  })
  const out = await open(
    page,
    'function solve(){return [typeof fetch,typeof document,typeof indexedDB,typeof localStorage,typeof postMessage]}',
  )
  await expect(out).toHaveText(JSON.stringify(Array(5).fill('undefined')))
  const blocked = await open(page, 'function solve(){return fetch("https://example.invalid/")}')
  await expect(blocked).toContainText('Error')
  expect(outside).toEqual([])
  const ex = await open(page, 'function solve(){throw Error("bad input")}')
  await expect(ex).toContainText('bad input')
  const no = await open(page, 'async function solve(){}')
  await expect(no).toContainText('Unsupported syntax')
})
