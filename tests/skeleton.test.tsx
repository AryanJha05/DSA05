// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton, SkeletonGroup, SkeletonCode } from '../src/components/Skeleton'
import { canvasFamily, skeletonRoute } from '../src/components/RouteSkeleton'

describe('skeleton primitives and route selection', () => {
  it('exposes one loading status and hides noninteractive decorative shapes', () => {
    const { container, unmount } = render(
      <SkeletonGroup label="lesson">
        <Skeleton width={72} height={20} radius={4} />
        <SkeletonCode lines={3} />
      </SkeletonGroup>,
    )
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'lesson' }).getAttribute('aria-busy')).toBe('true')
    expect(container.querySelectorAll('.sk-shape[aria-hidden="true"]')).toHaveLength(7)
    expect(container.querySelectorAll('button, input, a, [tabindex]')).toHaveLength(0)
    unmount()
    expect(container.querySelector('[aria-busy]')).toBeNull()
  })

  it('distinguishes directory, detail and algorithm families without loading engines', () => {
    expect(skeletonRoute('/learn')).toBe('lesson directory')
    expect(skeletonRoute('/learn/binary')).toBe('lesson')
    expect(skeletonRoute('/problems/LeetCode-88')).toBe('problem detail')
    expect(skeletonRoute('/playground/bubble')).toBe('coding playground')
    expect(canvasFamily('bubble')).toBe('sorting')
    expect(canvasFamily('dijkstra')).toBe('graph')
    expect(canvasFamily('bstDel')).toBe('tree')
    expect(canvasFamily('hanoi')).toBe('hanoi')
    expect(canvasFamily('reverse')).toBe('list')
    expect(canvasFamily('lcs')).toBe('matrix')
  })
})
