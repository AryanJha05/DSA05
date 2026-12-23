import { PracticeStatsSkeleton } from '../components/RouteSkeleton'
import { useEffect, useMemo, useRef, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Layers3,
  Network,
  Route,
  Target,
  TimerReset,
} from 'lucide-react'
import { catalog, inUnit, modules, unit, find } from '../data/catalog'
import { exerciseById, exerciseUrl } from '../data/exercises'
import { paths, ordered } from '../data/paths'
import { useStore, type RecordData } from '../store'
import { calendarDate, epoch, useCalendarDay } from '../calendar'
const PracticeStats = lazy(() => import('./PracticeStats'))
export function metrics(d: RecordData, today = epoch()) {
  const done = new Set(d.done),
    solved = new Set(d.solved),
    completed = catalog.filter((x) => done.has(x.id)).length
  const left = [...new Set(d.attempts)].filter((id) => !solved.has(id))
  const events = Array.from({ length: 84 }, (_, i) => d.activity[calendarDate(today - i)] || 0)
  const sum = (n: number) => events.slice(0, n).reduce((a, b) => a + b, 0)
  let streak = 0
  while (d.activity[calendarDate(today - streak)]) streak++
  const answers = Object.entries(d.quizzes)
    .filter(([id]) => id.startsWith('predict/'))
    .map(([, value]) => value)
  const total = answers.reduce((n, a) => n + a[1], 0),
    wins = answers.reduce((n, a) => n + a[0], 0)
  const due = Object.entries(d.review)
    .filter(([, v]) => v.due <= today)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id)
  const path = paths[d.studyPath ?? 0] ?? paths[0]
  const next =
    path[1].flatMap(inUnit).find((x) => !done.has(x.id)) ?? ordered.find((x) => !done.has(x.id))
  const prereq =
    next &&
    unit(next.module)
      .needs.flatMap(inUnit)
      .find((x) => !done.has(x.id))
  return {
    completed,
    left,
    events,
    week: sum(7),
    month: sum(30),
    streak,
    solved: solved.size,
    due,
    next: prereq ?? next,
    path,
    total,
    wins,
    percent: Math.round((completed * 100) / catalog.length),
  }
}
export default function Dashboard() {
  const data = useStore((s) => s.data),
    name = useStore((s) => s.current.profiles.find((p) => p.id === s.current.active)!.name)
  const today = useCalendarDay()
  const m = useMemo(() => metrics(data, today), [data, today])
  const exercise = exerciseById(data.lastLab || ''),
    lab = exercise || find(data.lastLab || '')
  const last = find(data.lastLesson || (!data.lastLab ? data.recent[0] : ''))
  const current = last || m.next || ordered[0]
  const fresh = !(
    data.recent.length +
    data.viewed.length +
    m.completed +
    m.left.length +
    m.solved +
    m.total +
    data.saved.length +
    m.month +
    m.due.length
  )
  const region = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = region.current
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop = false,
      ctx: gsap.Context | undefined
    const start = performance.now()
    void import('gsap')
      .then(({ gsap }) => {
        if (stop || performance.now() - start > 350) return
        ctx = gsap.context(() => {
          gsap.from('.dash-meter i', {
            scaleX: 0,
            transformOrigin: 'left',
            duration: 0.36,
            ease: 'power2.out',
            stagger: 0.035,
          })
        }, root)
      })
      .catch(() => {})
    return () => {
      stop = true
      ctx?.revert()
    }
  }, [])
  const recent = data.recent
    .map(find)
    .filter(Boolean)
    .filter((x) => x.id !== current.id && x.id !== lab?.id)
    .slice(0, 3)
  const track = m.path[1].flatMap(inUnit)
  const progress = track.filter((x) => data.done.includes(x.id)).length
  return (
    <div className="dash stack page" ref={region}>
      <div className="row wrap space">
        <div>
          <h1>Dashboard</h1>
          <p>
            {fresh ? 'Welcome' : 'Welcome back'}
            {name === 'Guest' ? '' : ', ' + name}.{' '}
            {fresh ? 'Start with one lesson or choose a study path.' : 'Your progress on this browser.'}
          </p>
        </div>
        <Link className="btn" to="/roadmap">
          <Route /> {data.studyPath == null ? 'Choose a path' : 'Change path'}
        </Link>
      </div>
      <div className="dash-top">
        <section className="card pad stack resume">
          <div className="row wrap space">
            <small>
              {last ? 'CONTINUE LEARNING' : 'FIRST STEP'} · {unit(current.module).title}
            </small>
            <BookOpen />
          </div>
          <h2>{current.title}</h2>
          <p>{current.concept}</p>
          <div className="row wrap">
            <Link className="btn primary" to={'/learn/' + current.id}>
              {last ? 'Continue lesson' : 'Start lesson'} <ArrowRight />
            </Link>
            {lab ? (
              <Link className="btn" to={exercise ? exerciseUrl(exercise) : '/lab/' + lab.id}>
                Resume visualizer · {lab.title}
              </Link>
            ) : (
              <Link className="btn" to={'/lab/' + current.id}>
                Visualize <Network />
              </Link>
            )}
          </div>
        </section>
        <section className="card pad stack daily">
          <div className="row space">
            <h2>{fresh ? 'Your study plan' : 'Daily goal'}</h2>
            <Target />
          </div>
          <div>
            <strong>{fresh ? m.path[0] : m.events[0] + ' / ' + data.daily + ' actions'}</strong>
            <div className="dash-meter">
              <i
                style={{
                  width:
                    Math.min(100, 100 * (fresh ? progress / track.length : m.events[0] / data.daily)) +
                    '%',
                }}
              />
            </div>
            <p>
              {fresh
                ? track.length + ' lessons · ' + data.daily + ' actions a day'
                : m.week + ' / ' + data.weekly + ' actions this week (last 7 days)'}
            </p>
          </div>
          <div className="row space wrap">
            <Link to={'/roadmap?path=' + (data.studyPath ?? 0)}>View path →</Link>
            <Link to="/settings">Adjust goals</Link>
          </div>
        </section>
      </div>
      {fresh ? (
        <section className="stack">
          <h2>Explore the workspace</h2>
          <div className="dash-links">
            {(
              [
                [Layers3, 'Learn DSA', 'Browse ' + modules.length + ' modules', '/learn'],
                [Network, 'Explore visualizers', 'Step through algorithms', '/visualizers'],
                [Check, 'Practice problems', 'Track external practice', '/problems'],
              ] as const
            ).map(([Icon, title, hint, to]) => (
              <Link className="card pad stack" key={to} to={to}>
                <div className="row space">
                  <Icon />
                  <ArrowUpRight />
                </div>
                <strong>{title}</strong>
                <p>{hint}</p>
              </Link>
            ))}
          </div>
          <p>
            Complete a lesson, record a solve or finish a review to start your activity history. Progress
            stays in your local profile.
          </p>
        </section>
      ) : (
        <>
          <section className="card dash-kpi" aria-label="Study totals">
            {[
              ['Lessons completed', m.completed + ' / ' + catalog.length, m.percent + '% of course'],
              ['Problems solved', m.solved, m.left.length + ' attempted, unsolved'],
              [
                'Current streak',
                m.streak + ' days',
                m.events.slice(0, 7).filter(Boolean).length + ' active days this week',
              ],
              ['Due for revision', m.due.length, new Set(data.saved).size + ' bookmarks'],
            ].map(([k, v, h]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
                <small>{h}</small>
              </div>
            ))}
          </section>
          <div className="dash-top">
            <section className="card pad stack">
              <div className="row space wrap">
                <h2>Study activity</h2>
                <small>Last 12 weeks</small>
              </div>
              <div
                className="heat"
                role="img"
                aria-label={m.events.filter(Boolean).length + ' active days of 84'}
              >
                {[...m.events].reverse().map((n, i) => (
                  <span
                    key={i}
                    title={calendarDate(today - (83 - i)) + ' · ' + n + ' actions'}
                    style={n ? { background: 'var(--good)', opacity: Math.min(1, 0.34 + 0.17 * n) } : {}}
                  />
                ))}
              </div>
              <small>
                {m.week} actions in 7 days · {m.month} in 30 days ·{' '}
                {m.events.slice(0, 30).filter(Boolean).length} active days
              </small>
              {m.total >= 3 && (
                <p>
                  Prediction accuracy {Math.round((m.wins * 100) / m.total)}% · {m.wins} of {m.total}{' '}
                  first answers
                </p>
              )}
            </section>
            <section className="card pad stack">
              <div className="row space">
                <h2>Study queue</h2>
                <TimerReset />
              </div>
              {m.next && m.next.id !== current.id && (
                <Link to={'/learn/' + m.next.id}>Up next · {m.next.title} →</Link>
              )}
              <Link to={'/problems?module=' + current.module}>
                Practice · {unit(current.module).title}
              </Link>
              <Link to="/revision">
                {m.due.length ? 'Review ' + m.due.length + ' due' : 'Open revision tools'}
              </Link>
              <Link to="/bookmarks">Saved resources · {data.saved.length}</Link>
              {data.studyPath !== undefined && (
                <small>
                  {m.path[0]} · {progress}/{track.length}
                </small>
              )}
            </section>
          </div>
          <div className="grid2">
            <section className="card pad stack">
              <h2>Topic progress</h2>
              {[...modules]
                .sort((a, b) => Number(b.id === current.module) - Number(a.id === current.module))
                .map((mod, i) => {
                  const items = inUnit(mod.id),
                    n = items.filter((x) => data.done.includes(x.id)).length
                  return (
                    (i < 3 || n > 0) && (
                      <div key={mod.id}>
                        <div className="row space">
                          <span>{mod.title}</span>
                          <small>
                            {n}/{items.length}
                          </small>
                        </div>
                        <progress aria-label={mod.title} max={items.length} value={n} />
                      </div>
                    )
                  )
                })}
              <Link to="/learn">All modules →</Link>
            </section>
            <section className="card pad stack">
              <h2>Practice</h2>
              <small>Manually recorded external results</small>
              {data.viewed.length || m.solved || m.left.length ? (
                <Suspense fallback={<PracticeStatsSkeleton />}>
                  <PracticeStats />
                </Suspense>
              ) : (
                <Link to="/problems">Choose your first problem →</Link>
              )}
            </section>
          </div>
          {!!recent.length && (
            <section className="stack">
              <h2>Recently studied</h2>
              <div className="dash-links">
                {recent.map((x) => (
                  <Link className="card pad" key={x.id} to={'/learn/' + x.id}>
                    {x.title} →
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
