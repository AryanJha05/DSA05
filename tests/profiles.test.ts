import { it, expect } from 'vitest'
import { guest, blank, parseVault, readVault, storageKey, olderKeys } from '../src/store'
function fake(raw: Record<string, string>, fail = false) {
  return {
    getItem: (k: string) => raw[k] ?? null,
    setItem: (k: string, v: string) => {
      if (fail) throw Error('Quota')
      raw[k] = v
    },
  }
}
for (const k of olderKeys)
  it('migrates ' + k + ' without dropping the original', () => {
    const v = JSON.stringify({ ...blank, notes: { bubble: 'old' }, daily: 7 }),
      data: Record<string, string> = { [k]: v }
    expect(readVault(fake(data)).current.profiles[0].data.daily).toBe(7)
    expect(data[k]).toBe(v)
    expect(parseVault(data[storageKey]).profiles[0].data.notes.bubble).toBe('old')
  })
it('never overwrites existing archives or invalid storage', () => {
  for (const v of [JSON.stringify(guest()), 'broken']) {
    const data = { [storageKey]: v, [olderKeys[0]]: JSON.stringify({ ...blank, theme: 'light' }) }
    const r = readVault(fake(data))
    expect(data[storageKey]).toBe(v)
    expect(r.locked).toBe(v === 'broken')
    expect(r.current.profiles[0].data.theme).toBe('dark')
  }
})
it('keeps unsaved data when full and handles denied reads', () => {
  const record = readVault(fake({ 'yuktie.v1': JSON.stringify({ ...blank, done: ['binary'] }) }, true))
  expect(record.warning).toContain('Unsaved')
  expect(record.current.profiles[0].data.done).toContain('binary')
  expect(
    readVault({
      getItem() {
        throw Error()
      },
      setItem() {},
    }).locked,
  ).toBe(true)
})
it('round trips and rejects duplicate IDs, unknown active profiles and invalid names', () => {
  const v = guest()
  expect(parseVault(JSON.stringify(v))).toEqual(v)
  for (const invalid of [
    { ...v, active: 'unknown' },
    { ...v, profiles: [...v.profiles, ...v.profiles] },
    { ...v, profiles: [{ ...v.profiles[0], name: '<>bad' }] },
  ])
    expect(() => parseVault(JSON.stringify(invalid))).toThrow()
})
