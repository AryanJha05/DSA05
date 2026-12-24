import { useState, type ReactNode } from 'react'
import { Copy } from 'lucide-react'

// Deliberately render only React text and allowlisted elements. Raw HTML, images,
// links and scripts are never interpreted, even in incomplete streamed markdown.
function inline(text: string): ReactNode[] {
  return text.split(/(\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((s, i) => {
    if (s.startsWith('\x60') && s.endsWith('\x60') && s.length > 2)
      return <code key={i}>{s.slice(1, -1)}</code>
    if (s.startsWith('**') && s.endsWith('**') && s.length > 4)
      return <strong key={i}>{s.slice(2, -2)}</strong>
    if (s.startsWith('*') && s.endsWith('*') && s.length > 2) return <em key={i}>{s.slice(1, -1)}</em>
    return s
  })
}
export function CopyText({ text, label = 'Copy response' }: { text: string; label?: string }) {
  const [status, Status] = useState('')
  return (
    <button
      type="button"
      className="ai-icon ai-copy"
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          Status('Copied')
        } catch {
          Status('Copy unavailable')
        }
      }}
    >
      <Copy />
      <span>{status || label}</span>
    </button>
  )
}
function Code({ language, text }: { language: string; text: string }) {
  const parts = text.split(
    /(\b(?:public|private|class|static|void|int|long|boolean|return|if|else|for|while|new|import|def|function|let|const|var|null|true|false|String|break|continue)\b|"[^"\n]*"|\b\d+\b)/g,
  )
  return (
    <div className="ai-code">
      <div>
        <small>{language || 'Code'}</small>
        <CopyText text={text} label="Copy code" />
      </div>
      <pre>
        <code>
          {parts.map((p, i) =>
            i % 2 ? (
              <span className="ai-syntax" key={i}>
                {p}
              </span>
            ) : (
              p
            ),
          )}
        </code>
      </pre>
    </div>
  )
}
export default function Markdown({ text }: { text: string }) {
  const lines = text.split('\n')
  const blocks: ReactNode[] = []
  for (let i = 0; i < lines.length;) {
    const line = lines[i]
    const fence = /^\x60{3}([\w+-]*)\s*$/.exec(line)
    if (fence) {
      const start = i++
      const code = []
      while (i < lines.length && !/^\x60{3}\s*$/.test(lines[i])) code.push(lines[i++])
      if (i < lines.length) i++
      blocks.push(<Code key={start} language={fence[1]} text={code.join('\n')} />)
    } else if (/^#{1,6}\s/.test(line)) {
      blocks.push(<h3 key={i}>{inline(line.replace(/^#+\s+/, ''))}</h3>)
      i++
    } else if (line.includes('|') && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1] || '')) {
      const cells = (s: string) =>
        s
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((v) => v.trim())
      const start = i,
        head = cells(line),
        rows: string[][] = []
      i += 2
      while (i < lines.length && lines[i].includes('|')) rows.push(cells(lines[i++]))
      blocks.push(
        <div className="ai-table" key={start}>
          <table>
            <thead>
              <tr>
                {head.map((h, k) => (
                  <th key={k}>{inline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {head.map((_, k) => (
                    <td key={k}>{inline(r[k] || '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
    } else if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const start = i,
        ordered = /^\s*\d+\./.test(line),
        items: string[] = []
      while (i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i]))
        items.push(lines[i++].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''))
      const Tag = ordered ? 'ol' : 'ul'
      blocks.push(
        <Tag key={start}>
          {items.map((v, j) => (
            <li key={j}>{inline(v)}</li>
          ))}
        </Tag>,
      )
    } else {
      if (line.trim()) blocks.push(<p key={i}>{inline(line)}</p>)
      i++
    }
  }
  return <div className="ai-markdown">{blocks}</div>
}
