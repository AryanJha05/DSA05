import { inUnit, type Algorithm } from '../data/catalog'

export const studyViews = [
  'Visualization',
  'Concept',
  'Examples',
  'Approaches',
  'Code',
  'Practice',
  'Notes',
] as const

export function studyView(search: string, learn: boolean) {
  const value = new URLSearchParams(search).get('view')
  return studyViews.find((name) => name.toLowerCase() === value) || (learn ? 'Concept' : 'Visualization')
}

export function prerenderQuery(path: string) {
  const [, section, id] = path.split('/')
  if (section === 'lab' || (section === 'learn' && id)) {
    return {
      keys: section === 'lab' ? ['exercise'] : [],
      defaultView: section === 'learn' ? 'concept' : 'visualization',
    }
  }
  const keys: Record<string, string[]> = {
    learn: ['q', 'level', 'show', 'path', 'day'],
    roadmap: ['q', 'path', 'day'],
    problems: [
      'q',
      'platform',
      'module',
      'level',
      'pattern',
      'algorithm',
      'tag',
      'status',
      'access',
      'page',
      'sort',
      'min',
      'max',
    ],
    visualizers: ['q', 'module'],
    patterns: ['q'],
  }
  return { keys: section === 'problems' && id ? [] : keys[section] || [], defaultView: '' }
}

// Ignore tracking and navigation-context query strings when selecting a loading layout.
export function changesPrerenderedView(path: string, search: string) {
  const params = new URLSearchParams(search)
  const { keys, defaultView } = prerenderQuery(path)
  return (
    keys.some((key) => params.getAll(key).some(Boolean)) ||
    (!!defaultView && studyView(search, defaultView === 'concept').toLowerCase() !== defaultView)
  )
}

// Shared with the real workspace: determines whether the compare control is present.
export function comparisonChoices(d: Algorithm) {
  const groups = [
    ['linear', 'binary', 'recBinary'],
    ['bfs', 'dfs'],
    ['fib', 'fibDP', 'memo'],
  ]
  return (
    d.module === 5 ? inUnit(5).map((x) => x.id) : (groups.find((row) => row.includes(d.id)) ?? [])
  ).filter((x) => x !== d.id)
}
