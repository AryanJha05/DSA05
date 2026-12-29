import { activate, useCanvas, matrices } from './Workspace'
import { useEffect, useId, useRef, useState } from 'react'
import type { Frame, Cell } from '../algorithms/core'
import type { Links } from '../algorithms/events'

export const value = (x: Cell) => (x === Infinity ? '∞' : String(x))
export function Chain({ links, previous }: { links: Links; previous?: Links }) {
  const canvas = useCanvas()
  const marker = useId()
  const { nodes, pointers } = links
  const col = (i: number) => 60 + 112 * i
  const positions = new Map(nodes.map((n, i) => [n.id, col(i)]))
  const titles = Object.entries(pointers)
  const width = col(nodes.length) + 44
  const strip = useRef<HTMLDivElement>(null)
  const [canScroll, scrollable] = useState(false)
  useEffect(() => {
    const el = strip.current!
    const observer = new ResizeObserver(() => scrollable(el.scrollWidth > el.clientWidth + 1))
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])
  function pan(dir: number) {
    const el = strip.current!
    el.scrollBy({ left: dir * Math.max(112, el.clientWidth - 112), behavior: 'instant' })
  }
  return (
    <div className="studio-chain">
      <div className="row wrap">
        {titles.map(([k, v]) => (
          <code key={k}>
            {k} → {v === null ? 'null' : '#' + v}
          </code>
        ))}
      </div>
      <div ref={strip} className="tablewrap" role="region" aria-label="Next references" tabIndex={0}>
        <svg
          width={width}
          height="206"
          style={{ width }}
          role={canvas ? 'group' : 'img'}
          aria-label={nodes
            .map((p) => 'Node ' + p.id + ' value ' + p.value + ' points to ' + (p.next ?? 'null'))
            .join('. ')}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              markerWidth="5"
              markerHeight="5"
              refX="9"
              refY="5"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" fill="var(--gold)" />
            </marker>
          </defs>
          {nodes.map(({ id, next }, i) => {
            const x = col(i),
              y = next === null ? col(nodes.length) : positions.get(next)!
            const changed = previous && previous.nodes.find((n) => n.id === id)?.next !== next
            const sign = x < y ? 1 : -1
            const from = x + sign * 35,
              to = y - sign * 38
            const d =
              x === y
                ? `M${x - 18} 75 c-40 -76 76 -76 36 0`
                : Math.abs(y - x) < 120
                  ? `M${from} 100 H${to}`
                  : `M${x} ${sign > 0 ? 74 : 126} Q${(x + y) / 2} ${sign > 0 ? -45 : 246} ${y} ${sign > 0 ? 74 : 126}`
            return (
              <path
                d={d}
                key={id}
                data-draw={!!changed}
                markerEnd={`url(#${marker})`}
                fill="none"
                pathLength="1"
                stroke={changed ? 'var(--gold)' : 'var(--muted)'}
                strokeWidth={changed ? 3 : 1.7}
              />
            )
          })}
          {nodes.map(({ id, value }, i) => (
            <g
              key={id}
              {...activate(
                value + ' #' + id + ' · Edit node',
                canvas ? () => canvas.edit(id) : undefined,
              )}
              transform={`translate(${col(i)} 100)`}
            >
              <rect
                x="-34"
                y="-24"
                width="68"
                height="48"
                rx="10"
                fill="var(--panel)"
                strokeWidth={2}
                stroke={Object.values(pointers).includes(id) ? 'var(--gold)' : 'var(--stroke)'}
              />
              <text y="5">{value}</text>
              <text y="47">{' #' + id}</text>
            </g>
          ))}
          <text x={col(nodes.length)} y="105">
            null
          </text>
        </svg>
      </div>
      {canScroll && (
        <div className="row space list-navigation">
          <button aria-label="Scroll list left" className="plain" onClick={() => pan(-1)}>
            ←
          </button>
          <small>{nodes.length} nodes · scroll sideways</small>
          <button aria-label="Scroll list right" className="plain" onClick={() => pan(1)}>
            →
          </button>
        </div>
      )}
    </div>
  )
}

