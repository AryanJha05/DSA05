// No code or visualization snapshots are collected until the learner clicks Share.
export type Attachment = {
  title: string
  kind: 'code' | 'visualization' | 'text' | 'progress'
  text: string
}
type Reader = () => Attachment | undefined
const readers = new Map<Attachment['kind'], Reader>()
export function registerAIContext(kind: Attachment['kind'], reader: Reader) {
  readers.set(kind, reader)
  return () => {
    if (readers.get(kind) === reader) readers.delete(kind)
  }
}
export function readAIContext(kind: Attachment['kind']) {
  return readers.get(kind)?.()
}
