import { it, expect } from 'vitest'
import { metadata, origin } from '../src/seo'
import { catalog } from '../src/data/catalog'
it('keeps private pages out of search and aliases canonical', () => {
  for (const p of ['settings', 'dashboard', 'playground', 'profiles', 'revision', 'bookmarks', '404'])
    expect(metadata('/' + p).index).toBe(false)
  expect(metadata('/lab/bubble').url).toBe(origin + '/')
  expect(metadata('/learn/missing').index).toBe(false)
  for (const d of catalog) expect(metadata('/learn/' + d.id).url).toBe(origin + '/learn/' + d.id)
})
