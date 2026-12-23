// @vitest-environment jsdom
import { render, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { RouteSkeleton } from '../src/components/RouteSkeleton'
import { changesPrerenderedView, studyViews, studyView } from '../src/components/loading-view'

afterEach(cleanup)

describe('independent skeleton loading corrections', () => {
  it('preserves the default view for tracking and equivalent queries', () => {
    expect(changesPrerenderedView('/learn/binary', '?utm_source=demo')).toBe(false)
    expect(changesPrerenderedView('/learn/binary', '?view=concept')).toBe(false)
    expect(changesPrerenderedView('/learn/binary', '?view=unknown')).toBe(false)
    expect(changesPrerenderedView('/learn/binary', '?view=code')).toBe(true)
    expect(changesPrerenderedView('/problems', '?q=sort')).toBe(true)
    expect(changesPrerenderedView('/problems', '?algorithm=binary')).toBe(true)
    expect(changesPrerenderedView('/problems/LeetCode-88', '?q=sort')).toBe(false)
    expect(changesPrerenderedView('/lab/binary', '?exercise=example')).toBe(true)
  })
  for (const tab of studyViews) {
    it('selects the actual ' + tab + ' destination structure', () => {
      const search = '?view=' + tab.toLowerCase()
      expect(studyView(search, true)).toBe(tab)
      const { container } = render(<RouteSkeleton path="/learn/binary" search={search} />)
      expect(container.querySelector('[data-study-view]')?.getAttribute('data-study-view')).toBe(
        tab.toLowerCase(),
      )
      expect(container.querySelectorAll('.sk-tab[data-active="true"]')).toHaveLength(1)
      expect(container.querySelectorAll('button,input,a,textarea,[tabindex]')).toHaveLength(0)
      if (tab === 'Visualization') expect(container.querySelector('.sk-player')).not.toBeNull()
      if (tab === 'Concept')
        expect(container.querySelector('.learn > .stack + .card .dry')).not.toBeNull()
      if (tab === 'Code') expect(container.querySelector('.sk-code')).not.toBeNull()
    })
  }
  it('uses the real rod layout and dedicated Hanoi code cards', () => {
    const { container } = render(<RouteSkeleton path="/lab/hanoi" />)
    expect(container.querySelectorAll('.rod-setup .sk-rod-field')).toHaveLength(3)
    expect(container.querySelector('.towers')?.getAttribute('viewBox')).toBe('0 0 556 343')
    expect(container.querySelector('.rod-actions')).not.toBeNull()
    expect(container.querySelector('.hanoi-code')).not.toBeNull()
  })
  it('uses lesson rows, not visualization rows, in the roadmap and directory', () => {
    const { container, rerender } = render(<RouteSkeleton path="/learn" />)
    expect(container.querySelector('.topic')).not.toBeNull()
    expect(container.querySelector('.prow,.lab-link')).toBeNull()
    rerender(<RouteSkeleton path="/roadmap" />)
    expect(container.querySelector('.road .topic')).not.toBeNull()
  })
})
