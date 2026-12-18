import { resolveTopic } from './navigation'
import type { Problem } from './data/problems'
export const origin = 'https://dsa05.vercel.app'
const pages: Record<string, [string, string, boolean?]> = {
  '/': [
    'Learn Data Structures and Algorithms',
    'Study Java-first lessons, explore interactive algorithm visualizers and practice coding problems with a personal roadmap and local progress.',
  ],
  '/home': [
    'Study workspace',
    'Explore DSA05’s interactive data structures lessons, guided paths, practice problems and local coding playground.',
  ],
  '/about': [
    'About DSA05',
    'Learn how DSA05 combines Java examples, visual explanations, local coding practice and a structured curriculum.',
  ],
  '/privacy': [
    'Privacy and local data',
    'Understand browser storage, profile privacy, code execution, backup transfer between domains and deleting saved progress.',
  ],
  '/visualizers': [
    'Algorithm visualizers',
    'Find an interactive lab by topic, from sorting and searching to graphs, recursion and dynamic programming.',
  ],
  '/roadmap': [
    'DSA learning roadmap',
    'Choose from ten paths, review prerequisites and progress from programming foundations through graph algorithms and dynamic programming.',
  ],
  '/learn': [
    'Data structures and algorithms lessons',
    'Choose a worked lesson with pseudocode, a dry run, a knowledge check and four language examples.',
  ],
  '/patterns': [
    'Problem-solving patterns',
    'Identify when to use two pointers, sliding windows, traversal, dynamic programming and other DSA patterns with worked examples.',
  ],
  '/problems': [
    'Problem library',
    'Find linked practice problems across seven programming platforms. Filter by topic, pattern and difficulty.',
  ],
  '/interview': [
    'Interview practice',
    'Practice explaining algorithm choices and trade-offs and build a mixed-difficulty interview set.',
  ],
  '/revision': ['Revision', 'Review your selected exercises and local notes.', true],
  '/dashboard': ['Dashboard', 'Review activity and study goals stored in this browser.', true],
  '/settings': ['Settings', 'Manage local learning preferences and backups.', true],
  '/profiles': ['Local profiles', 'Choose a local learner and manage backups on this device.', true],
  '/bookmarks': ['Bookmarks', 'Find saved lessons and exercises in this browser.', true],
  '/playground': [
    'Coding playground',
    'Edit local code and run supported examples using an isolated browser worker.',
    true,
  ],
  '/404': ['Page unavailable', 'Choose another lesson or return to the roadmap.', true],
}
export const basicRoutes = Object.keys(pages)
export function metadata(path: string, p?: Problem) {
  let row = pages[path],
    canonical = path
  const [, section, id] = (path === '/lab' ? '/lab/bubble' : path).split('/')
  if (path === '/home') {
    row = pages['/']
    canonical = '/'
  } else if (id && ['lab', 'learn', 'playground'].includes(section)) {
    const d = resolveTopic(id)
    if (d) canonical = '/' + section + '/' + d.id
    if (d)
      row =
        section === 'playground'
          ? [d.title + ' playground', 'Work on a local ' + d.title + ' draft.', true]
          : section === 'learn'
            ? [d.title + ' lesson', 'Learn ' + d.title + ' with a guided example. ' + d.tip]
            : [d.title + ' visualizer', 'Step through ' + d.title + '. ' + d.concept]
  } else if (p)
    row = [
      p.name + ' · ' + p.platform + ' ' + p.num,
      'Practice ' +
        p.name +
        ' on ' +
        p.platform +
        '. Study ' +
        p.pattern +
        ' and open the official exercise. Reference ' +
        p.num +
        '.',
      p.platform !== 'LeetCode',
    ]
  if (path.split('/').length > 3 || !row || !Array.isArray(row)) {
    row = pages['/404']
    canonical = '/404'
  }
  return {
    title: row[0] + ' | DSA05',
    description: row[1],
    url: origin + canonical,
    index: !row[2] && canonical === path,
    canonical,
    private: !!row[2] && !p,
  }
}
export function headFields(m: ReturnType<typeof metadata>) {
  return {
    description: m.description,
    robots: m.index ? 'index,follow' : 'noindex,follow',
    'og:title': m.title,
    'og:description': m.description,
    'og:type': 'website',
    'og:url': m.url,
    'og:site_name': 'DSA05',
    'twitter:card': 'summary',
    'twitter:title': m.title,
    'twitter:description': m.description,
  }
}
export async function refreshMeta(path: string, valid: () => boolean) {
  const p = path.startsWith('/problems/')
    ? (await import('./data/problems')).problems.find((x) => x.id === path.split('/')[2])
    : undefined
  if (!valid()) return
  const m = metadata(path, p)
  document.title = m.title
  for (const [name, value] of Object.entries(headFields(m))) {
    const attr = name.startsWith('og:') ? 'property' : 'name'
    const el =
      document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`) ||
      document.createElement('meta')
    el.setAttribute(attr, name)
    el.content = value
    if (!el.parentElement) document.head.append(el)
  }
  const link =
    document.querySelector<HTMLLinkElement>('link[rel=canonical]') || document.createElement('link')
  link.rel = 'canonical'
  link.href = m.url
  if (!link.parentElement) document.head.append(link)
  document.getElementById('schema')?.remove()
  if (m.index) {
    const schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.id = 'schema'
    schema.textContent = JSON.stringify(structured(m))
    document.head.append(schema)
  }
}
export function structured(m: ReturnType<typeof metadata>) {
  return {
    '@context': 'https://schema.org',
    '@type': m.canonical.startsWith('/learn/')
      ? 'LearningResource'
      : m.canonical === '/'
        ? 'WebSite'
        : 'WebPage',
    name: m.title,
    description: m.description,
    url: m.url,
    inLanguage: 'en',
  }
}
