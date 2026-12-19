import { useState } from 'react'
import type { Frame } from '../algorithms/core'
import type { Algorithm } from '../data/catalog'
import { useStore, update } from '../store'
import { changes, metrics, prediction } from './session'

export function Inspector({
  frames,
  index,
  jump,
  d,
}: {
  frames: Frame[]
  index: number
  jump: (i: number) => void
  d: Algorithm
}) {
  const f = frames[index],
    delta = changes(f, frames[index - 1])
  return (
    <details className="card studio-history">
      <summary>
        Inspect operation · {f.event.kind} {f.line > 0 ? ' · line ' + f.line : ' · result'}
      </summary>
      <div className="stack">
        <p>{d.tip}</p>
        <div className="row wrap">
          <label>
            Recorded step{' '}
            <input
              aria-label="Recorded step"
              type="number"
              min="1"
              max={frames.length}
              key={index}
              defaultValue={index + 1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.checkValidity())
                  jump(e.currentTarget.valueAsNumber - 1)
              }}
              required
            />
          </label>
          <button
            className="mini"
            onClick={(e) => {
              const input = e.currentTarget.parentElement!.querySelector('input')!
              if (input.reportValidity()) jump(input.valueAsNumber - 1)
            }}
          >
            Go to step
          </button>
          <button className="mini" disabled={!index} onClick={() => jump(index - 1)}>
            Before this operation
          </button>
          <button className="mini" onClick={() => jump(frames.length - 1)}>
            Jump to result
          </button>
        </div>
        <div className="row wrap">
          {delta.length ? (
            delta.map((x) => <code key={x}>{x}</code>)
          ) : (
            <small>{index ? 'No value changes' : 'First recorded state'}</small>
          )}
        </div>
        <small>{metrics(f)} · counts through this step</small>
        <small>
          Replay follows the recorded trace. Applying new input starts a new run. Pseudocode follows the
          built-in simulation. Java, Python and C++ are reference examples. The playground runs
          JavaScript and a TypeScript subset.
        </small>
      </div>
    </details>
  )
}

