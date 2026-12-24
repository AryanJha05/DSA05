import { resolveTopic } from '../navigation'
import { modules } from '../data/catalog'
import { studyView } from '../components/loading-view'
import { useStore } from '../store'
import type { Attachment } from './bridge'
import { MAX_ATTACHMENT } from './protocol'

export type PageContext = { label: string; text: string; prompts: string[] }
const general = [
  'Explain an algorithm',
  'Give me a progressive hint',
  'Analyze time and space complexity',
  'Prepare me for an interview',
]
export async function pageContext(path: string, search: string): Promise<PageContext> {
  const [, section, id] = path.split('/')
  if (
    ['lab', 'learn', 'playground'].includes(section) &&
    (id || section === 'lab' || section === 'playground')
  ) {
    const d = resolveTopic(id || 'bubble')
    if (d) {
      const view = section === 'playground' ? 'Editor' : studyView(search, section === 'learn')
      const { source } = await import('../data/programs')
      return {
        label: d.title + ' · ' + view,
        text: JSON.stringify({
          algorithm: d.title,
          module: modules[d.module - 1].title,
          view,
          concept: d.concept,
          time: d.time,
          space: d.space,
          pseudocode: d.lines,
          tip: d.tip,
          javaExample: source(d, 'Java').slice(0, 2200),
        }),
        prompts: [
          'Explain this algorithm',
          'Dry run an example',
          'Analyze complexity',
          'Explain the Java implementation',
        ],
      }
    }
  }
  if (section === 'problems' && id) {
    const { byId } = await import('../data/problems')
    const p = byId.get(id)
    if (p)
      return {
        label: p.platform + ' ' + p.num + ' · ' + p.name,
        text: JSON.stringify({
          name: p.name,
          platform: p.platform,
          number: p.num,
          difficulty: p.level,
          tags: p.subtopics,
          patterns: p.patterns,
          relatedAlgorithms: p.labs,
          note: 'Metadata only; full problem statement and constraints are not provided.',
        }),
        prompts: [
          'Give me a hint without the solution',
          'Identify the pattern',
          'Discuss edge cases',
          'Explain a possible approach',
        ],
      }
  }
  const label =
    section === 'interview'
      ? 'Interview preparation'
      : section === 'dashboard'
        ? 'Dashboard'
        : section === 'playground'
          ? 'Coding playground'
          : 'General DSA'
  return {
    label,
    text: label,
    prompts:
      section === 'interview'
        ? ['Start a mock DSA interview', 'Ask a follow-up question', 'Evaluate my approach']
        : section === 'playground'
          ? ['Review my Java code', 'Explain this code', 'Find edge cases']
          : general,
  }
}
export function progressAttachment(): Attachment {
  const d = useStore.getState().data
  return {
    kind: 'progress',
    title: 'Progress summary',
    text: JSON.stringify({
      completedLessons: d.done.length,
      solvedProblems: d.solved.length,
      attemptedProblems: d.attempts.length,
      dailyGoal: d.daily,
      weeklyGoal: d.weekly,
    }),
  }
}
export async function textAttachment(file: File): Promise<Attachment> {
  const ext = file.name.toLowerCase().split('.').pop()
  if (
    !['txt', 'java', 'js', 'ts', 'py', 'cpp', 'c', 'md'].includes(ext || '') ||
    (file.type &&
      !/^text\//.test(file.type) &&
      !['application/octet-stream', 'application/javascript', 'application/typescript'].includes(
        file.type,
      ))
  )
    throw Error('Only supported plain-text and source files are allowed.')
  if (file.size > 20000) throw Error('File exceeds 20 KB.')
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
  if (!text.trim() || text.length > MAX_ATTACHMENT || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text))
    throw Error('Use nonempty plain text up to 5,000 characters.')
  return { kind: 'text', title: file.name.slice(0, 100), text }
}
