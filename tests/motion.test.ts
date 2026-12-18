import { it, expect } from 'vitest'
import { identities } from '../src/features/motion'
it('keeps stable occurrence keys for duplicate values', () => {
  const a = identities([2, 3, 2]),
    b = identities([2, 2, 3])
  expect(new Set(a).size).toBe(3)
  expect(a[2]).toBe(b[1])
  expect(a[1]).toBe(b[2])
})
