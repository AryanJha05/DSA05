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
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('.bar > span,.cells > div > b'))
    const ids = identities(frame.values)
    const bounds = root.getBoundingClientRect(),
      marks = new Map<string, Stamp>()
    nodes.forEach((el, i) => {
      const box = el.getBoundingClientRect()
      marks.set(ids[i], {
        x: box.left - bounds.left,
        y: box.top - bounds.top,
        value: String(frame.values[i]),
      })
    })
    previous.current = { f: frame, marks }
    if (!animate || media.matches || !last || last.f === frame) return
    if (!tween) {
      prepareMotion()
      return
    }
    const duration = Math.min(0.35, 0.48 / speed)
    const tl: Timeline = tween.timeline({ defaults: { duration, ease: 'power2.out' } })
    const fade: HTMLElement[] = []
    nodes.forEach((el, i) => {
      const old = last.marks.get(ids[i]),
        now = marks.get(ids[i])!
      if (old && Math.abs(old.x - now.x) > 1) {
        tl.fromTo(el, { x: old.x - now.x, y: old.y - now.y }, { x: 0, y: 0, clearProps: 'transform' }, 0)
      } else if (!old || frame.active.includes(i)) {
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
        if (marks.has(key)) continue
        const ghost = document.createElement('span')
        ghost.className = 'depart'
        ghost.setAttribute('aria-hidden', 'true')
        ghost.textContent = old.value
        ghost.style.left = old.x + 'px'
        ghost.style.top = old.y + 'px'
        root.append(ghost)
        fade.push(ghost)
        tl.to(ghost, { opacity: 0, y: -18 }, 0)
      }
    const cells = Array.from(root.querySelectorAll<HTMLElement>('.matrix tr')).flatMap((row, r) =>
      Array.from(row.querySelectorAll('td')).filter(
        (node, col) => node.classList.contains('hot') || frame.grid[r]?.[col] !== last.f.grid[r]?.[col],
      ),
    )
    const changes = [
      ...cells,
      ...root.querySelectorAll(
        '.calls code:last-child,.network circle[data-active="true"],.network line[data-selected="true"],.cells .hot i,.index-pointer',
      ),
    ]
    if (changes.length) tl.fromTo(changes, { opacity: 0.3 }, { opacity: 1, clearProps: 'opacity' }, 0)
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
