import { resolveTopic } from './navigation'
import type { Problem } from './data/problems'
export const origin = 'https://dsa05.vercel.app'
export const brand = 'DSA05'
export const socialImage = origin + '/social-preview.png'
const socialAlt = 'DSA05 homepage with an interactive algorithm demonstration'
const pages: Record<string, [string, string, boolean?]> = {
  '/': [
    'DSA05 – Free DSA Learning & Algorithm Visualizer',
    'Learn data structures and algorithms with DSA05: free Java-first lessons, interactive algorithm visualizers, a DSA roadmap and coding practice by Aryan Jha.',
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
    'Interactive algorithm visualizers',
    'Visualize sorting, binary search, trees, graphs, recursion and dynamic programming with step-by-step playback and custom inputs.',
  ],
  '/roadmap': [
    'DSA roadmap for beginners and interview preparation',
    'Follow a free DSA roadmap with Java-first examples, ten study paths and prerequisites from programming foundations to graphs and dynamic programming.',
  ],
  '/learn': [
    'Learn data structures and algorithms with Java',
    'Study Java-first DSA lessons with pseudocode, complexity analysis, dry runs, knowledge checks and Python, C++ and JavaScript examples.',
  ],
  '/patterns': [
    'Problem-solving patterns',
    'Identify when to use two pointers, sliding windows, traversal, dynamic programming and other DSA patterns with worked examples.',
  ],
  '/problems': [
    'DSA coding practice problems',
    'Find curated external DSA practice problems across seven coding platforms. Filter by topic, pattern and difficulty; track progress locally.',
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
    title: canonical === '/' ? row[0] : row[0] + ' | ' + brand,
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
    'og:site_name': brand,
    'og:image': socialImage,
    'og:image:alt': socialAlt,
    'twitter:card': 'summary_large_image',
    'twitter:image': socialImage,
    'twitter:image:alt': socialAlt,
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
  if (hasStructuredData(m)) {
    const schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.id = 'schema'
    schema.textContent = JSON.stringify(structured(m))
    document.head.append(schema)
  }
}
// The homepage alias has the same site identity, while remaining out of the sitemap.
export function hasStructuredData(m: ReturnType<typeof metadata>) {
  return m.index || m.canonical === '/'
}

export function structured(m: ReturnType<typeof metadata>) {
  const context = 'https://schema.org'
  const website = origin + '/#website'
  const creator = {
    '@type': 'Person',
    name: 'Aryan Jha',
    url: 'https://github.com/AryanJha05',
  }
  if (m.canonical === '/')
    return {
      '@context': context,
      '@type': 'WebSite',
      '@id': website,
      name: brand,
      alternateName: 'dsa05.vercel.app',
      url: origin + '/',
      description: m.description,
      inLanguage: 'en',
      creator,
      isAccessibleForFree: true,
    }

  const learning = m.canonical.startsWith('/learn/')
  const page = {
    '@type': learning ? 'LearningResource' : 'WebPage',
    '@id': m.url + '#page',
    name: m.title,
    description: m.description,
    url: m.url,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    ...(learning ? { learningResourceType: 'Lesson', isAccessibleForFree: true } : {}),
  }
  const [, section, id] = m.canonical.split('/')
  const parent =
    section === 'learn'
      ? { name: 'Learn DSA', item: origin + '/learn' }
      : section === 'lab'
        ? { name: 'Visualizers', item: origin + '/visualizers' }
        : section === 'problems'
          ? { name: 'Problem Library', item: origin + '/problems' }
          : null
  if (!id || !parent) return { '@context': context, ...page }
  const topic = section === 'learn' || section === 'lab' ? resolveTopic(id) : undefined
  const trail = [
    { name: 'Home', item: origin + '/' },
    parent,
    { name: topic?.title || m.title.replace(/ \| DSA05$/, ''), item: m.url },
  ]
  return {
    '@context': context,
    '@graph': [
      page,
      {
        '@type': 'BreadcrumbList',
        '@id': m.url + '#breadcrumbs',
        itemListElement: trail.map((entry, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          ...entry,
        })),
      },
    ],
  }
}
