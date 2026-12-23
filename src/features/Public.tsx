import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumn,
  ChevronRight,
  Code2,
  GitBranch,
  GraduationCap,
  Menu,
  Moon,
  Search,
  Sun,
  Terminal,
  Library,
  Route,
  Boxes,
} from 'lucide-react'
import { Dialog } from '../components/ui'
import { catalog, modules, inUnit, find } from '../data/catalog'
import { exercises } from '../data/exercises'
import { paths } from '../data/paths'
import { update, useStore, languages } from '../store'
import { Demo } from './Demo'

const repo = 'https://github.com/AryanJha05/DSA05'
const links = [
  ['/', 'Home'],
  ['/learn', 'Learn DSA'],
  ['/roadmap', 'Roadmap'],
  ['/visualizers', 'Visualizers'],
  ['/problems', 'Practice'],
  ['/playground', 'Playground'],
]
const more = [
  ['/dashboard', 'Dashboard'],
  ['/profiles', 'Profiles'],
  ['/about', 'About'],
  ['/privacy', 'Privacy'],
]
function Logo() {
  return (
    <Link className="wordmark" to="/" aria-label="DSA05 home">
      <img src="/logo.svg" alt="" width="34" height="34" />
      <span>
        DSA<b>05</b>
      </span>
    </Link>
  )
}
function Links({ list, path }: { list: string[][]; path: string }) {
  return (
    <>
      {list.map(([to, name]) => (
        <Link key={to} to={to} aria-current={to === path ? 'page' : undefined}>
          {name}
        </Link>
      ))}
    </>
  )
}
function Start() {
  return (
    <Link className="btn primary" to="/dashboard">
      Start Learning <ArrowRight />
    </Link>
  )
}