export function Challenge({
  frames,
  index,
  advance,
}: {
  frames: Frame[]
  index: number
  advance: () => void
}) {
  const key = 'predict/' + frames[0].event.algorithm
  const stats = useStore((s) => s.data.quizzes[key])
  const [wins, total] = stats ?? [0, 0]
  const [q] = useState(() => prediction(frames, index, wins))
  const [answer, select] = useState('')
  const [hint, show] = useState(false)
  const [attempted, mark] = useState(false)
  if (!q) return null
  const correct = q.answer === answer
  function submit(option: string) {
    select(option)
    if (!attempted && q) {
      mark(true)
      const quizzes = useStore.getState().data.quizzes
      if (total < 1e7)
        update({ quizzes: { ...quizzes, [key]: [wins + Number(option === q.answer), total + 1] } })
    }
  }
  return (
    <div className="studio-question stack" role="group" aria-label="Prediction">
      <small>
        Predict · {wins >= 5 ? 'Challenge' : wins >= 2 ? 'Practice' : 'Guided'} · {wins}/{total} first
        tries correct
      </small>
      <strong>{q.prompt}</strong>
      <div className="row wrap">
        {q.options.map((option) => (
          <button
            disabled={!!answer}
            key={option}
            aria-pressed={answer === option}
            onClick={() => submit(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <div role="status">
        {correct
          ? 'Correct. ' + q.explanation
          : answer
            ? 'Try again, or reveal the next step.'
            : hint
              ? 'Hint · ' +
                (frames[index + 1].line
                  ? 'Look at line ' + frames[index + 1].line + ' of the pseudocode.'
                  : 'Check the stopping condition.')
              : ''}
      </div>
      <div className="row wrap">
        {!correct && (
          <button
            className="mini"
            onClick={() => {
              show(true)
              select('')
            }}
          >
            Hint
          </button>
        )}
        {answer && !correct && (
          <button className="mini" onClick={() => select('')}>
            Retry
          </button>
        )}
        <button className="mini" onClick={advance}>
          {correct ? 'Continue' : 'Skip and show step'}
        </button>
      </div>
    </div>
  )
}

export function Builder({ d, raw, set }: { d: Algorithm; raw: string; set: (s: string) => void }) {
  const parts = raw.split(':')
  const values = parts[0]
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
  const id = d.id
  const sort = d.module === 5,
    search = d.module === 6 || id === 'recBinary'
  const matrix = ['transpose', 'spiral', 'rotateMatrix'].includes(id)
  const hash = id === 'chainMap' || id === 'probeMap'
  const numeric =
    hash ||
    [2, 5, 6, 10, 13, 14, 15].includes(d.module) ||
    ['recBinary', 'stack', 'queue', 'sudoku', 'rat'].includes(id)
  if (!numeric) return null
  const pattern = /^-?\d{1,3}$/
  const board = id === 'sudoku' || id === 'rat'
  const presets: Record<string, string> = { Default: d.input }
  if (matrix)
    Object.assign(presets, {
      'Single row': '1 2 3:3',
      'Single column': '1 2 3:1',
      Rectangle: '1 2 3 4 5 6:3',
    })
  if (hash)
    Object.assign(presets, {
      Collisions: '3 7 11 7',
      'Negative keys': '-1 3 -5 3 11',
      Resize: '1 5 9 13',
    })
  if (sort)
    Object.assign(presets, {
      Sorted: '1 2 3 4 5 6',
      Reverse: '6 5 4 3 2 1',
      Duplicates: '3 2 3 1 2',
      Negatives: '-3 5 -8 0 4',
      Empty: '',
    })
  if (search)
    Object.assign(presets, {
      'Middle hit': '1 3 5 7 9:5',
      'Last hit': '1 3 5 7 9:9',
      Absent: '1 3 5 7 9:4',
      Duplicates: '1 3 3 3 7:3',
      Empty: ':0',
    })
  if (id === 'cycleList')
    Object.assign(presets, { 'Tail to head': '2 3 5 7:0', 'No cycle': '2 3 5 7:-1' })
  if (id === 'reverse') Object.assign(presets, { 'One node': '1', 'Equal nodes': '4 4 4' })
  if (id.startsWith('bst')) presets['Skewed'] = '1 2 3 4 5' + (id === 'bstAdd' ? '' : ':3')
  if (id === 'sudoku') presets['Blank'] = Array(16).fill(0).join(' ')
  function change(items: string[]) {
    set([items.join(' '), ...parts.slice(1)].join(':'))
  }
  return (
    <div className="stack">
      <div className="row wrap">
        {Object.entries(presets).map(([k, v]) => (
          <button className="mini" key={k} onClick={() => set(v)}>
            {k}
          </button>
        ))}
      </div>
      {values.length <= 16 && values.every((x) => pattern.test(x)) && (
        <>
          <small>
            {board
              ? 'Board'
              : d.module === 10
                ? 'Node values'
                : d.module === 14
                  ? 'Insertion order'
                  : d.module === 13
                    ? 'Level order'
                    : 'Values'}{' '}
            · edit a cell
          </small>
          <div
            className="studio-builder"
            style={
              matrix &&
              Number(parts[1]) >= 1 &&
              Number(parts[1]) <= 4 &&
              Number.isInteger(Number(parts[1]))
                ? { gridTemplateColumns: 'repeat(' + Number(parts[1]) + ',minmax(0,1fr))' }
                : board
                  ? { gridTemplateColumns: 'repeat(' + (id === 'rat' ? 3 : 4) + ',minmax(0,1fr))' }
                  : undefined
            }
          >
            {values.map((v, i) => (
              <input
                type="number"
                aria-label={'Cell ' + i}
                key={i + '-' + v}
                defaultValue={v}
                min={board ? 0 : -999}
                max={id === 'sudoku' ? 4 : id === 'rat' ? 1 : 999}
                onBlur={(e) => {
                  if (e.target.value !== '' && e.target.checkValidity())
                    change(values.map((x, j) => (j === i ? e.target.value : x)))
                  else e.target.value = v
                }}
              />
            ))}
          </div>
          {!board && (
            <div className="row wrap">
              <button
                className="mini"
                disabled={values.length >= 16}
                onClick={() => change([...values, '0'])}
              >
                Append value
              </button>
              <button
                className="mini"
                disabled={!values.length}
                onClick={() => change(values.slice(0, -1))}
              >
                Remove last
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
