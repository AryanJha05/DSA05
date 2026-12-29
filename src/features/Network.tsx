import { useCanvas, sourceIndex } from './Workspace'
import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Focus, Minus, Plus, RotateCcw } from 'lucide-react'
import type { Frame, Graph } from '../algorithms/core'
import { bounds, distance, graphPoints, links, treePoints, type Point, type Layout } from './geometry'
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const format = (n: unknown) => (n === Infinity ? '∞' : String(n))
const origin = { x: 0, y: 0 }
export default function Network({ f, g }: { f: Frame; g?: Graph }) {
  const id = f.event.algorithm,
    bst = id.startsWith('bst'),
    heap = id.startsWith('heap'),
    trie = id.startsWith('trie')
  const canvas = useCanvas()
  const [selected, pick] = useState<{ key: number; run: Frame[] }>()
  const root = canvas && selected?.run === canvas.frames ? f.keys.indexOf(selected.key) : -1
  const branch = new Set<number>()
  function descend(i: number) {
    if (branch.has(i)) return
    branch.add(i)
    for (const [a, b] of f.edges) if (a === i) descend(b)
  }
  if (root >= 0) descend(root)
  const parent = f.edges.find(([, b]) => b === root)?.[0]
  function select(i: number) {
    if (!canvas) return
    if (g) {
      canvas.edit(i)
      return
    }
    if (canvas.playing) canvas.jump(canvas.index, true)
    pick(root === i ? undefined : { key: f.keys[i], run: canvas.frames })
  }
  const [mode, layout] = useState<Layout>(g?.directed ? 'Directed' : 'Layers')
  const [custom, place] = useState<Record<number, Point>>({})
  const [zoom, scale] = useState(1),
    [pan, center] = useState(origin)
  const marker = 'tip' + useId().replaceAll(':', '')
  const suppressClick = useRef(false)
  const drag = useRef(new Map<number, { p: Point; i: number; start: Point; moved: boolean }>())
  const model = useMemo(() => (g ? graphPoints(g, mode) : treePoints(f, bst)), [g, mode, f, bst])
  const box = bounds(model)
  const points = model.map((pt, i) => custom[i] ?? pt)
  const arcs = links(points, f.edges, !!g?.directed, !g)
  const view = { w: box.w / zoom, h: box.h / zoom }
  const x = box.x + pan.x - view.w / 2,
    y = box.y + pan.y - view.h / 2
  const move = (i: number, dx: number, dy: number) => {
    const p = points[i]
    const next = {
      x: clamp(p.x + dx, box.x - box.w / 2 + 30, box.x + box.w / 2 - 30),
      y: clamp(p.y + dy, box.y - box.h / 2 + 30, box.y + box.h / 2 - 30),
    }
    if (!points.some((q, j) => j !== i && distance(q, next) < 68))
      place((old) => ({ ...old, [i]: next }))
  }
  function fit() {
    scale(1)
    center(origin)
  }
  function shift(a: number, b: number) {
    center((p) => ({
      x: clamp(p.x + a, -box.w / 2, box.w / 2),
      y: clamp(p.y + b, -box.h / 2, box.h / 2),
    }))
  }
  const key = (k: string) => ({
    x: k === 'ArrowLeft' ? -12 : k === 'ArrowRight' ? 12 : 0,
    y: k === 'ArrowUp' ? -12 : k === 'ArrowDown' ? 12 : 0,
  })
  function pointer(e: PointerEvent<SVGSVGElement>) {
    const held = drag.current.get(e.pointerId)
    if (!held) return
    const mat = e.currentTarget.getScreenCTM()
    if (!mat) return
    const pt = { x: e.clientX, y: e.clientY }
    const peer = [...drag.current.values()].find((h) => h !== held)
    if (distance(held.start, pt) > 5) held.moved = true
    if (peer) {
      held.moved = peer.moved = true
      const distanceBefore = distance(peer.p, held.p)
      if (distanceBefore > 12) scale((z) => clamp((z * distance(peer.p, pt)) / distanceBefore, 0.6, 4))
    } else if (held.moved) {
      const dx = (pt.x - held.p.x) / mat.a,
        dy = (pt.y - held.p.y) / mat.d
      if (g && held.i >= 0) move(held.i, dx, dy)
      else shift(-dx, -dy)
    }
    if (held.moved) suppressClick.current = true
    held.p = pt
  }
  const weighted = ['prim', 'kruskal', 'bellman', 'dijkstra', 'floyd'].includes(id)
  const hasDistance = ['bfs', 'dijkstra', 'bellman'].includes(id)
  const caption = g
    ? g.directed
      ? 'Directed'
      : 'Undirected'
    : bst
      ? 'Binary search tree'
      : heap
        ? id === 'heap'
          ? 'Max heap'
          : 'Min heap'
        : trie
          ? 'Prefix tree'
          : 'Level-order input'
  const edge = f.event.edge
  const queue = String(f.v.queue ?? '')
    .split(' ')
    .filter(Boolean)
  const order = f.done.join(' → ')
  if (!points.length) return <p>Empty structure</p>
  return (
    <div className="atlas">
      <div className="atlas-tools">
        {g ? (
          <select
            value={mode}
            aria-label="Graph layout"
            onChange={(e) => {
              layout(e.target.value as Layout)
              place({})
              fit()
            }}
          >
            {(['Layers', 'Circle', 'Directed', 'Branches'] as const)
              .filter((x) => x !== 'Directed' || g.directed)
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        ) : (
          <small>{caption}</small>
        )}
        <div className="row tight">
          <button
            aria-label="Zoom out"
            title="Zoom out"
            disabled={zoom <= 0.6}
            onClick={() => scale(Math.max(0.6, zoom / 1.25))}
          >
            <Minus />
          </button>
          <button
            aria-label={'Fit structure · ' + Math.round(zoom * 100) + '%'}
            title="Fit structure"
            onClick={fit}
          >
            <Focus />
            <span>{Math.round(zoom * 100)}%</span>
          </button>
          <button
            aria-label="Zoom in"
            title="Zoom in"
            disabled={zoom >= 4}
            onClick={() => scale(Math.min(4, zoom * 1.25))}
          >
            <Plus />
          </button>
          {g && (
            <button
              aria-label="Reset node positions"
              title="Reset node positions"
              disabled={!Object.keys(custom).length}
              onClick={() => {
                place({})
                fit()
              }}
            >
              <RotateCcw />
            </button>
          )}
        </div>
      </div>
      <svg
        className="network"
        viewBox={[x, y, view.w, view.h].join(' ')}
        tabIndex={0}
        aria-label={
          g
            ? caption + ' graph. Arrow keys pan. Tab to a node and use arrows to move it.'
            : 'Tree structure. Arrow keys pan.'
        }
        onKeyDown={(e) => {
          if (e.key.startsWith('Arrow')) {
            e.preventDefault()
            e.stopPropagation()
            const d = key(e.key)
            shift(d.x * 2, d.y * 2)
          }
          if (e.key === 'Home') {
            e.preventDefault()
            e.stopPropagation()
            fit()
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const node = (e.target as Element).closest('[data-vertex]')
          suppressClick.current = drag.current.size > 0
          for (const held of drag.current.values()) held.moved = true
          drag.current.set(e.pointerId, {
            start: { x: e.clientX, y: e.clientY },
            moved: drag.current.size > 0,
            p: { x: e.clientX, y: e.clientY },
            i: node ? Number(node.getAttribute('data-vertex')) : -1,
          })
          const capture = node ?? e.currentTarget
          capture.setPointerCapture(e.pointerId)
        }}
        onPointerMove={pointer}
        onPointerUp={(e) => drag.current.delete(e.pointerId)}
        onLostPointerCapture={(e) => drag.current.delete(e.pointerId)}
        onPointerCancel={(e) => drag.current.delete(e.pointerId)}
      >
        <defs>
          <marker
            id={marker}
            markerUnits="userSpaceOnUse"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="10"
            markerHeight="10"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10Z" fill="var(--muted)" />
          </marker>
        </defs>
        {f.edges.map(([a, b], i) => {
          const on = edge?.[0] === a && edge[1] === b,
            rev = !g?.directed && edge?.[0] === b && edge[1] === a
          const chosen = f.selected.some(
            ([u, v]) => (u === a && v === b) || (!g?.directed && v === a && u === b),
          )
          const active = on || rev || (!g && f.active.includes(b))
          const trace = f.parents?.[b] === a || (!g?.directed && f.parents?.[a] === b)
          const related = branch.has(b) && (branch.has(a) || a === parent)
          const wire = arcs[i]
          const name = f.keys[a] + '-' + f.keys[b]
          return (
            <g key={name}>
              <path
                key={wire.path}
                data-wire={g ? undefined : name}
                data-selected={chosen}
                d={wire.path}
                fill="none"
                data-branch={related}
                stroke={
                  related
                    ? 'var(--gold)'
                    : chosen
                      ? 'var(--good)'
                      : trace
                        ? 'var(--bar)'
                        : 'var(--muted)'
                }
                strokeWidth={related || chosen ? 4 : trace ? 2.8 : 1.7}
                strokeOpacity={chosen || trace ? 1 : 0.8}
                markerEnd={g?.directed ? 'url(#' + marker + ')' : undefined}
              />
              {active && (
                <path
                  key={wire.path + '-pulse'}
                  data-wire={g ? undefined : name + '-pulse'}
                  data-draw="true"
                  pathLength="1"
                  fill="none"
                  stroke={f.event.kind === 'reject' ? 'var(--bad)' : 'var(--gold)'}
                  strokeWidth={3.5}
                  d={rev ? wire.reverse : wire.path}
                  markerEnd={g ? 'url(#' + marker + ')' : undefined}
                />
              )}
            </g>
          )
        })}
        {weighted &&
          f.edges.map(([u, v, w], i) => (
            <g key={i} className="cost" transform={`translate(${arcs[i].label.x} ${arcs[i].label.y})`}>
              <rect
                x="-18"
                y="-12"
                width="36"
                height="24"
                rx="8"
                fill="var(--surface)"
                stroke={edge?.includes(u) && edge.includes(v) ? 'var(--gold)' : 'var(--stroke)'}
              />
              <text y="5">{w}</text>
            </g>
          ))}
        {points.map(({ x, y }, i) => {
          const hot = f.active.includes(i),
            done = f.done.includes(i),
            waiting = queue.includes(String(i)) || (f.calls.includes(String(i)) && !!g)
          const tone = hot
            ? 'var(--gold)'
            : waiting
              ? 'var(--bar)'
              : done
                ? 'var(--good)'
                : 'var(--muted)'
          const metric =
            id === 'level'
              ? 'i ' + i
              : hasDistance && g
                ? format(f.grid[0]?.[i])
                : id === 'topo'
                  ? 'in ' + f.grid[0]?.[i]
                  : id === 'bipartite' && f.grid[0]?.[i] !== -1
                    ? 'set ' + f.grid[0]?.[i]
                    : heap
                      ? 'i ' + i
                      : ''
          const tag =
            g && hasDistance
              ? (g.source === i ? 'S · ' : g.target === i ? 'T · ' : '') + (metric || '∞')
              : metric
          return (
            <g
              key={f.keys[i]}
              data-vertex={i}
              role={canvas ? 'button' : 'group'}
              data-branch={branch.has(i)}
              aria-pressed={!g && canvas ? root === i : undefined}
              onClick={(e) => {
                if (e.detail === 0 || !suppressClick.current) select(i)
              }}
              transform={`translate(${x} ${y})`}
              tabIndex={canvas || g ? 0 : undefined}
              aria-label={
                'Node ' +
                f.values[i] +
                (tag ? ' ' + tag : '') +
                (hot ? ' · active' : done ? ' · visited' : '')
              }
              onKeyDown={(e) => {
                if (canvas && (e.key === ' ' || e.key === 'Enter')) {
                  e.preventDefault()
                  e.stopPropagation()
                  select(i)
                }
                if (g && e.key.startsWith('Arrow')) {
                  e.preventDefault()
                  e.stopPropagation()
                  const d = key(e.key)
                  move(i, d.x, d.y)
                }
              }}
            >
              <g data-coordinates={x + ',' + y} data-node={g ? undefined : f.keys[i]}>
                <circle
                  r="23"
                  data-active={hot}
                  stroke={branch.has(i) || i === parent ? 'var(--gold)' : tone}
                  strokeWidth={root === i ? 5 : hot ? 3.8 : 2.3}
                  fill={hot ? 'var(--tint)' : 'var(--panel)'}
                />
                <text
                  y="6"
                  style={{
                    fontSize: String(f.values[i]).length >= 4 ? 14 : 18,
                    fontWeight: 650,
                    fill: hot ? 'var(--gold)' : 'var(--ink)',
                  }}
                >
                  {f.values[i]}
                </text>
                {tag && (
                  <text y="43" paintOrder="stroke" stroke="var(--surface)" strokeWidth={7}>
                    {' ' + tag}
                  </text>
                )}
              </g>
            </g>
          )
        })}
      </svg>
      <div className="atlas-info">
        {canvas && root >= 0 && (
          <div className="row wrap branch-info">
            <small role="status">
              {parent !== undefined ? 'Parent ' + f.values[parent] + ' → ' : 'Root '}
              {f.values[root]} · {branch.size - 1} descendants
            </small>
            <button
              className="mini"
              onClick={() => canvas.edit(sourceIndex(canvas.d, canvas.input, f, root))}
            >
              {trie ? 'Edit words' : 'Edit value'}
            </button>
            <button className="mini" onClick={() => pick(undefined)}>
              Clear selection
            </button>
          </div>
        )}
        {g && (
          <small>
            {caption}
            {weighted ? ' · weighted' : ''}
            {hasDistance ? ' · S source / T target · distance' : ''}
            {Object.keys(custom).length ? ' · manual' : ''}
          </small>
        )}
        {f.v.queue !== undefined && (
          <div className="row wrap tight">
            <small>Queue</small>
            {queue.map((n) => (
              <code key={n} data-moving={'front-' + n}>
                {n}
              </code>
            ))}
          </div>
        )}
        {g && ['bfs', 'dfs', 'topo', 'dijkstra'].includes(id) && !!order && (
          <small>
            {id === 'dijkstra' ? 'Settled' : id === 'topo' ? 'Order' : 'Visited'} · {order}
          </small>
        )}
        {f.v.prior !== undefined && edge && (
          <small>
            Distance to {edge?.[1]} · {format(f.v.prior)} → {format(f.v.cost)} · parent {edge?.[0]}
          </small>
        )}
        {id === 'floyd' && f.v.via !== undefined && (
          <small>
            Via {f.v.via}
            {f.v.candidate !== undefined
              ? ' · ' + format(f.v.prior) + ' → ' + format(f.v.candidate)
              : ''}
          </small>
        )}
        {f.v.path !== undefined && <strong>Shortest path · {f.v.path}</strong>}
        {g && ['kruskal', 'prim', 'dsu'].includes(id) && (
          <small>
            {g.n - f.selected.length} components
            {id !== 'dsu' ? ' · weight ' + f.selected.reduce((n, e) => n + e[2], 0) : ''}
          </small>
        )}
        {!g && heap && id !== 'heap' && (
          <div className="row wrap tight">
            {f.values.map((v, i) => (
              <code
                key={f.keys[i]}
                data-moving={'heap-' + f.keys[i]}
                className={f.active.includes(i) ? 'current' : ''}
              >
                {v}
              </code>
            ))}
          </div>
        )}
        {!g && f.v.order !== undefined && <small>Traversal · {f.v.order}</small>}
        {!g && bst && (
          <small>
            {f.v.successor !== undefined
              ? 'Successor key copied · duplicate pending removal'
              : 'BST · ' + f.text}
          </small>
        )}
        <details>
          <summary>{g ? 'Connections' : 'Parent and child links'}</summary>
          <p>
            {f.edges
              .map(
                ([a, b, w]) =>
                  f.values[a] +
                  (g && !g.directed ? ' — ' : ' → ') +
                  f.values[b] +
                  (weighted ? ' (' + w + ')' : ''),
              )
              .join(' · ') || 'No edges'}
          </p>
        </details>
      </div>
    </div>
  )
}
