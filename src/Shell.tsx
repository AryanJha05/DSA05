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
declare const __PRACTICE_COUNT__: number
const PublicPage = lazy(() => import('./features/Public')),
  AllLabs = lazy(() => import('./features/Visualizers'))
const LazyLab = lazy(() => import('./features/Lab')),
  LazyProblems = lazy(() => import('./features/Problems')),
  LazyStudy = lazy(() => import('./features/Study')),
  Profiles = lazy(() => import('./features/Profiles')),
  Editor = lazy(() => import('./features/Editor'))
const nav = [
  ['home', 'Home', House],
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
    ...nav.map(([p, n]) => [n, p === 'home' ? '/' : '/' + p, '']),
    ...catalog.map((d) => [d.title + ' · Visualizer', '/lab/' + d.id, d.id]),
    ...catalog.map((d) => [d.title + ' · Lesson', '/learn/' + d.id, d.id]),
    ['About DSA05', '/about', ''],
    ['Privacy and local data', '/privacy', ''],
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
  Study?: typeof import('./features/Study').default
  Problems?: typeof import('./features/Problems').default
}
const positions = new globalThis.Map<string, number>()
export function Shell({ ready = {} }: { ready?: Ready }) {
  const {
    Public = PublicPage,
    Visualizers = AllLabs,
    Lab = LazyLab,
    Problems = LazyProblems,
    Study = LazyStudy,
  } = ready
  const [mac, setMac] = useState(false)
  useEffect(() => {
    setMac(navigator.platform.includes('Mac'))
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
  const category = section === 'lab' ? 'visualizers' : section
  const action = useNavigationType()
  const item = location.pathname.split('/')[2] || (path === '/lab' ? 'bubble' : undefined)
  const topic = item && ['lab', 'learn', 'playground'].includes(section) ? resolveTopic(item) : null
  const title = nav.find(([p]) => p === category)?.[1] || 'DSA05'
  const goal = useStore((s) => s.data.activity[day()] || 0)
  useEffect(() => {
    let active = true
    void refreshMeta(location.pathname.replace(/\/$/, '') || '/', () => active)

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
      <Link aria-label="DSA05 home" className="brand" to="/">
        <img src="/logo.svg" alt="" />
        <span>
          DSA<b className="brand-suffix">05</b>
        </span>
      </Link>
      <nav aria-label="Workspace">
        {nav.slice(0, -1).map(([path, name, Icon], i) => (
          <div key={path}>
            {[0, 3, 8].includes(i) && (
              <div className="group">{i === 0 ? 'Workspace' : i === 3 ? 'Learn' : 'Personal'}</div>
            )}
            <NavLink
              title={name}
              aria-label={name}
              className={() => (category === path ? 'active' : '')}
              to={path === 'home' ? '/' : '/' + path}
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
              {goal} / {daily}
            </span>
          </div>
          <progress aria-label="Daily goal" value={goal} max={daily} />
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
          <div className="row crumbs" role="navigation" aria-label="Breadcrumbs">
            <button
              className="plain desktop"
              aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!mini}
              title={mini ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => Mini(!mini)}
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
            <Link className="crumbhome" to="/">
              Workspace
            </Link>
            <ChevronRight />
            {item ? (
              <>
                <Link to={'/' + category}>{title}</Link>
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
                  Loading workspace…
                </div>
              }
            >
              <Routes>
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
                {[
                  'dashboard',
                  'roadmap',
                  'patterns',
                  'revision',
                  'interview',
                  'bookmarks',
                  'settings',
                ].map((key) => (
                  <Route path={key} key={key} element={<Study section={key} />} />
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
        <a href="/">Return home</a>
      </section>
    ) : (
      this.props.children
    )
  }
}
