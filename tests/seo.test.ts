import { it, expect } from 'vitest'
import { metadata, origin, headFields, structured, hasStructuredData, socialImage } from '../src/seo'
import { catalog } from '../src/data/catalog'
import { problems } from '../src/data/problems'
it('keeps private pages out of search and aliases canonical', () => {
  for (const p of ['settings', 'dashboard', 'playground', 'profiles', 'revision', 'bookmarks', '404'])
    expect(metadata('/' + p).index).toBe(false)
  expect(metadata('/lab/bubble').url).toBe(origin + '/lab/bubble')
  expect(metadata('/lab').url).toBe(origin + '/lab/bubble')
  expect(metadata('/home').url).toBe(origin + '/')
  expect(metadata('/').title).not.toContain('Bubble')
  expect(metadata('/learn/missing').index).toBe(false)
  for (const d of catalog) expect(metadata('/learn/' + d.id).url).toBe(origin + '/learn/' + d.id)
})

it('uses the concise site name and brand-first homepage metadata', () => {
  const m = metadata('/')
  expect(m.title.startsWith('DSA05')).toBe(true)
  expect(m.description).toContain('Java-first')
  expect(structured(m)).toMatchObject({
    '@type': 'WebSite',
    name: 'DSA05',
    url: origin + '/',
    isAccessibleForFree: true,
  })
  expect(structured(metadata('/home'))).toEqual(structured(m))
  expect(hasStructuredData(metadata('/home'))).toBe(true)
  expect(metadata('/home').index).toBe(false)
  expect(headFields(m)).toMatchObject({
    'og:site_name': 'DSA05',
    'og:image': socialImage,
    'twitter:image': socialImage,
    'twitter:card': 'summary_large_image',
  })
})

it('adds valid breadcrumb paths for canonical lessons and visualizers only', () => {
  for (const [path, parent, label] of [
    ['/learn/binary', '/learn', 'Binary Search'],
    ['/lab/bubble', '/visualizers', 'Bubble Sort'],
  ]) {
    const m = metadata(path)
    expect(structured(m)).toMatchObject({
      '@graph': [
        { url: origin + path },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { position: 1, name: 'Home', item: origin + '/' },
            { position: 2, item: origin + parent },
            { position: 3, name: label, item: origin + path },
          ],
        },
      ],
    })
  }
  expect(hasStructuredData(metadata('/learn/binary-search'))).toBe(false)
  expect(hasStructuredData(metadata('/profiles'))).toBe(false)
  expect(hasStructuredData(metadata('/404'))).toBe(false)
})

it('preserves legacy indexed problems without indexing supplemental links', () => {
  const indexed = problems.filter((p) => metadata('/problems/' + p.id, p).index)
  expect(indexed).toHaveLength(150)
  expect(indexed.some((p) => p.id === 'LeetCode-1')).toBe(true)
  for (const p of problems.filter((p) => !p.indexable)) {
    const m = metadata('/problems/' + p.id, p)
    expect(m.index).toBe(false)
    expect(m.private).toBe(false)
    expect(m.url).toBe(origin + '/problems/' + p.id)
  }
})
