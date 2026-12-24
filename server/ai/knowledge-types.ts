export type Entry = {
  id: string
  title: string
  kind: 'lesson' | 'visualization' | 'problem' | 'module' | 'pattern' | 'roadmap' | 'page'
  route: string
  keywords: string
  content: string
  module?: number
  level?: string
  platform?: string
  number?: string
  topics?: number[]
  tags?: string[]
  related?: string[]
  java?: string
}
export type Index = { version: 1; entries: Entry[] }
