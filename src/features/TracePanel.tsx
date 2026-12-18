import { useEffect, useState } from 'react'
import type { Result } from '../runner/schema'
import { StepBack, StepForward, Pause, Play } from 'lucide-react'
export default function TracePanel({
  result,
  highlight,
}: {
  result: Result
  highlight: (line: number) => void
}) {
  const [at, set] = useState(0),
    [playing, play] = useState(false),
    [speed, pace] = useState(1)
  const max = result.events.length - 1,
    frame = result.events[at]
  useEffect(() => {
    if (frame) highlight(frame.line)
    return () => highlight(0)
  }, [frame, highlight])
  useEffect(() => {
    if (!playing) return
    if (at === max) {
      play(false)
      return
    }
    const timer = setTimeout(() => set(at + 1), 600 / speed)
    return () => clearTimeout(timer)
  }, [at, playing, max, speed])
  const seek = (n: number) => {
    play(false)
    set(n)
  }
  return (
    <section className="card pad stack tracebox">
      <div className="row wrap space">
        <h2>Execution trace</h2>
        <small>Recorded from this run · v1</small>
      </div>
      {result.log.length > 0 && (
        <>
          <h3>Console</h3>
          <pre>{result.log.join('\n')}</pre>
        </>
      )}
      {result.truncated && <p>Recording limit reached. The result is shown separately.</p>}
      {frame && (
        <>
          <div className="row wrap">
            <code>Line {frame.line}</code>
            <strong>{frame.operation}</strong>
            <small>
              Event {at + 1} / {max + 1}
            </small>
          </div>
          {!!frame.snapshot.length && (
            <div className="cells">
              {frame.snapshot.map((x, i) => (
                <div key={i} className={frame.indices.includes(i) ? 'hot' : ''}>
                  <b>{String(x)}</b>
                  <small>
                    {frame.indices.includes(i) ? '▴ ' : ''}
                    {i}
                  </small>
                </div>
              ))}
            </div>
          )}
          {!!frame.variables.length && (
            <div className="row wrap">
              {frame.variables.map(([k, v], i) => (
                <code key={i}>
                  {k} = {String(v)}
                </code>
              ))}
            </div>
          )}
          <input
            type="range"
            aria-label="Trace timeline"
            value={at}
            max={max}
            min={0}
            onChange={(e) => seek(+e.target.value)}
          />
          <div className="row wrap">
            <button aria-label="Previous event" disabled={!at} onClick={() => seek(at - 1)}>
              <StepBack />
            </button>
            <button
              disabled={!max}
              onClick={() => {
                if (at === max) set(0)
                play(!playing)
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? 'Pause trace' : 'Play trace'}
            </button>
            <button aria-label="Next event" disabled={at === max} onClick={() => seek(at + 1)}>
              <StepForward />
            </button>
            <select aria-label="Trace speed" value={speed} onChange={(e) => pace(+e.target.value)}>
              {[0.5, 1, 2, 4].map((x) => (
                <option key={x} value={x}>
                  {x}×
                </option>
              ))}
            </select>
          </div>
        </>
      )}
    </section>
  )
}
