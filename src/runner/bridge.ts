// This script is embedded by the static build inside an opaque-origin iframe.
declare const BUNDLED_WORKER: string
let current: Worker | undefined
let deadline: number | undefined
function terminate() {
  clearTimeout(deadline)
  current?.terminate()
  current = undefined
}
window.onmessage = ({ source, data, origin }) => {
  if (source !== parent || parent === window || !data || data.version !== 1) return
  if (origin === 'null' || typeof data !== 'object') return
  if (data.type === 'stop' && Object.keys(data).length === 2) {
    terminate()
    return
  }
  if (data.type === 'hello' && Object.keys(data).length === 2) {
    parent.postMessage({ version: 1, type: 'ready' }, origin)
    return
  }
  if (
    data.type !== 'run' ||
    Object.keys(data).length !== 6 ||
    typeof data.token !== 'string' ||
    !/^[0-9a-f-]{36}$/.test(data.token) ||
    typeof data.code !== 'string' ||
    data.code.length > 60000 ||
    typeof data.input !== 'string' ||
    data.input.length > 8000 ||
    typeof data.typed !== 'boolean'
  )
    return
  terminate()
  const url = URL.createObjectURL(new Blob([BUNDLED_WORKER], { type: 'text/javascript' }))
  const send = (text: string) => {
    terminate()
    parent.postMessage({ version: 1, type: 'result', token: data.token, text }, origin)
  }
  const fail = (error: string) =>
    send(JSON.stringify({ version: 1, output: '', error, log: [], events: [], truncated: false }))
  try {
    const worker = (current = new Worker(url))
    worker.onmessage = (e) => {
      if (current !== worker) return
      if (typeof e.data === 'string' && e.data.length <= 500000) send(e.data)
      else fail('Oversized worker result')
    }
    worker.onerror = () => {
      if (current === worker) fail('Worker failed or browser runtime is unavailable')
    }
    deadline = window.setTimeout(() => fail('Time limit exceeded · 2 seconds'), 2000)
    worker.postMessage({ code: data.code, input: data.input, typed: data.typed })
  } catch {
    fail('Unable to start a worker')
  } finally {
    URL.revokeObjectURL(url)
  }
}
if (parent !== window) parent.postMessage({ version: 1, type: 'ready' }, '*')
