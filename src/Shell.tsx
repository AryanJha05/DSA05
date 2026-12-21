import { Missing, resolveTopic, publicPage } from './navigation'
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { refreshMeta } from './seo'
import {
  useNavigationType,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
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
declare const __PRACTICE_COUNT__: number
const PublicPage = lazy(() => import('./features/Public')),
  AllLabs = lazy(() => import('./features/Visualizers'))
const LazyLab = lazy(() => import('./features/Lab')),
  LazyProblems = lazy(() => import('./features/Problems')),
  LazyStudy = lazy(() => import('./features/Study')),
  Profiles = lazy(() => import('./features/Profiles')),
  Editor = lazy(() => import('./features/Editor'))
const LazyPractice = lazy(() => import('./features/PracticeWorkspace'))
const Dashboard = lazy(() => import('./features/Dashboard'))
const nav = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['roadmap', 'Roadmap', Map],
  ['learn', 'Learn DSA', BookOpen],
  ['problems', 'Problem Library', Library],
  ['visualizers', 'Visualizers', ChartNoAxesColumn],
  ['patterns', 'Pattern Library', Layers3],
  ['playground', 'Playground', Terminal],
  ['revision', 'Revision', RefreshCcw],
  ['interview', 'Interview Prep', BriefcaseBusiness],
  ['bookmarks', 'Bookmarks', Bookmark],
  ['profiles', 'Profiles', GraduationCap],
  ['settings', 'Settings', Settings],
] as const
function Palette({ close }: { close: () => void }) {
  const [q, Q] = useState(''),
    [i, I] = useState(0),
    [unavailable, unavailableNow] = useState(false),
    [more, More] = useState<string[][]>([]),
    go = useNavigate(),
    ref = useRef<HTMLDivElement>(null),
    saved = useStore((x) => x.data.saved)
  useEffect(() => {
    import('./data/problems')
      .then(({ problems }) =>
        More(problems.map((x) => [x.name + ' · ' + x.platform, '/problems/' + x.id, x.id])),
      )
      .catch(() => unavailableNow(true))
  }, [])
  const all = [
    ...nav.map(([p, n]) => [n, '/' + p, '']),
    ...catalog.map((d) => [d.title + ' · Visualizer', '/lab/' + d.id, d.id]),
    ...catalog.map((d) => [d.title + ' · Lesson', '/learn/' + d.id, d.id]),
    ['About DSA05', '/about', ''],
    ['Privacy and local data', '/privacy', ''],
    ...paths.map(([n], j) => [n, '/roadmap?path=' + j, '']),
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
    <Dialog title="Search DSA05" close={close}>
      <input
        data-autofocus
        aria-label="Search everything"
        aria-describedby="selection"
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
            e.preventDefault()
            go(filtered[i][1])
            close()
          }
        }}
      />
      <div className="palette-guide row wrap space">
        <small aria-live="polite" id="selection">
          {filtered[i] ? i + 1 + ' / ' + filtered.length + ' · ' + filtered[i][0] : 'No results'}
        </small>
        <small>↑ ↓ Select · Enter Open · Esc Close</small>
      </div>
      {unavailable && <p role="status">Problems are offline. Reload to search them again.</p>}
      <div className="pick" ref={ref}>
        {filtered.map(([n, path, id], j) => (
          <Link key={path + n} className={i === j ? 'chosen' : ''} to={path} onClick={close}>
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
  count?: number
  Public?: typeof import('./features/Public').default
  Visualizers?: typeof import('./features/Visualizers').default
  Lab?: typeof import('./features/Lab').default
  Practice?: typeof import('./features/PracticeWorkspace').default
  Study?: typeof import('./features/Study').default
  Problems?: typeof import('./features/Problems').default
}
function RouteReady() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (window.history.state?.key == null) return
    const id = requestAnimationFrame(() =>
      document.getElementById('content')?.focus({ preventScroll: true }),
    )
    return () => cancelAnimationFrame(id)
  }, [pathname])
  return null
}
function warm(section: string) {
  if (
    typeof navigator === 'undefined' ||
    (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData
  )
    return
  if (section === 'visualizers') void import('./features/Visualizers').catch(() => {})
  if (section === 'dashboard') void import('./features/Dashboard').catch(() => {})
}
const positions = new globalThis.Map<string, number>()
export function Shell({ ready = {} }: { ready?: Ready }) {
  const {
    Public = PublicPage,
    Visualizers = AllLabs,
    Lab = LazyLab,
    Problems = LazyProblems,
    Study = LazyStudy,
    Practice = LazyPractice,
  } = ready
  const [mac, setMac] = useState(false)
  useEffect(() => {
    setMac(navigator.platform.includes('Mac'))
    try {
      Mini(localStorage.getItem('dsa05.sidebar') === 'compact')
    } catch {
      /* In-memory layout still works. */
    }
    // Server-rendered controls are visible before their handlers are attached.
    // The native fieldset keeps them disabled while leaving real links usable.
    document.getElementById('startup')?.removeAttribute('disabled')
    document.documentElement.dataset.ready = 'true'
  }, [])

  const location = useLocation(),
    [mini, Mini] = useState(false),
    [mobile, Mobile] = useState(false),
    [search, SearchOpen] = useState(false)
  // Draft and note edits should not re-render routing and the entire sidebar.
  const warning = useStore((s) => s.warning),
    activeId = useStore((s) => s.current.active),
    name = useStore((s) => s.current.profiles.find((p) => p.id === s.current.active)!.name),
    theme = useStore((s) => s.data.theme),
    daily = useStore((s) => s.data.daily),
    light = theme === 'light'
  const path = location.pathname.replace(/\/$/, '') || '/'
  const section = location.pathname.split('/')[1] || 'home'
  const [lastList, remember] = useState({ profile: activeId, query: '' })
  useEffect(() => {
    if (location.pathname === '/problems') remember({ profile: activeId, query: location.search })
  }, [location.pathname, location.search, activeId])
  const librarySearch = location.pathname.startsWith('/problems')
    ? location.search
    : lastList.profile === activeId
      ? lastList.query
      : ''
  const category = section === 'lab' ? 'visualizers' : section
  const action = useNavigationType()
  const item = location.pathname.split('/')[2] || (path === '/lab' ? 'bubble' : undefined)
  const topic = item && ['lab', 'learn', 'playground'].includes(section) ? resolveTopic(item) : null
  const title = nav.find(([p]) => p === category)?.[1] || 'DSA05'
  const goal = useStore((s) => s.data.activity[day()] || 0)
  useEffect(() => {
    let active = true
    void refreshMeta(location.pathname.replace(/\/$/, '') || '/', () => active).catch(() => {
      // A failed detail import is handled by Boundary. Keep the previous canonical off that route.
      if (active) document.querySelector('link[rel="canonical"]')?.remove()
    })

    Mobile(false)
    return () => {
      active = false
    }
  }, [location, title])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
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
  useEffect(() => {
    const pos = action === 'POP' ? positions.get(location.key) : undefined
    const timer = requestAnimationFrame(() => {
      if (pos !== undefined || action !== 'REPLACE') window.scrollTo(0, pos ?? 0)
    })
    function track() {
      positions.set(location.key, window.scrollY)
      if (positions.size > 100) positions.delete(positions.keys().next().value!)
    }
    window.addEventListener('scroll', track)
    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('scroll', track)
    }
  }, [location.key, action])
  if (publicPage(path))
    return (
      <>
        <Suspense
          fallback={
            <p className="pending" role="status">
              Loading DSA05…
            </p>
          }
        >
          <RouteReady />
          <Public
            path={path === '/home' ? '/' : path}
            search={() => SearchOpen(true)}
            count={ready.count ?? __PRACTICE_COUNT__}
          />
        </Suspense>
        {search && <Palette close={() => SearchOpen(false)} />}
      </>
    )
  const sidebar = (
    <>
      <Link aria-label="DSA05 workspace" className="brand" to="/dashboard">
        <img src="/logo.svg" alt="" />
        <span>
          DSA<b className="brand-suffix">05</b>
        </span>
      </Link>
      <nav aria-label="Workspace">
        {nav.slice(0, -1).map(([path, name, Icon], i) => (
          <div key={path}>
            {[0, 2, 7].includes(i) && (
              <div className="group">{i === 0 ? 'Workspace' : i === 2 ? 'Learn' : 'Personal'}</div>
            )}
            <NavLink
              title={name}
              onPointerEnter={() => warm(path)}
              onFocus={() => warm(path)}
              aria-label={name}
              className={() => (category === path ? 'active' : '')}
              to={'/' + path + (path === 'problems' ? librarySearch : '')}
              onClick={() => Mobile(false)}
            >
              <Icon />
              <span>{name}</span>
            </NavLink>
          </div>
        ))}
      </nav>
      <div className="bottom">
        <div className="goal">
          <div className="row space">
            <strong>
              <Flame />
              Daily goal
            </strong>
            <span>
              {goal} / {daily}
            </span>
          </div>
          <progress aria-label="Daily goal" value={goal} max={daily} />
        </div>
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
          <div className="row crumbs" role="navigation" aria-label="Breadcrumbs">
            <button
              className="plain desktop"
              aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!mini}
              title={mini ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => {
                Mini(!mini)
                try {
                  localStorage.setItem('dsa05.sidebar', mini ? 'wide' : 'compact')
                } catch {
                  /* Storage may be blocked. */
                }
              }}
            >
              <PanelLeft />
            </button>
            <button
              className="plain hamburger"
              aria-label="Open navigation"
              onClick={() => Mobile(true)}
            >
              <Menu />
            </button>
            <Link className="crumbhome" to="/dashboard">
              Workspace
            </Link>
            <ChevronRight />
            {item ? (
              <>
                <Link to={'/' + category + (category === 'problems' ? librarySearch : '')}>{title}</Link>
                <ChevronRight />
                <strong aria-current="page">{topic?.title || item}</strong>
              </>
            ) : (
              <strong aria-current="page">{title}</strong>
            )}
          </div>
          <div className="row topactions">
            <button
              className="searchbox"
              aria-keyshortcuts="Control+k Meta+k"
              aria-label={mac ? 'Search anything… Command K' : 'Search anything… Ctrl K'}
              onClick={() => SearchOpen(true)}
            >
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
              to="/profiles"
              title={'Profile · ' + name}
              aria-label={'Manage profiles · ' + name}
            >
              {activeId === 'guest' ? <GraduationCap /> : <b>{Array.from(name)[0].toUpperCase()}</b>}
              <span>{name}</span>
            </Link>
          </div>
        </header>
        <main id="content" tabIndex={-1}>
          {warning && <p role="alert">{warning}</p>}
          <Boundary key={location.pathname + (section === 'profiles' ? '' : activeId)}>
            <Suspense
              fallback={
                <div className="pending" role="status">
                  <span className="route-loader">Loading workspace…</span>
                </div>
              }
            >
              <RouteReady />
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="visualizers" element={<Visualizers />} />
                <Route path="lab">
                  <Route index element={<Lab />} />
                  <Route path=":id" element={<Lab />} />
                </Route>
                <Route path="learn">
                  <Route index element={<Study section="learn" />} />
                  <Route path=":id" element={<Lab learn />} />
                </Route>
                <Route path="problems">
                  <Route index element={<Problems />} />
                  <Route path=":id" element={<Problems />} />
                </Route>
                <Route path="playground/:id?" element={item && !topic ? <Missing /> : <Editor />} />
                {['roadmap', 'patterns', 'settings'].map((key) => (
                  <Route path={key} key={key} element={<Study section={key} />} />
                ))}
                {['revision', 'interview', 'bookmarks'].map((key) => (
                  <Route key={key} path={key} element={<Practice section={key} />} />
                ))}
                <Route path="profiles" element={<Profiles />} />
                <Route path="*" element={<Missing />} />
              </Routes>
            </Suspense>
          </Boundary>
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
      <section role="alert">
        <h1>Workspace unavailable</h1>
        <p>Reload to retry. Your saved data is unchanged.</p>
        <button onClick={() => window.location.reload()}>Reload this page</button>{' '}
        <a href="/dashboard">Open dashboard</a>
      </section>
    ) : (
      this.props.children
    )
  }
}
