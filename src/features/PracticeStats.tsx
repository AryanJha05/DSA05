import { Link } from 'react-router-dom'
import { problems } from '../data/problems'
import { useStore } from '../store'
export default function PracticeStats() {
  const data = useStore((s) => s.data)
  const ids = new Set(data.solved),
    solved = problems.filter((p) => ids.has(p.id))
  const last = problems.find((p) => p.id === data.viewed[0])
  return (
    <>
      {!!solved.length && (
        <>
          <div className="row wrap">
            {['Easy', 'Medium', 'Hard'].map((l) => (
              <span key={l} className={'level ' + l}>
                {l} · {solved.filter((x) => x.level === l).length}
              </span>
            ))}
          </div>
          {[...new Set(solved.map((p) => p.platform))].map((site) => {
            const n = solved.filter((p) => p.platform === site).length
            return (
              <div key={site}>
                <div className="row space">
                  <span>{site}</span>
                  <small>{n} solved</small>
                </div>
                <progress aria-label={site} max={solved.length} value={n} />
              </div>
            )
          })}
        </>
      )}
      {last && <Link to={'/problems/' + last.id}>Last opened · {last.name}</Link>}
      <Link to="/problems?status=Unsolved">Resume unsolved attempts →</Link>
      {data.hard.length > 0 && <Link to="/problems?status=Hard">Difficult for me →</Link>}
    </>
  )
}
