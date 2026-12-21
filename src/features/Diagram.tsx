import { useMotion } from './motion'
import { Chain, Auxiliary, Landmarks, Grid } from './Structures'
import Network from './Network'
import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { type Frame, type Graph, example, seq } from '../algorithms/core'
export function GraphEditor({ g, set, id }: { id: string; g: Graph; set: (g: Graph) => void }) {
  const [u, U] = useState(0),
    [v, V] = useState(Math.min(1, g.n - 1)),
    [w, W] = useState(1)
  const weighted = ['prim', 'kruskal', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const source = ['prim', 'bfs', 'dfs', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const pair = ['bfs', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const [anchor, pick] = useState<number>()
  const match = (a: number, b: number) =>
    g.edges.findIndex(([x, y]) => (x === a && y === b) || (!g.directed && x === b && y === a))
  function toggle(i: number) {
    if (anchor === undefined) return pick(i)
    pick(undefined)
    if (i === anchor) return
    const j = match(anchor, i)
    set({ ...g, edges: j === -1 ? [...g.edges, [anchor, i, w]] : g.edges.filter((_, k) => k !== j) })
  }
  const opts = seq(g.n).map((i) => <option key={i}>{i}</option>)
  function resize(n: number) {
    if (n < 1 || n > 9) return
    pick(undefined)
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
        <button
          onClick={() => {
            set(example(id === 'topo'))
            pick(undefined)
            U(0)
            V(1)
          }}
        >
          Load example
        </button>
        <button
          onClick={() => {
            set({ ...g, edges: [] })
            pick(undefined)
            U(0)
            V(Math.min(1, g.n - 1))
          }}
        >
          Clear edges
        </button>
        <small>
          Nodes 0–{g.n - 1} · {g.edges.length} edges
        </small>
      </div>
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
            disabled={['prim', 'kruskal', 'dsu', 'bipartite', 'topo'].includes(id)}
            checked={g.directed}
            onChange={() => set({ ...g, directed: !g.directed })}
          />{' '}
          Directed
        </label>
      </div>
      {source && (
        <div className="row wrap">
          <label>
            Source{' '}
            <select value={g.source} onChange={(e) => set({ ...g, source: +e.target.value })}>
              {opts}
            </select>
          </label>
          {pair && (
            <label>
              Destination{' '}
              <select value={g.target} onChange={(e) => set({ ...g, target: +e.target.value })}>
                {opts}
              </select>
            </label>
          )}
        </div>
      )}
      <div className="row wrap tight">
        {seq(g.n).map((i) => (
          <button
            key={i}
            aria-pressed={anchor === i}
            aria-label={'Vertex ' + i}
            onClick={() => toggle(i)}
          >
            {i}
          </button>
        ))}
      </div>
      <small role="status">
        {anchor === undefined
          ? 'Choose two vertices to add or remove an edge.'
          : 'From ' + anchor + ' · choose another vertex, or select it again to cancel.'}{' '}
        {weighted ? 'New edges use the weight below.' : ''}
      </small>
      <div className="edgelist">
        {g.edges.map(([a, b, x], i) => (
          <div className="row" key={i}>
            {a} {g.directed ? '→' : '—'} {b}
            {weighted && (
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
            )}
            <button
              aria-label={'Remove edge ' + a + ' to ' + b}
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
        {weighted && (
          <input type="number" aria-label="New weight" value={w} onChange={(e) => W(+e.target.value)} />
        )}
        <button
          disabled={u === v || match(u, v) !== -1}
          onClick={() => set({ ...g, edges: [...g.edges, [u, v, w]] })}
        >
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
              <Network key={g ? JSON.stringify(g) : id} f={f} g={g} />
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
