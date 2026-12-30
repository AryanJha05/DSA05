import { reorder, resizeMatrix } from './inputTools'
import { matrices } from './Workspace'
import { useEffect, useRef, useState } from 'react'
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
  const step = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (step.current) step.current.value = String(index + 1)
  }, [frames, index])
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
              ref={step}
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
            onClick={() => {
              const input = step.current
              if (input?.reportValidity()) jump(input.valueAsNumber - 1)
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

export function Builder({
  d,
  raw,
  set,
  selected,
}: {
  d: Algorithm
  raw: string
  set: (s: string) => void
  selected?: number
}) {
  const id = d.id
  const parts = raw.split(':')
  const tokens = (text: string) =>
    text
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
  // The trace uses global node IDs, while the editor addresses each list separately.
  const [origin] = useState(() => {
    const n = tokens(parts[0]).length
    const right = id === 'listMerge' && selected !== undefined && selected >= n
    return {
      right,
      index: right ? selected - n : selected,
      inserted: (id === 'listAdd' || id === 'insert') && selected === n,
    }
  })
  const [right, setRight] = useState(origin.right)
  const [at, choose] = useState(origin.index ?? 0)
  const values = tokens(parts[right ? 1 : 0] ?? '')
  const sort = d.module === 5,
    search = d.module === 6 || id === 'recBinary'
  const matrix = matrices.includes(id),
    hash = id === 'chainMap' || id === 'probeMap'
  const board = id === 'sudoku' || id === 'rat'
  const pattern = /^(?:-?\d{1,4}|_)$/
  if (id === 'word') return <Letters raw={raw} set={set} selected={selected} />
  if (['balance', 'palindrome', 'perms', 'subseq', 'trie', 'trieFind', 'lcs', 'edit'].includes(id))
    return (
      <div className="row wrap">
        <button className="mini" onClick={() => set(d.input)}>
          Default
        </button>
        {d.module === 19 && (
          <button className="mini" onClick={() => set(parts.slice().reverse().join(':'))}>
            Swap sequences
          </button>
        )}
      </div>
    )
  const fixed = [
    'bits',
    'gcd',
    'queens',
    'factorial',
    'fib',
    'stairs',
    'fibDP',
    'paths',
    'maze',
  ].includes(id)
  const index = Math.min(at, Math.max(0, values.length - 1))
  const width = Number(parts[1])
  const grid =
    matrix &&
    Number.isInteger(width) &&
    width >= 1 &&
    width <= 4 &&
    values.length > 0 &&
    values.length <= width * 4 &&
    values.length % width === 0
  const canResize = !(matrix || board || fixed || ['interval', 'knapsack'].includes(id))
  const mayMove = canResize && !['binary', 'recBinary', 'pair', 'listMerge'].includes(id)
  const label =
    (
      {
        stack: 'Push',
        queue: 'Enqueue',
        circular: 'Enqueue',
        maxWindow: 'Push back',
        heapAdd: 'Insert key',
        listAdd: 'Append node',
      } as Record<string, string>
    )[id] || 'Append value'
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
  if (id === 'linear') Object.assign(presets, { Sorted: '1 2 3 4 5:3', Reverse: '5 4 3 2 1:3' })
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
    if (right) set(parts[0] + ':' + items.join(' '))
    else set([items.join(' '), ...parts.slice(1)].join(':'))
  }
  return (
    <div className="stack">
      <div className="row wrap">
        {Object.entries(presets).map(([k, v]) => (
          <button
            className="mini"
            key={k}
            onClick={() => {
              choose(0)
              set(v)
            }}
          >
            {k}
          </button>
        ))}
      </div>
      {id === 'listMerge' && (
        <div className="row wrap" role="group" aria-label="List to edit">
          {['Left list', 'Right list'].map((label, i) => (
            <button
              className="mini"
              key={label}
              aria-pressed={right === !!i}
              onClick={() => {
                setRight(!!i)
                choose(0)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {(id === 'listAdd' || id === 'insert') && (
        <label>
          Inserted value
          <input
            type="number"
            min="-999"
            max="999"
            data-autofocus={origin.inserted || undefined}
            value={tokens(parts[1] ?? '')[1]?.replace('_', '') ?? ''}
            onChange={(e) =>
              set(parts[0] + ':' + (tokens(parts[1] ?? '')[0] ?? '0') + ' ' + (e.target.value || '_'))
            }
          />
        </label>
      )}
      {values.length <= 16 && values.every((x) => pattern.test(x)) && (
        <>
          {grid && (
            <div className="row wrap">
              {['Rows', 'Columns'].map((name, i) => (
                <label key={name}>
                  {name}{' '}
                  <select
                    value={i ? width : values.length / width}
                    onChange={(e) => {
                      const cols = i ? +e.target.value : width
                      set(
                        resizeMatrix(
                          values,
                          width,
                          i ? values.length / width : +e.target.value,
                          cols,
                        ).join(' ') +
                          ':' +
                          cols,
                      )
                      choose(0)
                    }}
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          <small>
            {board
              ? 'Board'
              : d.module === 14
                ? 'Insertion order'
                : d.module === 13
                  ? 'Level order'
                  : fixed
                    ? 'Parameters'
                    : 'Starting values'}
            {values.length > 0 && !fixed && ' · index ' + index}
          </small>
          <div
            className="studio-builder"
            style={
              grid || board
                ? {
                    gridTemplateColumns:
                      'repeat(' +
                      (board ? (id === 'rat' ? Math.sqrt(values.length) : 4) : width) +
                      ',minmax(0,1fr))',
                  }
                : undefined
            }
          >
            {values.map((v, i) => (
              <input
                key={i}
                type="number"
                aria-label={'Cell ' + i}
                data-autofocus={(!origin.inserted && origin.index === i) || undefined}
                data-picked={index === i}
                value={v === '_' ? '' : v}
                min={board ? 0 : -999}
                max={id === 'sudoku' ? 4 : id === 'rat' ? 1 : 999}
                onFocus={(e) => {
                  choose(i)
                  e.currentTarget.select()
                }}
                onChange={(e) => change(values.map((x, j) => (i === j ? e.target.value || '_' : x)))}
              />
            ))}
          </div>
          {values.includes('_') && <small>Enter a number in each blank cell.</small>}
          {canResize && (
            <div className="row wrap">
              {mayMove &&
                [-1, 1].map((dir) => (
                  <button
                    className="mini"
                    key={dir}
                    disabled={index + dir < 0 || index + dir >= values.length}
                    onClick={() => {
                      change(reorder(values, index, index + dir))
                      choose(index + dir)
                    }}
                  >
                    Move {dir < 0 ? 'left' : 'right'}
                  </button>
                ))}
              <button
                className="mini"
                disabled={values.length >= 16}
                onClick={() => {
                  const next = values.length
                  choose(next)
                  change([...values, mayMove ? '0' : (values.at(-1) ?? '0')])
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLInputElement>('dialog .studio-builder input:last-child')
                      ?.focus(),
                  )
                }}
              >
                {label}
              </button>
              <button
                className="mini"
                disabled={!values.length}
                onClick={() => {
                  change(values.filter((_, j) => j !== index))
                  choose(Math.max(0, index - 1))
                }}
              >
                Remove selected
              </button>
              {values.length > 0 && (search || id === 'bstFind' || id === 'bstDel') && (
                <button className="mini" onClick={() => set(parts[0] + ':' + values[index])}>
                  {id === 'bstDel' ? 'Delete key' : 'Use as target'} {values[index]}
                </button>
              )}
              {values.length > 0 &&
                ['delete', 'listDel', 'listAdd', 'insert', 'cycleList'].includes(id) && (
                  <button
                    className="mini"
                    onClick={() =>
                      set(
                        parts[0] +
                          ':' +
                          index +
                          (['listAdd', 'insert'].includes(id)
                            ? ' ' + (tokens(parts[1] ?? '')[1] ?? '0')
                            : ''),
                      )
                    }
                  >
                    Use index {index}
                  </button>
                )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Letters({ raw, set, selected }: { raw: string; set: (s: string) => void; selected?: number }) {
  const [board, target] = raw.split(':')
  const rows = board.trim().split(/\s+/)
  const width = rows[0].length
  if (!width || width > 4 || rows.length > 4 || rows.some((row) => row.length !== width)) return null
  return (
    <div
      className="studio-builder"
      style={{ gridTemplateColumns: 'repeat(' + width + ',minmax(0,1fr))' }}
    >
      {[...rows.join('')].map((v, i) => (
        <input
          key={i}
          maxLength={1}
          data-autofocus={selected === i || undefined}
          aria-label={'Letter ' + i}
          value={v === '_' ? '' : v}
          onFocus={(e) => e.target.select()}
          onChange={(e) =>
            set(
              rows
                .map((row, r) =>
                  [...row].map((ch, c) => (r * width + c === i ? e.target.value || '_' : ch)).join(''),
                )
                .join(' ') +
                ':' +
                (target ?? ''),
            )
          }
        />
      ))}
    </div>
  )
}
