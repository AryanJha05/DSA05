import { prepareMotion } from './motion'
import { Missing, resolveTopic } from '../navigation'
import { teaching } from '../data/teaching'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams, useParams } from 'react-router-dom'
import {
  ArrowLeftRight,
  BookOpen,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  Clipboard,
  Code2,
  RotateCcw,
  StepBack,
  StepForward,
  Play,
  Pause,
  Shuffle,
  PencilLine,
  Braces,
  Lightbulb,
  Clock3,
  Layers3,
  NotebookPen,
  ListChecks,
  Check,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react'
import { catalog, inUnit, modules, type Algorithm } from '../data/catalog'
import { run, formats, randomInput } from '../algorithms'
import { memoSteps, compareFib } from '../algorithms/dp'
import { example, type Frame, type Graph } from '../algorithms/core'
import { Dialog, Level, Save, Notes } from '../components/ui'
import { CallTree, Diagram, GraphEditor } from './Diagram'
import { useStore, visit, toggle, update } from '../store'
import { Assessment } from './Lessons'
import { lazy, Suspense } from 'react'
const LessonCode = lazy(() => import('./LessonCode'))
function Picker({ close, learn }: { close: () => void; learn: boolean }) {
  const [q, Q] = useState('')
  return (
    <Dialog title="Choose an algorithm" close={close}>
      <input
        data-autofocus
        aria-label="Find an algorithm"
        placeholder={`Search ${catalog.length} algorithms…`}
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      {!catalog.some((d) =>
        (d.title + ' ' + modules[d.module - 1].title + ' ' + d.id)
          .toLowerCase()
          .includes(q.toLowerCase()),
      ) && <p role="status">No algorithms match. Try a topic like “graph”.</p>}
      <div className="pick">
        {modules.map((m) => {
          const items = inUnit(m.id).filter((d) =>
            (d.title + ' ' + m.title + ' ' + d.id).toLowerCase().includes(q.toLowerCase()),
          )
          return items.length ? (
            <div key={m.id}>
              <h2 className="paneltitle">{m.title}</h2>
              {items.map((d) => (
                <Link key={d.id} onClick={close} to={(learn ? '/learn/' : '/lab/') + d.id}>
                  {d.title}
                  <ChevronRight />
                </Link>
              ))}
            </div>
          ) : null
        })}
      </div>
    </Dialog>
  )
}
function CodePanel({ d, f }: { d: Algorithm; f: Frame }) {
  const [copied, set] = useState(false)
  return (
    <aside className="codecol stack">
      <div className="card pseudo">
        <div className="cardhead">
          <h2 className="paneltitle">
            <Code2 />
            Pseudocode
          </h2>
          <button
            className="plain"
            aria-label="Copy pseudocode"
            onClick={async () => {
              await navigator.clipboard.writeText(d.lines.join('\n'))
              set(true)
              setTimeout(() => set(false), 1400)
            }}
          >
            {copied ? <Check /> : <Clipboard />}
          </button>
        </div>
        <div className="lines">
          {d.lines.map((line, i) => (
            <div className={i + 1 === f.line ? 'current' : ''} key={i}>
              <span>{i + 1}</span>
              <code>
                {line
                  .split(/(\b(?:if|for|to|return|false|true|break|not|while|else|swap)\b|\b\d+\b)/g)
                  .map((token, j) =>
                    j % 2 ? (
                      <em key={j} className={/\d/.test(token) ? 'num' : ''}>
                        {token}
                      </em>
                    ) : (
                      token
                    ),
                  )}
              </code>
            </div>
          ))}
        </div>
        {d.lines.length < 6 && (
          <div className="tip">
            <small>KEY IDEA</small>
            <p>{d.tip}</p>
          </div>
        )}
      </div>
      <div className="card varcard">
        <div className="cardhead">
          <h2 className="paneltitle">
            <Braces />
            Variables
          </h2>
          <small className="live">Live</small>
        </div>
        <div className="vars">
          {Object.entries(f.v).length ? (
            Object.entries(f.v).map(([name, v]) => (
              <div key={name}>
                <span>{name}</span>
                <b>{v === Infinity ? '∞' : String(v)}</b>
              </div>
            ))
          ) : (
            <small>No variables assigned at this step.</small>
          )}
        </div>
      </div>
    </aside>
  )
}
function Dry({ frames, jump }: { frames: Frame[]; jump: (i: number) => void }) {
  return (
    <div className="card pad stack">
      <h2>Dry run</h2>
      <small>Select an operation to inspect its state.</small>
      <div className="dry">
        {frames.map((f, i) => (
          <button key={i} onClick={() => jump(i)}>
            <code>{i + 1}</code>
            {f.text}
          </button>
        ))}
      </div>
    </div>
  )
}
function CompareDP({ n, stairs }: { n: number; stairs: boolean }) {
  return (
    <div className="card pad stack">
      <h2>Same input · n = {n}</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              {['Method', 'Output', 'Operations', 'Time', 'Space'].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareFib(n, stairs).map((row) => (
              <tr key={row[0]}>
                {row.map((t, i) => (
                  <td key={i}>{t}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Memoization trace</h3>
      <div className="row wrap">
        {memoSteps(n, stairs).map((step, i) => (
          <code key={i} className={step.hit ? 'hit' : ''}>
            {step.hit ? 'Read' : 'Store'} F({step.key}) = {step.value}
          </code>
        ))}
      </div>
      <p>
        Calls include base cases and cache hits. Sums count additions after the two seeds. These are
        operation counts, not timings.
      </p>
    </div>
  )
}
function Workspace({ d, learn }: { d: Algorithm; learn: boolean }) {
  const info = teaching[d.module - 1],
    unit = modules[d.module - 1]
  const id = d.id,
    sort = d.module === 5,
    graph = d.module === 17
  const [params, setParams] = useSearchParams()
  const options = ['Visualization', 'Concept', 'Examples', 'Approaches', 'Code', 'Practice', 'Notes']
  const tab =
    options.find((name) => name.toLowerCase() === params.get('view')) ||
    (learn ? 'Concept' : 'Visualization')
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current
    const button = el?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (el && button && el.scrollWidth > el.clientWidth) {
      const a = el.getBoundingClientRect(),
        b = button.getBoundingClientRect()
      if (b.left < a.left || b.right > a.right) el.scrollLeft += b.left - a.left - 16
    }
  }, [tab])
  function Tab(name: string) {
    const next = new URLSearchParams(params)
    next.set('view', name.toLowerCase())
    setParams(next)
  }
  const [picker, Pick] = useState(false),
    [edit, Edit] = useState(false),
    [input, Input] = useState(d.input),
    [raw, Raw] = useState(input),
    [error, ErrorText] = useState(''),
    [g, G] = useState(example(id === 'topo')),
    [draft, Draft] = useState(g)
  const [animate, Animate] = useState(true),
    [skip, Skip] = useState(false)
  const [i, I] = useState(0),
    [speed, Speed] = useState(1),
    [playing, PlayNow] = useState(false),
    [other, Other] = useState(''),
    [wide, Wide] = useState(false),
    [full, Full] = useState(false),
    [size, Size] = useState(65)
  const done = useStore((x) => x.data.done)
  const frames = useMemo(() => run(id, input, g), [id, input, g])
  const compare = useMemo(() => (other ? run(other, input) : []), [other, input])
  const last = Math.max(frames.length, compare.length) - 1,
    f = frames[Math.min(i, frames.length - 1)],
    f2 = compare[Math.min(i, compare.length - 1)]
  const container = useRef<HTMLDivElement>(null)
  const resize = useRef(false)
  useEffect(() => {
    visit(id)
  }, [id])
  useEffect(() => {
    if (tab !== 'Visualization') {
      PlayNow(false)
      return
    }
    if (!playing) return
    if (i >= last) {
      PlayNow(false)
      return
    }
    const timer = setTimeout(() => I(i + 1), 800 / speed)
    return () => clearTimeout(timer)
  }, [playing, i, last, speed, tab])
  function jump(j: number, instant = false) {
    Skip(instant || Math.abs(i - j) > 1)
    if (animate && !instant) prepareMotion()
    PlayNow(false)
    I(Math.max(0, Math.min(last, j)))
  }
  function play() {
    Skip(false)
    if (animate) prepareMotion()
    if (i >= last) I(0)
    PlayNow(!playing)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') Full(false)
      if (
        tab !== 'Visualization' ||
        document.querySelector('dialog[open]') ||
        (e.target as HTMLElement).closest('button,input,select,textarea,a,[contenteditable]')
      )
        return
      if (e.code === 'Space') {
        e.preventDefault()
        play()
      }
      if (e.key === 'ArrowLeft') jump(i - 1)
      if (e.key === 'ArrowRight') jump(i + 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function apply(value: string, graphValue: Graph) {
    try {
      run(id, value, graphValue)
      if (other) run(other, value)
      Input(value)
      G(graphValue)
      Edit(false)
      jump(0, true)
      ErrorText('')
    } catch (e) {
      ErrorText((e as Error).message)
    }
  }
  const icons = [ChartNoAxesColumn, BookOpen, ListChecks, ArrowLeftRight, Code2, Layers3, NotebookPen]
  const compareToggle = () => {
    Other(other ? '' : id === 'merge' ? 'bubble' : 'merge')
    jump(0, true)
    Tab('Visualization')
  }
  const dry = (
    <Dry
      frames={frames}
      jump={(i) => {
        jump(i)
        Tab('Visualization')
      }}
    />
  )
  const doneButton = (
    <button
      className={done.includes(id) ? '' : 'primary'}
      onClick={() => update({ done: toggle(done, id) }, !done.includes(id))}
    >
      <Check />
      {done.includes(id) ? 'Completed' : 'Mark complete'}
    </button>
  )
  return (
    <section className={'lab ' + (full ? 'full' : '')}>
      {learn && (
        <Link className="lesson-context" to={'/learn?q=' + encodeURIComponent(unit.title)}>
          Module {String(d.module).padStart(2, '0')} · {unit.title} <ChevronRight />
        </Link>
      )}
      <div className="labintro row space wrap">
        <div>
          <div className="row wrap">
            <h1>
              <button
                className="titlepick"
                onClick={() => {
                  Pick(true)
                  PlayNow(false)
                }}
              >
                {d.title}
                <ChevronDown />
              </button>
            </h1>
            <Level value={d.level} />
          </div>
        </div>
        <div className="row">
          {sort && (
            <button onClick={compareToggle} aria-pressed={!!other}>
              <ArrowLeftRight />
              Compare
            </button>
          )}
          <Save id={id} />
        </div>
      </div>
      <p className="lead">{d.concept}</p>
      <div className="tabs" ref={strip} role="group" aria-label="Study views">
        {options.map((name, j) => {
          const Icon = icons[j]
          return (
            <button
              key={name}
              aria-pressed={name === tab}
              onClick={() => {
                PlayNow(false)
                Tab(name)
              }}
            >
              <Icon />
              {name}
            </button>
          )
        })}
      </div>
      {tab === 'Visualization' ? (
        <>
          <div
            className={'split ' + (wide || other ? 'single' : '')}
            ref={container}
            style={{ '--size': size + '%' } as React.CSSProperties}
          >
            <div className="card player">
              <div className="cardhead">
                <h2 className="paneltitle">
                  <ChartNoAxesColumn />
                  {sort ? 'Array visualization' : graph ? 'Graph editor' : 'Execution state'}
                </h2>
                <div className="row tight">
                  <button
                    className="mini"
                    title="Random input"
                    aria-label="Random input"
                    onClick={() => {
                      if (graph) {
                        const graphValue = example(id === 'topo')
                        graphValue.edges = graphValue.edges.filter(() => Math.random() > 0.17)
                        graphValue.edges.forEach((e) => (e[2] = 1 + Math.floor(Math.random() * 9)))
                        apply(input, graphValue)
                      } else apply(randomInput(d), g)
                    }}
                  >
                    <Shuffle />
                    <span>Random input</span>
                  </button>
                  <button
                    className="mini"
                    aria-label="Edit input"
                    onClick={() => {
                      PlayNow(false)
                      Raw(input)
                      Draft(g)
                      ErrorText('')
                      Edit(true)
                    }}
                  >
                    <PencilLine />
                    <span>Edit input</span>
                  </button>
                  <button
                    className="plain"
                    aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                    onClick={() => Full(!full)}
                  >
                    {full ? <Minimize2 /> : <Maximize2 />}
                  </button>
                </div>
              </div>
              {other ? (
                <div className="grid2 compare">
                  {[f, f2].map((state, j) => (
                    <div key={j}>
                      <div className="row space">
                        {j ? (
                          <select
                            aria-label="Compare with"
                            value={other}
                            onChange={(e) => {
                              Other(e.target.value)
                              jump(0, true)
                            }}
                          >
                            {inUnit(5)
                              .filter((x) => x.id !== id)
                              .map((x) => (
                                <option key={x.id} value={x.id}>
                                  {x.title}
                                </option>
                              ))}
                          </select>
                        ) : (
                          <strong>{d.title}</strong>
                        )}
                        <small>
                          {state.v.comparisons} comparisons · {state.v.swaps} swaps
                        </small>
                      </div>
                      <Diagram
                        speed={speed}
                        playing={playing}
                        animate={animate && !skip}
                        f={state}
                        sort
                        list={false}
                      />
                      <p>{state.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <Diagram
                  speed={speed}
                  playing={playing}
                  animate={animate && !skip}
                  f={f}
                  previous={frames[i - 1]}
                  sort={sort}
                  g={graph ? g : undefined}
                  list={d.module === 10}
                />
              )}
              <div className="legend">
                <span>{sort ? 'Unsorted' : 'Data'}</span>
                <span>{sort ? 'Comparing' : 'Active'}</span>
                <span>{sort ? 'Sorted' : 'Visited'}</span>
              </div>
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
                    type="range"
                    min={0}
                    max={last}
                    value={i}
                    onChange={(e) => jump(+e.target.value, true)}
                    style={{ '--fill': (last ? (i / last) * 100 : 100) + '%' } as React.CSSProperties}
                  />
                </div>
                <div className="row space transport">
                  <button
                    aria-label="Restart"
                    title="Restart"
                    className="plain"
                    onClick={() => jump(0, true)}
                  >
                    <RotateCcw />
                  </button>
                  <div className="row">
                    <button
                      aria-label="Previous step"
                      className="plain"
                      disabled={!i}
                      onClick={() => jump(i - 1)}
                    >
                      <StepBack fill="currentColor" />
                    </button>
                    <button
                      className="primary play"
                      aria-label={playing ? 'Pause' : 'Play'}
                      onClick={play}
                    >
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
                  <select
                    aria-label="Playback speed"
                    value={speed}
                    onChange={(e) => Speed(+e.target.value)}
                  >
                    {[0.25, 0.5, 1, 1.5, 2, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}×
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            {!wide && !other && (
              <>
                <input
                  type="range"
                  className="divider"
                  title="Resize panels"
                  aria-label="Resize panels"
                  aria-valuetext={Math.round(size) + '% for visualization'}
                  min="48"
                  max="70"
                  value={size}
                  onChange={(e) => Size(+e.target.value)}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    resize.current = true
                    e.currentTarget.setPointerCapture(e.pointerId)
                  }}
                  onPointerUp={() => (resize.current = false)}
                  onPointerCancel={() => (resize.current = false)}
                  onPointerMove={(e) => {
                    if (resize.current && container.current) {
                      const r = container.current.getBoundingClientRect()
                      Size(Math.min(70, Math.max(48, (100 * (e.clientX - r.x)) / r.width)))
                    }
                  }}
                />
                <CodePanel d={d} f={f} />
              </>
            )}
          </div>
          <div className="card insight">
            <div className="row">
              <span className="bulb">
                <Lightbulb />
              </span>
              <div>
                <h2 className="paneltitle">Step insight</h2>
                <p role="status" aria-live="polite" aria-atomic="true">
                  {f.text}
                </p>
              </div>
            </div>
            <div className="row complexity">
              <span>
                <Clock3 />
                Time <b>{d.time}</b>
              </span>
              <span>
                <Layers3 />
                Space <b>{d.space}</b>
              </span>
              {!other && (
                <button className="plain" aria-label="Toggle code panel" onClick={() => Wide(!wide)}>
                  {wide ? <PanelRightOpen /> : <PanelRightClose />}
                </button>
              )}
            </div>
          </div>
          {(d.module === 8 || d.module === 9) && <CallTree frames={frames} index={i} jump={jump} />}
          {['fib', 'fibDP', 'stairs'].includes(id) && <CompareDP n={+input} stairs={id === 'stairs'} />}
          <div className="row space wrap foot">
            <label className="motion-label">
              <input type="checkbox" checked={animate} onChange={(e) => Animate(e.target.checked)} />{' '}
              Animate steps
            </label>
            <small>Space to play or pause · ← → to step</small>
            {doneButton}
          </div>
        </>
      ) : tab === 'Examples' ? (
        dry
      ) : tab === 'Concept' ? (
        <div className="grid2 learn">
          <div className="stack">
            <div className="card pad stack">
              <small>
                MODULE {d.module} · {modules[d.module - 1].title}
              </small>
              <h2>How it works</h2>
              <p>{info.intro}</p>
              <p>{d.concept}</p>
              {unit.needs.length > 0 && (
                <small>Suggested first · {unit.needs.map((n) => modules[n - 1].title).join(', ')}</small>
              )}
              <h2 className="paneltitle">What to watch for</h2>
              <p>{d.tip}</p>
              <h2 className="paneltitle">Worked example</h2>
              <code>{graph ? 'Use the graph in Visualization' : input}</code>
              <p>{frames.at(-1)?.text}</p>
              <div className="row wrap">
                <button onClick={() => Tab('Visualization')}>
                  <Play />
                  Visualize
                </button>
                {doneButton}
              </div>
            </div>
            <Assessment d={d} />
          </div>
          {dry}
        </div>
      ) : tab === 'Notes' ? (
        <div className="card pad">
          <Notes id={id} />
        </div>
      ) : tab === 'Practice' ? (
        <div className="card pad stack">
          <h2>Try it yourself</h2>
          <p>
            Predict the output for a new input, then check your answer one step at a time. Record a
            counterexample in Notes.
          </p>
          <div className="row wrap">
            <Link className="btn primary" to={'/problems?module=' + d.module}>
              Open related problems
            </Link>
            <Link className="btn" to={'/playground/' + id}>
              Coding playground
            </Link>
          </div>
        </div>
      ) : tab === 'Code' ? (
        <Suspense
          fallback={
            <div className="pending" role="status">
              Loading example…
            </div>
          }
        >
          <LessonCode d={d} />
        </Suspense>
      ) : (
        <div className="grid2 learn">
          <div className="card pad stack">
            <h2>Approach and complexity</h2>
            <p>{d.concept}</p>
            <h3>{info.question}</h3>
            <p>{info.answer}</p>
            <p>{info.extra}</p>
            <h3>Revision note</h3>
            <p>{d.tip}</p>
            <div>
              Time <code>{d.time}</code> · Space <code>{d.space}</code>
            </div>
            <h2 className="paneltitle">Compare related methods</h2>
            {inUnit(d.module)
              .filter((x) => x.id !== id)
              .map((x) => (
                <Link key={x.id} to={'/learn/' + x.id}>
                  {x.title} · {x.time}
                </Link>
              ))}
            <Link to="/patterns">Browse pattern guide →</Link>
          </div>
          <CodePanel d={d} f={f} />
        </div>
      )}
      {picker && <Picker learn={learn} close={() => Pick(false)} />}
      {edit && (
        <Dialog title={graph ? 'Edit graph' : 'Edit input'} close={() => Edit(false)}>
          {graph ? (
            <GraphEditor g={draft} set={Draft} />
          ) : (
            <>
              <label className="stack">
                {formats[id] || (d.input.includes(':') ? 'Input : target' : 'Input values')}
                <input maxLength={160} value={raw} onChange={(e) => Raw(e.target.value)} autoFocus />
              </label>
              <small>
                Example · {d.input}
                <br />
                Up to 16 integers per list. Smaller limits apply to recursive and table examples. Traces
                stop at 1,600 steps.
              </small>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary" onClick={() => apply(raw, draft)}>
            Apply changes
          </button>
        </Dialog>
      )}
    </section>
  )
}
export default function Lab({ learn = false }: { learn?: boolean }) {
  const { id = 'bubble' } = useParams()
  const d = resolveTopic(id)
  return d ? <Workspace key={id + learn} d={d} learn={learn} /> : <Missing />
}
