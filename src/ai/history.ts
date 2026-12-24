import { z } from 'zod'
import { MAX_MESSAGE, MAX_RESPONSE } from './protocol'

const message = z.strictObject({
  id: z.string().max(80),
  role: z.enum(['user', 'assistant']),
  text: z.string().max(MAX_RESPONSE),
  context: z.string().max(200).optional(),
  stopped: z.boolean().optional(),
})
const conversation = z.strictObject({
  id: z.string().max(80),
  title: z.string().max(80),
  updated: z.number(),
  draft: z.string().max(MAX_MESSAGE),
  messages: z.array(message).max(60),
})
const vault = z.strictObject({
  version: z.literal(1),
  active: z.string(),
  chats: z.array(conversation).max(20),
})
export type Message = z.infer<typeof message>
export type Conversation = z.infer<typeof conversation>
export type History = z.infer<typeof vault>
export const historyKey = (profile: string) => 'dsa05.ai.v1.' + profile
export function newChat(): Conversation {
  return { id: crypto.randomUUID(), title: 'New chat', updated: Date.now(), draft: '', messages: [] }
}
export function emptyHistory(): History {
  const chat = newChat()
  return { version: 1, active: chat.id, chats: [chat] }
}
export function loadHistory(profile: string, storage?: Pick<Storage, 'getItem'>): History {
  try {
    const raw = (storage ?? localStorage).getItem(historyKey(profile))
    if (raw && raw.length <= 1000000) {
      const v = vault.parse(JSON.parse(raw))
      if (v.chats.some((c) => c.id === v.active)) return v
    }
  } catch {
    /* Local history is optional. */
  }
  return emptyHistory()
}
export function saveHistory(profile: string, history: History, storage?: Pick<Storage, 'setItem'>) {
  try {
    const raw = JSON.stringify(history)
    if (raw.length > 1000000) return false
    const target = storage ?? localStorage
    target.setItem(historyKey(profile), raw)
    return true
  } catch {
    return false
  }
}
export function updateChat(
  history: History,
  id: string,
  change: (c: Conversation) => Conversation,
): History {
  return { ...history, chats: history.chats.map((c) => (c.id === id ? change(c) : c)) }
}
export function titleFrom(text: string) {
  return text.replace(/\s+/g, ' ').trim().slice(0, 64) || 'New chat'
}
