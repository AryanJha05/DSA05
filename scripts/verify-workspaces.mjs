// Run from the project root after npm run build with node --import tsx scripts/verify-workspaces.mjs
import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { catalog } from '../src/data/catalog.ts'
import { exercises, exerciseUrl } from '../src/data/exercises.ts'
import { run } from '../src/algorithms/index.ts'
import { exerciseTrace } from '../src/algorithms/exercises.ts'
import { example } from '../src/algorithms/core.ts'

const custom = {
  gcd: '24 12',
  insert: '2 4 6:0 8',
  delete: '4 6:1',
  listAdd: '2 4:1 5',
  listDel: '3 4:0',
  listMerge: '1 2:3 4',
  cycleList: '7 8 9:-1',
  maxWindow: '1 4 2:2',
  window: '2 4 6:2',
  circular: '5 6 2:2',
  rotate: '1 2 3:1',
  twoSum: '1 2 3:4',
  pair: '2 3 5:5',
  linear: '5 2:2',
  binary: '2 3 4:3',
  recBinary: '1 3 4:4',
  flag: '2 1 0',
  palindrome: 'abba',
  balance: '[()]',
  subseq: 'ab',
  perms: 'ab',
  maze: '2 2',
  word: 'ab cd:ab',
  rat: '1 1 0 1',
  queens: '3',
  sudoku: '1 2 3 4 3 4 1 2 2 1 4 3 4 3 2 0',
  combo: '2 3:5',
  trie: 'a ab',
  trieFind: 'a ab:a',
  bstDel: '3 1 4:3',
  bstFind: '3 1 4:1',
  interval: '1 3 4 6',
  knapsack: '1 2:2 3:2',
  subset: '1 2:2',
  coin: '1 2:4',
  paths: '2 3',
  lcs: 'ab:ac',
  edit: 'cat:cut',
  mcm: '1 2 3',
  bits: '11',
  transpose: '1 2 3 4:2',
  rotateMatrix: '1 2 3 4:2',
  spiral: '1 2 3 4:2',
  fib: '4',
  fibDP: '4',
  factorial: '4',
  stairs: '4',
  hanoi: '2',
}
const routes = [...catalog, ...exercises]
const site = await preview({ preview: { host: '127.0.0.1', port: 4198, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--disable-gpu'],
})
const widths = [
  [320, 740],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 960],
  [1920, 1080],
  [2560, 1440],
]
const failed = []
async function verify(page, d) {
  const get = (name) => page.getByLabel(name, { exact: true })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const timeline = get('Timeline')
  const diagram = page.locator('.player')
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const trace = (input, g) => (d.parent ? exerciseTrace(d, input) : run(d.id, input, g))
  const frames = trace(d.input)
  const state = page.locator('.insight [role=status]')
  const at = async (i) => {
    await expect(timeline).toHaveValue(String(i))
    await expect(state).toHaveText(frames[i].text)
  }
  const geometry = async () => {
    const sizes = await diagram.evaluate((el) => {
      const inside = [
        ...el.querySelectorAll('.work-toolbar button,.transport button,.transport select'),
      ].map((b) => b.getBoundingClientRect())
      const rect = el.getBoundingClientRect()
      return [
        document.documentElement.scrollWidth - innerWidth,
        Math.ceil(el.scrollWidth - el.clientWidth),
        inside.every(
          (r) => r.width >= 36 && r.height >= 36 && r.left >= rect.left - 1 && r.right <= rect.right + 1,
        ),
      ]
    })
    assert.deepEqual(sizes, [0, 0, true], d.id + ' geometry ' + sizes)
  }
  await page.goto(d.parent ? exerciseUrl(d) : '/lab/' + d.id)
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
  await expect(diagram).toHaveAttribute('data-activity', d.id)
  await expect(timeline).toHaveAttribute('max', String(frames.length - 1))
  await at(0)
  await geometry()
  await get('Next step').click()
  await at(1)
  await get('Previous step').click()
  await at(0)
  await get('Playback speed').selectOption('0.25')
  await get('Play').click()
  await get('Pause').click()
  await at(0)
  await get('Playback speed').selectOption('1')
  await get('Play').click()
  await expect(timeline).not.toHaveValue('0')
  await get('Pause').click()
  await timeline.press('End')
  await at(frames.length - 1)
  await geometry()
  await get('Restart').click()
  await at(0)
  await get('Fullscreen').tap()
  await expect(page.locator('.lab.full')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.lab.full')).toHaveCount(0)
  const root = page.locator('html')
  const was = await root.getAttribute('data-theme')
  await get('Toggle theme').tap()
  await expect(root).toHaveAttribute('data-theme', was === 'light' ? 'dark' : 'light')
  await geometry()
  const input = custom[d.id] ?? '3 1 2'
  let direct = ''
  let graph
  if (d.id === 'hanoi') {
    await get('Disks').selectOption({ label: '2' })
    await button('Try puzzle').tap()
    const dialog = page.getByRole('dialog')
    const rod = (name) => dialog.getByRole('button', { name: new RegExp('Rod ' + name) })
    await rod('A').tap()
    await rod('B').press('Enter')
    await expect(dialog).toContainText('Legal moves · 1')
    await rod('A').tap()
    await rod('B').tap()
    await expect(dialog).toContainText('larger disk')
    await rod('C').tap()
    await expect(dialog).toContainText('Legal moves · 2')
    await page.keyboard.press('Escape')
    direct = 'Legal and rejected moves'
  } else if (d.module === 17) {
    const v = diagram.locator('[data-vertex="0"]')
    await v.tap()
    await expect(button('Delete vertex 0')).toBeVisible()
    await button('Path').click()
    await get('Add node').click()
    await get('Delete last node').click()
    if (await get('Weight 0 to 1').count()) {
      await get('Weight 0 to 1').fill('100')
      await button('Apply changes').click()
      await expect(page.getByRole('alert')).toBeVisible()
      await get('Weight 0 to 1').fill('2')
    } else await expect(button('Add edge')).toBeDisabled()
    await button('Apply changes').click()
    direct = 'Vertex and path preset'
    graph = {
      ...example(d.id === 'topo'),
      n: 5,
      source: 0,
      target: 4,
      edges: [
        [0, 1, 2],
        [1, 2, 3],
        [2, 3, 1],
        [3, 4, 2],
      ],
    }
  } else {
    const cell = diagram.locator('.matrix td[data-action]').first()
    if (d.module >= 13 && d.module <= 16) {
      await diagram.locator('[data-vertex="0"]').press('Enter')
      await expect(diagram.locator('.branch-info')).toBeVisible()
      await diagram.locator('.branch-info button').first().tap()
      direct = 'Branch and edit'
    } else if (d.module === 19 && (await cell.count())) {
      await timeline.press('End')
      await cell.tap()
      await expect(timeline).not.toHaveValue(String(frames.length - 1))
      await get('Edit input').click()
      direct = 'Replay computation'
    } else if (await cell.count()) {
      await cell.tap()
      direct = 'Board cell'
    } else {
      const item = diagram
        .locator('.bar[data-action],.cells [data-action],.studio-chain [data-action]')
        .first()
      if (await item.count()) {
        await item.tap()
        direct = 'Edit item'
      } else {
        const call = diagram.locator('.calls [data-action]').first()
        await timeline.fill('1')
        await call.press('Enter')
        await at(0)
        await get('Edit input').click()
        direct = 'Revisit call'
      }
    }
    const raw = page.locator('dialog input[maxlength="160"]')
    await raw.fill('!invalid!')
    await button('Apply changes').click()
    await expect(page.locator('dialog [role=alert]')).toBeVisible()
    await raw.fill(input)
    await button('Apply changes').click()
  }
  await expect(page.locator('dialog')).toHaveCount(0)
  await expect(timeline).toHaveValue('0')
  const changed = trace(input, graph)
  await expect(timeline).toHaveAttribute('max', String(changed.length - 1))
  await timeline.press('End')
  await expect(state).toHaveText(changed.at(-1).text)
  await geometry()
  assert.deepEqual(errors, [])
  return direct
}
try {
  for (const [i, d] of routes.entries()) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(d.id)) continue
    const [width, height] = widths[i % widths.length]
    const page = await browser.newPage({
      baseURL: 'http://127.0.0.1:4198',
      viewport: { width, height },
      hasTouch: true,
      isMobile: width <= 844,
    })
    page.setDefaultTimeout(15000)
    try {
      const direct = await verify(page, d)
      console.log(JSON.stringify({ id: d.id, width, height, direct, passed: true }))
    } catch (e) {
      failed.push(d.id)
      console.log(
        JSON.stringify({
          id: d.id,
          passed: false,
          error: e.message.slice(0, 400),
          step: e.stack?.match(/verify-workspaces.mjs:\d+/)?.[0],
        }),
      )
    } finally {
      await page.close()
    }
  }
  assert.deepEqual(failed, [])
} finally {
  await browser.close()
  site.httpServer.close()
}
