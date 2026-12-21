import { useLayoutEffect, useRef, useState } from 'react'
import type { Cell, Frame } from '../algorithms/core'
import { Dialog } from '../components/ui'

const rods = ['A', 'B', 'C']
const colors = ['#ffd061', '#aba3ff', '#65debe', '#ffad89', '#8fcaff', '#ffacc0', '#c7e680', '#c6b9ec']
const center = (r: number) => 94 + r * 184
const floor = (i: number) => 269 - i * 26
const ceil = 26
type Stacks = Cell[][]
export function transfer(pegs: Stacks, from: number, to: number) {
  const disk = pegs[from]?.at(-1)
  if (
    disk === undefined ||
    from === to ||
    !pegs[to] ||
    Number(pegs[to].at(-1) ?? Infinity) < Number(disk)
  )
    return
  const after = pegs.map((row) => [...row])
  after[from].pop()
  after[to].push(disk)
  return after
}
function direction(before: Stacks, after?: Stacks) {
  if (!after) return
  const a = before.findIndex((p, r) => p.length > after[r].length)
  const b = before.findIndex((p, r) => p.length < after[r].length)
  if (a < 0 || b < 0) return
  return { a, b, disk: Number(before[a].at(-1)) }
}

type Motion = {
  grid: Stacks
  target?: Stacks
  paused: boolean
  animate: boolean
  speed: number
  land: () => void
}
function Board({
  grid,
  target,
  source,
  goal,
  selected,
  paused,
  animate,
  speed,
  land,
  select,
}: Motion & {
  source: number
  goal: number
  selected?: number
  select?: (i: number) => void
}) {
  const root = useRef<SVGSVGElement>(null)
  const clock = useRef<gsap.core.Timeline | null>(null)
  const latest = useRef({ paused, speed, land })
  useLayoutEffect(() => {
    latest.current = { paused, speed, land }
    clock.current?.timeScale(speed).paused(paused)
  }, [paused, speed, land])
  useLayoutEffect(() => {
    const move = direction(grid, target)
    if (!move || !target) return
    const { a, b, disk } = move
    const node = root.current?.querySelector<SVGGElement>('[data-disk="' + disk + '"]')
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let dead = false
    const finish = () => {
      if (dead) return
      dead = true
      clock.current?.kill()
      clock.current = null
      latest.current.land()
    }
    if (!animate || media.matches || !node) {
      finish()
      return
    }
    const x = center(a),
      y = floor(grid[a].length - 1)
    const pos = { x, y }
    // All coordinates are SVG units. Resize, zoom and orientation changes share the same path.
    const render = () => node.setAttribute('transform', `translate(${pos.x} ${pos.y})`)
    const reduce = () => {
      if (media.matches) finish()
    }
    media.addEventListener('change', reduce)
    void import('gsap')
      .then(({ gsap }) => {
        if (dead) return
        const time = gsap.timeline({
          paused: true,
          onUpdate: render,
          onComplete: finish,
          defaults: { ease: 'power2.inOut' },
        })
        clock.current = time
        time
          .to(pos, { y: ceil, duration: 0.3 })
          .to(pos, { x: center(b), duration: a + b === 2 ? 0.43 : 0.34 })
          .to(pos, { y: floor(target[b].length - 1), duration: 0.32 })
        time.timeScale(latest.current.speed).paused(latest.current.paused)
      })
      .catch(finish)
    return () => {
      dead = true
      media.removeEventListener('change', reduce)
      clock.current?.kill()
      clock.current = null
      // React owns the next resting coordinates. Restore only a cancelled transfer.
      if (node.isConnected && node.dataset.rest === x + ',' + y)
        node.setAttribute('transform', `translate(${x} ${y})`)
    }
  }, [grid, target, animate])
  const discs = grid.flat().length
  const current = direction(grid, target)
  return (
    <svg
      ref={root}
      className="towers"
      viewBox="0 0 556 343"
      role={select ? 'group' : 'img'}
      aria-label={
        'Towers from bottom to top. ' +
        grid.map((row, i) => rods[i] + ': ' + (row.join(', ') || 'empty')).join('. ')
      }
    >
      {grid.map((_, r) => {
        const x = center(r)
        return (
          <g key={r}>
            <rect x={x - 6} y="58" width="12" height="228" rx="6" fill="var(--muted)" opacity=".75" />
            <rect x={x - 3} y="63" width="2" height="213" fill="white" opacity=".4" />
            <rect
              x={x - 86}
              y="282"
              width="172"
              height="10"
              rx="5"
              fill={selected === r ? 'var(--gold)' : 'var(--stroke)'}
            />
            <text x={x} y="322" textAnchor="middle" fontSize="20" fill="var(--ink)">
              {rods[r]} · {r === source ? 'Source' : r === goal ? 'Goal' : 'Helper'}
            </text>
          </g>
        )
      })}
      {Array.from({ length: discs }, (_, index) => {
        const d = discs - index
        const r = grid.findIndex((row) => row.includes(d)),
          x = center(r),
          y = floor(grid[r].indexOf(d))
        const w = 54 + (108 * (d - 1)) / Math.max(1, discs - 1)
        return (
          <g key={d} data-disk={d} data-rest={x + ',' + y} transform={`translate(${x} ${y})`}>
            <rect
              x={-w / 2}
              y="-12"
              width={w}
              height="24"
              rx="8"
              fill={colors[d - 1]}
              stroke={current?.disk === d ? 'var(--ink)' : 'none'}
              strokeWidth="2"
            />
            <path
              d={`M ${5 - w / 2} 7 h ${w - 10}`}
              stroke="#101114"
              strokeWidth="4"
              opacity=".12"
              strokeLinecap="round"
            />
            <text y="7" fontSize="20" fontWeight="750" textAnchor="middle" fill="#11121a">
              {d}
            </text>
          </g>
        )
      })}
      {select &&
        rods.map((name, i) => (
          <rect
            key={i}
            x={center(i) - 88}
            y="48"
            width="176"
            height="288"
            rx="12"
            role="button"
            tabIndex={0}
            aria-label={'Rod ' + name + ', ' + (grid[i].length ? 'top disk ' + grid[i].at(-1) : 'empty')}
            aria-pressed={selected === i}
            fill="transparent"
            onClick={() => select(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                select(i)
              }
            }}
          />
        ))}
    </svg>
  )
}

