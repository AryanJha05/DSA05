import { teaching } from '../data/teaching'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, ChevronRight, Play, BookOpen, ArrowRight, Download, Upload, Flame } from 'lucide-react'
import { catalog, inUnit, modules, unit, find, type Algorithm } from '../data/catalog'
import { ordered, paths, matches } from '../data/paths'
import { patterns } from '../data/patterns'
import { problems, type Problem } from '../data/problems'
import { ProblemList } from './Problems'
import { Page, Save, Level, Language, Notes } from '../components/ui'
import { day, epoch, blank, parseRecord, download, schedule, useStore, update } from '../store'
import { Assessment } from './Lessons'
export function Topic({ d }: { d: Algorithm }) {
  const done = useStore((x) => x.data.done.includes(d.id))
  return (
    <div className="topic">
      <Link to={'/learn/' + d.id}>
        {done ? <Check /> : <BookOpen />}
        {d.title}
      </Link>
      <Level value={d.level} />
      <Link className="btn" aria-label={'Visualize ' + d.title} to={'/lab/' + d.id}>
        <Play />
      </Link>
      <Save id={d.id} />
    </div>
  )
}
function Road({ road }: { road: boolean }) {
  const [params, set] = useSearchParams(),
    q = params.get('q') || ''
  function patch(k: string, v: string) {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    set(next, { replace: true })
  }
  const [title, order, days] = paths[Number(params.get('path'))] || paths[0]
  const { done } = useStore((s) => s.data)
  const series = order.flatMap(inUnit),
    next = series.find((d) => !done.includes(d.id))
  const count = series.filter((d) => done.includes(d.id)).length
  const difficulty = road ? '' : params.get('level') || '',
    progressFilter = road ? '' : params.get('show') || ''
  const filtering = !!(q || difficulty || progressFilter)
  const included = (d: Algorithm) =>
    (matches(q, unit(d.module).title) || matches(q, d.title)) &&
    (!difficulty || d.level === difficulty) &&
    (!progressFilter || done.includes(d.id) === (progressFilter === 'done'))
  const visible = series.filter(included).length
  const num = Math.min(days || 1, Math.max(1, parseInt(params.get('day') || '1') || 1))
  return (
    <Page
      title={road ? 'Learning Roadmap' : 'Learn DSA'}
      sub={
        road
          ? 'Choose a path. Every module is open, including those with suggested prerequisites.'
          : catalog.length +
            ' worked lessons · ' +
            modules.length +
            ' modules · Select a lesson to study or play its trace.'
      }
    >
      <div className="row wrap">
        {road && (
          <select
            aria-label="Learning path"
            value={title}
            onChange={(e) => {
              set({ path: String(paths.findIndex((p) => p[0] === e.target.value)) })
            }}
          >
            {paths.map(([name]) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        <input
          className="search"
          placeholder="Filter modules or lessons"
          aria-label="Filter modules"
          value={q}
          onChange={(e) => patch('q', e.target.value)}
        />
        {!road && (
          <>
            <select
              aria-label="Lesson difficulty"
              value={difficulty}
              onChange={(e) => patch('level', e.target.value)}
            >
              <option value="">All levels</option>
              {['Easy', 'Medium', 'Hard'].map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
            <select
              aria-label="Lesson progress"
              value={progressFilter}
              onChange={(e) => patch('show', e.target.value)}
            >
              <option value="">All lessons</option>
              <option value="open">Unfinished</option>
              <option value="done">Completed</option>
            </select>
            {filtering && visible > 0 && <button onClick={() => set({})}>Clear filters</button>}
          </>
        )}
        {next && (!filtering || road) && (
          <Link className="btn primary" to={'/learn/' + next.id}>
            Next · {next.title}
            <ArrowRight />
          </Link>
        )}
      </div>
      <div className="course-progress">
        <strong>
          {count} / {series.length} complete
        </strong>
        <progress aria-label="Path progress" value={count} max={series.length} />
        <small role="status">
          {filtering ? visible + ' matching lessons' : Math.round((count / series.length) * 100) + '%'}
        </small>
      </div>
      {!visible && (
        <div className="row wrap space card pad">
          <p>No lessons match this filter.</p>
          <button onClick={() => (road ? patch('q', '') : set({}))}>Show all lessons</button>
        </div>
      )}
      {days && (
        <div className="card pad stack">
          <label>
            Day {num} / {days}{' '}
            <input
              aria-label="Challenge day"
              type="range"
              min={1}
              max={days}
              value={num}
              onChange={(e) => patch('day', e.target.value)}
            />
          </label>
          {series
            .slice(
              Math.floor(((num - 1) * series.length) / days),
              Math.max(
                Math.floor((num * series.length) / days),
                Math.floor(((num - 1) * series.length) / days) + 1,
              ),
            )
            .map((d) => (
              <Topic key={d.id} d={d} />
            ))}
          <small>Repeated topics are review days. Finish with one related problem.</small>
        </div>
      )}
      <div className={road ? 'road stack' : 'stack'}>
        {order.map((n, i) => {
          const m = unit(n),
            items = inUnit(n),
            progress = items.filter((d) => done.includes(d.id)).length
          const found = items.filter(included)
          if (!found.length) return null
          return (
            <div className="milestone" key={n}>
              {road && <span>{progress === items.length ? <Check /> : i + 1}</span>}
              <details
                className="card"
                open={filtering || (!road && i === 0) || (road && n === next?.module)}
              >
                <summary>
                  <div>
                    <small>
                      MODULE {String(n).padStart(2, '0')} · ~{items.length * 20} MIN
                    </small>
                    <h2>{m.title}</h2>
                  </div>
                  <div className="row">
                    <small>
                      {progress} / {items.length}
                    </small>
                    <ChevronRight />
                  </div>
                </summary>
                <div className="pad stack">
                  <p>{teaching[n - 1].intro}</p>
                  <p>
                    {m.needs.length
                      ? 'Suggested first · ' + m.needs.map((x) => unit(x).title).join(', ')
                      : 'Start here. No prerequisites.'}
                  </p>
                  {found.map((d) => (
                    <Topic d={d} key={d.id} />
                  ))}
                  <details>
                    <summary>Full syllabus · {m.topics.length} topics</summary>
                    <p>{m.topics.join(' · ')}</p>
                  </details>
                  <Link to={'/problems?module=' + n}>Practice this module →</Link>
                </div>
              </details>
            </div>
          )
        })}
      </div>
    </Page>
  )
}
function Guide() {
  const [params, set] = useSearchParams(),
    q = params.get('q') || ''
  const found = patterns.filter((p) => matches(q, p.title + ' ' + p.when))
  return (
    <Page
      title="Pattern Library"
      sub="Start with a clue, rule out the tempting wrong approach, then trace a small example."
    >
      <input
        className="search"
        aria-label="Find pattern"
        placeholder="Search patterns"
        value={q}
        onChange={(e) => set(e.target.value ? { q: e.target.value } : {}, { replace: true })}
      />
      {!found.length && (
        <div role="status" className="row wrap">
          <p>No patterns match.</p>
          <button onClick={() => set({})}>Show all patterns</button>
        </div>
      )}
      {found.map((p, i) => {
        const d = find(p.id)
        return (
          <details className="card" key={p.title} open={i === 0}>
            <summary>
              <h2>{p.title}</h2>
              <ChevronRight />
            </summary>
            <div className="pad stack">
              <p>
                <b>Use when · </b>
                {p.when}
              </p>
              <p>
                <b>Avoid when · </b>
                {p.avoid}
              </p>
              <pre>{p.template}</pre>
              <p>{p.example}</p>
              <p>Watch out · {d.tip}</p>
              <div className="row wrap">
                <Link className="btn primary" to={'/lab/' + d.id}>
                  Trace {d.title}
                </Link>
                <Link className="btn" to={'/problems?module=' + d.module}>
                  Practice
                </Link>
              </div>
            </div>
          </details>
        )
      })}
    </Page>
  )
}
function Settings() {
  const data = useStore((s) => s.data),
    [msg, M] = useState('')
  return (
    <Page
      title="Settings"
      sub="Progress lives in this browser. Clearing browser data can erase it. External accounts and other devices do not sync."
    >
      <div className="grid2">
        <div className="card pad stack">
          <h2>Preferences</h2>
          <Link className="btn" to="/profiles">
            Manage local profiles
          </Link>
          <label>
            Language <Language />
          </label>
          <label>
            Theme{' '}
            <select
              value={data.theme}
              onChange={() => update({ theme: data.theme === 'dark' ? 'light' : 'dark' })}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          {(['daily', 'weekly'] as const).map((k) => (
            <label key={k}>
              {k === 'daily' ? 'Daily' : 'Weekly'} goal{' '}
              <input
                type="number"
                value={data[k]}
                min={1}
                max={k === 'daily' ? 100 : 700}
                onChange={(e) => {
                  if (e.target.validity.valid && +e.target.value > 0) update({ [k]: +e.target.value })
                }}
              />
            </label>
          ))}
          <small>
            Actions include completing a lesson, logging an attempt or solve, answering a quiz and
            reviewing a problem.
          </small>
        </div>
        <div className="card pad stack">
          <h2>Progress and backups</h2>
          <button onClick={() => download('dsa05-' + day() + '.json', JSON.stringify(data))}>
            <Download />
            Export JSON
          </button>
          <label className="stack">
            <span className="row">
              <Upload />
              Import a backup
            </span>
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.currentTarget.files?.[0]
                e.currentTarget.value = ''
                if (!file) return
                try {
                  if (file.size > 12000000) throw Error()
                  const record = parseRecord(await file.text())
                  if (data !== useStore.getState().data) {
                    M('Profile changed. Please choose the file again.')
                    return
                  }
                  if (confirm('Replace local progress and drafts with this backup?')) {
                    M(
                      update(record, false, true)
                        ? 'Imported successfully.'
                        : 'Import could not be saved. Existing data is unchanged.',
                    )
                  }
                } catch {
                  M('Invalid backup. Your current progress is unchanged.')
                }
              }}
            />
          </label>
          <button
            onClick={() => {
              if (confirm('Reset progress, settings and drafts for this profile only?')) {
                M(update(blank, false, true) ? 'Current profile reset.' : 'Reset could not be saved.')
              }
            }}
          >
            Reset progress
          </button>
          <p role="status">{msg}</p>
        </div>
      </div>
    </Page>
  )
}
const lookup = (ids: string[]) =>
  ids.map((id) => problems.find((p) => p.id === id)).filter((x): x is Problem => !!x)
function Review() {
  const data = useStore((s) => s.data),
    [i, I] = useState(0),
    [flip, F] = useState(false),
    [unitId, U] = useState(0)
  const pool = unitId ? inUnit(unitId) : ordered,
    d = pool[i % pool.length],
    review = lookup(
      Object.keys(data.review).sort(
        (a, b) => data.review[a].due - data.review[b].due || data.review[b].times - data.review[a].times,
      ),
    )
  return (
    <Page
      title="Revision"
      sub="Recall the invariant first. Flip the card to check your answer, then try the quiz."
    >
      <div className="grid2">
        <div className="card pad stack">
          <select
            aria-label="Review topic"
            value={unitId}
            onChange={(e) => {
              U(+e.target.value)
              F(false)
              I(0)
            }}
          >
            <option value="0">All modules</option>
            {modules.map((m) => (
              <option value={m.id} key={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <h2>{d.title}</h2>
          <p>
            {flip
              ? d.concept + ' ' + d.tip
              : 'Explain the main idea and one edge case. What must remain true at each step?'}
          </p>
          <div className="row">
            <button onClick={() => F(!flip)}>Flip</button>
            <button
              onClick={() => {
                I(i + 1)
                F(false)
              }}
            >
              Next card
            </button>
            <Link to={'/learn/' + d.id}>Review lesson</Link>
          </div>
        </div>
        <Assessment key={d.id} d={d} />
      </div>
      <h2>Spaced review</h2>
      {!review.length && (
        <p>
          Use “Review later” on a problem to add it here. Successful recalls double the interval up to 60
          days.
        </p>
      )}
      {review.map((p) => (
        <div className="row wrap space card pad" key={p.id}>
          <Link to={'/problems/' + p.id}>{p.name}</Link>
          <small>
            {data.review[p.id].times} recalls ·{' '}
            {data.review[p.id].due <= epoch()
              ? 'Due now'
              : 'Due in ' + (data.review[p.id].due - epoch()) + ' days'}
          </small>
          <div className="row wrap">
            <button onClick={() => schedule(p.id, 'again')}>Again</button>
            <button onClick={() => schedule(p.id, 'pass')}>Recalled</button>
            <button onClick={() => schedule(p.id, 'remove')}>Remove</button>
          </div>
        </div>
      ))}
      <h2>Cheat sheets</h2>
      <details className="card">
        <summary>
          Time and space · all algorithms
          <ChevronRight />
        </summary>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Time</th>
                <th>Space</th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((x) => (
                <tr key={x.id}>
                  <td>
                    <Link to={'/lab/' + x.id}>{x.title}</Link>
                  </td>
                  <td>{x.time}</td>
                  <td>{x.space}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <details className="card">
        <summary>
          Java collections and Python equivalents
          <ChevronRight />
        </summary>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Structure</th>
                <th>Java</th>
                <th>Python</th>
                <th>Key cost</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Dynamic array', 'ArrayList', 'list', 'Index O(1), append amortized O(1)'],
                ['Queue', 'ArrayDeque', 'collections.deque', 'Ends O(1) amortized'],
                ['Dictionary', 'HashMap', 'dict', 'Expected O(1) lookup'],
                ['Membership', 'HashSet', 'set', 'Expected O(1) lookup'],
                ['Min heap', 'PriorityQueue', 'heapq', 'Push/pop O(log n)'],
                [
                  'Ordered map',
                  'TreeMap',
                  'Sorted keys with bisect',
                  'Tree O(log n), array insertion O(n)',
                ],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((v) => (
                    <td key={v}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <Link to="/patterns">Algorithm templates →</Link>
      <h2>Mistake notebook</h2>
      {!Object.values(data.notes).some(Boolean) && (
        <p>Write a note on any problem or lesson to see it here.</p>
      )}
      {Object.keys(data.notes)
        .filter((k) => data.notes[k])
        .map((k) => (
          <details className="card" key={k}>
            <summary>{find(k)?.title || lookup([k])[0]?.name || k}</summary>
            <div className="pad">
              <Notes id={k} />
            </div>
          </details>
        ))}
    </Page>
  )
}
function Interview() {
  const [counts, C] = useState([1, 2, 1]),
    [items, SetItems] = useState<Problem[] | null>(null),
    [topic, T] = useState(0)
  const levels = ['Easy', 'Medium', 'Hard']
  return (
    <Page
      title="Interview Prep"
      sub="Build a mock set. State your assumptions, explain a baseline, then justify each optimization."
    >
      <div className="card pad stack">
        <h2>Mock interview</h2>
        <div className="row wrap">
          {levels.map((name, i) => (
            <label key={name}>
              {name}{' '}
              <input
                type="number"
                min={0}
                max={10}
                value={counts[i]}
                onChange={(e) => {
                  if (e.target.validity.valid) C(counts.map((n, j) => (i === j ? +e.target.value : n)))
                }}
              />
            </label>
          ))}
          <select aria-label="Mock topic" value={topic} onChange={(e) => T(+e.target.value)}>
            <option value="0">Any topic</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <button
            className="primary"
            onClick={() =>
              SetItems(
                levels.flatMap((l, i) => {
                  const pool = problems.filter((p) => p.level === l && (!topic || p.module === topic))
                  return Array.from(
                    { length: Math.min(counts[i], pool.length) },
                    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
                  )
                }),
              )
            }
          >
            Generate set
          </button>
        </div>
        <small>Up to ten per level, limited to the problems available in the chosen topic.</small>
      </div>
      {items &&
        (items.length ? (
          <ProblemList items={items} />
        ) : (
          <p role="status">No problems selected. Choose another topic or raise a difficulty count.</p>
        ))}
      <h2>Explain it out loud</h2>
      {teaching.map((info) => (
        <details key={info.question} className="card">
          <summary>
            {info.question}
            <ChevronRight />
          </summary>
          <p className="pad">{info.answer}</p>
        </details>
      ))}
      {patterns.map((p) => (
        <details className="card" key={p.id}>
          <summary>
            What pattern fits this clue? {p.when}
            <ChevronRight />
          </summary>
          <p className="pad">
            {p.title}. {p.example} {find(p.id).tip}
          </p>
        </details>
      ))}
    </Page>
  )
}
function Dashboard() {
  const learner = useStore((s) => s.current.profiles.find((p) => p.id === s.current.active)!.name)
  const data = useStore((x) => x.data),
    activity = (i: number) => data.activity[day(i)] || 0
  let streak = 0
  while (activity(streak)) streak++
  const next = ordered.find((d) => !data.done.includes(d.id)),
    recent = data.recent.map(find).filter(Boolean),
    current = recent[0] || next || ordered[0],
    solved = lookup(data.solved)
  const week = Array.from({ length: 7 }, (_, i) => activity(i)).reduce((a, b) => a + b)
  const quiz = Object.values(data.quizzes),
    due = Object.values(data.review).filter((x) => x.due <= epoch()).length
  const weak = [...new Set(lookup(data.hard).map((p) => p.module))]
  return (
    <Page
      title="Dashboard"
      sub={learner + ' · Your progress on this browser, including practice you marked yourself.'}
    >
      <section className="resume card pad row space wrap">
        <div>
          <small>{recent.length ? 'RESUME YOUR LESSON' : 'START WITH THE BASICS'}</small>
          <h2>{current.title}</h2>
          <p>{current.concept}</p>
        </div>
        <div className="row wrap">
          <Link className="btn primary" to={'/learn/' + current.id}>
            <BookOpen />
            {recent.length ? 'Continue lesson' : 'Study lesson'}
          </Link>
          <Link className="btn" to={'/lab/' + current.id}>
            <Play />
            Visualize
          </Link>
        </div>
      </section>
      <div className="stats">
        {[
          ['Lessons', data.done.length + ' / ' + catalog.length],
          ['Attempted', data.attempts.length],
          ['Solved', solved.length],
          ['Day streak', streak],
        ].map(([k, v]) => (
          <div key={k} className="card pad">
            <small>{k}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <div className="row wrap">
        {['Easy', 'Medium', 'Hard'].map((l) => (
          <span key={l} className={'level ' + l}>
            {l} · {solved.filter((x) => x.level === l).length}
          </span>
        ))}
        <small>
          Quiz answers · {quiz.reduce((s, [v]) => s + v, 0)} correct of{' '}
          {quiz.reduce((s, [, n]) => s + n, 0)}
        </small>
      </div>
      <div className="grid2">
        <div className="card pad stack">
          <div className="row space wrap">
            <h2>Study activity</h2>
            <Link to="/settings">Adjust goals →</Link>
          </div>
          <p>Last 12 weeks · each cell is one day</p>
          <div
            className="heat"
            role="img"
            aria-label={
              Array.from({ length: 84 }, (_, i) => activity(i)).filter(Boolean).length +
              ' active days in the past 12 weeks'
            }
          >
            {Array.from({ length: 84 }, (_, j) => {
              const i = 83 - j
              return (
                <span
                  key={i}
                  title={day(i) + ' · ' + activity(i) + ' actions'}
                  style={{
                    background: activity(i) ? 'var(--good)' : 'var(--raised)',
                    opacity: activity(i) ? Math.min(1, 0.25 + activity(i) * 0.18) : 1,
                  }}
                />
              )
            })}
          </div>
          <small>
            <Flame /> Today {activity(0)} / {data.daily} · Last seven days {week} / {data.weekly}
          </small>
        </div>
        <div className="card pad stack">
          <h2>Study queue</h2>
          {next ? (
            <Link to={'/learn/' + next.id}>Next unfinished · {next.title} →</Link>
          ) : (
            <p>All lessons complete</p>
          )}
          <Link to="/problems?status=Attempted">Revisit practice attempts →</Link>
          <Link to="/revision">{due} due for review</Link>
          <Link to="/bookmarks">{data.saved.length} bookmarks</Link>
          <p>
            Weak topics ·{' '}
            {weak.map((n) => unit(n).title).join(', ') ||
              'Mark a problem “Difficult for me” to flag a topic.'}
          </p>
        </div>
      </div>
      <h2>Topic progress</h2>
      <div className="card pad stack">
        {modules.map((m) => {
          const items = inUnit(m.id),
            count = items.filter((d) => data.done.includes(d.id)).length
          return (
            <div key={m.id}>
              {m.title} · {count}/{items.length}
              <progress aria-label={unit(m.id).title} max={items.length} value={count} />
            </div>
          )
        })}
      </div>
      <h2>Recently studied</h2>
      {!recent.length && (
        <p>
          Open a lesson or lab to add it to your history. <Link to="/learn">Explore the catalog →</Link>
        </p>
      )}
      {recent.map((d) => (
        <Topic key={d.id} d={d} />
      ))}
    </Page>
  )
}
export default function Study({ section }: { section: string }) {
  const saved = useStore((x) => x.data.saved)
  switch (section) {
    case 'roadmap':
    case 'learn':
      return <Road road={section === 'roadmap'} />
    case 'dashboard':
      return <Dashboard />
    case 'patterns':
      return <Guide />
    case 'revision':
      return <Review />
    case 'interview':
      return <Interview />
    case 'settings':
      return <Settings />
    case 'bookmarks':
      return (
        <Page title="Bookmarks" sub="Your saved lessons and practice problems.">
          {!saved.length ? (
            <Link to="/learn">Select the bookmark icon on a lesson or problem. Explore lessons →</Link>
          ) : (
            <>
              {catalog
                .filter((d) => saved.includes(d.id))
                .map((d) => (
                  <Topic key={d.id} d={d} />
                ))}
              {lookup(saved).length > 0 && <ProblemList items={lookup(saved)} />}
            </>
          )}
        </Page>
      )
    default:
      return <Link to="/home">Page unavailable. Return home →</Link>
  }
}
