import { parseResult, type Result } from '../runner/schema'
import TracePanel from './TracePanel'
import 'monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution'
import { useCallback, useEffect, useRef, useState } from 'react'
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
  const [result, ResultData] = useState<Result | null>(null)
  const decoration = useRef<monaco.editor.IEditorDecorationsCollection | null>(null)
  const highlight = useCallback((line: number) => {
    decoration.current?.clear()
    if (!line || !editor.current) return
    decoration.current = editor.current.createDecorationsCollection([
      {
        range: new monaco.Range(line, 1, line, 1),
        options: { isWholeLine: true, className: 'trace-line' },
      },
    ])
    editor.current.revealLineInCenterIfOutsideViewport(line)
  }, [])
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
    frame.current?.contentWindow?.postMessage({ version: 1, type: 'stop' }, '*')
    Running(false)
    Out(message)
  }
  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin !== 'null' || e.source !== frame.current?.contentWindow || e.data?.version !== 1)
        return
      if (e.data.type === 'ready' && Object.keys(e.data).length === 2) {
        Ready(true)
        return
      }
      if (
        e.data.type !== 'result' ||
        !token.current ||
        e.data.token !== token.current ||
        Object.keys(e.data).length !== 4
      )
        return
      try {
        const response = parseResult(e.data.text)
        ResultData(response)
        stop(response.error ? 'Error · ' + response.error : response.output)
      } catch {
        stop('Invalid response from isolated runner')
      }
    }
    window.addEventListener('message', receive)
    return () => {
      window.removeEventListener('message', receive)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    stop('')
    ResultData(null)
    if (idx < 3) Ready(false)
    Raw(p?.input || '[]')
    const instance = monaco.editor.create(box.current!, {
      value: drafts[key] ?? source(d, language),
      language: ['java', 'python', 'cpp', 'javascript', 'typescript'][idx],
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
      if (token.current) stop('Stopped after edit')
      else Out('')
      ResultData(null)
      const value = instance.getValue()
      if (value.length <= 60000) update({ drafts: { ...useStore.getState().data.drafts, [key]: value } })
      else Out('Draft is over 60,000 characters. Shorten it to resume saving.')
    })
    return () => {
      decoration.current?.clear()
      decoration.current = null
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
      JSON.parse(raw)
      const input = raw,
        code = editor.current!.getValue()
      if (code.length > 60000) throw Error('Too long')
      token.current = crypto.randomUUID()
      Running(true)
      ResultData(null)
      Out('')
      frame.current?.contentWindow?.postMessage(
        { version: 1, type: 'run', typed: idx === 4, input, code, token: token.current },
        '*',
      )
      timer.current = window.setTimeout(() => stop('Time limit exceeded · 2 seconds'), 2000)
    } catch {
      Out('Use valid JSON and up to 60,000 code characters.')
    }
  }
  return (
    <div className={full ? 'full' : ''}>
      <Page
        title="Coding Playground"
        sub="Edit a local draft. JavaScript and a typed subset run in an isolated browser worker. Each run has two seconds."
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
              download('Solution.' + ['java', 'py', 'cpp', 'js', 'ts'][idx], editor.current!.getValue())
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
            <Link to={'/lab/' + d.id}>Built-in example →</Link>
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
              disabled={running}
              value={raw}
              onChange={(e) => {
                Raw(e.target.value)
                ResultData(null)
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
            {idx < 3 ? (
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
                      Run {language}
                    </>
                  )}
                </button>
                <pre role="status">{running ? 'Running…' : output || 'No run yet'}</pre>
                <small>
                  Run your own code only. QuickJS has a 16 MiB heap limit. The worker and browser use
                  additional memory.
                </small>
              </>
            )}
          </div>
        </div>
        {result && <TracePanel result={result} highlight={highlight} />}
        <details className="card">
          <summary>Execution, trace controls and limits</summary>
          <div className="pad stack">
            <p>
              Define a synchronous solve(input) function. Input is one JSON value. The sample result
              belongs to the original code. The lab always runs its built-in algorithm.
            </p>
            <p>
              TypeScript supports parameter, return and local variable annotations without type checking.
              Imports, async functions, generators and runtime TypeScript declarations are unsupported.
              The typed starter shares the JavaScript example.
            </p>
            <p>
              Function entries, block assignments, updates and returns record source lines and a
              selection of locals. Use this helper inside solve to highlight array positions.
            </p>
            <pre>{'trace("compare", a, [i, j], { i, j })'}</pre>
            <p>
              Recording captures at most 400 events, 32 cells per snapshot, 10 scalar variables, 20
              console lines and 10,000 output characters. Nested values display as an ellipsis. Trace
              inspection can invoke custom getters. Use plain data.
            </p>
          </div>
        </details>
        {idx >= 3 && (
          <iframe
            onLoad={() => frame.current?.contentWindow?.postMessage({ version: 1, type: 'hello' }, '*')}
            ref={frame}
            sandbox="allow-scripts"
            title="Isolated code runner"
            src="/runner.html"
            hidden
          />
        )}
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
