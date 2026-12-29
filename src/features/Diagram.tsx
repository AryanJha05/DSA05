import { activate, useCanvas, sourceIndex } from './Workspace'
import { reorder, withoutVertex } from './inputTools'
import { useMotion } from './motion'
import { Chain, Auxiliary, Landmarks, Grid } from './Structures'
import Network from './Network'
import { useRef, useState, useEffect, type PointerEvent } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { type Frame, type Graph, example, seq } from '../algorithms/core'
export function GraphEditor({
  g,
  set,
  id,
  selected,
}: {
  selected?: number
  id: string
  g: Graph
  set: (g: Graph) => void
}) {
  const [u, U] = useState(selected ?? 0),
    [v, V] = useState(selected === 1 ? 0 : Math.min(1, g.n - 1)),
    [w, W] = useState(1)
  const weighted = ['prim', 'kruskal', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const source = ['prim', 'bfs', 'dfs', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const pair = ['bfs', 'dijkstra', 'bellman', 'floyd'].includes(id)
  const [anchor, pick] = useState<number | undefined>(selected)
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
  function replaceGraph(next: Graph) {
    pick(undefined)
    U(0)
    V(Math.min(1, next.n - 1))
    set(next)
  }
  function resize(n: number) {
    if (n < 1 || n > 9) return
    replaceGraph({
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
        <button onClick={() => replaceGraph(example(id === 'topo'))}>Load example</button>
        <button
          onClick={() =>
            replaceGraph({
              ...g,
              n: 5,
              source: 0,
              target: 4,
              edges: [
                [0, 1, 2],
                [1, 2, 3],
                [2, 3, 1],
                [3, 4, 2],
              ],
            })
          }
        >
          Path
        </button>
        <button
          onClick={() =>
            replaceGraph({
              ...g,
              n: 5,
              source: 0,
              target: 4,
              edges: [
                [0, 1, 2],
                [0, 2, 1],
                [0, 3, 4],
                [0, 4, 3],
              ],
            })
          }
        >
          Star
        </button>
        <button onClick={() => replaceGraph({ ...g, edges: [] })}>Clear edges</button>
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
      {anchor !== undefined && (
        <div className="row wrap">
          {source && <button onClick={() => set({ ...g, source: anchor })}>Start at {anchor}</button>}
          {pair && <button onClick={() => set({ ...g, target: anchor })}>End at {anchor}</button>}
          <button disabled={g.n === 1} onClick={() => replaceGraph(withoutVertex(g, anchor))}>
            Delete vertex {anchor}
          </button>
          <small>Deleting renumbers later vertices and removes attached edges.</small>
        </div>
      )}
      <div className="edgelist">
        {g.edges.map(([a, b, x], i) => (
          <div className="row" key={i}>
            {a} {g.directed ? '→' : '—'} {b}
            {weighted && (
              <input
                type="number"
                aria-label={'Weight ' + a + ' to ' + b}
                value={Number.isNaN(x) ? '' : x}
                min={-99}
                max={99}
                onChange={(e) =>
                  set({
                    ...g,
                    edges: g.edges.map((r, j) => (j === i ? [a, b, e.target.valueAsNumber] : r)),
                  })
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
          <input
            type="number"
            aria-label="New weight"
            value={Number.isNaN(w) ? '' : w}
            onChange={(e) => W(e.target.valueAsNumber)}
          />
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
  const canvas = useCanvas()
  const drag = useRef<{ id: number; from: number; x: number; active: boolean } | undefined>(undefined)
  const [drop, showDrop] = useState<number>()
  const draggable = sort && !!canvas && !playing && canvas.index === 0
  const port = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const viewport = port.current
    if (!viewport || !draggable) return
    const sync = () => {
      viewport.toggleAttribute('data-reorder', viewport.scrollWidth <= viewport.clientWidth)
    }
    sync()
    const resize = new ResizeObserver(sync)
    resize.observe(viewport)
    resize.observe(viewport.firstElementChild!)
    return () => {
      resize.disconnect()
      viewport.removeAttribute('data-reorder')
    }
  }, [draggable])
  function position(event: PointerEvent<HTMLDivElement>) {
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-slot]')
    if (target && event.currentTarget.contains(target)) return Number(target.dataset.slot)
  }
  function clearDrag() {
    drag.current = undefined
    showDrop(undefined)
  }
  function showKey(i: number) {
    return sort && id !== 'count' && f.values.indexOf(f.values[i]) !== f.values.lastIndexOf(f.values[i])
  }
  function item(i: number) {
    if (!canvas) return {}
    const k = sourceIndex(canvas.d, canvas.input, f, i)
    const pointer = !sort && labels(i)
    const label = (pointer ? pointer + ' ' : '') + f.values[i] + (showKey(i) ? '#' + f.keys[i] : '')
    return activate(label + ' [' + i + '] · Edit value at index ' + i, () => canvas.edit(k))
  }
  function revisit(depth: number) {
    if (!canvas) return
    let j = canvas.index
    while (
      j > 0 &&
      canvas.frames[j - 1].calls[depth] === f.calls[depth] &&
      canvas.frames[j].calls.length > depth
    ) {
      if (canvas.frames[j].event.kind === 'call' && canvas.frames[j].calls.length === depth + 1) break
      j--
    }
    canvas.jump(j, true)
  }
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
          {!f.values.length && <small>Empty sequence. Edit input to add a value.</small>}
          <div className="barport" ref={port}>
            <div
              className="bars"
              onPointerDown={(e) => {
                if (!draggable || !e.isPrimary || e.button !== 0 || drag.current) return
                const from = position(e)
                const viewport = e.currentTarget.parentElement!
                if (
                  from === undefined ||
                  (e.pointerType === 'touch' && viewport.scrollWidth > viewport.clientWidth)
                )
                  return
                drag.current = { id: e.pointerId, from, x: e.clientX, active: false }
              }}
              onPointerMove={(e) => {
                const hold = drag.current
                if (!hold || hold.id !== e.pointerId) return
                if (!hold.active && Math.abs(e.clientX - hold.x) > 7) {
                  hold.active = true
                  e.currentTarget.setPointerCapture(e.pointerId)
                }
                if (hold.active) showDrop(position(e))
              }}
              onPointerLeave={() => {
                if (!drag.current?.active) clearDrag()
              }}
              onPointerCancel={clearDrag}
              onLostPointerCapture={(e) => {
                if (e.target === e.currentTarget) clearDrag()
              }}
              onPointerUp={(e) => {
                const hold = drag.current
                if (!hold || hold.id !== e.pointerId) return
                clearDrag()
                if (!draggable || !hold.active) return
                const to = position(e)
                if (to === undefined || to === hold.from) return
                canvas.edit(to, reorder(f.values, hold.from, to).join(' '))
              }}
              style={{
                minWidth: f.values.length * (f.values.some((x) => String(x).length >= 3) ? 40 : 27),
              }}
            >
              {f.values.map((v, i) => (
                <div
                  key={i}
                  data-slot={i}
                  data-drop={drop === i}
                  className={'bar ' + state(i)}
                  {...item(i)}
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
                      {showKey(i) && <sup>#{f.keys[i]}</sup>}
                    </b>
                  </span>
                  <small>{' [' + i + ']'}</small>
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
                  keys: f.keys.slice(0, Number(f.v.heapSize)),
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
                  <div key={i} className={state(i)} {...item(i)} data-outside={excluded(i)}>
                    {labels(i) && <span className="index-pointer">{labels(i) + ' '}</span>}
                    <b data-origin={f.keys[i]}>{v}</b>
                    <small>{' [' + i + ']'}</small>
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
                <code
                  key={i}
                  data-current={i === f.calls.length - 1}
                  {...activate('Revisit ' + v, canvas ? () => revisit(i) : undefined)}
                  data-moving={'call-' + i + '-' + v}
                >
                  {v}
                </code>
              ))}
            </div>
          )}
        </>
      )}
      {!sort && !g && !f.tree && !f.values.length && !f.grid.length && !f.calls.length && !f.links && (
        <small className="work-result">{f.text}</small>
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
