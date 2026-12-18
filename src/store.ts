import { create } from 'zustand'
import { z } from 'zod'
export const languages = ['Java', 'Python', 'C++', 'JavaScript'] as const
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
export const storageKey = 'yuktie.v1'
// Read the previous brand's key on the same origin until progress is next saved.
const legacyStorageKey = 'dsaverse.v1'
export function parseRecord(s: string) {
  if (s.length > 3000000) throw Error('File exceeds 3 MB')
  return schema.parse(JSON.parse(s))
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
let warning = '',
  initial = blank
try {
  const raw =
    typeof window === 'undefined'
      ? null
      : (localStorage.getItem(storageKey) ?? localStorage.getItem(legacyStorageKey))
  if (raw) initial = parseRecord(raw)
} catch {
  warning = 'Saved data could not be read. Import a valid backup or reset to resume saving.'
}
export const useStore = create<{ data: RecordData; warning: string }>(() => ({
  data: blank,
  warning: '',
}))
if (typeof window !== 'undefined') useStore.setState({ data: initial, warning })
export function update(change: Partial<RecordData>, action = false, replace = false) {
  const { data } = useStore.getState()
  const next = { ...data, ...change }
  if (action) next.activity = { ...data.activity, [day()]: (data.activity[day()] || 0) + 1 }
  if (replace) warning = ''
  let message = warning
  if (!warning)
    try {
      const raw = JSON.stringify(next)
      if (raw.length > 3000000) throw Error()
      localStorage.setItem(storageKey, raw)
    } catch {
      message = 'Local storage is full or unavailable. Export a backup before closing.'
    }
  useStore.setState({ data: next, warning: message })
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
