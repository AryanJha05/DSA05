import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { teaching } from '../data/teaching'
import { catalog, inUnit, modules, find } from '../data/catalog'
import { ordered } from '../data/paths'
import { patterns } from '../data/patterns'
import { problems, byId, type Problem } from '../data/problems'
import { Page, Notes } from '../components/ui'
import { schedule, useStore } from '../store'
import { useCalendarDay } from '../calendar'
import { Assessment } from './Lessons'
import { Topic } from './Study'
import { ProblemList } from './Problems'
const lookup = (ids: string[]) => ids.map((id) => byId.get(id)).filter((x): x is Problem => !!x)
function Review() {
  const today = useCalendarDay()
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
            {data.review[p.id].due <= today
              ? 'Due now'
              : 'Due in ' + (data.review[p.id].due - today) + ' days'}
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
export default function PracticeWorkspace({ section }: { section: string }) {
  const saved = useStore((s) => s.data.saved)
  switch (section) {
    case 'revision':
      return <Review />
    case 'interview':
      return <Interview />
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
      return <Link to="/dashboard">Return to dashboard →</Link>
  }
}
