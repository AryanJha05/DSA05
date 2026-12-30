import { useEffect, useRef, type ReactNode } from 'react'
import { Bookmark, X } from 'lucide-react'
import { languages, useStore, update, toggle, type RecordData } from '../store'
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    const previous = document.activeElement
    el.showModal()
    el.querySelector<HTMLInputElement>('input[data-autofocus]')?.focus()
    return () => {
      el.close()
      if ((previous instanceof HTMLElement || previous instanceof SVGElement) && previous.isConnected)
        previous.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog">
        <div className="row space">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Save({ id }: { id: string }) {
  const a = useStore((x) => x.data.saved)
  const on = a.includes(id)
  return (
    <button
      aria-label={on ? 'Remove bookmark' : 'Bookmark'}
      title={on ? 'Remove bookmark' : 'Bookmark'}
      aria-pressed={on}
      onClick={() => update({ saved: toggle(a, id) })}
    >
      <Bookmark fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Notes({ id }: { id: string }) {
  const notes = useStore((x) => x.data.notes)
  return (
    <label className="stack">
      Personal notes and mistakes
      <textarea
        maxLength={6000}
        rows={6}
        value={notes[id] || ''}
        placeholder="What went wrong? Which invariant helped?"
        onChange={(e) => update({ notes: { ...notes, [id]: e.target.value } })}
      />
      <small>Local to this profile</small>
    </label>
  )
}
export function Language() {
  const v = useStore((s) => s.data.language)
  return (
    <select
      aria-label="Programming language"
      value={v}
      onChange={(e) => update({ language: e.target.value as RecordData['language'] })}
    >
      {languages.map((l) => (
        <option key={l}>{l}</option>
      ))}
    </select>
  )
}
export function Level({ value }: { value: string }) {
  return <span className={'level ' + value}>{value}</span>
}
export function Page({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <section className="stack page">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </section>
  )
}
