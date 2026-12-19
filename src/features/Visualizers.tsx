import { Link, useSearchParams } from 'react-router-dom'
import { ChartNoAxesColumn, ChevronRight } from 'lucide-react'
import { Page, Level } from '../components/ui'
import { catalog, modules, inUnit, type Algorithm } from '../data/catalog'
import { exercises, exerciseUrl, type Exercise } from '../data/exercises'
import { matches } from '../data/paths'
const isExercise = (d: Algorithm): d is Exercise => 'parent' in d
export default function Visualizers() {
  const [params, set] = useSearchParams()
  const q = params.get('q') || '',
    group = Number(params.get('module')) || 0
  const groups = modules
    .filter((m) => !group || m.id === group)
    .map((m) => ({
      m,
      items: [...inUnit(m.id), ...exercises.filter((d) => d.module === m.id)].filter((d) =>
        matches(q, d.title + ' ' + m.title + ' ' + d.id),
      ),
    }))
    .filter(({ items }) => items.length)
  function choose(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    set(next, { replace: key === 'q' })
  }
  return (
    <Page
      title="Algorithm Visualizers"
      sub={
        'Explore ' +
        catalog.length +
        ' working labs and ' +
        exercises.length +
        ' extra exercises. Change an input, follow the highlighted code or step backward to inspect a decision.'
      }
    >
      <div className="filters card row wrap" role="search" aria-label="Filter visualizers">
        <input
          aria-label="Find a visualizer"
          value={q}
          placeholder="Search names, topics or IDs"
          onChange={(e) => choose('q', e.target.value)}
        />
        <select
          aria-label="Visualizer category"
          value={group || ''}
          onChange={(e) => choose('module', e.target.value)}
        >
          <option value="">All categories</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
        <button onClick={() => set({})}>Reset filters</button>
      </div>
      <small role="status">{groups.reduce((n, g) => n + g.items.length, 0)} visualizers</small>
      {!groups.length && <p>No matching labs. Try “merge” or choose another category.</p>}
      {groups.map(({ m, items }) => (
        <section key={m.id} className="card">
          <div className="cardhead">
            <h2 className="paneltitle">
              <ChartNoAxesColumn />
              {m.title}
            </h2>
            <small>{items.length}</small>
          </div>
          {items.map((d) => (
            <Link
              className="lab-link"
              key={d.id}
              data-exercise={isExercise(d) ? d.id : undefined}
              to={isExercise(d) ? exerciseUrl(d) : '/lab/' + d.id}
            >
              <strong>{d.title}</strong>
              <code>{d.time}</code>
              <Level value={d.level} />
              <ChevronRight />
            </Link>
          ))}
        </section>
      ))}
    </Page>
  )
}
