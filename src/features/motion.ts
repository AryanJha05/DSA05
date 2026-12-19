import { useLayoutEffect, useRef } from 'react'
import type { Frame } from '../algorithms/core'
type Stamp = { x: number; y: number; value: string }
type Timeline = gsap.core.Timeline
let tween: typeof import('gsap').gsap | undefined
let request: Promise<unknown> | undefined
export function prepareMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    request ??= import('gsap')
      .then((m) => {
        tween = m.gsap
      })
      .catch(() => {
        request = undefined
      })
}
// Occurrence order keeps duplicate keys distinct. Frame data is never mutated.
export function identities(values: Frame['values']) {
  const counts = new Map<string, number>()
  return values.map((v) => {
    const key = typeof v + ':' + v,
      n = counts.get(key) || 0
    counts.set(key, n + 1)
    return key + ':' + n
  })
}
export function useMotion(frame: Frame, speed: number, animate: boolean, playing: boolean) {
  const ref = useRef<HTMLDivElement>(null),
    previous = useRef<{ f: Frame; marks: Map<string, Stamp> } | undefined>(undefined)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const last = previous.current
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>('[data-origin],[data-moving],[data-node]'),
    )
    const ids = nodes.map(
      (el) =>
        el.dataset.moving ??
        (el.dataset.node !== undefined ? 'tree-' + el.dataset.node : 'item-' + el.dataset.origin),
    )
    const bounds = root.getBoundingClientRect(),
      scale = bounds.width / (root.offsetWidth || 1) || 1,
      marks = new Map<string, Stamp>()
    nodes.forEach((el, i) => {
      const box = el.getBoundingClientRect()
      marks.set(ids[i], {
        x: box.left - bounds.left,
        y: box.top - bounds.top,
        value: el.textContent || '',
      })
    })
    previous.current = { f: frame, marks }
    if (
      !animate ||
      media.matches ||
      !last ||
      last.f === frame ||
      Math.abs(frame.event.ordinal - last.f.event.ordinal) !== 1 ||
      frame.event.algorithm !== last.f.event.algorithm
    )
      return
    if (!tween) {
      prepareMotion()
      return
    }
    const duration = Math.min(0.52, 0.54 / speed)
    const tl: Timeline = tween.timeline({ defaults: { duration, ease: 'power2.out' } })
    const fade: HTMLElement[] = []
    nodes.forEach((el, i) => {
      const old = last.marks.get(ids[i]),
        now = marks.get(ids[i])!
      if (el instanceof SVGGraphicsElement) {
        const matrix = el.getScreenCTM()
        if (
          old &&
          matrix?.a &&
          matrix.d &&
          (Math.abs(old.x - now.x) > 1 || Math.abs(old.y - now.y) > 1)
        ) {
          tl.fromTo(
            el,
            { x: (old.x - now.x) / matrix.a, y: (old.y - now.y) / matrix.d },
            { x: 0, y: 0, clearProps: 'transform' },
            0,
          )
        } else if (!old) tl.fromTo(el, { opacity: 0 }, { opacity: 1, clearProps: 'opacity' }, 0)
        return
      }
      if (
        old &&
        (Math.abs(old.x - now.x) > 1 || Math.abs(old.y - now.y) > 1) &&
        old.value === now.value
      ) {
        tl.fromTo(
          el,
          { x: (old.x - now.x) / scale, y: (old.y - now.y) / scale },
          { x: 0, y: 0, clearProps: 'transform' },
          0,
        )
      } else if (!old || old.value !== now.value || frame.active.includes(i)) {
        tl.fromTo(
          el,
          { scale: old?.value ? 0.94 : 0.7, opacity: old ? 1 : 0.45, transformOrigin: '50% 100%' },
          { opacity: 1, scale: 1, clearProps: 'transform,opacity,transformOrigin' },
          0,
        )
      }
    })
    if (marks.size < last.marks.size)
      for (const [key, old] of last.marks) {
        if (marks.has(key) || key.startsWith('tree-')) continue
        const ghost = document.createElement('span')
        ghost.className = 'depart'
        ghost.setAttribute('aria-hidden', 'true')
        ghost.textContent = old.value
        ghost.style.left = old.x / scale + 'px'
        ghost.style.top = old.y / scale + 'px'
        root.append(ghost)
        fade.push(ghost)
        tl.to(ghost, { opacity: 0, y: -18 }, 0)
      }
    const cells = Array.from(
      root.querySelectorAll<HTMLElement>('.matrix:not(.output) tbody tr'),
    ).flatMap((row, r) =>
      Array.from(row.querySelectorAll('td')).filter((node) => {
        const col = Number(node.dataset.col)
        return node.classList.contains('hot') || frame.grid[r]?.[col] !== last.f.grid[r]?.[col]
      }),
    )
    const reverse = frame.event.ordinal < last.f.event.ordinal
    for (const path of root.querySelectorAll('[data-draw="true"]')) {
      tl.fromTo(
        path,
        { strokeDasharray: '1 1', strokeDashoffset: reverse ? -1 : 1 },
        { strokeDashoffset: 0, clearProps: 'strokeDashoffset,strokeDasharray' },
        0,
      )
    }
    const dependencies = root.querySelectorAll('.matrix [data-input=true]')
    if (dependencies.length)
      tl.fromTo(
        dependencies,
        { opacity: 0.55 },
        { opacity: 1, duration: duration * 0.42, clearProps: 'opacity' },
        0,
      )
    const changes = [
      ...cells,
      ...root.querySelectorAll('.output .hot'),
      ...root.querySelectorAll(
        '.calls code:last-child,.network circle[data-active="true"],.network line[data-selected="true"],.cells .hot i,.index-pointer',
      ),
    ]
    if (changes.length)
      tl.fromTo(
        changes,
        { opacity: 0.3 },
        { opacity: 1, duration: duration * 0.58, clearProps: 'opacity' },
        dependencies.length ? duration * 0.42 : 0,
      )
    function clear() {
      tl.revert()
      fade.forEach((el) => el.remove())
    }
    media.addEventListener('change', clear)
    return () => {
      media.removeEventListener('change', clear)
      clear()
    }
  }, [frame, speed, animate, playing])
  return ref
}
