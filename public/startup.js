// A missing entry chunk cannot report its own failure. This file has a stable URL.
;(() => {
  function recover() {
    if (document.getElementById('recovery')) return
    document.querySelector('[data-startup-placeholder]')?.remove()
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
