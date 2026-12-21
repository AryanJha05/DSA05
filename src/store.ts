import { create } from 'zustand'
import { z } from 'zod'
// Avoid Zod's dynamic code feature probe under the site's strict script policy.
z.config({ jitless: true })
export const languages = ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript'] as const
const key = z
  .string()
  .max(200)
  .regex(/^[a-zA-Z0-9_.:/ -]+$/)
  .refine((x) => !Object.hasOwn(Object.prototype, x) && x !== 'prototype')
const count = z.number().int().nonnegative().max(1e7)
const ids = z.array(key).max(5000)
const schema = z.strictObject({
  version: z.literal(1),
  theme: z.enum(['dark', 'light']),
  language: z.enum(languages),
  done: ids,
  saved: ids,
  attempts: ids,
  solved: ids,
  recent: ids,
  lastLesson: key.optional(),
  lastLab: key.optional(),
  studyPath: z.number().int().min(0).max(9).optional(),
  viewed: ids,
  review: z.record(key, z.strictObject({ due: count, times: count })),
  notes: z.record(key, z.string().max(6000)),
  drafts: z.record(key, z.string().max(60000)),
  hard: ids,
  activity: z.record(z.string().regex(/^\d{4}-\d\d-\d\d$/), count),
  quizzes: z.record(key, z.tuple([count, count])),
  daily: count.min(1).max(100),
  weekly: count.min(1).max(700),
})
export type RecordData = z.infer<typeof schema>
export const blank: RecordData = {
  version: 1,
  theme: 'dark',
  language: 'Java',
  done: [],
  saved: [],
  attempts: [],
  solved: [],
  recent: [],
  viewed: [],
  hard: [],
  notes: {},
  drafts: {},
  activity: {},
  review: {},
  quizzes: {},
  daily: 3,
  weekly: 15,
}
export function day(delta = 0) {
  const d = new Date()
  d.setDate(d.getDate() - delta)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const epoch = () => Math.floor(Date.now() / 86400000)
export function toggle(a: string[], k: string) {
  return a.includes(k) ? a.filter((x) => x !== k) : [...a, k]
}
export const storageKey = 'yuktie.profiles.v2'
export const olderKeys = ['yuktie.v1', 'dsaverse.v1']
const id = z
  .string()
  .regex(/^(guest|[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/)
const name = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[\p{L}\p{N}\p{M} .’'_-]+$/u)
const profile = z.strictObject({ id, name, data: schema })
const vault = z
  .strictObject({ version: z.literal(2), active: id, profiles: z.array(profile).min(1).max(16) })
  .refine(({ profiles, active }) => {
    const ids = new Set(profiles.map((p) => p.id))
    return (
      ids.has('guest') &&
      ids.has(active) &&
      ids.size === profiles.length &&
      new Set(profiles.map((p) => p.name.normalize().toLowerCase())).size === profiles.length
    )
  })
export type Vault = z.infer<typeof vault>
export function guest(data: RecordData = blank): Vault {
  return { version: 2, active: 'guest', profiles: [{ id: 'guest', name: 'Guest', data }] }
}
export function parseRecord(s: string) {
  if (s.length > 3000000) throw Error('Profile too large')
  return schema.parse(JSON.parse(s))
}
export function parseVault(s: string) {
  if (s.length > 4200000) throw Error('Archive too large')
  const v = vault.parse(JSON.parse(s))
  if (v.profiles.some((p) => JSON.stringify(p.data).length > 3000000)) throw Error('Profile too large')
  return v
}
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>
const quotaWarning =
  'Unsaved changes. Storage is full or unavailable. Export your profiles before leaving this page.'
export function readVault(port: StoragePort) {
  let raw: string | null = null
  let current = guest()
  try {
    raw = port.getItem(storageKey)
    if (raw !== null) return { current: parseVault(raw), raw, warning: '', locked: false }
    for (const k of olderKeys) {
      const old = port.getItem(k)
      if (old === null) continue
      current = guest(parseRecord(old))
      const text = JSON.stringify(current)
      try {
        if (port.getItem(storageKey) !== null) throw Error()
        port.setItem(storageKey, text)
      } catch {
        return { current, raw: null, warning: quotaWarning, locked: false }
      }
      raw = text
      break
    }
    return { current, raw, warning: '', locked: false }
  } catch {
    return {
      current,
      raw,
      warning:
        'Unable to read saved progress. Existing storage is protected. Export a recovery copy in Profiles before restoring a backup.',
      locked: true,
    }
  }
}
const port: StoragePort = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
}
const empty = guest()
export const useStore = create<{ data: RecordData; current: Vault; warning: string; session: number }>(
  () => ({ current: empty, data: blank, warning: '', session: 0 }),
)
let previous: string | null = null
let locked = false
const selected = (v: Vault) => v.profiles.find((p) => p.id === v.active)!
function initialize() {
  const loaded = readVault(port)
  previous = loaded.raw
  locked = loaded.locked
  useStore.setState({
    data: selected(loaded.current).data,
    current: loaded.current,
    warning: loaded.warning,
  })
}
if (typeof window !== 'undefined') initialize()
export function recoveryCopy() {
  try {
    return JSON.stringify(
      Object.fromEntries([storageKey, ...olderKeys].map((key) => [key, port.getItem(key)])),
    )
  } catch {
    return null
  }
}
// One synchronous storage write commits an entire profile change. Keep dirty work
// available for export and refuse to overwrite newer data read from another tab.
function persist(next: Vault, editing = false, recover = false) {
  let warning = ''
  const state = useStore.getState()
  try {
    if (locked && !recover) throw Error('locked')
    const text = JSON.stringify(next)
    if (text.length > 4200000 || JSON.stringify(selected(next).data).length > 3000000)
      throw Error('quota')
    if (port.getItem(storageKey) !== previous) throw Error('stale')
    port.setItem(storageKey, text)
    previous = text
    locked = false
  } catch (e) {
    warning = locked
      ? state.warning
      : (e as Error).message === 'stale'
        ? 'Another tab changed the saved profiles. Export unsaved work, then reload before continuing.'
        : quotaWarning
    if (!editing) {
      useStore.setState({ warning })
      return false
    }
  }
  useStore.setState({
    current: next,
    data: selected(next).data,
    warning,
    session: state.session + Number(!editing),
  })
  return !warning
}
export function update(change: Partial<RecordData>, action = false, replace = false) {
  const { data, current } = useStore.getState(),
    next = { ...data, ...change }
  if (action) next.activity = { ...data.activity, [day()]: (data.activity[day()] || 0) + 1 }
  const profiles = current.profiles.map((p) => (p.id === current.active ? { ...p, data: next } : p))
  return persist({ ...current, profiles }, !replace)
}
export function editProfile(type: 'create' | 'rename' | 'delete' | 'switch', value: string) {
  const { current } = useStore.getState()
  let { profiles, active } = current
  if (type === 'switch') {
    if (!profiles.some((p) => p.id === value)) throw Error('Select an existing profile.')
    active = value
  } else if (type === 'delete') {
    if (active === 'guest') throw Error('The guest profile stays available.')
    profiles = profiles.filter((p) => p.id !== active)
    active = 'guest'
  } else {
    const label = name.safeParse(value.normalize())
    if (!label.success)
      throw Error('Enter a name of 1–40 letters, digits, spaces or simple punctuation.')
    if (type === 'create') {
      if (profiles.length >= 16) throw Error('At most 16 profiles fit in one archive.')
      active = crypto.randomUUID()
      profiles = [...profiles, { id: active, name: label.data, data: blank }]
    } else profiles = profiles.map((p) => (p.id === active ? { ...p, name: label.data } : p))
  }
  const next = vault.safeParse({ version: 2, profiles, active })
  if (!next.success) throw Error('Choose a unique profile name.')
  return persist(next.data)
}
export function restoreAll(data: Vault) {
  return persist(vault.parse(data), false, true)
}

export function visit(id: string, field: 'recent' | 'viewed' = 'recent') {
  const a = useStore.getState().data[field]
  if (a[0] !== id) update({ [field]: [id, ...a.filter((x) => x !== id)].slice(0, 20) })
}
export function schedule(id: string, mode: 'add' | 'pass' | 'again' | 'remove') {
  const review = { ...useStore.getState().data.review }
  const times = mode === 'pass' ? (review[id]?.times || 0) + 1 : 0
  if (mode === 'remove') delete review[id]
  else review[id] = { due: epoch() + (times ? Math.min(60, 2 ** Math.min(times - 1, 6)) : 0), times }
  update({ review }, mode === 'pass' || mode === 'again')
}
export function download(name: string, body: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
