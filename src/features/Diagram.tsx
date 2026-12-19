import { useMotion } from './motion'
import { Chain, Auxiliary, Landmarks, Grid } from './Structures'
import { useId, useRef, useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { type Frame, type Graph, type Edge, seq } from '../algorithms/core'
export function GraphEditor({ g, set }: { g: Graph; set: (g: Graph) => void }) {
  const [u, U] = useState(0),
    [v, V] = useState(Math.min(1, g.n - 1)),
    [w, W] = useState(1)
  const opts = seq(g.n).map((i) => <option key={i}>{i}</option>)
  function resize(n: number) {
    if (n < 1 || n > 9) return
    U(0)
    V(Math.min(n - 1, 1))
    set({
      ...g,
      n,
      edges: g.edges.filter(([a, b]) => a < n && b < n),
      target: Math.min(n - 1, g.target),
      source: Math.min(n - 1, g.source),
    })
  }
  return (
    <div className="stack">
      <div className="row wrap">
        <button aria-label="Delete last node" onClick={() => resize(g.n - 1)} disabled={g.n === 1}>
          <Minus />
        </button>
        {g.n} nodes
        <button aria-label="Add node" onClick={() => resize(g.n + 1)} disabled={g.n === 9}>
          <Plus />
        </button>
        <label>
          <input
            type="checkbox"
            checked={g.directed}
            onChange={() => set({ ...g, directed: !g.directed })}
          />{' '}
          Directed
        </label>
      </div>
      <div className="row">
        <label>
          Source{' '}
          <select value={g.source} onChange={(e) => set({ ...g, source: +e.target.value })}>
            {opts}
          </select>
        </label>
        <label>
          Destination{' '}
          <select value={g.target} onChange={(e) => set({ ...g, target: +e.target.value })}>
            {opts}
          </select>
        </label>
      </div>
      <div className="edgelist">
        {g.edges.map(([a, b, x], i) => (
          <div className="row" key={i}>
            {a} {g.directed ? '→' : '—'} {b}
            <input
              type="number"
              aria-label={'Weight ' + a + ' to ' + b}
              value={x}
              min={-99}
              max={99}
              onChange={(e) =>
                set({ ...g, edges: g.edges.map((r, j) => (j === i ? [a, b, +e.target.value] : r)) })
              }
            />
            <button
              aria-label="Remove edge"
              onClick={() => set({ ...g, edges: g.edges.filter((_, j) => j !== i) })}
            >
              <Trash2 />
            </button>
          </div>
        ))}
      </div>
      <div className="row wrap">
        <select aria-label="From" value={u} onChange={(e) => U(+e.target.value)}>
          {opts}
        </select>{' '}
        →{' '}
        <select aria-label="To" value={v} onChange={(e) => V(+e.target.value)}>
          {opts}
        </select>
        <input type="number" aria-label="New weight" value={w} onChange={(e) => W(+e.target.value)} />
        <button disabled={u === v} onClick={() => set({ ...g, edges: [...g.edges, [u, v, w]] })}>
          Add edge
        </button>
      </div>
      <small>
        Drag a vertex on the canvas or use its arrow keys. Remove the last node to drop its incident
        edges.
      </small>
    </div>
  )
}
type XY = [number, number]
function Network({ f, g }: { f: Frame; g?: Graph }) {
  const marker = useId()
  const svg = useRef<SVGSVGElement>(null),
    drag = useRef(-1)
  const [pos, set] = useState<Record<number, XY>>({})
  const depth = f.values.map(() => 0)
  for (const [u, v] of f.edges) depth[v] = depth[u] + 1
  const height = f.tree ? Math.max(310, 56 + Math.max(...depth) * 60) : 310
  const width = f.tree
    ? Math.max(560, ...depth.map((d) => 68 * (1 + depth.filter((x) => x === d).length)))
    : 560
  const coords = f.values.map((_, i): XY => {
    if (!f.tree) {
      const theta = (Math.PI * 2 * i) / f.values.length - Math.PI / 2
      return pos[i] || [280 + 192 * Math.cos(theta), 155 + 123 * Math.sin(theta)]
    }
    const level = depth[i],
      row = seq(depth.length).filter((j) => depth[j] === level)
    return [
      (width * (row.indexOf(i) + 1)) / (row.length + 1),
      28 + (level * (height - 56)) / Math.max(1, ...depth),
    ]
  })
  function move(i: number, x: number, y: number) {
    set((p) => ({ ...p, [i]: [Math.min(536, Math.max(24, x)), Math.min(286, Math.max(24, y))] }))
  }
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${width} ${height}`}
      style={f.tree ? { minWidth: width * 0.78, maxHeight: height * 1.15 } : undefined}
      className="network"
      aria-label={f.tree ? 'Tree structure' : 'Graph. Move nodes with arrow keys.'}
      onPointerMove={(e) => {
        if (drag.current >= 0) {
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
            svg.current!.getScreenCTM()!.inverse(),
          )
          move(drag.current, p.x, p.y)
        }
      }}
      onPointerUp={() => (drag.current = -1)}
      onPointerCancel={() => (drag.current = -1)}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0L10 5L0 10Z" fill="var(--muted)" />
        </marker>
      </defs>
      {f.edges.map(([a, b, w], i) => {
        const [x, y] = coords[a],
          [u, v] = coords[b],
          l = Math.hypot(u - x, v - y) || 1,
          dx = (u - x) / l,
          dy = (v - y) / l,
          chosen = f.selected.some(
            ([j, k]: Edge) => (j === a && k === b) || (!g?.directed && j === b && k === a),
          )
        const edge = f.event.edge
        const forward = edge?.[0] === a && edge[1] === b
        const backward = !g?.directed && edge?.[0] === b && edge[1] === a
        const branch =
          f.tree &&
          f.active.includes(b) &&
          ['visit', 'call', 'traverse', 'insert'].includes(f.event.kind)
        const offset = g?.directed && f.edges.some(([p, q]) => p === b && q === a) ? 9 : 0
        return (
          <g key={i} transform={`translate(${-dy * offset} ${dx * offset})`}>
            <line
              x1={x}
              y1={y}
              x2={u - dx * 21}
              y2={v - dy * 21}
              stroke={chosen ? 'var(--good)' : 'var(--muted)'}
              data-selected={chosen}
              strokeWidth={chosen ? 4 : 1.6}
              markerEnd={g?.directed ? `url(#${marker})` : undefined}
            />
            {(forward || backward || branch) && (
              <path
                data-draw="true"
                pathLength="1"
                stroke="var(--gold)"
                strokeWidth="3"
                markerEnd={`url(#${marker})`}
                d={
                  backward
                    ? `M${u - dx * 20} ${v - dy * 20} L${x + dx * 22} ${y + dy * 22}`
                    : `M${x + dx * 20} ${y + dy * 20} L${u - dx * 22} ${v - dy * 22}`
                }
              />
            )}
            {!f.tree && (
              <text
                x={(x + u) / 2}
                y={(y + v) / 2 + 5}
                paintOrder="stroke"
                stroke="var(--surface)"
                strokeWidth={6}
              >
                {w}
              </text>
            )}
          </g>
        )
      })}
      {coords.map(([x, y], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y})`}
          tabIndex={g ? 0 : undefined}
          aria-label={'Node ' + f.values[i]}
          onKeyDown={(e) => {
            if (g && e.key.startsWith('Arrow')) {
              e.stopPropagation()
              e.preventDefault()
              move(
                i,
                x + (e.key === 'ArrowLeft' ? -8 : e.key === 'ArrowRight' ? 8 : 0),
                y + (e.key === 'ArrowUp' ? -8 : e.key === 'ArrowDown' ? 8 : 0),
              )
            }
          }}
          onPointerDown={(e) => {
            if (g) {
              drag.current = i
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          }}
        >
          <g data-node={f.tree ? f.keys[i] : undefined}>
            <circle
              data-active={f.active.includes(i)}
              r={19}
              fill="var(--panel)"
              stroke={
                f.active.includes(i) ? 'var(--gold)' : f.done.includes(i) ? 'var(--good)' : 'var(--bar)'
              }
              strokeWidth={f.active.includes(i) ? 5 : 2}
            />
            <text y={5}>{f.values[i]}</text>
          </g>
        </g>
      ))}
    </svg>
  )
}
export function Diagram({
  f,
  sort,
  list,
  g,
  previous,
  speed = 1,
  animate = true,
  playing = false,
}: {
  previous?: Frame
  speed?: number
  animate?: boolean
  playing?: boolean
  f: Frame
  sort: boolean
  list: boolean
  g?: Graph
}) {
  const stage = useMotion(f, speed, animate, playing)
  const id = f.event.algorithm
  const excluded = (i: number) =>
    (typeof f.v.lo === 'number' && typeof f.v.hi === 'number' && (i < f.v.lo || i > f.v.hi)) ||
    (typeof f.v.left === 'number' && typeof f.v.right === 'number' && (i < f.v.left || i > f.v.right))
  const labels = (i: number) =>
    ['lo', 'mid', 'hi', 'slow', 'fast', 'low', 'high', 'left', 'right']
      .filter((key) => f.v[key] === i)
      .join(' · ')
  const state = (i: number) => (f.active.includes(i) ? 'hot' : f.done.includes(i) ? 'settled' : '')
  const nums = f.values.map(Number),
    min = Math.min(0, ...nums),
    range = Math.max(...nums) - min || 1
  return (
    <div ref={stage} className={'stage ' + (sort ? 'sortstage' : '')}>
      {f.links ? (
        <Chain links={f.links} previous={previous?.links} />
      ) : sort ? (
        <>
          <div className="barport">
            <div
              className="bars"
              style={{
                minWidth: f.values.length * (f.values.some((x) => String(x).length >= 3) ? 40 : 27),
              }}
            >
              {f.values.map((v, i) => (
                <div
                  key={i}
                  className={'bar ' + state(i)}
                  data-outside={excluded(i)}
                  data-pivot={f.v.pivotIndex === i}
                  data-boundary={f.v.boundary === i || (id === 'merge' && f.v.mid === i)}
                >
                  <span
                    data-origin={f.keys[i]}
                    style={{ height: 6 + (85 * (Number(v) - min)) / range + '%' }}
                  >
                    <b>
                      {v}
                      {id !== 'count' && f.values.indexOf(v) !== f.values.lastIndexOf(v) && (
                        <sup>#{f.keys[i]}</sup>
                      )}
                    </b>
                  </span>
                  <small>{i}</small>
                </div>
              ))}
            </div>
          </div>
          {id === 'heap' && Number(f.v.heapSize) > 0 && (
            <div className="network-viewport">
              <Network
                f={{
                  ...f,
                  tree: true,
                  values: f.values.slice(0, Number(f.v.heapSize)),
                  edges: seq(Number(f.v.heapSize) - 1).map((i) => [i >> 1, i + 1, 1]),
                }}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {f.tree || g ? (
            <div className="network-viewport" role="region" aria-label="Structure diagram">
              <Network f={f} g={g} />
            </div>
          ) : (
            !!f.values.length && (
              <div className="cells">
                {f.values.map((v, i) => (
                  <div key={i} className={state(i)} data-outside={excluded(i)}>
                    {labels(i) && <span className="index-pointer">{labels(i)}</span>}
                    <b data-origin={f.keys[i]}>{v}</b>
                    <small>{i}</small>
                    {list && i < f.values.length - 1 && <i>→</i>}
                  </div>
                ))}
              </div>
            )
          )}
          {f.grid.length > 0 && <Grid f={f} />}
          {f.calls.length > 0 && (
            <div className="row wrap calls">
              <small>Call stack</small>
              {f.calls.map((v, i) => (
                <code key={i} data-moving={'call-' + i + '-' + v}>
                  {v}
                </code>
              ))}
            </div>
          )}
        </>
      )}
      <Auxiliary f={f} />
      <Landmarks f={f} />
    </div>
  )
}

// Reconstruct the explored call tree from the actual stack at each step.
// Store frame indices instead of copying the tree into every snapshot.
export function CallTree({
  frames,
  index,
  jump,
}: {
  frames: Frame[]
  index: number
  jump: (i: number) => void
}) {
  type Branch = {
    label: string
    start: number
    depth: number
    parent?: Branch
    x: number
    y: number
    children: Branch[]
    result?: string
  }
  const nodes: Branch[] = [],
    stack: Branch[] = []
  for (let i = 0; i <= index && i < frames.length; i++) {
    const f = frames[i]
    let same = 0
    while (same < stack.length && stack[same].label === f.calls[same]) same++
    if (f.event.kind === 'call' && same === f.calls.length && same > 0) same--
    stack.length = same
    for (let k = same; k < f.calls.length; k++) {
      const parent = stack.at(-1),
        node: Branch = {
          label: f.calls[k],
          depth: k,
          start: i,
          parent,
          x: 0,
          y: k * 68 + 24,
          children: [],
        }
      nodes.push(node)
      parent?.children.push(node)
      stack.push(node)
    }
    if (f.v.return !== undefined && stack.length) stack.at(-1)!.result = String(f.v.return)
  }
  if (!nodes.length) return null
  let x = 0
  function align(b: Branch) {
    b.children.forEach(align)
    b.x = b.children.length ? (b.children[0].x + b.children.at(-1)!.x) / 2 : x++ * 122 + 62
  }
  nodes.filter((b) => !b.parent).forEach(align)
  const height = Math.max(...nodes.map((n) => n.y)) + 32
  return (
    <details className="card calltree" open>
      <summary>
        Recursive calls · {nodes.length}
        <small>Select a call to inspect</small>
      </summary>
      <div className="tablewrap">
        <svg
          width={x * 122}
          height={height}
          style={{ width: x * 122, height }}
          role="group"
          aria-label="Call tree"
        >
          {nodes.map((b, i) =>
            b.parent ? (
              <path
                key={i}
                d={`M${b.parent.x},${b.parent.y} L${b.x},${b.y}`}
                stroke="var(--stroke)"
                strokeWidth="2"
              />
            ) : null,
          )}
          {nodes.map((b, i) => (
            <g
              key={i}
              role="button"
              tabIndex={0}
              aria-label={b.label + ' step ' + (b.start + 1)}
              onClick={() => jump(b.start)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.stopPropagation()
                  jump(b.start)
                }
              }}
            >
              <rect
                x={b.x - 57}
                y={b.y - 17}
                width="114"
                height="34"
                rx="8"
                stroke={stack.includes(b) ? 'var(--gold)' : 'var(--stroke)'}
                fill={stack.includes(b) ? 'var(--tint)' : 'var(--panel)'}
              />
              <text x={b.x} y={b.y + 4} textAnchor="middle" fill="var(--ink)">
                {b.label.slice(0, 14)}
                {b.result ? ' → ' + b.result : ''}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </details>
  )
}