export function Auxiliary({ f }: { f: Frame }) {
  const id = f.event.algorithm,
    aux = f.auxiliary
  if (aux && (id === 'transpose' || id === 'rotateMatrix'))
    return (
      <div className="tablewrap">
        <table className="matrix output">
          <caption>
            Destination · {aux.length} × {aux[0].length}
          </caption>
          <tbody>
            {aux.map((row, r) => (
              <tr key={r}>
                {row.map((x, col) => (
                  <td
                    data-col={col}
                    key={col}
                    className={r === f.v.toRow && col === f.v.toCol ? 'hot' : ''}
                  >
                    {x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  if (aux && (id === 'spiral' || id === 'chainMap' || id === 'probeMap'))
    return (
      <div className="studio-tray">
        <small>{id === 'spiral' ? 'Traversal' : 'Pending rehash'}</small>
        {aux.flat().map((x, i) => (
          <code data-moving={'out-' + i} key={i}>
            {x}
          </code>
        ))}
      </div>
    )
  if (id === 'twoSum')
    return (
      <div className="studio-tray">
        <small>Map · key → last index</small>
        {aux?.length
          ? aux.map(([k, v]) => (
              <code key={k}>
                {k} → {v}
              </code>
            ))
          : '∅'}
      </div>
    )
  if (!aux) return null
  return (
    <div className="studio-tray">
      <small>{id === 'merge' ? 'Merge buffer' : id === 'count' ? 'Frequencies' : 'Digit bins'}</small>
      {aux.flat().map((x, i) => (
        <code key={i}>{x}</code>
      ))}
    </div>
  )
}

function BufferView({ f }: { f: Frame }) {
  const id = f.event.algorithm
  const stack = ['mono', 'stack', 'greater', 'balance'].includes(id)
  const ring = id === 'circular',
    indexed = ['mono', 'greater', 'maxWindow'].includes(id)
  const items = f.grid[0]
  const start = id === 'queue' ? f.values.length - items.length : 0
  const label = stack
    ? 'Stack'
    : ring
      ? 'Ring · capacity ' + items.length
      : id === 'maxWindow'
        ? 'Deque'
        : 'Queue'
  return (
    <div className="studio-buffer">
      <small>
        {label} · {ring ? (f.v.size ?? items.filter((x) => x !== '·').length) : items.length} occupied
        {indexed ? ' · index → value' : ''}
      </small>
      <div className={stack ? 'studio-tray vertical' : 'studio-tray'}>
        {items.length ? (
          items.map((x, i) => {
            const pointer = ring
              ? [f.v.head === i ? 'head' : '', f.v.tail === i ? 'tail' : ''].filter(Boolean).join(' / ')
              : stack
                ? i === items.length - 1
                  ? 'top'
                  : ''
                : [i === 0 ? 'front' : '', i === items.length - 1 ? 'rear' : '']
                    .filter(Boolean)
                    .join(' / ')
            const key = indexed ? x : id === 'queue' && f.event.kind === 'dequeue' ? i + start : i
            return (
              <div key={key} className={pointer ? 'pointed' : ''}>
                <code data-moving={'slot-' + key}>{indexed ? x + ' → ' + f.values[Number(x)] : x}</code>
                <small>{pointer || (ring ? i : '')}</small>
              </div>
            )
          })
        ) : (
          <small>Empty</small>
        )}
      </div>
    </div>
  )
}
const descriptions: Record<string, string> = {
  prefix: 'Prefix sums',
  fenwick: 'Fenwick blocks · one-based',
  dsu: 'Parent / root size',
  kruskal: 'Parent / root size',
  topo: 'In-degree',
  bipartite: 'Color · −1 unassigned',
  bfs: 'Hop count',
  dijkstra: 'Tentative distance',
  bellman: 'Distance',
  floyd: 'Path cost',
  hanoi: 'Pegs · bottom to top',
  lcs: 'Prefix lengths',
  edit: 'Prefix lengths',
}
export function Grid({ f }: { f: Frame }) {
  const canvas = useCanvas()
  const id = f.event.algorithm
  if (id === 'chainMap' || id === 'probeMap')
    return (
      <div className="studio-hash">
        <small>
          Model · {f.v.size} keys · load {f.v.load} · key × count
        </small>
        <div className="studio-tray">
          {f.grid.map((entries, i) => (
            <div key={i} className={f.v.bucket === i ? 'pointed' : ''}>
              <small>
                #{i}
                {f.v.home === i ? ' · home' : ''}
              </small>
              {entries.length ? (
                entries.map((e, j) => (
                  <code key={j} data-moving={'key-' + String(e).split(' ')[0]}>
                    {j ? '↳ ' : ''}
                    {e}
                  </code>
                ))
              ) : (
                <code>∅</code>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  if (['mono', 'stack', 'greater', 'balance', 'maxWindow', 'circular', 'queue'].includes(id))
    return <BufferView f={f} />
  const deps = f.event.dependencies
  const matrix =
    !!deps ||
    [
      'transpose',
      'spiral',
      'rotateMatrix',
      'edit',
      'lcs',
      'paths',
      'knapsack',
      'subset',
      'mcm',
      'floyd',
      'sudoku',
      'queens',
      'fibDP',
      'stairs',
      'lis',
      'rob',
      'coin',
    ].includes(id)
  const rows = String(f.v.rows ?? ''),
    cols = String(f.v.columns ?? '')
  return (
    <div className="tablewrap">
      <table className="matrix">
        <caption>
          {descriptions[id] || 'Working table'}
          {deps?.length ? ' · outlined inputs → filled result' : ''}
        </caption>
        {matrix && (
          <thead>
            <tr>
              <td />
              {f.grid[0].map((_, i) => (
                <th scope="col" key={i}>
                  {cols ? cols[i - 1] || '∅' : i}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {f.grid.map((row, i) => (
            <tr key={i}>
              {matrix && <th scope="row">{rows ? rows[i - 1] || '∅' : i}</th>}
              {row.map((x, j) => {
                const hot = (!deps || f.event.kind !== 'read') && i === f.v.row && j === f.v.col
                const dep = deps?.some(([r, c]) => r === i && c === j)
                const write = canvas?.writes.get(i + ',' + j)
                const editable = matrices.includes(id) || ['rat', 'sudoku', 'word'].includes(id)
                const dest =
                  canvas && editable
                    ? () => canvas.edit(i * row.length + j)
                    : canvas && write !== undefined
                      ? () => canvas.jump(write, true)
                      : undefined
                const name = (hot ? 'Destination ' : dep ? 'Dependency ' : '') + value(x)
                return (
                  <td
                    key={j}
                    data-col={j}
                    data-input={!!dep}
                    className={hot ? 'hot' : ''}
                    data-rejected={hot && f.event.kind === 'reject'}
                    data-path={
                      ['rat', 'word', 'maze'].includes(id) && (x === '●' || String(x).startsWith('✓'))
                    }
                    aria-label={name}
                    {...activate(
                      (editable ? 'Edit starting cell ' : 'Replay cell ') + i + ', ' + j + ' · ' + name,
                      dest,
                    )}
                  >
                    {value(x)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Landmarks({ f }: { f: Frame }) {
  const {
    v,
    event: { algorithm: id },
  } = f
  const text =
    f.line === 0
      ? ''
      : id === 'quick'
        ? `Pivot ${v.pivot} at ${v.pivotIndex} · partition starts at ${v.boundary}`
        : id === 'merge'
          ? `Split [${v.lo}, ${v.mid}) and [${v.mid}, ${Number(v.hi) + 1})`
          : id === 'heap'
            ? `Active heap · ${v.heapSize} keys`
            : id === 'fenwick' && v.block
              ? `Block [${Number(v.block) - Number(v.jump) + 1}, ${v.block}]`
              : ''
  const active = f.event.edge
  const returns = f.v.return
  return (
    <div className="studio-tray studio-landmarks">
      {text && <small>{text}</small>}
      {active && <code>{active.join(' → ')}</code>}
      {v.queue !== undefined && !f.tree && !['bfs', 'bipartite', 'topo'].includes(id) && (
        <small>Frontier · {v.queue}</small>
      )}
      {v.path !== undefined && !['bfs', 'dijkstra', 'bellman'].includes(id) && (
        <small>Path · {v.path}</small>
      )}
      {returns !== undefined && <code>Return {returns}</code>}
      {f.parents?.some((p) => p >= 0) && (
        <small>
          Parent → child · {f.parents.flatMap((p, i) => (p < 0 ? [] : [p + '→' + i])).join(' · ')}
        </small>
      )}
    </div>
  )
}
