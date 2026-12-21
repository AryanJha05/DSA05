import { Missing } from '../navigation'
import { teaching } from '../data/teaching'
import { useMemo, useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams, useParams } from 'react-router-dom'
import {
  Check,
  ExternalLink,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  RotateCcw,
} from 'lucide-react'
import { Page, Level, Notes, Save } from '../components/ui'
import { byId, problems, type Problem, filterProblems } from '../data/problems'
import { platforms } from '../data/paths'
import { modules, unit, inUnit, find } from '../data/catalog'
import { useStore, visit, update, toggle, schedule } from '../store'
import { coaching as specific } from '../data/coaching'
const tags = [...new Set(problems.map((p) => p.pattern))].sort()
export function ProblemList({ items }: { items: Problem[] }) {
  const data = useStore((s) => s.data)
  return (
    <div className="card problems">
      {items.map((p) => (
        <div key={p.id} className="prow">
          <Link to={'/problems/' + p.id}>
            <span>
              {data.solved.includes(p.id) && <Check />}
              {p.name}
            </span>
            <small>
              {p.platform} · {p.num}
            </small>
          </Link>
          <small>{p.pattern}</small>
          <Level value={p.level} />
          <Save id={p.id} />
        </div>
      ))}
      {!items.length && <p className="pad">No problems match. Try a broader filter.</p>}
    </div>
  )
}
function Detail({ p }: { p: Problem }) {
  const { id } = p,
    data = useStore((s) => s.data),
    solved = data.solved.includes(id),
    attempt = data.attempts.includes(id),
    review = !!data.review[id],
    hard = data.hard.includes(id)
  useEffect(() => visit(id, 'viewed'), [id])
  const custom = specific[id],
    exact = inUnit(p.module).find((d) => d.title.toLowerCase() === p.name.toLowerCase()),
    d = custom ? find(custom[0]) : exact || inUnit(p.module)[0]
  const related = custom || exact
  const [open, Open] = useState(0)
  const hints = custom
    ? custom.slice(2)
    : [
        related ? d.concept : teaching[p.module - 1].question,
        related
          ? d.tip
          : teaching[p.module - 1].answer + ' Check whether these assumptions hold for this exercise.',
      ]
  return (
    <Page
      title={p.name}
      sub={p.platform + ' · ' + p.num + ' · ' + p.tags + (p.rating ? ' · rating ' + p.rating : '')}
    >
      <div className="row wrap">
        <Link className="btn" to="/problems">
          <ChevronLeft />
          Library
        </Link>
        <Level value={p.level} />
        <Save id={id} />
        <a href={p.url} className="btn primary" target="_blank" rel="noopener noreferrer">
          Open on {p.platform}
          <ExternalLink />
        </a>
      </div>
      <div className="grid2">
        <div className="stack">
          <div className="card pad stack">
            <h2>{related ? 'Problem guide' : 'Study guide'}</h2>
            <p>
              {custom?.[1] ||
                exact?.concept ||
                'Practice ' +
                  p.pattern +
                  ' with ' +
                  p.name +
                  '. Read the full task and constraints on ' +
                  p.platform +
                  '. The prompts below are general study aids for this topic.'}
            </p>
            {hints.slice(0, open).map((h, i) => (
              <p key={i}>
                {i + 1}. {h}
              </p>
            ))}
            {open < 2 && (
              <button onClick={() => Open(open + 1)}>
                Reveal {related ? 'hint' : 'prompt'} {open + 1}
              </button>
            )}
            <Link to={'/learn/' + d.id}>Study {d.title} →</Link>
            <Link to={'/lab/' + d.id}>Open related visualization →</Link>
            <small>
              Suggested preparation · {unit(p.module).title} ·{' '}
              {p.platform === 'LeetCode' ? 'Interview study plan' : 'Independent practice'}
            </small>
          </div>
          <div className="row wrap">
            <button
              aria-pressed={attempt}
              disabled={solved}
              onClick={() => update({ attempts: toggle(data.attempts, id) }, !attempt)}
            >
              Attempted
            </button>
            <button
              aria-pressed={solved}
              onClick={() =>
                update(
                  {
                    attempts: attempt ? data.attempts : [...data.attempts, id],
                    solved: toggle(data.solved, id),
                  },
                  !solved,
                )
              }
            >
              <Check />
              Solved
            </button>
            <button aria-pressed={review} onClick={() => schedule(id, review ? 'remove' : 'add')}>
              Review later
            </button>
            <button aria-pressed={hard} onClick={() => update({ hard: toggle(data.hard, id) })}>
              Difficult for me
            </button>
          </div>
        </div>
        <div className="card pad">
          <Notes id={id} />
        </div>
      </div>
    </Page>
  )
}
export default function Problems() {
  const { id } = useParams()
  if (!id) return <Library />
  const p = byId.get(id)
  return p ? <Detail key={id} p={p} /> : <Missing />
}
function Library() {
  const go = useNavigate()
  const [params, set] = useSearchParams(),
    data = useStore((s) => s.data)
  const [q, platform, level, m, pattern, status, sort] = [
    'q',
    'platform',
    'level',
    'module',
    'pattern',
    'status',
    'sort',
  ].map((k) => params.get(k) || '')
  function change(k: string, value: string) {
    const a = new URLSearchParams(params)
    a.delete('page')
    if (value) a.set(k, value)
    else a.delete(k)
    set(a, { replace: k === 'q' })
  }
  const list = useMemo(() => {
    const a = filterProblems(data, q, platform, level, m, pattern, status)
    if (sort === 'Title') a.sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'Difficulty')
      a.sort(
        (a, b) =>
          ['Easy', 'Medium', 'Hard'].indexOf(a.level) - ['Easy', 'Medium', 'Hard'].indexOf(b.level),
      )
    if (sort === 'Recent')
      return data.viewed.map((id) => a.find((p) => p.id === id)).filter((x): x is Problem => !!x)
    return a
  }, [q, platform, level, m, pattern, status, sort, data])
  const pages = Math.ceil(list.length / 20) || 1,
    page = Math.min(pages, Math.max(1, parseInt(params.get('page') || '1') || 1))
  const filter = (k: string, label: string, items: string[]) => (
    <select
      className={params.get(k) ? 'applied' : ''}
      aria-label={label}
      value={params.get(k) || ''}
      onChange={(e) => change(k, e.target.value)}
    >
      <option value="">{label}</option>
      {items.map((item, i) => (
        <option key={item} value={k === 'module' ? i + 1 : item}>
          {item}
        </option>
      ))}
    </select>
  )
  return (
    <Page
      title="Problem Library"
      sub={
        problems.length.toLocaleString('en-US') +
        ' problems across seven platforms. Your progress stays in this browser.'
      }
    >
      <div className="filters card row wrap" role="search" aria-label="Problem filters">
        <input
          placeholder="Search by title, ID or tag"
          aria-label="Find problems"
          value={q}
          onChange={(e) => change('q', e.target.value)}
        />
        {filter('platform', 'All platforms', platforms)}
        {filter('level', 'Difficulty', ['Easy', 'Medium', 'Hard'])}
        {filter(
          'module',
          'All topics',
          modules.map((m) => m.title),
        )}
        {filter('pattern', 'All patterns', tags)}
        {filter('status', 'Status', ['Unattempted', 'Attempted', 'Solved', 'Bookmarked', 'Revision'])}
        <button title="Clear filters" aria-label="Clear filters" onClick={() => set({})}>
          <RotateCcw />
        </button>
      </div>
      <div className="row space wrap">
        <strong role="status">
          {list.length} results
          {list.length > 20 && (
            <small>
              {' '}
              · Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, list.length)}
            </small>
          )}
        </strong>
        <div className="row wrap">
          {filter('sort', 'Recommended', ['Difficulty', 'Title', 'Recent'])}
          {!!list.length && (
            <button onClick={() => go('/problems/' + list[Math.floor(Math.random() * list.length)].id)}>
              <Shuffle />
              Random
            </button>
          )}
        </div>
      </div>
      <ProblemList items={list.slice(20 * (page - 1), 20 * page)} />
      <div className="row space">
        <button disabled={page === 1} onClick={() => change('page', String(page - 1))}>
          <ChevronLeft />
          Previous
        </button>
        {page} / {pages}
        <button disabled={page === pages} onClick={() => change('page', String(page + 1))}>
          Next
          <ChevronRight />
        </button>
      </div>
      <small>
        Difficulty is a suggested study band outside LeetCode and HackerRank. Codeforces ratings are
        listed separately. <Bookmark size={12} /> saves a problem.
      </small>
    </Page>
  )
}
