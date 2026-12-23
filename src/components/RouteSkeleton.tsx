import type { CSSProperties } from 'react'
import { resolveTopic } from '../navigation'
import { useStore } from '../store'
import {
  Skeleton as S,
  SkeletonCard as Card,
  SkeletonChart,
  SkeletonCode,
  SkeletonGroup,
  SkeletonText,
} from './Skeleton'

export type CanvasFamily = 'array' | 'sorting' | 'list' | 'tree' | 'graph' | 'matrix' | 'hanoi'

export function canvasFamily(id: string, search = ''): CanvasFamily {
  if (id === 'hanoi' || resolveTopic(id)?.id === 'hanoi') return 'hanoi'
  if (/exercise=(spiral|matrix)/.test(search)) return 'matrix'
  const module = resolveTopic(id)?.module
  if (module === 5) return 'sorting'
  if (module === 10) return 'list'
  if (module === 13 || module === 14 || module === 15 || module === 16) return 'tree'
  if (module === 17) return 'graph'
  if (module === 19) return 'matrix'
  return 'array'
}

export function skeletonRoute(path: string) {
  const [, section, detail] = path.split('/')
  if (section === 'learn' && detail) return 'lesson'
  if (section === 'problems' && detail) return 'problem detail'
  if (section === 'lab') return 'visualization'
  if (section === 'playground') return 'coding playground'
  return (
    (
      {
        dashboard: 'dashboard',
        roadmap: 'roadmap',
        learn: 'lesson directory',
        problems: 'problem library',
        visualizers: 'visualizer directory',
        interview: 'interview preparation',
        revision: 'revision',
        bookmarks: 'bookmarks',
        profiles: 'profiles',
        settings: 'settings',
        patterns: 'pattern library',
      } as Record<string, string>
    )[section] || 'workspace'
  )
}

function Heading({ button = false }: { button?: boolean }) {
  return (
    <div className="row wrap space sk-heading">
      <div className="stack">
        <S width="min(260px, 75%)" height={30} />
        <S width="min(520px, 100%)" height={15} />
      </div>
      {button && <S width={144} height={38} />}
    </div>
  )
}

function Controls({ count = 4 }: { count?: number }) {
  return (
    <div className="row wrap sk-controls">
      {Array.from({ length: count }, (_, i) => (
        <S key={i} width={i === 0 ? 142 : 92} height={38} />
      ))}
    </div>
  )
}

function Rows({ count = 5, visualizers = false }: { count?: number; visualizers?: boolean }) {
  return (
    <div className="card">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={visualizers ? 'lab-link sk-list-row' : 'prow sk-list-row'}>
          <div className="sk-text-stack">
            <S width={i % 2 ? '66%' : '84%'} height={15} />
            {!visualizers && <S width="36%" height={11} />}
          </div>
          <S width="84%" height={13} className="sk-row-category" />
          <S width={60} height={23} radius={12} />
          <S width={20} height={20} />
        </div>
      ))}
    </div>
  )
}

export function PracticeStatsSkeleton() {
  const solved = useStore((s) => s.data.solved.length)
  const viewed = useStore((s) => s.data.viewed.length)
  const hard = useStore((s) => s.data.hard.length)
  return (
    <SkeletonGroup label="practice statistics">
      <div className="stack">
        {!!solved && (
          <>
            <div className="row wrap">
              {[0, 1, 2].map((i) => (
                <S key={i} width={68} height={24} radius={12} />
              ))}
            </div>
            <SkeletonChart count={Math.min(solved, 3)} />
          </>
        )}
        {!!viewed && <S width="72%" />}
        <S width="67%" />
        {!!hard && <S width="56%" />}
      </div>
    </SkeletonGroup>
  )
}

