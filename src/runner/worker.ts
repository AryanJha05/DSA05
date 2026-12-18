import { execute } from './execute'
self.onmessage = async (e) => {
  try {
    const { code, input, typed } = e.data
    self.postMessage(await execute(code, input, typed))
  } catch (e) {
    const msg = e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e)
    self.postMessage(
      JSON.stringify({
        version: 1,
        output: '',
        error: (/interrupt/i.test(msg) ? 'Time limit exceeded · 2 seconds' : msg).slice(0, 500),
        log: [],
        events: [],
        truncated: false,
      }),
    )
  }
}
