import { useStore } from '../store'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { studyView } from '../components/loading-view'
import {
  Sparkles,
  History as HistoryIcon,
  Plus,
  Maximize2,
  Minimize2,
  X,
  Send,
  Square,
  Paperclip,
  ChevronDown,
  ArrowDown,
  Pencil,
  Trash2,
  RefreshCcw,
  Code2,
  BookOpen,
} from 'lucide-react'
import { readAIContext, type Attachment } from './bridge'
import { pageContext, progressAttachment, textAttachment, type PageContext } from './context'
import {
  modes,
  type Mode,
  MAX_MESSAGE,
  MAX_CONTEXT,
  MAX_ATTACHMENT,
  chatRequest,
  consumeChat,
} from './protocol'
import {
  loadHistory,
  saveHistory,
  emptyHistory,
  newChat,
  titleFrom,
  updateChat,
  type History,
  type Message,
} from './history'
import Markdown, { CopyText } from './Markdown'
import './tutor.css'

function IconButton({
  label,
  children,
  onClick,
  disabled = false,
}: {
  label: string
  children: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      className="ai-icon"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export default function Tutor({
  profile,
  open,
  close,
}: {
  profile: string
  open: boolean
  close: () => void
}) {
  const location = useLocation()
  const [history, History] = useState(() => loadHistory(profile))
  const current = history.chats.find((c) => c.id === history.active)!
  const latest = useRef(history)
  const [storageWarning, StorageWarning] = useState(false)
  const [wide, Wide] = useState(false)
  const [showHistory, ShowHistory] = useState(false)
  const [query, Query] = useState('')
  const [renaming, Renaming] = useState('')
  const [newTitle, NewTitle] = useState('')
  const [context, Context] = useState<PageContext>({
    label: 'General DSA',
    text: '',
    prompts: [
      'Explain an algorithm',
      'Give me a hint',
      'Analyze complexity',
      'Prepare me for an interview',
    ],
  })
  const [contextAllowed, ContextAllowed] = useState(false)
  const [inspect, Inspect] = useState(false)
  const [attachments, Attachments] = useState<Attachment[]>([])
  const [recentAllowed, RecentAllowed] = useState(false)
  const [consent, Consent] = useState(false)
  const [mode, Mode] = useState<Mode>('Tutor')
  const [availability, Availability] = useState('Not checked')
  const [online, Online] = useState(navigator.onLine)
  const [error, ErrorText] = useState('')
  const [pending, Pending] = useState<{ question: string; text: string } | null>(null)
  const [announcement, Announce] = useState('')
  const [nearBottom, NearBottom] = useState(true)
  const aborter = useRef<AbortController | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const feed = useRef<HTMLDivElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const alive = useRef(true)
  function change(fn: (v: History) => History) {
    const next = fn(latest.current)
    latest.current = next
    History(next)
    StorageWarning(!saveHistory(profile, next))
  }
  function draft(text: string) {
    change((v) => updateChat(v, v.active, (c) => ({ ...c, draft: text.slice(0, MAX_MESSAGE) })))
  }
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      aborter.current?.abort()
    }
  }, [])
  useEffect(() => {
    const el = dialog.current!
    const media = matchMedia('(max-width: 620px)')
    function sync() {
      if (el.open) el.close()
      if (open) {
        if (media.matches) el.showModal()
        else el.show()
        requestAnimationFrame(() => composer.current?.focus({ preventScroll: true }))
      }
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      media.removeEventListener('change', sync)
      if (el.open) el.close()
    }
  }, [open])
  useEffect(() => {
    if (!open || !window.visualViewport) return
    const viewport = window.visualViewport
    const el = dialog.current!
    function resize() {
      el.style.setProperty('--ai-visual-height', viewport!.height + 'px')
      el.style.setProperty(
        '--ai-keyboard-offset',
        Math.max(0, window.innerHeight - viewport!.height - viewport!.offsetTop) + 'px',
      )
    }
    resize()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', resize)
    return () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', resize)
    }
  }, [open])
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    Availability('Checking configuration…')
    fetch('/api/ai/chat', { signal: controller.signal, cache: 'no-store' })
      .then(async (r) => {
        const data = await r.json()
        if (!controller.signal.aborted)
          Availability(
            r.ok && data.configured === true ? 'Configured · connection unverified' : 'AI unavailable',
          )
      })
      .catch(() => {
        if (!controller.signal.aborted) Availability('AI unavailable')
      })
    return () => controller.abort()
  }, [open])
  useEffect(() => {
    const update = () => Online(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    let valid = true
    ContextAllowed(false)
    Inspect(false)
    Consent(false)
    Context({ label: 'General DSA', text: '', prompts: ['Ask a DSA question'] })
    void pageContext(location.pathname, location.search)
      .then((c) => {
        if (valid) Context(c)
      })
      .catch(() => {})
    return () => {
      valid = false
    }
  }, [location.pathname, location.search])
  useEffect(() => {
    const el = composer.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 112) + 'px'
    }
  }, [current.draft, open, showHistory])
  useEffect(() => {
    if (feed.current && !current.messages.length && !pending) feed.current.scrollTop = 0
    else if (nearBottom && feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [pending, current.messages, nearBottom, open])
  useEffect(() => {
    // Desktop Escape is not a focus trap. Mobile uses the native dialog cancel event.
    function escape(e: KeyboardEvent) {
      if (
        open &&
        e.key === 'Escape' &&
        !e.defaultPrevented &&
        dialog.current?.contains(document.activeElement)
      ) {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [open, close])
  function resetSharing() {
    Attachments([])
    RecentAllowed(false)
    ContextAllowed(false)
    Inspect(false)
    Consent(false)
    ErrorText('')
  }
  function begin() {
    if (aborter.current) return
    const c = newChat()
    change((v) => ({ ...v, active: c.id, chats: [c, ...v.chats].slice(0, 20) }))
    resetSharing()
    ShowHistory(false)
  }
  function select(id: string) {
    if (aborter.current) return
    change((v) => ({ ...v, active: id }))
    resetSharing()
    ShowHistory(false)
  }
  function remove(id: string) {
    if (aborter.current || !confirm('Delete this AI conversation from this browser?')) return
    change((v) => {
      const chats = v.chats.filter((c) => c.id !== id)
      return chats.length
        ? { ...v, chats, active: v.active === id ? chats[0].id : v.active }
        : emptyHistory()
    })
    resetSharing()
  }
  function attach(value: Attachment | undefined) {
    if (!value) {
      ErrorText('This context is not available on the current page.')
      return
    }
    if (value.text.length > MAX_ATTACHMENT) {
      ErrorText('Context exceeds 5,000 characters. Select a smaller text file or paste an excerpt.')
      return
    }
    const next = [...attachments.filter((a) => a.kind !== value.kind || value.kind === 'text'), value]
    if (next.length > 3 || next.reduce((n, a) => n + a.text.length, 0) > MAX_CONTEXT - 1000) {
      ErrorText('Attachment limit reached. Remove an attachment first.')
      return
    }
    Attachments(next)
    Inspect(true)
    Consent(false)
    ErrorText('')
  }
  async function send(question = current.draft) {
    if (aborter.current || !question.trim()) return
    if (!consent) {
      ErrorText('Confirm that this request may be sent to Groq.')
      return
    }
    if (!online) {
      ErrorText('You are offline. Your draft is saved locally.')
      return
    }
    const shared = [
      contextAllowed ? 'Page context: ' + context.text : '',
      ...attachments.map((a) => a.kind + ' (' + a.title + '): ' + a.text),
    ]
      .filter(Boolean)
      .join('\n\n')
    const previous = recentAllowed
      ? current.messages
          .filter((m) => !m.stopped && m.text.trim())
          .slice(-6)
          .map((m) => ({ role: m.role, content: m.text.slice(0, 1000) }))
      : undefined
    const result = chatRequest.safeParse({
      mode,
      message: question,
      context: shared || undefined,
      history: previous,
    })
    if (!result.success) {
      ErrorText('Request too large or invalid. Shorten the message or remove attachments.')
      return
    }
    const controller = new AbortController()
    aborter.current = controller
    const chatId = current.id
    let output = '',
      complete = false,
      stopped = false,
      limited = false
    ErrorText('')
    Announce('Generating response')
    NearBottom(true)
    Pending({ question, text: '' })
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
        signal: controller.signal,
      })
      const stream = await consumeChat(response, (text) => {
        output += text
        if (alive.current) Pending({ question, text: output })
      })
      complete = true
      limited = stream.truncated
      if (alive.current) Availability('Connected for last response')
    } catch (e) {
      stopped = controller.signal.aborted
      if (alive.current && !stopped) {
        ErrorText(e instanceof Error ? e.message : 'AI unavailable.')
        Availability('Last request failed')
      }
    } finally {
      if (alive.current && useStore.getState().current.active === profile) {
        if (complete || (stopped && output)) {
          const label = [contextAllowed ? context.label : '', ...attachments.map((a) => a.title)]
            .filter(Boolean)
            .join(' · ')
            .slice(0, 200)
          const messages: Message[] = [
            { id: crypto.randomUUID(), role: 'user', text: question, context: label || undefined },
            { id: crypto.randomUUID(), role: 'assistant', text: output, stopped: stopped || limited },
          ]
          change((v) =>
            updateChat(v, chatId, (c) => ({
              ...c,
              title: c.messages.length ? c.title : titleFrom(question),
              draft: c.draft === question ? '' : c.draft,
              updated: Date.now(),
              messages: [...c.messages, ...messages].slice(-60),
            })),
          )
          Attachments([])
          RecentAllowed(false)
          Consent(false)
        }
        if (stopped) Announce('Generation stopped')
        else Announce(complete ? 'Response complete' : 'Response failed')
        Pending(null)
      }
      aborter.current = null
    }
  }
  function prompt(text: string) {
    draft(text)
    composer.current?.focus()
  }
  return (
    <dialog
      ref={dialog}
      className={'ai-panel' + (wide ? ' ai-wide' : '')}
      aria-label="DSA05 AI Tutor"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current && matchMedia('(max-width: 620px)').matches) close()
      }}
    >
      <div className="ai-inner">
        <div className="ai-header">
          <div className="ai-avatar">
            <Sparkles />
          </div>
          <div className="ai-heading">
            <h2>DSA05 AI Tutor</h2>
            <small>Your intelligent DSA companion</small>
          </div>
          <IconButton
            label="Conversation history"
            onClick={() => ShowHistory(!showHistory)}
            disabled={!!pending}
          >
            <HistoryIcon />
          </IconButton>
          <IconButton label="New chat" onClick={begin} disabled={!!pending}>
            <Plus />
          </IconButton>
          <IconButton
            label={wide ? 'Compact reading mode' : 'Expand reading mode'}
            onClick={() => Wide(!wide)}
          >
            {wide ? <Minimize2 /> : <Maximize2 />}
          </IconButton>
          <IconButton label="Minimize AI Tutor" onClick={close}>
            <ChevronDown />
          </IconButton>
          <IconButton label="Close AI Tutor" onClick={close}>
            <X />
          </IconButton>
        </div>
        <div className="ai-status">
          <span
            className="ai-dot"
            data-connected={online && availability === 'Connected for last response'}
          />
          {online ? availability : 'Offline'}
          <span>Groq · local history</span>
        </div>
        {storageWarning && (
          <p role="status" className="ai-error">
            AI history could not be saved. Existing learner records are unchanged.
          </p>
        )}
        {showHistory ? (
          <div className="ai-history">
            <div className="row space">
              <h3>Conversations</h3>
              <button onClick={() => ShowHistory(false)}>Back</button>
            </div>
            <input
              aria-label="Search conversations"
              placeholder="Search conversations"
              value={query}
              onChange={(e) => Query(e.target.value)}
            />
            {history.chats
              .filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
              .map((c) => (
                <div className="ai-history-row" key={c.id}>
                  {renaming === c.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        change((v) =>
                          updateChat(v, c.id, (x) => ({
                            ...x,
                            title: newTitle.trim().slice(0, 80) || x.title,
                          })),
                        )
                        Renaming('')
                      }}
                    >
                      <input
                        aria-label="Conversation name"
                        value={newTitle}
                        maxLength={80}
                        onChange={(e) => NewTitle(e.target.value)}
                      />
                      <button>Save</button>
                    </form>
                  ) : (
                    <button
                      className="ai-history-title"
                      aria-current={c.id === current.id ? 'true' : undefined}
                      onClick={() => select(c.id)}
                    >
                      {c.title}
                      <small>{new Date(c.updated).toLocaleDateString()}</small>
                    </button>
                  )}
                  <IconButton
                    label={'Rename ' + c.title}
                    onClick={() => {
                      Renaming(c.id)
                      NewTitle(c.title)
                    }}
                  >
                    <Pencil />
                  </IconButton>
                  <IconButton label={'Delete ' + c.title} onClick={() => remove(c.id)}>
                    <Trash2 />
                  </IconButton>
                </div>
              ))}
            <button
              onClick={() => {
                if (
                  confirm(
                    'Clear all AI conversations for this learner? Progress and drafts will not be changed.',
                  )
                ) {
                  change(() => emptyHistory())
                  resetSharing()
                  ShowHistory(false)
                }
              }}
            >
              Clear AI history
            </button>
          </div>
        ) : (
          <>
            <div className="ai-context">
              <label>
                <input
                  type="checkbox"
                  checked={contextAllowed}
                  disabled={!!pending || !context.text}
                  onChange={(e) => {
                    ContextAllowed(e.target.checked)
                    Consent(false)
                    if (e.target.checked) Inspect(true)
                  }}
                />{' '}
                Share page context
              </label>
              <button
                className="ai-context-label"
                onClick={() => Inspect(!inspect)}
                aria-expanded={inspect}
              >
                {context.label}
                <ChevronDown />
              </button>
            </div>
            {inspect && (
              <div className="ai-inspect">
                <small>
                  Only checked page context and attached snapshots are sent. Review them before sending.
                </small>
                {contextAllowed && <pre>{context.text}</pre>}
                {attachments.map((a, i) => (
                  <div key={i}>
                    <strong>{a.title}</strong>
                    <pre>{a.text}</pre>
                  </div>
                ))}
                <button
                  disabled={!!pending}
                  onClick={() => {
                    ContextAllowed(false)
                    Attachments([])
                    Inspect(false)
                  }}
                >
                  Use general DSA context
                </button>
              </div>
            )}
            <div
              className="ai-feed"
              ref={feed}
              onScroll={(e) => {
                const el = e.currentTarget
                NearBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 100)
              }}
            >
              {!current.messages.length && !pending && (
                <div className="ai-welcome">
                  <div className="ai-welcome-icon">
                    <Sparkles />
                  </div>
                  <h2>Master DSA, one question at a time.</h2>
                  <p>
                    Understand an algorithm, get a hint, review your code or explore your current
                    visualization.
                  </p>
                  <div className="ai-prompts">
                    {context.prompts.map((t) => (
                      <button key={t} onClick={() => prompt(t)}>
                        <BookOpen />
                        <span>{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {current.messages.map((m) => (
                <article key={m.id} className={'ai-message ai-' + m.role}>
                  <small>
                    {m.role === 'user' ? 'You' : 'DSA05 AI Tutor'}
                    {m.context ? ' · ' + m.context : ''}
                  </small>
                  {m.role === 'user' ? (
                    <p className="ai-user-text">{m.text}</p>
                  ) : (
                    <>
                      <Markdown text={m.text} />
                      {m.stopped && <small>Stopped or output limit reached</small>}
                      <div className="ai-actions">
                        <CopyText text={m.text} />
                        <button
                          disabled={!!pending}
                          onClick={() => draft('Explain that more simply: ' + m.text.slice(0, 1800))}
                        >
                          Simpler
                        </button>
                        <button
                          disabled={!!pending}
                          onClick={() => draft('Continue this explanation: ' + m.text.slice(-1800))}
                        >
                          Continue
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}
              {pending && (
                <>
                  <article className="ai-message ai-user">
                    <small>You</small>
                    <p className="ai-user-text">{pending.question}</p>
                  </article>
                  <article className="ai-message ai-assistant">
                    <small>DSA05 AI Tutor · generating</small>
                    {pending.text ? (
                      <Markdown text={pending.text} />
                    ) : (
                      <span className="ai-stream">Generating…</span>
                    )}
                  </article>
                </>
              )}
            </div>
            {!nearBottom && (
              <button
                className="ai-latest"
                onClick={() => {
                  NearBottom(true)
                  feed.current?.scrollTo({ top: feed.current.scrollHeight })
                }}
              >
                <ArrowDown /> Scroll to latest
              </button>
            )}
            <span className="sk-announcement" role="status">
              {announcement}
            </span>
            {error && (
              <div className="ai-error" role="alert">
                {error}
              </div>
            )}
            <div className="ai-composer">
              <div className="ai-options">
                <select
                  aria-label="Tutor mode"
                  value={mode}
                  disabled={!!pending}
                  onChange={(e) => Mode(e.target.value as Mode)}
                >
                  {modes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <IconButton
                  label="Attach text file"
                  disabled={!!pending}
                  onClick={() => file.current?.click()}
                >
                  <Paperclip />
                </IconButton>
                {location.pathname.startsWith('/playground') && (
                  <button disabled={!!pending} onClick={() => attach(readAIContext('code'))}>
                    <Code2 /> Share current code
                  </button>
                )}
                {/^\/(learn\/|lab)/.test(location.pathname) &&
                  studyView(location.search, location.pathname.startsWith('/learn/')) ===
                    'Visualization' && (
                    <button disabled={!!pending} onClick={() => attach(readAIContext('visualization'))}>
                      Share current step
                    </button>
                  )}
                {location.pathname === '/dashboard' && (
                  <button disabled={!!pending} onClick={() => attach(progressAttachment())}>
                    Share progress summary
                  </button>
                )}
                {!!current.messages.length && (
                  <button
                    disabled={!!pending}
                    onClick={() => {
                      const last = [...current.messages].reverse().find((m) => m.role === 'user')
                      if (last) draft(last.text)
                    }}
                    title="Review and resend last question"
                  >
                    <RefreshCcw /> Regenerate
                  </button>
                )}
              </div>
              <input
                ref={file}
                aria-label="Choose text attachment"
                type="file"
                hidden
                accept=".txt,.java,.js,.ts,.py,.cpp,.c,.md"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f)
                    try {
                      attach(await textAttachment(f))
                    } catch (err) {
                      ErrorText((err as Error).message)
                    }
                }}
              />
              {!!attachments.length && (
                <div className="ai-attachments">
                  {attachments.map((a, i) => (
                    <div className="ai-chip" key={i}>
                      <span>
                        {a.title} · {a.kind} · {new TextEncoder().encode(a.text).length} B
                      </span>
                      <IconButton
                        label={'Remove ' + a.title}
                        disabled={!!pending}
                        onClick={() => Attachments((v) => v.filter((_, j) => i !== j))}
                      >
                        <X />
                      </IconButton>
                    </div>
                  ))}
                </div>
              )}
              <label className="ai-consent">
                <input
                  type="checkbox"
                  checked={recentAllowed}
                  disabled={!!pending}
                  onChange={(e) => {
                    RecentAllowed(e.target.checked)
                    Consent(false)
                  }}
                />{' '}
                Include up to six recent messages in this request
              </label>
              <label className="ai-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  disabled={!!pending}
                  onChange={(e) => Consent(e.target.checked)}
                />{' '}
                Send my message and approved context to Groq for processing
              </label>
              <div className="ai-input-row">
                <textarea
                  ref={composer}
                  aria-label="Ask anything about DSA"
                  placeholder="Ask anything about DSA..."
                  rows={1}
                  maxLength={MAX_MESSAGE}
                  value={current.draft}
                  onChange={(e) => draft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      void send()
                    }
                  }}
                />
                {pending ? (
                  <IconButton label="Stop generation" onClick={() => aborter.current?.abort()}>
                    <Square />
                  </IconButton>
                ) : (
                  <IconButton
                    label="Send message"
                    disabled={!current.draft.trim() || !consent || !online}
                    onClick={() => void send()}
                  >
                    <Send />
                  </IconButton>
                )}
              </div>
              <small className="ai-footnote">
                AI can make mistakes. Code review is not execution.{' '}
                <span>
                  {current.draft.length}/{MAX_MESSAGE}
                </span>
              </small>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
