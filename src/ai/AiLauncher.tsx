import { lazy, Suspense, useEffect, useRef, useState, Component, type ReactNode } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useStore } from '../store'
import { SkeletonGroup, SkeletonText } from '../components/Skeleton'
import './launcher.css'

const Tutor = lazy(() => import('./Tutor'))
class TutorBoundary extends Component<{ children: ReactNode; close: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="ai-load" role="alert">
        <p>AI Tutor could not load. Reload to retry; your workspace is unaffected.</p>
        <button onClick={this.props.close}>Close</button>
      </div>
    ) : (
      this.props.children
    )
  }
}
export function AiLauncher() {
  const [mounted, Mounted] = useState(false)
  const [open, Open] = useState(false)
  const [loaded, Loaded] = useState(false)
  const profile = useStore((s) => s.current.active)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    Mounted(true)
  }, [])
  useEffect(() => {
    Open(false)
  }, [profile])
  if (!mounted) return null
  function close() {
    Open(false)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  return (
    <>
      <button
        ref={trigger}
        className="ai-launcher"
        aria-label="Ask DSA05 AI"
        title="Ask DSA05 AI"
        aria-expanded={open}
        onClick={() => {
          if (open) close()
          else {
            Loaded(true)
            Open(true)
          }
        }}
      >
        {open ? <X /> : <Sparkles />}
        <span>Ask DSA05 AI</span>
      </button>
      {loaded && (
        <div hidden={!open} className="ai-host">
          <TutorBoundary key={profile} close={close}>
            <Suspense
              fallback={
                <div className="ai-load">
                  <div className="row space">
                    <strong>DSA05 AI Tutor</strong>
                    <button aria-label="Close AI Tutor" onClick={close}>
                      <X />
                    </button>
                  </div>
                  <SkeletonGroup label="AI Tutor">
                    <SkeletonText widths={['90%', '70%', '80%']} />
                  </SkeletonGroup>
                </div>
              }
            >
              <Tutor profile={profile} open={open} close={close} />
            </Suspense>
          </TutorBoundary>
        </div>
      )}
    </>
  )
}
