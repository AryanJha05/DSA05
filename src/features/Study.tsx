import { teaching } from '../data/teaching'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, ChevronRight, Play, BookOpen, ArrowRight, Download, Upload } from 'lucide-react'
import { catalog, inUnit, modules, unit, find, type Algorithm } from '../data/catalog'
import { paths, matches } from '../data/paths'
import { patterns } from '../data/patterns'
import { Page, Save, Level, Language } from '../components/ui'
import { day, blank, parseRecord, download, useStore, update } from '../store'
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
  const { done, studyPath } = useStore((s) => s.data)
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
        {road && (
          <button
            aria-pressed={studyPath === paths.findIndex((x) => x[0] === title)}
            onClick={() => {
              const id = paths.findIndex((x) => x[0] === title)
              update({ studyPath: studyPath === id ? undefined : id })
            }}
          >
            {studyPath === paths.findIndex((x) => x[0] === title) ? 'Path saved' : 'Save this path'}
          </button>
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
          <Link to="/">Return to website</Link>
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
export default function Study({ section }: { section: string }) {
  switch (section) {
    case 'roadmap':
    case 'learn':
      return <Road road={section === 'roadmap'} />
    case 'patterns':
      return <Guide />
    default:
      return <Settings />
  }
}
