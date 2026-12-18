// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Save, Notes } from '../src/components/ui'
import { storageKey, parseVault, blank, parseRecord, update } from '../src/store'
import { matches } from '../src/data/paths'
import { filterProblems } from '../src/data/problems'
it('round trips personal progress', () => {
  update(blank, false, true)
  render(
    <>
      <Save id="bubble" />
      <Notes id="bubble" />
    </>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Bookmark' }))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Swap adjacent keys' } })
  const parsed = parseVault(localStorage.getItem(storageKey)!).profiles[0].data
  expect(parsed.saved).toEqual(['bubble'])
  expect(parsed.notes.bubble).toEqual('Swap adjacent keys')
})
it('rejects unknown schemas and invalid records', () => {
  for (const bad of [
    'bad',
    '{}',
    JSON.stringify({ ...blank, done: [null] }),
    JSON.stringify({ ...blank, version: 2 }),
    JSON.stringify({ ...blank, extra: true }),
    JSON.stringify({ ...blank, notes: { constructor: 'oops' } }),
  ])
    expect(() => parseRecord(bad)).toThrow()
})
it('matches subsequences and overlapping filters', () => {
  expect(matches('bnry', 'Binary Search')).toBe(true)
  expect(
    filterProblems(blank, 'Two Sum', 'LeetCode', 'Easy', '4', '', 'Unattempted').map((p) => p.id),
  ).toContain('LeetCode-1')
  expect(filterProblems(blank, '', '', '', '', '', 'Solved')).toHaveLength(0)
})
