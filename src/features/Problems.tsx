import { Missing } from '../navigation'
import { teaching } from '../data/teaching'
import { useMemo, useState, useEffect } from 'react'
import { Link, useLocation, useNavigate, useSearchParams, useParams } from 'react-router-dom'
import {
  Check,
  ExternalLink,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  RotateCcw,
} from 'lucide-react'
import { Dialog, Page, Level, Notes, Save } from '../components/ui'
import { byId, problems, type Problem, queryProblems, facets, sites } from '../data/problems'
import { unit, find } from '../data/catalog'
import { useStore, visit, update, toggle, schedule } from '../store'
import { useCalendarDay } from '../calendar'
import { coaching as specific } from '../data/coaching'
export function ProblemList({ items, search = '' }: { items: Problem[]; search?: string }) {
  const data = useStore((s) => s.data)
  return (
    <div className="card problems">
      {items.map((p) => (
        <div key={p.id} className="prow">
          <Link to={'/problems/' + p.id + search}>
            <span>
              {data.solved.includes(p.id) && <Check />}
              {p.name}
            </span>
            <small>
              {p.platform} · {p.num}
              {p.rating ? ' · ' + p.rating : ''}
              {data.solved.includes(p.id)
                ? ' · Solved'
                : data.attempts.includes(p.id)
                  ? ' · Attempted'
                  : ''}
            </small>
          </Link>
          <small>{p.pattern}</small>
          <Level value={p.level} />
          <Save id={p.id} />
        </div>
      ))}
      {!items.length && (
        <p className="pad">
          No problems match this combination. Remove a filter or widen the rating range.
        </p>
      )}
    </div>
  )
}
function Detail({ p }: { p: Problem }) {
  const { search } = useLocation()
  const today = useCalendarDay()
  const { id } = p,
    data = useStore((s) => s.data),
    solved = data.solved.includes(id),
    attempt = data.attempts.includes(id),
    review = !!data.review[id],
    hard = data.hard.includes(id)
  useEffect(() => visit(id, 'viewed'), [id])
  const custom = specific[id],
    d = p.labs.length ? find(p.labs[0]) : undefined
  const related = !!custom
  const [open, Open] = useState(0)
  const hints = custom
    ? custom.slice(2)
    : [
        d ? d.concept : teaching[p.module - 1].question,
        d
          ? d.tip
          : teaching[p.module - 1].answer + ' Check whether these assumptions hold for this exercise.',
      ]
  return (
    <Page
      title={p.name}
      sub={p.platform + ' · ' + p.num + ' · ' + p.tags + (p.rating ? ' · rating ' + p.rating : '')}
    >
      <div className="row wrap">
        <Link className="btn" to={'/problems' + search}>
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
            {d ? (
              <>
                <small>Related learning concept, not a simulation of this exact problem.</small>
                <Link to={'/learn/' + d.id}>Study {d.title} →</Link>
                <Link to={'/lab/' + d.id}>Open {d.title} visualization →</Link>
              </>
            ) : (
              <Link to={'/learn?q=' + encodeURIComponent(unit(p.module).title)}>
                Explore {unit(p.module).title} →
              </Link>
            )}
            <small>{p.topics.map((n) => unit(n).title).join(' · ')}</small>
            {p.providerCategory !== p.tags && <small>Provider study group · {p.providerCategory}</small>}
            <small>
              DSA05 band · {p.level}
              {p.original ? ' · Official difficulty ' + p.original : ''} · Access unverified
            </small>
            <small>
              Metadata · {p.source} · {p.checked}
            </small>
          </div>
          <small>
            Record external practice manually.{' '}
            {review &&
              (data.review[id].due <= today
                ? 'Review due now.'
                : 'Review in ' + (data.review[id].due - today) + ' days.')}
          </small>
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
type Facet = keyof typeof facets
const labels: Record<Facet, string> = {
  platform: 'All platforms',
  module: 'All topics',
  level: 'Difficulty',
  status: 'Status',
  pattern: 'All patterns',
  tag: 'Subtopic',
  algorithm: 'Algorithm',
  access: 'Access',
}
const statuses: Record<string, string> = {
  Unsolved: 'Attempted, unsolved',
  Attempted: 'All attempted',
  Revision: 'Revision due',
  Scheduled: 'All scheduled',
  Hard: 'Difficult for me',
}
function title(k: string, v: string) {
  if (k === 'status') return Object.hasOwn(statuses, v) ? statuses[v] : v
  if (k === 'module') return unit(Number(v))?.title ?? v
  if (k === 'algorithm') return find(v)?.title ?? v
  if (k === 'min' || k === 'max') return (k === 'min' ? 'Min ' : 'Max ') + v
  if (k === 'q') return 'Search · ' + v
  return v
}
function Library() {
  const go = useNavigate()
  const [params, set] = useSearchParams(),
    [open, drawer] = useState(false)
  const data = useStore((s) => s.data)
  const query = params.toString(),
    search = query ? '?' + query : ''
  const today = useCalendarDay()
  const list = useMemo(() => queryProblems(data, params, today), [data, params, today])
  const pages = Math.ceil(list.length / 20) || 1,
    page = Math.min(pages, Math.max(1, parseInt(params.get('page') || '1') || 1))
  const selected = [...params].filter(
    ([k, v]) => v && ['q', 'min', 'max', ...Object.keys(facets)].includes(k),
  )
  function change(key: string, val: string, mode: 'select' | 'remove' | 'set' = 'set') {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (mode === 'remove') next.delete(key, val)
    else if (!val) next.delete(key)
    else if (mode === 'select') {
      if (!next.getAll(key).includes(val)) next.append(key, val)
    } else next.set(key, val)
    set(next, { replace: ['q', 'min', 'max'].includes(key) && params.has(key) && mode === 'set' })
  }
  const pills = selected.length > 0 && (
    <div className="row wrap tight choices">
      {selected.map(([key, val], i) => (
        <button
          key={i}
          aria-label={'Remove ' + title(key, val) + ' filter'}
          onClick={() => change(key, val, 'remove')}
        >
          {title(key, val)} <X />
        </button>
      ))}
    </div>
  )
  const choices = (
    <div className="facet-options">
      {(Object.keys(labels) as Facet[])
        .filter((k) => facets[k].length)
        .map((k) => {
          const chosen = params.getAll(k)
          return (
            <select
              key={k}
              className={chosen.length ? 'applied' : ''}
              aria-label={labels[k]}
              value=""
              onChange={(e) => change(k, e.target.value, 'select')}
            >
              <option disabled value="">
                {labels[k]}
                {chosen.length ? ' (' + chosen.length + ')' : ''}
              </option>
              {facets[k].map((v) => (
                <option key={v} value={v} disabled={chosen.includes(v)}>
                  {title(k, v)}
                </option>
              ))}
            </select>
          )
        })}
      <div className="rate">
        {['min', 'max'].map((k, i) => (
          <input
            key={k}
            aria-label={i ? 'Maximum rating' : 'Minimum rating'}
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={i ? 'Max rating' : 'Min rating'}
            value={params.get(k) || ''}
            onChange={(e) => change(k, e.target.value)}
          />
        ))}
      </div>
    </div>
  )
  const inverted =
    !!params.get('min') && !!params.get('max') && Number(params.get('min')) > Number(params.get('max'))
  const help = (
    <small>
      Choose several options in one filter to match any. Different filters must all match. Rating limits
      apply to rated tasks only.
    </small>
  )
  return (
    <Page
      title="Problem Library"
      sub={
        problems.length.toLocaleString('en-US') +
        ' problems across ' +
        sites.length +
        ' platforms. Track your practice in this browser.'
      }
    >
      <div className="card pad stack practice-tools" role="search" aria-label="Problem filters">
        <div className="searchrow">
          <input
            type="search"
            aria-label="Find problems"
            placeholder="Search by title, ID, topic or tag"
            value={params.get('q') || ''}
            onChange={(e) => change('q', e.target.value)}
          />
          <button className="mobile-facets" aria-haspopup="dialog" onClick={() => drawer(true)}>
            <SlidersHorizontal /> Filters{selected.length ? ' · ' + selected.length : ''}
          </button>
          <button
            className="reset-choices"
            aria-label="Clear filters"
            title="Clear filters"
            disabled={!query}
            onClick={() => set({})}
          >
            <RotateCcw />
            <span>Clear filters</span>
          </button>
        </div>
        {!open && (
          <div className="desktop-facets">
            {choices}
            {help}
          </div>
        )}
        {pills}
        {inverted && <span role="alert">The minimum rating is above the maximum.</span>}
      </div>
      {open && (
        <Dialog title="Practice filters" close={() => drawer(false)}>
          <div className="stack facet-sheet">
            {choices}
            {pills}
            {help}
            <div className="row space wrap">
              <button onClick={() => set({})}>Reset all</button>
              <button className="primary" onClick={() => drawer(false)}>
                Show {list.length} results
              </button>
            </div>
          </div>
        </Dialog>
      )}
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
          <select
            aria-label="Recommended"
            value={params.get('sort') || ''}
            onChange={(e) => change('sort', e.target.value)}
          >
            <option value="">Recommended</option>
            {['Difficulty', 'Title', 'Rating', 'Recent'].map((k) => (
              <option key={k} value={k}>
                {k === 'Recent' ? 'Recently viewed first' : k}
              </option>
            ))}
          </select>
          {!!list.length && (
            <button
              onClick={() =>
                go('/problems/' + list[Math.floor(Math.random() * list.length)].id + search)
              }
            >
              <Shuffle /> Random
            </button>
          )}
        </div>
      </div>
      <ProblemList search={search} items={list.slice((page - 1) * 20, page * 20)} />
      {pages > 1 && (
        <div className="row space wrap">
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
      )}
      <small>
        Difficulty shows the DSA05 study band. Original ratings are displayed separately. Check access on
        the official site.
      </small>
    </Page>
  )
}
