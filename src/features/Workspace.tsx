import { createContext, useContext, useMemo, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  RotateCcw,
  StepBack,
  StepForward,
  Play,
  Pause,
  Shuffle,
  PencilLine,
  Maximize2,
} from 'lucide-react'
import { prepareMotion } from './motion'
import type { Algorithm } from '../data/catalog'
import type { Frame } from '../algorithms/core'

type Seek = (step: number, instant?: boolean) => void

export function Playback({
  index: i,
  last,
  speed,
  setSpeed,
  playing,
  play,
  jump,
  animate,
}: {
  index: number
  last: number
  speed: number
  setSpeed: (rate: number) => void
  playing: boolean
  play: () => void
  jump: Seek
  animate: boolean
}) {
  return (
    <div
      className="controls stack"
      onFocus={() => {
        if (animate) prepareMotion()
      }}
      onPointerEnter={() => {
        if (animate) prepareMotion()
      }}
    >
      <div className="row timeline">
        <small>
          Step <b>{i + 1}</b> / {last + 1}
        </small>
        <input
          aria-label="Timeline"
          aria-valuetext={`Step ${i + 1} of ${last + 1}`}
          type="range"
          min={0}
          max={last}
          value={i}
          onChange={(e) => jump(+e.target.value, true)}
          style={{ '--fill': (last ? (i / last) * 100 : 100) + '%' } as React.CSSProperties}
        />
      </div>
      <div className="row space transport">
        <button aria-label="Restart" title="Restart" className="plain" onClick={() => jump(0, true)}>
          <RotateCcw />
        </button>
        <div className="row">
          <button aria-label="Previous step" className="plain" disabled={!i} onClick={() => jump(i - 1)}>
            <StepBack fill="currentColor" />
          </button>
          <button className="primary play" aria-label={playing ? 'Pause' : 'Play'} onClick={play}>
            {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            aria-label="Next step"
            className="plain"
            disabled={i >= last}
            onClick={() => jump(i + 1)}
          >
            <StepForward fill="currentColor" />
          </button>
        </div>
        <select aria-label="Playback speed" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
          {[0.25, 0.5, 1, 1.5, 2, 4].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export function workspaceTitle(d: Algorithm) {
  if (d.id === 'hanoi') return 'Hanoi studio'
  if (d.module === 17) return 'Graph studio'
  if (d.module >= 13 && d.module <= 16) return d.module === 15 ? 'Heap studio' : 'Tree studio'
  if (d.module === 19) return 'State table'
  if (d.module === 10) return 'Linked list'
  if (d.module === 11 || d.module === 12) return 'Buffer'
  if (d.module === 8 || d.module === 9) return 'Recursion'
  if (['spiral', 'rotateMatrix', 'transpose'].includes(d.id)) return 'Matrix'
  return d.module === 5 ? 'Sorting' : 'Workspace'
}

export function WorkspaceToolbar({
  title,
  edit,
  random,
  full,
  toggle,
}: {
  title: string
  edit?: () => void
  random: () => void
  full: boolean
  toggle: () => void
}) {
  return (
    <div className="cardhead work-toolbar">
      <h2 className="paneltitle">{title}</h2>
      <div className="row tight" role="group" aria-label="Workspace tools">
        {edit && (
          <button className="mini" aria-label="Edit input" title="Edit input" onClick={edit}>
            <PencilLine />
            Edit<span> input</span>
          </button>
        )}
        <button className="mini" aria-label="Random input" title="Random input" onClick={random}>
          <Shuffle />
          <span>Random</span>
        </button>
        {!full && (
          <button className="plain" aria-label="Fullscreen" title="Fullscreen" onClick={toggle}>
            <Maximize2 />
          </button>
        )}
      </div>
    </div>
  )
}

type Actions = {
  d: Algorithm
  input: string
  frames: Frame[]
  index: number
  jump: Seek
  edit: (index?: number, draft?: string) => void
  playing: boolean
}
const Canvas = createContext<(Actions & { writes: Map<string, number> }) | null>(null)
export const useCanvas = () => useContext(Canvas)
export function CanvasActions({ children, ...actions }: Actions & { children: ReactNode }) {
  const { frames, d } = actions
  const writes = useMemo(() => {
    const map = new Map<string, number>()
    if (d.module === 19)
      frames.forEach((f, i) => {
        if (f.event.kind === 'compute') map.set(f.v.row + ',' + f.v.col, i)
      })
    return map
  }, [frames, d.module])
  return <Canvas.Provider value={{ ...actions, writes }}>{children}</Canvas.Provider>
}

// Keep SVG groups and table cells in the measured layout used for motion.
export function activate(label: string, action?: () => void) {
  if (!action) return {}
  return {
    tabIndex: 0,
    role: 'button',
    'aria-label': label,
    'data-action': 'true',
    onClick: action,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        e.stopPropagation()
        action()
      }
    },
  }
}
export const matrices = ['transpose', 'spiral', 'rotateMatrix']
export function sourceIndex(d: Algorithm, source: string, f: Frame, i: number) {
  if (['bits', 'interval', 'palindrome', 'balance', 'perms', 'subseq', 'word'].includes(d.id)) return
  const items = source
    .split(':')[0]
    .trim()
    .split(/[\s,]+/)
  const key = f.keys[i]
  // Counting sort writes values into slots. Match each completed occurrence in input order.
  if (d.id === 'count' && f.done.includes(i)) {
    const value = f.values[i]
    const occurrence = f.values.slice(0, i).filter((v) => v === value).length
    return items.flatMap((v, j) => (Number(v) === value ? [j] : []))[occurrence]
  }
  if (d.id === 'insert' && key === items.length) return key
  if (d.module === 14) {
    const found = items.findIndex((x) => Number(x) === f.values[i])
    return found < 0 ? undefined : found
  }
  // Never edit a computed value as if it were an original input.
  if (key >= 0 && key < items.length && Number(items[key]) === f.values[i]) return key
}

function guidance(d: Algorithm) {
  if (d.module === 17) return 'Drag a vertex to move it. Select one to edit connections.'
  if (d.module === 19) return 'Select a computed cell to replay its dependencies.'
  if (d.module === 10) return 'Select a node to edit the starting list.'
  if (d.module >= 13 && d.module <= 16) return 'Select a node to inspect its branch.'
  if (d.module === 6 || d.id === 'recBinary') return 'Select a value to edit it or use it as the target.'
  if (matrices.includes(d.id) || ['rat', 'sudoku', 'word'].includes(d.id))
    return 'Select a cell to edit the starting board.'
  if (d.module === 5) return 'Select a bar to edit or move it. Drag at step 1 when all bars fit.'
  if (['queens', 'maze', 'fib', 'factorial', 'subseq', 'perms', 'combo', 'subsets'].includes(d.id))
    return 'Select a call to revisit its first step.'
  if (['bits', 'interval', 'insert', 'balance', 'palindrome'].includes(d.id))
    return 'Select the sequence to change the input.'
  return 'Select a value to change the starting input.'
}

export function WorkspaceGuide({ d, input, frames, index, jump, edit, playing }: Actions) {
  const navigate = useNavigate()
  if (d.id === 'hanoi') return null
  const operations: Record<string, [string, string]> = {
    stack: ['Push', 'Pop'],
    queue: ['Enqueue', 'Dequeue'],
    circular: ['Enqueue', 'Dequeue'],
    maxWindow: ['Push back', 'Remove index'],
    heapDel: ['', 'Extract min'],
  }
  const pair = operations[d.id]
  const add =
    pair && frames.findIndex((frame, i) => i > index && ['push', 'enqueue'].includes(frame.event.kind))
  const next =
    pair &&
    frames.findIndex(
      (frame, i) =>
        i > index &&
        (d.id === 'heapDel'
          ? frame.line === 2 && frame.v.minimum !== undefined
          : d.id === 'maxWindow'
            ? ['dequeue', 'pop'].includes(frame.event.kind)
            : d.id === 'circular'
              ? frame.event.kind === 'dequeue'
              : frame.line === 2),
    )
  return (
    <div className="work-guide">
      {d.module === 13 ? (
        <label>
          Traversal{' '}
          <select
            aria-label="Traversal"
            value={d.id}
            onChange={(e) => navigate('/lab/' + e.target.value, { state: { labInput: input } })}
          >
            {Object.entries({
              tree: 'Build tree',
              pre: 'Preorder',
              in: 'Inorder',
              post: 'Postorder',
              level: 'Level order',
            }).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
      ) : pair ? (
        <div className="row wrap">
          {d.id !== 'heapDel' && (
            <button className="mini" disabled={add < 0} onClick={() => jump(add)}>
              {pair[0]}
            </button>
          )}
          <button className="mini" disabled={next < 0} onClick={() => jump(next)}>
            {pair[1]}
          </button>
        </div>
      ) : (
        <span>{playing ? 'Select an input to pause and edit.' : guidance(d)}</span>
      )}
      {d.module !== 17 && (
        <button
          className="work-input"
          title={input || 'Empty input'}
          aria-label={'Change starting input ' + (input || 'Empty input')}
          onClick={() => edit()}
        >
          <code>{input || 'Empty input'}</code>
        </button>
      )}
    </div>
  )
}
