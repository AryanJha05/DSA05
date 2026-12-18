import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './theme.css'
import { Shell, Boundary, type Ready } from './Shell'

async function start() {
  const root = document.getElementById('root')!
  const ready: Ready = {}
  const hydrate = root.querySelector('.shell') !== null && !location.search
  if (hydrate) {
    const path = location.pathname.replace(/\/$/, '') || '/'
    if (path === '/' || path === '/lab' || path.startsWith('/lab/') || path.startsWith('/learn/'))
      ready.Lab = (await import('./features/Lab')).default
    else if (path.startsWith('/problems')) ready.Problems = (await import('./features/Problems')).default
    else ready.Study = (await import('./features/Study')).default
  }
  const app = (
    <Boundary>
      <BrowserRouter>
        <Shell ready={ready} />
      </BrowserRouter>
    </Boundary>
  )
  if (hydrate) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
start().catch(() => {
  const alert = document.createElement('p')
  alert.setAttribute('role', 'alert')
  alert.textContent = 'Interactive controls failed to load. Refresh to retry.'
  document.body.prepend(alert)
})