function Challenge({ initial, speed, animate }: { initial: Frame; speed: number; animate: boolean }) {
  const [grid, setGrid] = useState(initial.grid),
    [after, plan] = useState<Stacks>()
  const [picked, pick] = useState<number>(),
    [msg, say] = useState('Select a rod to pick up its top disk.'),
    [moves, count] = useState(0)
  const n = Number(initial.v.count),
    goal = Number(initial.v.target),
    won = grid[goal].length === n
  function select(i: number) {
    if (after || won) return
    if (picked === undefined) {
      if (!grid[i].length) return say('That rod is empty. Choose a rod with a disk.')
      pick(i)
      say('Disk ' + grid[i].at(-1) + ' selected. Choose its destination.')
    } else if (picked === i) {
      pick(undefined)
      say('Selection cleared. Pick another disk.')
    } else {
      const next = transfer(grid, picked, i)
      if (!next) return say('A larger disk cannot sit on a smaller disk. Choose another rod.')
      plan(next)
      pick(undefined)
      say('Moving to ' + rods[i] + '…')
    }
  }
  return (
    <div className="stack">
      <Board
        grid={grid}
        target={after}
        source={Number(initial.v.source)}
        goal={goal}
        speed={speed}
        paused={false}
        selected={picked}
        select={select}
        animate={animate}
        land={() => {
          if (after) {
            setGrid(after)
            count(moves + 1)
            plan(undefined)
            say('Choose the next top disk.')
          }
        }}
      />
      <p role="status">
        {won
          ? 'Solved in ' +
            moves +
            ' moves · ' +
            (moves === 2 ** n - 1 ? 'optimal' : moves - 2 ** n + 1 + ' above optimal')
          : msg}
      </p>
      <div className="row space wrap">
        <span>
          Legal moves · {moves} / {2 ** n - 1} optimal
        </span>
        <button
          onClick={() => {
            plan(undefined)
            setGrid(initial.grid)
            pick(undefined)
            count(0)
            say('Puzzle reset. Choose a rod.')
          }}
        >
          Reset puzzle
        </button>
      </div>
      <small>
        Your puzzle is separate from the recorded solution. Closing it discards this attempt.
      </small>
    </div>
  )
}

