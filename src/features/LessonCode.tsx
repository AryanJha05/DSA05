import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Language } from '../components/ui'
import { useStore } from '../store'
import { type Algorithm } from '../data/catalog'
import { programs, source } from '../data/programs'
export default function LessonCode({ d }: { d: Algorithm }) {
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
