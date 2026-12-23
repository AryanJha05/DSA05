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

// Only recognized view-changing query parameters invalidate default prerendered markup.
export function changesPrerenderedView(path: string, search: string) {
  const params = new URLSearchParams(search)
  const section = path.split('/')[1]
  if (section === 'lab' || (section === 'learn' && path.split('/')[2])) {
    const learn = section === 'learn'
    return studyView(search, learn) !== studyView('', learn) || (section === 'lab' && !!params.get('exercise'))
  }
  const keys: Record<string, string[]> = {
    learn: ['q', 'level', 'show', 'path', 'day'],
    roadmap: ['q', 'path', 'day'],
    problems: ['q', 'platform', 'module', 'level', 'difficulty', 'pattern', 'topic', 'subtopic', 'status', 'show', 'page', 'sort', 'min', 'max', 'rating', 'source', 'tag', 'group', 'algorithm', 'access'],
    visualizers: ['q', 'module'],
    patterns: ['q'],
    interview: ['q', 'level', 'module', 'pattern'],
  }
  // A problem detail's query string is navigation context, not a different detail.
  if (section === 'problems' && path.split('/')[2]) return false
  return (keys[section] || []).some((key) => !!params.get(key))
}
