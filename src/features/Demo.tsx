import {
  ArrowRight,
  ChartNoAxesColumn,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  StepBack,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

// A small insertion sort for the public preview. Each slide corresponds to
// the actual prefix or adjacent exchange. The full lab loads on navigation.
function snapshots() {
  const a = [21, 43, 68, 36, 82, 53, 29, 61, 47]
  const steps: { a: number[]; end: number; focus: number; text: string }[] = []
  function record(end: number, focus: number, text: string) {
    steps.push({ a: [...a], end, focus, text })
  }
  for (let i = 3; i < a.length; i++) {
    let j = i
    record(i, j, 'Insert ' + a[j] + ' into the sorted prefix.')
    while (j > 0 && a[j - 1] > a[j]) {
      const message = 'Move ' + a[j] + ' before ' + a[j - 1] + '.'
      ;[a[j - 1], a[j]] = [a[j], a[j - 1]]
      j--
      record(i + 1, j, message)
    }
  }
  record(a.length, -1, 'Sorted in ascending order.')
  return steps
}
const steps = snapshots()
const values = [...steps[0].a].sort((a, b) => a - b)
export function Demo() {
  const [at, setAt] = useState(0),
    [playing, setPlaying] = useState(false)
  const last = steps.length - 1,
    frame = steps[at]
  useEffect(() => {
    if (!playing || at === last) return
    const timer = setTimeout(() => {
      setAt(at + 1)
      if (at + 1 === last) setPlaying(false)
    }, 900)
    return () => clearTimeout(timer)
  }, [at, playing, last])
  function step(i: number) {
    setPlaying(false)
    setAt(i)
  }
  return (
    <section className="sample" aria-label="Insertion sort preview">
      <div className="sample-top">
        <ChartNoAxesColumn />
        <h2>Insertion Sort</h2>
        <Link to="/lab/insertion">
          Open lab <ArrowRight />
        </Link>
      </div>
      <div className="sample-grid">
        <div className="sample-bars" aria-label="Array values" role="list">
          {values.map((value) => {
            const i = frame.a.indexOf(value)
            return (
              <div
                key={value}
                role="listitem"
                aria-label={'Position ' + i + ', value ' + value}
                className={i === frame.focus ? 'working' : i < frame.end ? 'placed' : ''}
                style={{
                  transform: 'translateX(' + i * 100 + '%)',
                  width: 100 / values.length + '%',
                  height: value * 0.93 + '%',
                }}
              >
                <b>{value}</b>
                <span />
                <small>{i}</small>
              </div>
            )
          })}
        </div>
      </div>
      <div className="sample-note">
        <span aria-hidden="true">›</span>
        <span role="status">{frame.text}</span>
      </div>
      <div className="sample-tools">
        <button
          className="plain"
          title="Restart preview"
          aria-label="Restart preview"
          onClick={() => step(0)}
        >
          <RotateCcw />
        </button>
        <button
          className="plain"
          aria-label="Previous preview step"
          disabled={!at}
          onClick={() => step(at - 1)}
        >
          <StepBack />
        </button>
        <button
          className="primary"
          aria-label={playing ? 'Pause preview' : 'Play preview'}
          onClick={() => {
            if (at === last) setAt(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause /> : <Play fill="currentColor" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          className="plain"
          aria-label="Next preview step"
          disabled={at === last}
          onClick={() => step(at + 1)}
        >
          <StepForward />
        </button>
        <small>
          Step {at + 1} / {steps.length}
        </small>
      </div>
    </section>
  )
}
