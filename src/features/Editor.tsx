import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Maximize2, Minimize2, Play, Square } from 'lucide-react'
import { catalog, find } from '../data/catalog'
import { programs, source } from '../data/programs'
import { update, useStore, languages, download } from '../store'
import { Language, Page } from '../components/ui'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution'
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution'
import 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution'
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution'
import Worker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
Object.assign(self, { MonacoEnvironment: { getWorker: () => new Worker() } })
export default function Editor() {
  const { id = 'bubble' } = useParams(),
    d = find(id) || catalog[0],
    p = programs[d.id],
    { language, theme, drafts } = useStore((s) => s.data),
    idx = languages.indexOf(language),
    key = d.id + '-' + idx
  const box = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null),
    editor = useRef<monaco.editor.IStandaloneCodeEditor | null>(null),
    token = useRef(''),
    timer = useRef<number>(0)
  const [font, Font] = useState(14),
    [full, Full] = useState(false),
    [raw, Raw] = useState(p?.input || '[]'),
    [output, Out] = useState(''),
    [running, Running] = useState(false),
    [ready, Ready] = useState(false),
    [copied, Copy] = useState(false)
  function stop(message: string) {
    clearTimeout(timer.current)
    token.current = ''
    frame.current?.contentWindow?.postMessage({ stop: true }, '*')
    Running(false)
    Out(message)
  }
  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.source !== frame.current?.contentWindow) return
      if (e.data?.ready) Ready(true)
      if (token.current && e.data?.token === token.current) stop(String(e.data.text).slice(0, 10000))
    }
    window.addEventListener('message', receive)
    return () => {
      window.removeEventListener('message', receive)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    stop('')
    Raw(p?.input || '[]')
    const instance = monaco.editor.create(box.current!, {
      value: drafts[key] ?? source(d, language),
      language: ['java', 'python', 'cpp', 'javascript'][idx],
      theme: theme === 'dark' ? 'vs-dark' : 'vs',
      fontSize: font,
      automaticLayout: true,
      minimap: { enabled: false },
      lineNumbersMinChars: 3,
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      tabSize: 4,
      fontFamily: 'JetBrains Mono Variable, monospace',
      padding: { top: 14 },
      accessibilitySupport: 'auto',
      ariaLabel: 'Source code',
    })
    editor.current = instance
    instance.onDidChangeModelContent(() => {
      const value = instance.getValue()
      if (value.length <= 60000) update({ drafts: { ...useStore.getState().data.drafts, [key]: value } })
      else Out('Draft is over 60,000 characters. Shorten it to resume saving.')
    })
    return () => {
      const model = instance.getModel()
      instance.dispose()
      model?.dispose()
      editor.current = null
    }
  }, [key])
  useEffect(() => {
    editor.current?.updateOptions({ fontSize: font })
    monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs')
  }, [font, theme])
  function run() {
    try {
      const input = JSON.parse(raw),
        code = editor.current!.getValue()
      if (code.length > 60000) throw Error('Too long')
      token.current = crypto.randomUUID()
      Running(true)
      Out('')
      frame.current?.contentWindow?.postMessage({ input, code, token: token.current }, '*')
      timer.current = window.setTimeout(() => stop('Time limit exceeded · 2 seconds'), 2000)
    } catch {
      Out('Use valid JSON and up to 60,000 code characters.')
    }
  }
  return (
    <div className={full ? 'full' : ''}>
      <Page
        title="Coding Playground"
        sub="Edit a local draft. JavaScript runs in a disposable worker with a two-second time limit."
      >
        <div className="row wrap">
          <Language />
          <select aria-label="Font size" value={font} onChange={(e) => Font(+e.target.value)}>
            {[12, 14, 16, 18, 20, 24].map((v) => (
              <option key={v} value={v}>
                {v} px
              </option>
            ))}
          </select>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(editor.current!.getValue())
              Copy(true)
              setTimeout(() => Copy(false), 1500)
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={() => {
              if (confirm('Replace this draft with the original example?'))
                editor.current?.setValue(source(d, language))
            }}
          >
            Reset
          </button>
          <button
            onClick={() =>
              download('Solution.' + ['java', 'py', 'cpp', 'js'][idx], editor.current!.getValue())
            }
          >
            Download
          </button>
          <button aria-label="Toggle fullscreen" onClick={() => Full(!full)}>
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <div className="card">
          <div className="cardhead">
            <h3>{d.title}</h3>
            <Link to={'/lab/' + d.id}>Dry run →</Link>
          </div>
          <div className="editorbox" ref={box} />
        </div>
        <div className="grid2">
          <div className="stack card pad">
            <h3>Test case · JSON input</h3>
            {p?.note && <p>{p.note}</p>}
            <textarea
              aria-label="Sample input"
              rows={3}
              maxLength={8000}
              value={raw}
              onChange={(e) => {
                Raw(e.target.value)
                Out('')
              }}
            />
            <p>
              {p
                ? 'Expected for ' + p.input + ' → ' + p.expected
                : 'Outline only. Implement solve(input) to run JavaScript.'}
            </p>
          </div>
          <div className="stack card pad">
            <h3>Actual execution</h3>
            {idx !== 3 ? (
              <p>
                {language} is available for editing and dry runs. Switch to JavaScript to execute a
                function here.
              </p>
            ) : (
              <>
                <button
                  className="primary"
                  disabled={!ready}
                  onClick={() => (running ? stop('Stopped') : run())}
                >
                  {running ? (
                    <>
                      <Square />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play />
                      Run JavaScript
                    </>
                  )}
                </button>
                <pre role="status">{running ? 'Running…' : output || 'No run yet'}</pre>
                <small>Run your own code only. Worker isolation cannot cap memory usage.</small>
              </>
            )}
          </div>
        </div>
        <iframe
          ref={frame}
          sandbox="allow-scripts"
          title="Isolated code runner"
          src="/runner.html"
          hidden
        />
        <div className="row wrap">
          {catalog
            .filter((x) => programs[x.id])
            .map((x) => (
              <Link key={x.id} className="btn" to={'/playground/' + x.id}>
                {x.title}
              </Link>
            ))}
        </div>
      </Page>
    </div>
  )
}
