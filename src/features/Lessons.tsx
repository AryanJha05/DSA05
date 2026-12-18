import { useState } from 'react'
import { useStore, update } from '../store'
import type { Algorithm } from '../data/catalog'

export function Assessment({ d }: { d: Algorithm }) {
  const data = useStore((x) => x.data),
    [answer, A] = useState('')
  const options = Array.from(new Set([d.time, 'O(n)', 'O(n²)', 'O(log n)'])).sort()
  return (
    <div className="card pad stack">
      <h3>Quick check</h3>
      <p>Which time bound does this {d.title} implementation use?</p>
      <div className="row wrap">
        {options.map((t) => (
          <button
            key={t}
            disabled={!!answer}
            onClick={() => {
              const [wins, total] = data.quizzes[d.id] || [0, 0]
              A(t)
              update(
                { quizzes: { ...data.quizzes, [d.id]: [wins + Number(t === d.time), total + 1] } },
                true,
              )
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {answer && (
        <>
          <p role="status">
            {answer === d.time ? 'Correct.' : 'Review this one.'} Time {d.time} · Space {d.space}.{' '}
            {d.tip}
          </p>
          <button onClick={() => A('')}>Try again</button>
        </>
      )}
    </div>
  )
}