function DashboardSkeleton() {
  const fresh = useStore((s) => {
    const d = s.data
    return !(
      d.recent.length ||
      d.viewed.length ||
      d.done.length ||
      d.attempts.length ||
      d.solved.length ||
      d.saved.length ||
      Object.keys(d.activity).length ||
      Object.keys(d.review).length
    )
  })
  return (
    <div className="dash stack page">
      <Heading button />
      <div className="dash-top">
        <Card className="resume">
          <S width="55%" height={13} />
          <S width="69%" height={25} />
          <SkeletonText />
          <div className="row wrap sk-resume-controls">
            <S width={142} height={38} />
            <S width={92} height={38} />
          </div>
        </Card>
        <Card className="daily">
          <S width="62%" height={24} />
          <S width="64%" />
          <S height={7} />
          <S width="82%" height={13} />
          <S width="55%" />
        </Card>
      </div>
      {fresh ? (
        <div className="stack">
          <S width={220} height={22} />
          <div className="dash-links">
            {[0, 1, 2].map((i) => (
              <Card key={i}>
                <S width={24} height={24} />
                <S width="72%" height={19} />
                <S width="88%" height={13} />
              </Card>
            ))}
          </div>
          <SkeletonText widths={['86%', '53%']} />
        </div>
      ) : (
        <>
          <div className="card dash-kpi">
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <S width="82%" height={12} />
                <S width="58%" height={28} />
                <S width="72%" height={12} />
              </div>
            ))}
          </div>
          <div className="dash-top">
            <Card>
              <S width="55%" height={22} />
              <div className="heat">
                {Array.from({ length: 84 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <S width="76%" height={12} />
            </Card>
            <Card>
              <S width="48%" height={22} />
              <SkeletonText widths={['75%', '67%', '88%', '53%']} />
            </Card>
          </div>
          <div className="grid2">
            <Card>
              <S width="48%" height={22} />
              <SkeletonChart />
            </Card>
            <Card>
              <S width="38%" height={22} />
              <SkeletonChart count={2} />
              <SkeletonText />
            </Card>
          </div>
          <S width={180} height={22} />
          <div className="dash-links">
            {[0, 1, 2].map((i) => (
              <Card key={i}>
                <S width="76%" />
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function ProblemLibrary() {
  return (
    <div className="stack page">
      <Heading />
      <Card className="practice-tools">
        <div className="searchrow">
          <S className="sk-flex" height={40} />
          <S width={100} height={40} />
        </div>
        <div className="desktop-facets">
          <div className="sk-facets">
            {Array.from({ length: 7 }, (_, i) => (
              <S key={i} height={38} />
            ))}
          </div>
          <S width="74%" height={12} />
        </div>
        <S width="36%" height={12} />
      </Card>
      <div className="row space wrap">
        <S width={140} />
        <Controls count={2} />
      </div>
      <Rows count={8} />
      <div className="row space">
        <S width={100} height={38} />
        <S width={48} height={15} />
        <S width={100} height={38} />
      </div>
    </div>
  )
}

function Directory({ visualizers, road }: { visualizers?: boolean; road?: boolean }) {
  return (
    <div className="stack page">
      <Heading />
      <Controls count={road ? 5 : 3} />
      {!visualizers && (
        <div className="course-progress">
          <S width={130} />
          <S height={7} />
          <S width={48} />
        </div>
      )}
      {visualizers ? <S width={120} height={13} /> : null}
      {[0, 1, 2].map((i) => (
        <div className="card" key={i}>
          <div className="cardhead">
            <S width="52%" height={22} />
            <S width={50} height={15} />
          </div>
          {(visualizers || i === 0) && <Rows count={visualizers ? 3 : 4} visualizers />}
        </div>
      ))}
    </div>
  )
}

function Canvas({ family }: { family: CanvasFamily }) {
  return (
    <div
      className={`stage sk-canvas sk-canvas-${family} ${family === 'sorting' ? 'sortstage' : ''}`}
      data-family={family}
    >
      {(family === 'tree' || family === 'graph' || family === 'hanoi') && (
        <div className="row wrap space sk-canvas-tools">
          <S width={96} height={30} />
          <div className="row wrap">
            <S width={32} height={30} />
            <S width={32} height={30} />
            <S width={32} height={30} />
          </div>
        </div>
      )}
      {family === 'sorting' ? (
        <div className="sk-bars">
          {[35, 64, 45, 83, 57, 73, 29, 61].map((h, i) => (
            <S key={i} height={`${h}%`} />
          ))}
        </div>
      ) : family === 'tree' || family === 'graph' ? (
        <svg className="sk-network" viewBox="0 0 320 200" aria-hidden="true">
          {(family === 'tree'
            ? [
                [160, 30, 85, 95],
                [160, 30, 235, 95],
                [85, 95, 45, 165],
                [85, 95, 125, 165],
                [235, 95, 195, 165],
                [235, 95, 275, 165],
              ]
            : [
                [60, 40, 160, 25],
                [160, 25, 260, 55],
                [60, 40, 85, 150],
                [85, 150, 235, 165],
                [260, 55, 235, 165],
                [160, 25, 235, 165],
              ]
          ).map(([x1, y1, x2, y2], i) => (
            <line key={i} {...{ x1, y1, x2, y2 }} />
          ))}
          {(family === 'tree'
            ? [
                [160, 30],
                [85, 95],
                [235, 95],
                [45, 165],
                [125, 165],
                [195, 165],
                [275, 165],
              ]
            : [
                [60, 40],
                [160, 25],
                [260, 55],
                [85, 150],
                [235, 165],
              ]
          ).map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={17} />
          ))}
        </svg>
      ) : family === 'matrix' ? (
        <div className="sk-matrix">
          {Array.from({ length: 24 }, (_, i) => (
            <S key={i} aspectRatio="1" height="auto" />
          ))}
        </div>
      ) : family === 'hanoi' ? (
        <div className="sk-rods">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <S width={7} height="78%" />
              <S height={8} />
            </div>
          ))}
        </div>
      ) : (
        <div className="sk-nodes">
          {Array.from({ length: family === 'list' ? 4 : 6 }, (_, i) => (
            <div key={i}>
              <S aspectRatio="1" height="auto" />
              {family === 'list' && i < 3 && <S width={16} height={3} />}
            </div>
          ))}
        </div>
      )}
      {family === 'graph' && (
        <div className="sk-distance-row">
          {Array.from({ length: 6 }, (_, i) => (
            <S key={i} height={26} />
          ))}
        </div>
      )}
      {(family === 'tree' || family === 'graph' || family === 'hanoi') && (
        <div className="row wrap sk-canvas-legend">
          <S width={70} height={12} />
          <S width={82} height={12} />
          <S width={62} height={12} />
        </div>
      )}
    </div>
  )
}

export function LessonCodeSkeleton() {
  return (
    <SkeletonGroup label="code example">
      <Card>
        <div className="row space wrap">
          <S width="45%" height={22} />
          <Controls count={2} />
        </div>
        <SkeletonCode lines={12} />
        <S width="72%" />
      </Card>
    </SkeletonGroup>
  )
}

function LessonOrStudio({ lesson, family }: { lesson: boolean; family: CanvasFamily }) {
  return (
    <div className="lab">
      {lesson && <S width={180} height={14} />}
      <div className="labintro row space wrap">
        <S width="min(290px, 70%)" height={30} />
        <S width={38} height={36} />
      </div>
      <div className="lead">
        <SkeletonText widths={['92%', '57%']} />
      </div>
      <div className="tabs sk-tabs">
        {Array.from({ length: 7 }, (_, i) => (
          <S key={i} width={80} height={16} />
        ))}
      </div>
      {lesson ? (
        <div className="stack">
          <div className="grid2 learn">
            <Card>
              <S width="45%" height={22} />
              <SkeletonText />
              <SkeletonText />
              <S width="55%" height={20} />
              <SkeletonText />
              <S width="65%" />
            </Card>
            <Card>
              <S width="55%" height={22} />
              <SkeletonText />
              <Controls count={2} />
            </Card>
          </div>
          <Card>
            <S width="42%" height={22} />
            <SkeletonCode lines={8} />
          </Card>
          <Card>
            <S width="54%" height={22} />
            <SkeletonText />
          </Card>
        </div>
      ) : (
        <>
          <div className="split sk-split" style={{ '--size': '65%' } as CSSProperties}>
            <div className="card player sk-player">
              <div className="cardhead">
                <S width="44%" height={20} />
                <S width={80} height={32} />
              </div>
              <Canvas family={family} />
              <div className="controls stack">
                <S height={6} />
                <div className="row wrap sk-playback">
                  <S width={36} height={34} />
                  <S width={106} height={40} />
                  <S width={36} height={34} />
                  <S width={84} height={34} />
                </div>
                <SkeletonText widths={['80%', '54%']} />
              </div>
            </div>
            <div className="sk-divider" />
            <div className="codecol stack">
              <div className="card pseudo">
                <div className="cardhead">
                  <S width="55%" height={20} />
                  <S width={28} height={28} />
                </div>
                <SkeletonCode lines={8} />
              </div>
              <div className="card varcard">
                <div className="cardhead">
                  <S width="52%" height={20} />
                  <S width={34} height={12} />
                </div>
                <div className="vars">
                  {[0, 1, 2, 3].map((i) => (
                    <S key={i} height={38} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="grid2">
            <Card>
              <S width="48%" height={20} />
              <SkeletonText />
            </Card>
            <Card>
              <S width="45%" height={20} />
              <SkeletonText />
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function EditorSkeleton() {
  return (
    <div className="stack page">
      <Heading />
      <div className="row wrap editor-tools sk-editor-tools">
        <S className="sk-editor-starter" height={38} />
        {[100, 64, 60, 60, 85, 38].map((width, i) => (
          <S key={i} width={width} height={38} />
        ))}
      </div>
      <div className="coding-grid">
        <div className="card">
          <div className="cardhead filebar">
            <S width="33%" />
            <S width="22%" />
          </div>
          <div className="editorbox sk-editor-box">
            <SkeletonCode lines={14} />
          </div>
          <div className="editor-foot row wrap space">
            <S width={150} />
            <S width="38%" />
          </div>
        </div>
        <div className="grid2 run-panels">
          <Card>
            <S width="58%" height={22} />
            <S height={82} />
            <SkeletonText />
          </Card>
          <Card>
            <S width="48%" height={22} />
            <S height={40} />
            <S height={68} />
          </Card>
        </div>
      </div>
    </div>
  )
}

function Detail() {
  return (
    <div className="stack page">
      <Heading />
      <Controls count={3} />
      <div className="grid2">
        <div className="stack">
          <Card>
            <S width="53%" height={22} />
            <SkeletonText />
            <SkeletonText />
            <Controls count={1} />
            <SkeletonText />
          </Card>
          <Card>
            <S width="55%" height={22} />
            <SkeletonText />
          </Card>
        </div>
        <div className="stack">
          <Card>
            <S width="52%" height={22} />
            <Controls count={3} />
            <SkeletonText />
          </Card>
          <Card>
            <S width="60%" height={22} />
            <S height={130} />
          </Card>
        </div>
      </div>
    </div>
  )
}

function AccordionRows({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div className="card cardhead" key={i}>
          <S width={i % 2 ? '62%' : '48%'} height={20} />
          <S width={16} height={16} />
        </div>
      ))}
    </>
  )
}

function TopicRows({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div className="topic sk-topic" key={i}>
          <S width="74%" />
          <S width={62} height={23} className="sk-topic-level" />
          <S width={28} height={28} />
          <S width={20} height={20} />
        </div>
      ))}
    </>
  )
}

function Personal({ route }: { route: string }) {
  const saved = useStore((s) => s.data.saved)
  const profiles = useStore((s) => s.current.profiles.length)
  const guest = useStore((s) => s.current.active === 'guest')
  const reviews = useStore((s) => Object.keys(s.data.review).length)
  const lessons = saved.filter((id) => !!resolveTopic(id)).length
  return (
    <div className="stack page">
      <Heading />
      {route === 'bookmarks' ? (
        <>
          <TopicRows count={Math.min(lessons, 6)} />
          {saved.length > lessons && <Rows count={Math.min(saved.length - lessons, 6)} />}
          {!saved.length && <S width="min(420px, 94%)" />}
        </>
      ) : route === 'interview preparation' ? (
        <>
          <Card>
            <S width="40%" height={22} />
            <Controls count={5} />
            <S width="77%" height={13} />
          </Card>
          <S width={190} height={22} />
          <AccordionRows />
        </>
      ) : route === 'pattern library' ? (
        <>
          <S width="min(420px, 100%)" height={40} />
          <Card>
            <S width="46%" height={22} />
            <SkeletonText />
            <SkeletonCode lines={5} />
            <SkeletonText />
            <Controls count={2} />
          </Card>
          <AccordionRows />
        </>
      ) : route === 'revision' ? (
        <>
          <div className="grid2">
            <Card>
              <S width="62%" height={40} />
              <S width="58%" height={22} />
              <SkeletonText />
              <Controls count={3} />
            </Card>
            <Card>
              <S width="60%" height={22} />
              <SkeletonText />
              <S height={38} />
              <S height={38} />
            </Card>
          </div>
          <S width={170} height={22} />
          {reviews ? <Rows count={Math.min(reviews, 4)} /> : <SkeletonText widths={['85%', '58%']} />}
          <S width={144} height={22} />
          <AccordionRows count={2} />
          <S width={180} height={22} />
          <S width="68%" />
        </>
      ) : route === 'profiles' ? (
        <div className="grid2">
          <Card>
            <S width="55%" height={22} />
            {Array.from({ length: Math.min(profiles, 6) }, (_, i) => (
              <S key={i} height={40} />
            ))}
            <S width="36%" height={13} />
            <S height={40} />
            <Controls count={guest ? 2 : 3} />
          </Card>
          <Card>
            <S width="48%" height={22} />
            <SkeletonText />
            <SkeletonText />
            <S height={40} />
            <S width="40%" height={13} />
            <S height={42} />
            <SkeletonText />
          </Card>
        </div>
      ) : (
        <div className="grid2">
          <Card>
            <S width="55%" height={22} />
            <S width="58%" />
            <S height={38} />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="row wrap">
                <S width={92} height={15} />
                <S width="min(150px, 100%)" height={38} />
              </div>
            ))}
            <SkeletonText />
          </Card>
          <Card>
            <S width="72%" height={22} />
            <S height={40} />
            <S width="55%" height={15} />
            <S height={42} />
            <S height={40} />
          </Card>
        </div>
      )}
    </div>
  )
}

export function RouteSkeleton({ path, search = '' }: { path: string; search?: string }) {
  const route = skeletonRoute(path)
  const family = canvasFamily(path.split('/')[2] || 'bubble', search)
  return (
    <SkeletonGroup label={route}>
      {route === 'dashboard' ? (
        <DashboardSkeleton />
      ) : route === 'problem library' ? (
        <ProblemLibrary />
      ) : route === 'problem detail' ? (
        <Detail />
      ) : route === 'visualizer directory' ? (
        <Directory visualizers />
      ) : route === 'roadmap' || route === 'lesson directory' ? (
        <Directory road={route === 'roadmap'} />
      ) : route === 'lesson' || route === 'visualization' ? (
        <LessonOrStudio lesson={route === 'lesson'} family={family} />
      ) : route === 'coding playground' ? (
        <EditorSkeleton />
      ) : (
        <Personal route={route} />
      )}
    </SkeletonGroup>
  )
}
