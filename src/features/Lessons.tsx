import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Language } from '../components/ui'
import { update, useStore } from '../store'
import { type Algorithm } from '../data/catalog'
import { programs, source } from '../data/programs'
export function LessonCode({ d }: { d: Algorithm }) {
  const lang = useStore((x) => x.data.language),
    p = programs[d.id],
    code = source(d, lang)
  const [copied, Copy] = useState(false)
  return (
    <div className="card pad stack">
      <div className="row space wrap">
        <h2>{p ? d.title + ' implementation' : 'Pseudocode outline'}</h2>
        <div className="row wrap">
          <Language />
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(code)
              Copy(true)
              setTimeout(() => Copy(false), 1500)
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
          <Link className="btn primary" to={'/playground/' + d.id}>
            Open editor
          </Link>
        </div>
      </div>
      {p?.note && <p>{p.note}</p>}
      <pre>{code}</pre>
      {p ? (
        <p>
          Sample input <code>{p.input}</code> · Expected <code>{p.expected}</code>
          {d.id === 'pair' && ' (left index)'}
        </p>
      ) : (
        <p>
          Use this outline to write your own solution in the playground. A reference implementation is
          not yet included.
        </p>
      )}
    </div>
  )
}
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
