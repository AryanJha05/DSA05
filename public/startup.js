// A missing entry chunk cannot report its own failure. This file has a stable URL.
;(() => {
  // The static HTML represents the default URL. Mask only the stale view, never the
  // educational heading or navigation, until the route-aware React boundary takes over.
  const root = document.getElementById('root')
  if (root && location.search) {
    const params = new URLSearchParams(location.search)
    const keys = (root.dataset.queryKeys || '').split(',').filter(Boolean)
    const defaultView = root.dataset.defaultView
    const requested = params.get('view')
    const view = (root.dataset.studyViews || '').split(',').includes(requested) ? requested : defaultView
    const changed = keys.some(key => params.getAll(key).some(Boolean)) || (defaultView && view !== defaultView)
    if (changed) {
      root.dataset.queryPending = defaultView ? 'lesson' : 'directory'
      const main = root.querySelector('main')
      main?.setAttribute('aria-busy', 'true')
      const status = document.createElement('span')
      status.className = 'sk-announcement'
      status.setAttribute('role', 'status')
      status.textContent = 'Loading requested view…'
      main?.prepend(status)
      if (view) root.querySelectorAll('.tabs button').forEach(button =>
        button.setAttribute('aria-pressed', String(button.textContent.trim().toLowerCase() === view)))
    }
  }
  // Read only the saved color preference, not any learner content; failure is harmless.
  try {
    const vault = JSON.parse(localStorage.getItem('yuktie.profiles.v2') || 'null')
    const theme = vault?.profiles?.find(p => p.id === vault.active)?.data?.theme
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
  } catch {
    /* Static default theme remains usable. */
  }

  function recover() {
    if (document.getElementById('recovery')) return
    document.querySelector('[data-startup-placeholder]')?.remove()
    if (root?.hasAttribute('data-query-pending')) {
      root.dataset.queryFailed = root.dataset.queryPending
      root.removeAttribute('data-query-pending')
      root.querySelector('main')?.removeAttribute('aria-busy')
      root.querySelector('.sk-announcement')?.remove()
    }
    const alert = document.createElement('section')
    alert.id = 'recovery'
    alert.setAttribute('role', 'alert')
    const message = document.createElement('p')
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Reload this page'
    function explain() {
      message.textContent = navigator.onLine
        ? 'Some controls could not load. A new version may be available. Reload to retry. Saved progress stays on this device.'
        : 'Connection lost. Reconnect and reload to resume. Your saved progress is unchanged.'
      retry.disabled = !navigator.onLine
    }
    explain()
    addEventListener('online', explain)
    addEventListener('offline', explain)
    retry.addEventListener('click', () => {
      if (!navigator.onLine) return explain()
      retry.disabled = true
      location.reload()
    })
    alert.append(message, retry)
    document.body.prepend(alert)
    retry.focus({ preventScroll: true })
  }
  addEventListener(
    'error',
    (e) => {
      const el = e.target
      if (
        el instanceof HTMLScriptElement &&
        el.type === 'module' &&
        el.src &&
        !document.documentElement.dataset.ready
      )
        recover()
    },
    true,
  )
  addEventListener('vite:preloadError', (e) => {
    // Keep failures visible to the React boundary and ignore speculative prefetch errors.
    if (!document.documentElement.dataset.ready && e.payload) recover()
  })
  addEventListener('dsa05:load-failure', recover)
})()
