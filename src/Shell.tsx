import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { refreshMeta } from './seo'
import { Routes, Route, Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  House,
  LayoutDashboard,
  Map,
  BookOpen,
  Library,
  Layers3,
  Terminal,
  RefreshCcw,
  BriefcaseBusiness,
  Bookmark,
  Settings,
  PanelLeft,
  Sun,
  Moon,
  ChevronRight,
  Search,
  Command,
  Menu,
  Flame,
  ChartNoAxesColumn,
  GraduationCap,
} from 'lucide-react'
import { day, update, useStore } from './store'
import { catalog } from './data/catalog'
import { Dialog } from './components/ui'
import { paths, matches } from './data/paths'
const LazyLab = lazy(() => import('./features/Lab')),
  LazyProblems = lazy(() => import('./features/Problems')),
  LazyStudy = lazy(() => import('./features/Study')),
  Editor = lazy(() => import('./features/Editor'))
const nav = [
  ['home', 'Home', House],
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['roadmap', 'Roadmap', Map],
  ['learn', 'Learn DSA', BookOpen],
  ['problems', 'Problem Library', Library],
  ['lab', 'Visualizer Lab', ChartNoAxesColumn],
  ['patterns', 'Pattern Library', Layers3],
  ['playground', 'Playground', Terminal],
  ['revision', 'Revision', RefreshCcw],
  ['interview', 'Interview Prep', BriefcaseBusiness],
  ['bookmarks', 'Bookmarks', Bookmark],
  ['settings', 'Settings', Settings],
] as const
function Palette({ close }: { close: () => void }) {
  const [q, Q] = useState(''),
    [i, I] = useState(0),
    [more, More] = useState<string[][]>([]),
    go = useNavigate(),
    ref = useRef<HTMLDivElement>(null),
    saved = useStore((x) => x.data.saved)
  useEffect(() => {
    import('./data/problems').then(({ problems }) =>
      More(problems.map((x) => [x.name + ' · ' + x.platform, '/problems/' + x.id, x.id])),
    )
  }, [])
  const all = [
    ...nav.map(([p, n]) => [n, '/' + p, '']),
    ...catalog.map((d) => [d.title + ' · Visualizer', '/lab/' + d.id, d.id]),
    ...paths.map(([n], j) => [n, '/roadmap?path=' + j, '']),
    ['Cheat sheets and flashcards', '/revision', ''],
    ...more,
  ]
  const filtered = all
    .filter(([n, , id]) => matches(q, (saved.includes(id) ? 'Bookmark · ' : '') + n))
    .sort(
      (a, b) =>
        Number(b[0].toLowerCase().includes(q.toLowerCase())) -
        Number(a[0].toLowerCase().includes(q.toLowerCase())),
    )
    .slice(0, 50)
  useEffect(() => {
    ref.current?.children[i]?.scrollIntoView({ block: 'nearest' })
  }, [i])
  return (
    <Dialog title="Search Yuktie" close={close}>
      <input
        autoFocus
        aria-label="Search everything"
        placeholder="Algorithms, problems, bookmarks, paths…"
        value={q}
        onChange={(e) => {
          Q(e.target.value)
          I(0)
        }}
        onKeyDown={(e) => {
          if (!filtered.length) return
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            I((i + (e.key === 'ArrowUp' ? -1 : 1) + filtered.length) % filtered.length)
          }
          if (e.key === 'Enter') {
            go(filtered[i][1])
            close()
          }
        }}
      />
      <div className="pick" ref={ref}>
        {filtered.map(([n, path, id], j) => (
          <Link key={path} className={i === j ? 'chosen' : ''} to={path} onClick={close}>
            {saved.includes(id) ? '★ ' : ''}
            {n}
            <ChevronRight />
          </Link>
        ))}
        {!filtered.length && <p>No matches. Try “sort” or “tree”.</p>}
      </div>
    </Dialog>
  )
}
export type Ready = {
  Lab?: typeof import('./features/Lab').default
  Study?: typeof import('./features/Study').default
  Problems?: typeof import('./features/Problems').default
}
export function Shell({ ready = {} }: { ready?: Ready }) {
  const { Lab = LazyLab, Problems = LazyProblems, Study = LazyStudy } = ready
  const [mac, setMac] = useState(false)
  useEffect(() => setMac(navigator.platform.includes('Mac')), [])

  const location = useLocation(),
    [mini, Mini] = useState(false),
    [mobile, Mobile] = useState(false),
    [search, SearchOpen] = useState(false)
  const { data, warning } = useStore(),
    light = data.theme === 'light'
  const section = location.pathname.split('/')[1] || 'lab'
  const title = nav.find(([p]) => p === section)?.[1] || 'Yuktie'
  const goal = data.activity[day()] || 0
  useEffect(() => {
    let active = true
    void refreshMeta(location.pathname.replace(/\/$/, '') || '/', () => active)
    window.scrollTo(0, 0)
    Mobile(false)
    return () => {
      active = false
    }
  }, [location, title])
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme
  }, [data.theme])
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        SearchOpen(true)
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [])
  const sidebar = (
    <>
      <Link className="brand" to="/home">
        <img src="/logo.svg" alt="" />
        <span>Yuktie</span>
      </Link>
      <nav>
        {nav.slice(0, -1).map(([path, name, Icon], i) => (
          <div key={path}>
            {[0, 3, 8].includes(i) && (
              <div className="group">{i === 0 ? 'Workspace' : i === 3 ? 'Learn' : 'Personal'}</div>
            )}
            <NavLink
              title={name}
              aria-label={name}
              className={() => (section === path ? 'active' : '')}
              to={'/' + path}
              onClick={() => Mobile(false)}
            >
              <Icon />
              <span>{name}</span>
            </NavLink>
          </div>
        ))}
      </nav>
      <div className="bottom">
        <Link to="/dashboard" className="goal">
          <div className="row space">
            <strong>
              <Flame />
              Daily goal
            </strong>
            <span>
              {goal} / {data.daily}
            </span>
          </div>
          <progress value={goal} max={data.daily} />
        </Link>
        <NavLink to="/settings" aria-label="Settings">
          <Settings />
          <span>Settings</span>
        </NavLink>
      </div>
    </>
  )
  return (
    <div className={'shell ' + (mini ? 'miniNav' : '')}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <aside className="side">{sidebar}</aside>
      {mobile && (
        <Dialog title="Navigation" close={() => Mobile(false)}>
          <div className="drawer">{sidebar}</div>
        </Dialog>
      )}
      <div className="body">
        <header>
          <div className="row crumbs">
            <button className="plain desktop" aria-label="Collapse sidebar" onClick={() => Mini(!mini)}>
              <PanelLeft />
            </button>
            <button
              className="plain hamburger"
              aria-label="Open navigation"
              onClick={() => Mobile(true)}
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <ChevronRight />
            <strong>{title}</strong>
          </div>
          <div className="row topactions">
            <button className="searchbox" aria-label="Search" onClick={() => SearchOpen(true)}>
              <Search />
              <span>Search anything…</span>
              <kbd>{mac ? <Command /> : 'Ctrl'} K</kbd>
            </button>
            <button
              className="plain"
              aria-label="Toggle theme"
              onClick={() => update({ theme: light ? 'dark' : 'light' })}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <Link
              className="avatar"
              to="/settings"
              title="Learner settings"
              aria-label="Learner settings"
            >
              <GraduationCap />
            </Link>
          </div>
        </header>
        <main id="content">
          {warning && <p role="alert">{warning}</p>}
          <Suspense fallback={<div className="pending">Loading workspace…</div>}>
            <Routes>
              <Route path="/" element={<Lab />} />
              <Route path="/lab/:id?" element={<Lab />} />
              <Route path="/learn/:id" element={<Lab learn />} />
              <Route path="/problems/:id?" element={<Problems />} />
              <Route path="/playground/:id?" element={<Editor />} />
              <Route path="*" element={<Study section={section} />} />
            </Routes>
          </Suspense>
        </main>
      </div>
      {search && <Palette close={() => SearchOpen(false)} />}
    </div>
  )
}
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main>
        <h1>Workspace unavailable</h1>
        <p>Reload to retry. Your saved data is unchanged.</p>
        <a href="/home">Return home</a>
      </main>
    ) : (
      this.props.children
    )
  }
}