const learnSteps = [
  [BookOpen, 'Learn', 'Read a concept', '/learn', 'Study the Java code', '/learn/binary?view=code'],
  [
    ChartNoAxesColumn,
    'Trace',
    'Run a visualizer',
    '/visualizers',
    'Step through a dry run',
    '/learn/binary?view=examples',
  ],
  [Terminal, 'Practice', 'Choose a problem', '/problems', 'Track your progress', '/dashboard'],
  [GraduationCap, 'Review', 'Revisit tricky topics', '/revision', 'Try interview prep', '/interview'],
] as const
const tools = [
  ['/patterns', 'Problem patterns', 'Recognize which technique fits a new problem.'],
  ['/playground', 'Coding playground', 'Edit a solution and replay a supported run.'],
  ['/profiles', 'Local profiles', 'Keep notes and progress separate on a shared browser.'],
  ['/bookmarks', 'Bookmarks', 'Keep lessons and problems together for later.'],
  ['/learn/binary?view=notes', 'Lesson notes', 'Write down a mistake or a useful invariant.'],
  ['/settings', 'Study preferences', 'Set goals, switch themes and back up your work.'],
]
const featured = ['merge', 'binary', 'bfs', 'dijkstra', 'queens', 'fibDP']
export function MiniGraph({ kind }: { kind: number }) {
  const nodes = [
    [24, 47],
    [70, 17],
    [70, 77],
    [125, 17],
    [125, 77],
    [174, 47],
  ]
  return (
    <svg aria-hidden="true" className="sketch" viewBox="0 0 200 96">
      {kind === 0 ? (
        [36, 54, 22, 43, 64, 28, 50, 72, 60].map((h, i) => (
          <rect
            key={i}
            x={14 + i * 20}
            y={83 - h}
            width="14"
            height={h}
            rx="3"
            fill={i === 3 || i === 4 ? 'var(--gold)' : 'currentColor'}
          />
        ))
      ) : kind === 1 || kind === 5 ? (
        Array.from({ length: kind === 1 ? 7 : 15 }, (_, i) => {
          const yes = i === (kind === 1 ? 3 : 8)
          return (
            <g
              key={i}
              transform={
                kind === 1
                  ? 'translate(' + (4 + i * 28) + ' 34)'
                  : 'translate(' + (30 + (i % 5) * 29) + ' ' + (6 + Math.floor(i / 5) * 29) + ')'
              }
            >
              <rect
                x="0"
                y="0"
                width="23"
                height="24"
                rx="4"
                fill={yes ? 'var(--tint)' : 'var(--surface)'}
                stroke={yes ? 'var(--gold)' : 'currentColor'}
              />
              <text
                x="11.5"
                y="16"
                fill={yes ? 'var(--gold)' : 'var(--txt)'}
                fontSize="11"
                textAnchor="middle"
              >
                {kind === 1
                  ? [2, 6, 9, 14, 20, 23, 30][i]
                  : [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377][i]}
              </text>
            </g>
          )
        })
      ) : kind === 4 ? (
        Array.from({ length: 16 }, (_, i) => (
          <g
            key={i}
            transform={'translate(' + (56 + (i % 4) * 22) + ' ' + (4 + Math.floor(i / 4) * 22) + ')'}
          >
            <rect
              width="22"
              height="22"
              fill={(i + Math.floor(i / 4)) % 2 ? 'var(--raised)' : 'var(--line)'}
            />
            {[1, 7, 8, 14].includes(i) && <path d="M4 7l4 4 3-6 3 6 4-4-2 10H6Z" fill="var(--gold)" />}
          </g>
        ))
      ) : (
        <g>
          {[
            [0, 1],
            [0, 2],
            [1, 3],
            [1, 4],
            [2, 4],
            [3, 5],
            [4, 5],
          ].map(([a, b]) => (
            <line
              key={a + '-' + b}
              x1={nodes[a][0]}
              y1={nodes[a][1]}
              x2={nodes[b][0]}
              y2={nodes[b][1]}
              stroke={
                kind === 3 &&
                [
                  [0, 1],
                  [1, 4],
                  [4, 5],
                ].some(([x, y]) => a === x && b === y)
                  ? 'var(--gold)'
                  : 'var(--muted)'
              }
              strokeWidth="2"
            />
          ))}
          {nodes.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="10"
              fill="var(--surface)"
              stroke={i < (kind === 2 ? 3 : 1) ? 'var(--gold)' : 'currentColor'}
              strokeWidth="3"
            />
          ))}
        </g>
      )}
    </svg>
  )
}
function Home({ count }: { count: number }) {
  const [expanded, setExpanded] = useState(false)
  const stats = [
    [modules.length, 'Modules', Boxes],
    [catalog.length, 'Lessons', BookOpen],
    [catalog.length + exercises.length, 'Visualizers', ChartNoAxesColumn],
    [count.toLocaleString('en-US'), 'Problems', Library],
    [languages.length, 'Editor languages', Code2],
    [paths.length, 'Learning paths', Route],
  ] as const
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="overline">
            <span />
            Free interactive DSA course
          </div>
          <h1>
            Master Data
            <br />
            Structures &amp;
            <br />
            <em>Algorithms.</em>
          </h1>
          <p>
            DSA05 is a free, Java-first DSA learning platform. Watch algorithms step by step, try your
            own inputs and practice coding problems.
          </p>
          <div className="calls">
            <Start />
            <Link className="btn" to="/visualizers">
              <ChartNoAxesColumn /> Explore Visualizers
            </Link>
          </div>
        </div>
        <Demo />
      </section>
      <dl className="numbers">
        {stats.map(([value, title, Icon]) => (
          <div key={title}>
            <dt>
              <Icon />
              {title}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <section className="band">
        <div className="heading">
          <div>
            <span className="kicker">Interactive labs</span>
            <h2>See an algorithm in action</h2>
          </div>
          <Link to="/visualizers">
            All visualizers <ArrowRight />
          </Link>
        </div>
        <div className="showcase">
          {featured.map((id, i) => {
            const d = find(id)
            return (
              <Link key={id} to={'/lab/' + id}>
                <MiniGraph kind={i} />
                <div>
                  <small>{modules[d.module - 1].title}</small>
                  <strong>
                    {d.title} <ArrowUpRight />
                  </strong>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
      <section className="band">
        <span className="kicker">Study guide</span>
        <h2>From first read to interview practice</h2>
        <div className="steps">
          {learnSteps.map(([Icon, title, a, u, b, v], i) => (
            <div key={title}>
              <h3>
                <Icon />
                {title}
              </h3>
              <Link to={u}>
                <small>0{i * 2 + 1}</small>
                {a}
              </Link>
              <Link to={v}>
                <small>0{i * 2 + 2}</small>
                {b}
              </Link>
            </div>
          ))}
        </div>
      </section>
      <section className="band">
        <div className="heading">
          <div>
            <span className="kicker">Curriculum</span>
            <h2>Explore DSA topics</h2>
          </div>
          <Link to="/learn">
            Browse lessons <ArrowRight />
          </Link>
        </div>
        <p>
          Counts include published lessons only. The full syllabus also lists outline topics. Each worked
          example covers time and space complexity.
        </p>
        <div className="topic-grid">
          {modules.slice(0, expanded ? modules.length : 8).map((m) => (
            <Link key={m.id} to={'/learn?q=' + encodeURIComponent(m.title)}>
              <small>{String(m.id).padStart(2, '0')}</small>
              <strong>{m.title}</strong>
              <span>
                {inUnit(m.id).length} {inUnit(m.id).length === 1 ? 'lesson' : 'lessons'}
              </span>
              <ChevronRight />
            </Link>
          ))}
        </div>
        <button className="more-topics" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show fewer modules' : 'Show all ' + modules.length + ' modules'}
        </button>
      </section>
      <section className="band halves">
        <div>
          <span className="kicker">Roadmap</span>
          <h2>Pick a learning path</h2>
          <p>
            Follow the beginner sequence, focus on a topic or prepare for placements. Change paths
            anytime and keep your completed lessons.
          </p>
          <Link className="btn" to="/roadmap">
            <GitBranch /> Explore roadmap
          </Link>
        </div>
        <div className="path-list">
          {[1, 2, 3, 8, 9].map((i) => (
            <Link key={i} to={'/roadmap?path=' + i}>
              <strong>{paths[i][0]}</strong>
              <small>{paths[i][1].length} modules</small>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="band halves">
        <div>
          <span className="kicker">Code playground</span>
          <h2>Start with Java</h2>
          <p>
            Read a worked solution, change it and save your draft locally. Run and trace JavaScript or a
            supported TypeScript subset in an isolated browser worker.
          </p>
          <Link className="btn" to="/playground">
            <Terminal /> Open playground
          </Link>
        </div>
        <table className="lang-table">
          <thead>
            <tr>
              <th>Language</th>
              <th>Example</th>
              <th>Edit</th>
              <th>Run &amp; trace</th>
            </tr>
          </thead>
          <tbody>
            {languages.map((l, i) => (
              <tr key={l}>
                <th scope="row">{l}</th>
                <td>{i === 4 ? 'JS starter' : 'Yes'}</td>
                <td>Yes</td>
                <td>{i < 3 ? 'No' : i === 4 ? 'Subset' : 'Yes'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="band">
        <span className="kicker">Your workspace</span>
        <h2>Build a study routine</h2>
        <div className="tool-list">
          {tools.map(([to, name, sub]) => (
            <Link key={to} to={to}>
              <strong>
                {name}
                <ArrowUpRight />
              </strong>
              <p>{sub}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="closing">
        <div>
          <h2>Ready for your first lesson?</h2>
          <p>Choose a topic and work through one example at your own pace.</p>
        </div>
        <Start />
      </section>
    </>
  )
}
function Information({ privacy }: { privacy: boolean }) {
  return (
    <article className="info">
      <span className="kicker">DSA05</span>
      {privacy ? (
        <>
          <h1>Privacy and local data</h1>
          <h2>Where your work lives</h2>
          <p>
            Progress, activity, drafts, settings and notes live in this browser’s local storage. Profiles
            separate learners on one device. Anyone using this browser can switch profiles or read that
            data. There are no passwords, cloud backups or automatic device sync.
          </p>
          <h2>Moving to a new address or device</h2>
          <p>
            Open the old address in the original browser. Export JSON from Settings for one learner or
            export all profiles from Profiles. Save a backup of the destination first. At the new
            address, select or create a profile and import your single backup in{' '}
            <Link to="/settings">Settings</Link>. A full restore in <Link to="/profiles">Profiles</Link>{' '}
            replaces all profiles after confirmation.
          </p>
          <h2>Storage and deletion</h2>
          <p>
            Private sessions, quotas or clearing site data can affect saving. Export before leaving if a
            warning appears. Settings can reset the current learner. Profiles can delete a named learner.
            Clear site data in your browser to remove all local copies, including legacy backups.
          </p>
          <h2>Code and external sites</h2>
          <p>
            The playground runs supported code locally. DSA05 adds no analytics or external execution
            service. Vercel handles web requests. Following a practice or GitHub link opens another
            service with its own privacy policy.
          </p>
        </>
      ) : (
        <>
          <h1>About DSA05</h1>
          <p>
            DSA05 is a free, Java-first platform for learning data structures and algorithms, built by{' '}
            <a href="https://github.com/AryanJha05">Aryan Jha</a>. Explore the{' '}
            <a href="https://aryanjha05.vercel.app/#projects">developer portfolio</a> for more projects.
          </p>
          <h2>How to use it</h2>
          <p>
            Start with a <Link to="/learn">worked lesson</Link>. Predict the next step, try a different
            input in the lab and explain the running time. Then solve a related exercise on its original
            platform.
          </p>
          <h2>A beginner's DSA study guide</h2>
          <p>
            Start with arrays and linear scans before learning binary search. In the{' '}
            <Link to="/learn/binary">binary search lesson</Link>, predict the middle element before every
            comparison. On a sorted array, each comparison removes roughly half the remaining search
            space, giving logarithmic time. Try changing the target in the{' '}
            <Link to="/lab/binary">interactive lab</Link> and explain why sorted input is required.
          </p>
          <p>
            Next, compare a simple quadratic sorting method in the{' '}
            <Link to="/lab/bubble">Bubble Sort visualizer</Link> with the divide-and-conquer approach in
            the <Link to="/lab/merge">Merge Sort lab</Link>. Track comparisons and auxiliary space,
            rather than assuming the faster-looking animation represents faster execution.
          </p>
          <p>
            When you reach graphs, use <Link to="/lab/bfs">breadth-first search</Link> to explore
            distance in unweighted graphs, then compare it with{' '}
            <Link to="/lab/dijkstra">Dijkstra's algorithm</Link> for nonnegative edge weights. After each
            topic, solve a related problem, record the invariant and revisit mistakes using the{' '}
            <Link to="/patterns">problem-solving patterns</Link>. The{' '}
            <Link to="/roadmap">DSA roadmap</Link> connects these topics to their prerequisites.
          </p>
          <h2>What the examples show</h2>
          <p>
            Each lab plays a deterministic trace of its built-in algorithm. The{' '}
            <Link to="/playground">playground</Link> records separate runs of edited JavaScript and a
            TypeScript subset. Java, Python and C++ examples can be studied, edited and downloaded.
          </p>
          <h2>Coverage and sources</h2>
          <p>
            Each module lists its published lessons and wider syllabus. Practice links lead to external
            platforms. Read the <a href={repo + '/blob/main/docs/SOURCES.md'}>sources</a> or inspect the{' '}
            <a href={repo}>project on GitHub</a>.
          </p>
        </>
      )}
      <Link className="btn" to="/">
        Return home <ArrowRight />
      </Link>
    </article>
  )
}
export default function Public({
  path,
  search,
  count,
}: {
  path: string
  search: () => void
  count: number
}) {
  const light = useStore((x) => x.data.theme) === 'light'
  const [menu, setMenu] = useState(false)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (
      !main.current ||
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('arrive')
          observer.unobserve(e.target)
        }
      }),
    )
    main.current.querySelectorAll('.band').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [path])
  const warning = useStore((s) => s.warning)
  return (
    <div className="public-site">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <div className="public-width mast">
          <Logo />
          <nav aria-label="Main">
            <Links list={links} path={path} />
          </nav>
          <div className="public-actions">
            <button className="plain" aria-label="Search DSA05" title="Search (Ctrl K)" onClick={search}>
              <Search />
            </button>
            <button
              className="plain"
              aria-label="Toggle theme"
              onClick={() => update({ theme: light ? 'dark' : 'light' })}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <Start />
            <button
              className="plain mobile-menu"
              aria-label="Open navigation"
              aria-haspopup="dialog"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Dialog title="Navigation" close={() => setMenu(false)}>
          <nav className="public-drawer" aria-label="Main" onClick={() => setMenu(false)}>
            <Links list={[...links, ...more]} path={path} />
          </nav>
        </Dialog>
      )}
      <main id="content" tabIndex={-1} className="public-width" ref={main}>
        {warning && <p role="alert">{warning}</p>}
        {path === '/about' || path === '/privacy' ? (
          <Information privacy={path === '/privacy'} />
        ) : (
          <Home count={count} />
        )}
      </main>
      <footer>
        <div className="public-width">
          <div>
            <Logo />
            <p>Data structures &amp; algorithms</p>
          </div>
          <nav aria-label="Study">
            <Links list={links.slice(1)} path={path} />
          </nav>
          <nav aria-label="Platform">
            <Links list={more} path={path} />
            <a href={repo}>
              GitHub <ArrowUpRight />
            </a>
            <a href={repo + '#readme'}>
              Documentation <ArrowUpRight />
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
