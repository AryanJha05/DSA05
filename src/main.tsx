import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './theme.css'
import './features/public.css'
import './features/studio.css'
import './workspace.css'
import './features/hanoi.css'
import './features/workspace-player.css'
import './components/skeleton.css'
import './components/route-skeleton.css'
import { publicPage } from './navigation'
import { changesPrerenderedView } from './components/loading-view'
import { Shell, Boundary, type Ready } from './Shell'
import { AiLauncher } from './ai/AiLauncher'

async function start() {
  const root = document.getElementById('root')!
  const ready: Ready = {}
  const path = location.pathname.replace(/\/$/, '') || '/'
  const hasStatic =
    root.querySelector('.shell,.public-site') !== null &&
    !root.querySelector('[data-startup-placeholder]')
  const reuseStatic = hasStatic && !changesPrerenderedView(path, location.search)
  // A query can change link context even when the displayed educational content is identical.
  // Keep the existing markup until ready, then mount instead of risking a hydration mismatch.
  const hydrate = reuseStatic && !location.search
  if (reuseStatic && !publicPage(path)) {
    if (path === '/visualizers') ready.Visualizers = (await import('./features/Visualizers')).default
    else if (path === '/lab' || path.startsWith('/lab/') || path.startsWith('/learn/'))
      ready.Lab = (await import('./features/Lab')).default
    else if (path.startsWith('/problems')) ready.Problems = (await import('./features/Problems')).default
    else if (path === '/interview')
      ready.Practice = (await import('./features/PracticeWorkspace')).default
    else ready.Study = (await import('./features/Study')).default
  }
  const app = (
    <Boundary>
      <BrowserRouter>
        <Shell ready={ready} />
        <AiLauncher />
      </BrowserRouter>
    </Boundary>
  )
  if (hydrate) hydrateRoot(root, app)
  else {
    root.removeAttribute('data-query-pending')
    createRoot(root).render(app)
  }
}
start().catch(() => {
  window.dispatchEvent(new Event('dsa05:load-failure'))
  if (document.getElementById('recovery')) return
  const alert = document.createElement('p')
  alert.setAttribute('role', 'alert')
  alert.textContent = 'Interactive controls failed to load. Refresh to retry.'
  document.body.prepend(alert)
})