export function Hanoi({
  frames,
  index,
  to,
  go,
  configure,
  stop,
  ...motion
}: Omit<Motion, 'grid' | 'target'> & {
  frames: Frame[]
  index: number
  to?: number
  go: (i: number, instant?: boolean) => void
  configure: (s: string) => void
  stop: () => void
}) {
  const [manual, show] = useState(false)
  const { grid, v } = frames[index],
    target = to === undefined ? undefined : frames[to].grid
  const n = Number(v.count),
    source = Number(v.source),
    goal = Number(v.target),
    moves = Number(v.moves),
    total = 2 ** n - 1
  const active = direction(grid, target)
  const choose = (label: string, value: number, options: string[], change: (n: number) => void) => (
    <label>
      {label}
      <select aria-label={label} value={value} onChange={(e) => change(+e.target.value)}>
        {options.map((o, i) => (
          <option value={i} key={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  )
  const byMove = (num: number) =>
    go(num === 0 ? 0 : frames.findIndex((x) => x.event.kind === 'move' && x.v.moves === num))
  return (
    <section className="hanoi" aria-label="Tower of Hanoi puzzle">
      <div className="rod-setup">
        {choose(
          'Disks',
          n - 1,
          Array.from({ length: 8 }, (_, i) => String(i + 1)),
          (i) => configure([i + 1, source, goal].join(' ')),
        )}
        {choose('Source', source, rods, (i) => configure([n, i, i === goal ? source : goal].join(' ')))}
        {choose('Destination', goal, rods, (i) =>
          configure([n, i === source ? goal : source, i].join(' ')),
        )}
        <button
          onClick={() => {
            stop()
            show(true)
          }}
        >
          Try puzzle
        </button>
      </div>
      <Board grid={grid} target={target} source={source} goal={goal} {...motion} />
      <div className="transfer" role="status">
        {active
          ? (motion.paused ? 'Paused · ' : 'Moving · ') +
            'Disk ' +
            active.disk +
            ' · ' +
            rods[active.a] +
            ' → ' +
            rods[active.b]
          : frames[index].text}
      </div>
      <div className="rod-count">
        <strong>
          {moves} / {total} moves
        </strong>
        <span>
          {total - moves} left · {Math.floor((moves * 100) / total)}%
        </span>
      </div>
      <progress value={moves} max={total} aria-label="Completed disk moves" />
      <div className="row wrap rod-actions">
        <button disabled={!moves} onClick={() => byMove(moves - 1)}>
          Previous move
        </button>
        <button disabled={moves >= total} onClick={() => byMove(moves + 1)}>
          Next move
        </button>
        <button disabled={index === frames.length - 1} onClick={() => go(frames.length - 1, true)}>
          End
        </button>
      </div>
      {manual && (
        <Dialog title="Manual puzzle" close={() => show(false)}>
          <Challenge initial={frames[0]} speed={motion.speed} animate={motion.animate} />
        </Dialog>
      )}
    </section>
  )
}

const java = [
  'void move(int n, char src,',
  '    char dst, char spare) {',
  '  if (n > 1)',
  '    move(n-1,src,spare,dst);',
  '  transfer(n,src,dst);',
  '  if (n > 1)',
  '    move(n-1,spare,dst,src);',
  '}',
]
export function HanoiCode({ f, reverse }: { f: Frame; reverse: boolean }) {
  const line =
    f.line === 3
      ? 6
      : f.event.kind === 'move'
        ? 4
        : f.event.kind === 'return'
          ? 7
          : f.event.kind === 'call'
            ? Number(f.v.n) === 1
              ? 2
              : 3
            : -1
  return (
    <aside className="codecol stack hanoi-code">
      <div className="card pad">
        <h2 className="paneltitle">Java · recursive step</h2>
        <pre>
          {java.map((s, i) => (
            <code key={s + i} aria-current={line === i ? 'step' : undefined}>
              {s}
            </code>
          ))}
        </pre>
        <small>
          {reverse
            ? 'Undoing the recorded transfer.'
            : line === -1
              ? 'All calls returned.'
              : line === 2
                ? 'Base case · skip both recursive calls.'
                : line === 4
                  ? 'Transfer only the top disk.'
                  : line === 6
                    ? 'Move the smaller stack back onto the transferred disk.'
                    : line === 7
                      ? 'Return to the calling frame.'
                      : 'Move the smaller stack to the spare rod first.'}
        </small>
      </div>
      <div className="card pad">
        <h2 className="paneltitle">Call stack · depth {f.calls.length}</h2>
        <small>n, source, destination, spare</small>
        {f.calls.map((c, i) => (
          <code key={i} aria-current={i === f.calls.length - 1 ? 'step' : undefined}>
            {c}
          </code>
        ))}
        {!f.calls.length && <p>Complete</p>}
      </div>
    </aside>
  )
}
