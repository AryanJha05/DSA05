import { useEffect, useRef, useState } from 'react'
import { Sparkles, Plus, X, Send, Square, ArrowDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MAX_MESSAGE, MAX_HISTORY, chatRequest, consumeChat, type ChatSource } from './protocol'
import Markdown from './Markdown'
import './tutor.css'

type Message = { role: 'user' | 'assistant'; text: string; stopped?: boolean; sources?: ChatSource[] }

export default function Tutor({ open, close }: { open: boolean; close: () => void }) {
  const [messages, Messages] = useState<Message[]>([])
  const [draft, Draft] = useState('')
  const [pending, Pending] = useState<{ question: string; text: string } | null>(null)
  const [error, ErrorText] = useState('')
  const [announcement, Announce] = useState('')
  const [nearBottom, NearBottom] = useState(true)
  const [online, Online] = useState(navigator.onLine)
  const dialog = useRef<HTMLDialogElement>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const feed = useRef<HTMLDivElement>(null)
  const aborter = useRef<AbortController | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      aborter.current?.abort()
      if (dialog.current?.open) dialog.current.close()
    }
  }, [])
  useEffect(() => {
    const el = dialog.current!
    const media = matchMedia('(max-width: 620px)')
    let frame = 0
    let cancelled = false
    function sync() {
      cancelAnimationFrame(frame)
      delete el.dataset.closing
      if (el.open && el.matches(':modal') !== media.matches) el.close()
      if (!el.open) {
        if (media.matches) el.showModal()
        else el.show()
      }
      frame = requestAnimationFrame(() => composer.current?.focus({ preventScroll: true }))
    }
    if (open) {
      sync()
      media.addEventListener('change', sync)
    } else if (el.open) {
      el.dataset.closing = 'true'
      const transitions = el.getAnimations().map((animation) => animation.finished)
      void Promise.allSettled(transitions).then(() => {
        if (cancelled) return
        const restoreFocus = el.contains(document.activeElement)
        el.close()
        delete el.dataset.closing
        if (restoreFocus)
          document.querySelector<HTMLButtonElement>('.ai-launcher')?.focus({ preventScroll: true })
      })
    }
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      media.removeEventListener('change', sync)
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
    const update = () => Online(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    const el = composer.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 100) + 'px'
    }
  }, [draft, open])
  useEffect(() => {
    if (nearBottom && feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [pending, messages, nearBottom, open])
  useEffect(() => {
    if (!open) return
    function escape(e: KeyboardEvent) {
      if (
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

  function newChat() {
    if (aborter.current) return
    Messages([])
    Draft('')
    ErrorText('')
    NearBottom(true)
    Announce('New chat')
    composer.current?.focus()
  }
  function stop() {
    const controller = aborter.current
    if (!controller) return
    aborter.current = null
    controller.abort()
    if (pending?.text) {
      Messages(
        (v) =>
          [
            ...v,
            { role: 'user', text: pending.question, stopped: true },
            { role: 'assistant', text: pending.text, stopped: true },
          ].slice(-60) as Message[],
      )
      Draft((v) => (v.trim() === pending.question ? '' : v))
    }
    Pending(null)
    Announce('Generation stopped')
  }
  async function send() {
    const question = draft.trim()
    if (aborter.current || !question) return
    if (!online) {
      ErrorText('You are offline. Try again when connected.')
      return
    }
    // Only messages typed into this chat are included. Never read learner records,
    // editor state, older saved conversations, or route information.
    const previous: { role: 'user' | 'assistant'; content: string }[] = []
    let remaining = MAX_HISTORY
    for (const m of messages
      .filter((m) => !m.stopped)
      .slice(-6)
      .reverse()) {
      if (remaining <= 0) break
      const content = m.text.slice(0, Math.min(1000, remaining))
      if (content) {
        previous.unshift({ role: m.role, content })
        remaining -= content.length
      }
    }
    const result = chatRequest.safeParse({
      message: question,
      ...(previous.length ? { history: previous } : {}),
    })
    if (!result.success) {
      ErrorText('Shorten your question and try again.')
      return
    }
    const controller = new AbortController()
    aborter.current = controller
    let output = '',
      complete = false,
      limited = false
    let sources: ChatSource[] = []
    ErrorText('')
    Announce('Generating response')
    NearBottom(true)
    Pending({ question, text: '' })
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
        signal: controller.signal,
      })
      const stream = await consumeChat(res, (text) => {
        output += text
        if (alive.current && aborter.current === controller) Pending({ question, text: output })
      })
      complete = true
      limited = stream.truncated
      sources = stream.sources
    } catch (e) {
      if (alive.current && aborter.current === controller && !controller.signal.aborted)
        ErrorText(e instanceof Error ? e.message : 'AI unavailable. Please retry.')
    } finally {
      if (alive.current && aborter.current === controller) {
        const stopped = controller.signal.aborted
        if (complete || (stopped && output)) {
          Messages(
            (v) =>
              [
                ...v,
                { role: 'user', text: question },
                { role: 'assistant', text: output, stopped: stopped || limited, sources },
              ].slice(-60) as Message[],
          )
          Draft((v) => (v.trim() === question ? '' : v))
        }
        Pending(null)
        Announce(stopped ? 'Generation stopped' : complete ? 'Response complete' : 'Response failed')
      }
      if (aborter.current === controller) aborter.current = null
    }
  }

  return (
    <dialog
      ref={dialog}
      className="ai-panel"
      aria-label="Aryan"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current && matchMedia('(max-width: 620px)').matches) close()
      }}
    >
      <div className="ai-inner">
        <header className="ai-header">
          <div className="ai-avatar">
            <Sparkles aria-hidden="true" />
          </div>
          <div className="ai-heading">
            <h2>Aryan</h2>
            <small>DSA05 AI tutor</small>
          </div>
          <button
            type="button"
            className="ai-icon"
            aria-label="New chat"
            title="New chat"
            disabled={!!pending}
            onClick={newChat}
          >
            <Plus />
          </button>
          <button
            type="button"
            className="ai-icon"
            aria-label="Close AI"
            title="Close AI"
            onClick={close}
          >
            <X />
          </button>
        </header>
        <div
          className="ai-feed"
          ref={feed}
          onScroll={(e) => {
            const el = e.currentTarget
            NearBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 100)
          }}
        >
          {!messages.length && !pending && (
            <p className="ai-greeting">
              Ask about a DSA problem or find a lesson. Try “Why does binary search need a sorted array?”
            </p>
          )}
          {messages.map((m, i) => (
            <article key={i} className={'ai-message ai-' + m.role}>
              <small>{m.role === 'user' ? 'You' : 'Aryan'}</small>
              {m.role === 'user' ? (
                <p className="ai-user-text">{m.text}</p>
              ) : (
                <>
                  <Markdown text={m.text} />
                  {!!m.sources?.length && (
                    <section className="ai-sources" aria-label="Learn more on DSA05">
                      <small>Learn more on DSA05</small>
                      {m.sources.map((s) => (
                        <Link
                          key={s.id}
                          to={s.route}
                          onClick={() => {
                            if (matchMedia('(max-width: 620px)').matches) close()
                          }}
                        >
                          <strong>{s.title}</strong>
                          {s.detail && <small>{s.detail}</small>}
                        </Link>
                      ))}
                    </section>
                  )}
                  {m.stopped && <small>Stopped or output limit reached</small>}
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
                <small>Aryan</small>
                {pending.text ? (
                  <Markdown text={pending.text} />
                ) : (
                  <span className="ai-stream">
                    Typing<span aria-hidden="true">…</span>
                  </span>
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
        {!online && (
          <div className="ai-error" role="status">
            Offline
          </div>
        )}
        <form
          className="ai-composer"
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <div className="ai-input-row">
            <textarea
              ref={composer}
              aria-label="Ask Aryan about DSA"
              placeholder="Ask a DSA question"
              rows={1}
              maxLength={MAX_MESSAGE}
              value={draft}
              onChange={(e) => Draft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  void send()
                }
              }}
            />
            {pending ? (
              <button
                key="stop"
                type="button"
                className="ai-icon"
                aria-label="Stop generation"
                title="Stop generation"
                onClick={(e) => {
                  e.preventDefault()
                  stop()
                }}
              >
                <Square />
              </button>
            ) : (
              <button
                key="send"
                type="button"
                className="ai-icon"
                aria-label="Send message"
                title="Send message"
                disabled={!draft.trim() || !online}
                onClick={() => void send()}
              >
                <Send />
              </button>
            )}
          </div>
          <small className="ai-footnote">
            AI requests may send messages and recent chat turns to an external AI service. Avoid
            sensitive information. AI may make mistakes.
          </small>
        </form>
      </div>
    </dialog>
  )
}
