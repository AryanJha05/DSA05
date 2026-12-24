export type Section = {
  id: string
  parent: string
  type: 'concept' | 'steps' | 'complexity' | 'mistake' | 'example' | 'approach' | 'code'
  content: string
  topic?: string
  route?: string
  keywords?: string
  related?: string[]
}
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
  sections?: Section[]
}
export type Index = { version: 1; entries: Entry[] }
