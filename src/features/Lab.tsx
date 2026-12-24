import { registerAIContext } from '../ai/bridge'
import { LessonCodeSkeleton } from '../components/RouteSkeleton'
import { studyView, studyViews } from '../components/loading-view'
import { Hanoi, HanoiCode } from './Hanoi'
import { exercises, exerciseById, exerciseUrl } from '../data/exercises'
import { exerciseTrace } from '../algorithms/exercises'
import { exerciseCode } from '../data/exerciseCode'
import { Inspector, Challenge, Builder } from './Studio'
import { choices, describe, lane, metrics, prediction, checkpoint } from './session'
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
import { operationJava } from './operationJava'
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
function CodePanel({ d, f, previous }: { d: Algorithm; f: Frame; previous?: Frame }) {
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
        {operationJava(f) && (
          <div className="tip java-op">
            <small>JAVA · OPERATION FRAGMENT</small>
            <code>{operationJava(f)}</code>
          </div>
        )}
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
                <b>
                  {previous?.v[name] !== undefined && previous.v[name] !== v && (
                    <small className="prior">{String(previous.v[name])} → </small>
                  )}
                  {v === Infinity ? '∞' : String(v)}
                </b>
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
  const exercise = exerciseById(d.id)
  const simulate = (value: string, graph: Graph) =>
    exercise ? exerciseTrace(exercise, value) : run(d.id, value, graph)
  const id = d.id,
    sort = d.module === 5,
    graph = d.module === 17
  const [params, setParams] = useSearchParams()
  const options = studyViews
  const tab = studyView(params.toString(), learn)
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
  const hanoi = id === 'hanoi'
  const [flight, fly] = useState<{ target: number; step: boolean }>()
  const [animate, Animate] = useState(true),
    [skip, Skip] = useState(false)
  const [i, I] = useState(0),
    [speed, Speed] = useState(1),
    [playing, PlayNow] = useState(false),
    [other, Other] = useState(''),
    [third, Third] = useState(''),
    [guided, Guide] = useState(false),
    [zoom, Zoom] = useState(1),
    [explain, Explain] = useState(true),
    [notice, Notice] = useState(''),
    [wide, Wide] = useState(false),
    [full, Full] = useState(false),
    [size, Size] = useState(65)
  const done = useStore((x) => x.data.done)
  const frames = useMemo(
    () => (exercise ? exerciseTrace(exercise, input) : run(id, input, g)),
    [id, input, g, exercise],
  )
  const available = choices(d)
  const compare = useMemo(() => (other ? lane(other, input, g) : []), [other, input, g])
  const extra = useMemo(() => (third ? lane(third, input, g) : []), [third, input, g])
  const last = Math.max(frames.length, compare.length, extra.length) - 1
  const f = frames[Math.min(i, frames.length - 1)]
  useEffect(() => {
    if (tab !== 'Visualization' || !f) return
    return registerAIContext('visualization', () => ({
      kind: 'visualization',
      title: d.title + ' · step ' + (i + 1),
      text: JSON.stringify({
        algorithm: d.title,
        step: Math.min(i + 1, frames.length),
        total: frames.length,
        explanation: f.text,
        line: f.line,
        values: f.values,
        active: f.active,
        done: f.done,
        variables: f.v,
        grid: f.grid,
        edges: f.edges,
        calls: f.calls,
        parents: f.parents,
        links: f.links,
        selected: f.selected,
        auxiliary: f.auxiliary,
      }),
    }))
  }, [tab, f, i, frames.length, d.title])
  const wins = useStore((x) => x.data.quizzes['predict/' + id]?.[0] ?? 0)
  const challenge = guided && !other
  const wantsPause = challenge && checkpoint(frames, i)
  const study = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!full || !study.current) return
    const el = study.current
    const prev = document.activeElement
    const nodes: HTMLElement[] = []
    for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
      for (const child of Array.from(node.parentElement?.children ?? []))
        if (
          child !== node &&
          child instanceof HTMLElement &&
          !child.inert &&
          !['SCRIPT', 'STYLE', 'LINK'].includes(child.tagName)
        ) {
          child.inert = true
          nodes.push(child)
        }
    }
    el.focus({ preventScroll: true })
    return () => {
      nodes.forEach((n) => (n.inert = false))
      if (prev instanceof HTMLElement) prev.focus({ preventScroll: true })
    }
  }, [full])
  const container = useRef<HTMLDivElement>(null)
  const resize = useRef(false)
  useEffect(() => {
    visit(exercise?.parent ?? id)
    const key = learn ? 'lastLesson' : 'lastLab'
    if (useStore.getState().data[key] !== id) update({ [key]: id })
  }, [id, exercise, learn])
  useEffect(() => {
    if (tab !== 'Visualization') {
      fly(undefined)
      PlayNow(false)
      return
    }
    if (!playing || flight) return
    if (hanoi && frames[i + 1]?.event.kind === 'move') {
      fly({ target: i + 1, step: false })
      return
    }
    if (i >= last) {
      PlayNow(false)
      return
    }
    const timer = setTimeout(
      () => {
        const next = i + 1
        I(next)
        if (guided && !other && checkpoint(frames, next) && prediction(frames, next, wins))
          PlayNow(false)
      },
      (hanoi ? 470 : 800) / speed,
    )
    return () => clearTimeout(timer)
  }, [playing, i, last, speed, tab, guided, other, frames, wins, hanoi, flight])
  function land() {
    if (!flight) return
    I(flight.target)
    PlayNow(
      !flight.step &&
        !(guided && checkpoint(frames, flight.target) && prediction(frames, flight.target, wins)),
    )
    fly(undefined)
  }
  function jump(j: number, instant = false) {
    if (
      hanoi &&
      !instant &&
      frames[j] &&
      Math.abs(Number(frames[j].v.moves) - Number(f.v.moves)) === 1
    ) {
      fly({ target: j, step: true })
      PlayNow(true)
      return
    }
    fly(undefined)
    Skip(instant || Math.abs(i - j) > 1)
    if (animate && !instant) prepareMotion()
    PlayNow(false)
    I(Math.max(0, Math.min(last, j)))
  }
  function play() {
    Skip(false)
    if (animate) prepareMotion()
    if (i >= last && !flight) I(0)
    PlayNow(!playing)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        Full(false)
        Zoom(1)
      }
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
      if (e.key === 'Home') {
        e.preventDefault()
        jump(0, true)
      }
      if (e.key === 'End') {
        e.preventDefault()
        jump(last, true)
      }
      if (e.key === 'ArrowLeft') jump(i - 1)
      if (e.key === 'ArrowRight') jump(i + 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function apply(value: string, graphValue: Graph) {
    try {
      simulate(value, graphValue)
      if (other) lane(other, value, graphValue)
      if (third) lane(third, value, graphValue)
      Notice('')
      Input(value)
      G(graphValue)
      Edit(false)
      jump(0, true)
      ErrorText('')
    } catch (e) {
      if (edit) ErrorText((e as Error).message)
      else Notice((e as Error).message)
    }
  }
  const icons = [ChartNoAxesColumn, BookOpen, ListChecks, ArrowLeftRight, Code2, Layers3, NotebookPen]
  function changeLanes(second: string, additional = '') {
    try {
      for (const name of [second, additional]) if (name) lane(name, input, g)
      Other(second)
      Third(additional)
      Guide(false)
      Notice('')
      jump(0, true)
      if (tab !== 'Visualization') Tab('Visualization')
    } catch (e) {
      Notice('Comparison needs compatible input. ' + (e as Error).message)
    }
  }
  const compareToggle = () => changeLanes(other ? '' : sort && id !== 'merge' ? 'merge' : available[0])
  const dry = (
    <Dry
      frames={frames}
      jump={(i) => {
        jump(i)
        Tab('Visualization')
      }}
    />
  )
  const doneButton = exercise ? (
    <Link className="btn" to={'/lab/' + exercise.parent}>
      Return to parent lab
    </Link>
  ) : (
    <button
      className={done.includes(id) ? '' : 'primary'}
      onClick={() => update({ done: toggle(done, id) }, !done.includes(id))}
    >
      <Check />
      {done.includes(id) ? 'Completed' : 'Mark complete'}
    </button>
  )
  return (
    <section
      ref={study}
      tabIndex={-1}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      aria-label={full ? 'Classroom view' : undefined}
      className={'lab ' + (full ? 'full' : '')}
    >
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
          {available.length > 0 && (
            <button onClick={compareToggle} aria-pressed={!!other}>
              <ArrowLeftRight />
              Compare
            </button>
          )}
          {!exercise && <Save id={id} />}
        </div>
      </div>
      {notice && <p role="alert">{notice}</p>}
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
          {full && (
            <div className="studio-class row wrap space">
              <strong>{d.title}</strong>
              <div className="row wrap">
                <label>
                  Zoom{' '}
                  <select aria-label="Stage zoom" value={zoom} onChange={(e) => Zoom(+e.target.value)}>
                    {[1, 1.25, 1.5, 2].map((z) => (
                      <option key={z} value={z}>
                        {z * 100}%
                      </option>
                    ))}
                  </select>
                </label>
                {!other && (
                  <button className="mini" aria-pressed={!wide} onClick={() => Wide(!wide)}>
                    Code
                  </button>
                )}
                <button className="mini" aria-pressed={explain} onClick={() => Explain(!explain)}>
                  Explanation
                </button>
                <button
                  className="mini"
                  onClick={() => {
                    Full(false)
                    Zoom(1)
                  }}
                >
                  Exit classroom
                </button>
              </div>
            </div>
          )}
          <div
            className={'split ' + (wide || other ? 'single' : '')}
            ref={container}
            style={{ '--size': size + '%' } as React.CSSProperties}
          >
            <div className="card player">
              <div className="cardhead">
                <h2 className="paneltitle">
                  <ChartNoAxesColumn />
                  {hanoi
                    ? 'Hanoi studio'
                    : sort
                      ? 'Array visualization'
                      : graph
                        ? 'Graph studio'
                        : f.tree
                          ? 'Tree studio'
                          : 'Execution state'}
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
                      } else if (exercise) {
                        const row = Array.from(
                          { length: exercise.module === 2 ? 9 : 7 },
                          () => Math.floor(Math.random() * 19) - 9,
                        ).join(' ')
                        apply(row + (exercise.module === 2 ? ':3' : ''), g)
                      } else apply(randomInput(d), g)
                    }}
                  >
                    <Shuffle />
                    <span>Random input</span>
                  </button>
                  {!hanoi && (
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
                  )}{' '}
                  <button
                    className="plain"
                    aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                    onClick={() => {
                      Full(!full)
                      Zoom(1)
                    }}
                  >
                    {full ? <Minimize2 /> : <Maximize2 />}
                  </button>
                </div>
              </div>
              {other && (
                <div className="studio-compare row wrap space">
                  <small>Same input · one recorded step per lane · counts, not timings</small>
                  {available.length > 1 && (
                    <button
                      className="mini"
                      onClick={() => changeLanes(other, third ? '' : available.find((x) => x !== other))}
                    >
                      {third ? 'Remove third lane' : 'Add third lane'}
                    </button>
                  )}
                  <button className="mini" onClick={() => changeLanes('')}>
                    End comparison
                  </button>
                </div>
              )}
              <div
                className="studio-viewport"
                tabIndex={full ? 0 : undefined}
                role={full ? 'region' : undefined}
                aria-label={full ? 'Scrollable visualization' : undefined}
              >
                <div className="studio-scale" style={{ zoom: full ? zoom : 1 }}>
                  {other ? (
                    <div className={'grid2 compare ' + (third ? 'triple' : '')}>
                      {[frames, compare, ...(third ? [extra] : [])].map((trace, j) => {
                        const index = Math.min(i, trace.length - 1)
                        const state = trace[index],
                          name = state.event.algorithm,
                          def = describe(name)
                        return (
                          <div key={name} className="studio-lane">
                            <div className="row space">
                              {j ? (
                                <select
                                  aria-label={j === 1 ? 'Compare with' : 'Third algorithm'}
                                  value={name}
                                  onChange={(e) =>
                                    j === 1
                                      ? changeLanes(e.target.value, third)
                                      : changeLanes(other, e.target.value)
                                  }
                                >
                                  {available
                                    .filter((x) => x !== (j === 1 ? third : other))
                                    .map((x) => (
                                      <option key={x} value={x}>
                                        {describe(x).title}
                                      </option>
                                    ))}
                                </select>
                              ) : (
                                <strong>{d.title}</strong>
                              )}
                              <small>
                                Time {def.time} · space {def.space}
                              </small>
                            </div>
                            <small>
                              {metrics(state)} · {index + 1}/{trace.length}
                            </small>
                            <Diagram
                              speed={speed}
                              playing={playing}
                              animate={animate && !skip}
                              f={state}
                              previous={trace[index - 1]}
                              sort={sort}
                              list={false}
                              g={graph ? g : undefined}
                            />
                            <p>{state.text}</p>
                          </div>
                        )
                      })}
                    </div>
                  ) : hanoi ? (
                    <Hanoi
                      frames={frames}
                      index={i}
                      to={flight?.target}
                      go={jump}
                      stop={() => PlayNow(false)}
                      speed={speed}
                      paused={!playing}
                      land={land}
                      animate={animate}
                      configure={(value) => apply(value, g)}
                    />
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
                </div>
              </div>
              {wantsPause && !playing && !flight && (
                <Challenge
                  key={id + input + JSON.stringify(g) + i}
                  frames={frames}
                  index={i}
                  advance={() => jump(i + 1)}
                />
              )}
              <div className="legend">
                {hanoi ? (
                  <small>Steps include calls and returns</small>
                ) : (
                  <>
                    <span>{sort ? 'Unsorted' : graph ? 'Frontier / parent' : 'Data'}</span>
                    <span>{sort && f.event.kind === 'compare' ? 'Comparing' : 'Active'}</span>
                    <span>{sort ? 'Sorted' : 'Visited'}</span>
                  </>
                )}
                {!other && (
                  <label>
                    <input
                      type="checkbox"
                      checked={guided}
                      onChange={(e) => {
                        PlayNow(false)
                        Guide(e.target.checked)
                      }}
                    />{' '}
                    Predict
                  </label>
                )}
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
                {hanoi ? (
                  <div className="stack">
                    <HanoiCode
                      f={flight ? (flight.target > i ? frames[flight.target] : f) : f}
                      reverse={!!flight && flight.target < i}
                    />
                    <details className="hanoi-inspector">
                      <summary>Pseudocode and variables</summary>
                      <CodePanel d={d} f={f} previous={frames[i - 1]} />
                    </details>
                  </div>
                ) : (
                  <CodePanel d={d} f={f} previous={frames[i - 1]} />
                )}
              </>
            )}
          </div>
          {(!full || explain) && (
            <div className="card insight">
              <div className="row">
                <span className="bulb">
                  <Lightbulb />
                </span>
                <div>
                  <h2 className="paneltitle">Step insight · {flight ? 'move' : f.event.kind}</h2>
                  <p role="status" aria-live="polite" aria-atomic="true">
                    {flight
                      ? flight.target > i
                        ? 'Lift, cross above the rods and lower the disk onto its stack.'
                        : 'Undo the transfer to restore the preceding stacks.'
                      : f.text}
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
                  <button
                    className="plain"
                    aria-expanded={!wide}
                    aria-label="Toggle code panel"
                    onClick={() => Wide(!wide)}
                  >
                    {wide ? <PanelRightOpen /> : <PanelRightClose />}
                  </button>
                )}
              </div>
            </div>
          )}
          {!full && !other && <Inspector frames={frames} index={i} jump={jump} d={d} />}
          {!full && !other && (d.module === 8 || d.module === 9) && (
            <CallTree frames={frames} index={i} jump={jump} />
          )}
          {!full && ['fib', 'fibDP', 'stairs'].includes(id) && (
            <CompareDP n={+input} stairs={id === 'stairs'} />
          )}
          {!full && exercises.some((x) => x.parent === id) && (
            <div className="row wrap">
              <small>Related exercises</small>
              {exercises
                .filter((x) => x.parent === id)
                .map((x) => (
                  <Link key={x.id} to={exerciseUrl(x)}>
                    {x.title}
                  </Link>
                ))}
            </div>
          )}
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
            {!exercise && <Assessment d={d} />}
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
            {exercise ? (
              <Link className="btn" to={'/problems/' + exercise.problem}>
                Related practice · {exercise.problem}
              </Link>
            ) : (
              <Link className="btn" to={'/playground/' + id}>
                Coding playground
              </Link>
            )}
          </div>
        </div>
      ) : tab === 'Code' ? (
        <Suspense fallback={<LessonCodeSkeleton />}>
          {exercise ? (
            <div className="card pad stack">
              <h2>Java reference</h2>
              <p>
                Place this method in a class with java.util.* imported. The built-in visualization uses a
                separate TypeScript simulation.
              </p>
              <pre className="tablewrap">
                <code>{exerciseCode(id)}</code>
              </pre>
            </div>
          ) : (
            <LessonCode d={d} />
          )}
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
            <GraphEditor id={id} g={draft} set={Draft} />
          ) : (
            <>
              <label className="stack">
                {exercise
                  ? exercise.module === 2
                    ? 'Values in row order : columns'
                    : 'Keys to count'
                  : formats[id] || (d.input.includes(':') ? 'Input : target' : 'Input values')}
                <input maxLength={160} value={raw} onChange={(e) => Raw(e.target.value)} autoFocus />
              </label>
              <Builder d={d} raw={raw} set={Raw} />
              {d.module >= 13 && d.module <= 16 && (
                <div className="row wrap">
                  <button onClick={() => Raw(d.input)}>Reset example</button>
                  {d.module !== 16 && (
                    <>
                      <button
                        onClick={() => Raw('8 4 12 2 6 10 14' + (d.input.includes(':') ? ':8' : ''))}
                      >
                        Balanced input
                      </button>
                      <button onClick={() => Raw('1 2 3 4 5 6' + (d.input.includes(':') ? ':3' : ''))}>
                        Ascending input
                      </button>
                    </>
                  )}
                  {id === 'bstAdd' && (
                    <label>
                      Insert key{' '}
                      <input
                        type="number"
                        min="-999"
                        max="999"
                        onKeyDown={(e) => {
                          if (
                            e.key === 'Enter' &&
                            e.currentTarget.value &&
                            e.currentTarget.validity.valid
                          ) {
                            Raw(raw.trim() + ' ' + e.currentTarget.value)
                            e.currentTarget.value = ''
                          }
                        }}
                      />
                      <small>Press Enter to append before applying.</small>
                    </label>
                  )}
                  <small>
                    {d.module === 13
                      ? 'Level order · complete binary tree'
                      : d.module === 14
                        ? 'Insertion order · duplicate keys are ignored'
                        : d.module === 15
                          ? 'Array order · min heap'
                          : 'Lowercase words · ✓ ends a word'}
                  </small>
                </div>
              )}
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
  const [params] = useSearchParams()
  const exercise = !learn && exercises.find((x) => x.parent === id && x.id === params.get('exercise'))
  const target = exercise || d
  return target ? <Workspace key={target.id + learn} d={target} learn={learn} /> : <Missing />
}
