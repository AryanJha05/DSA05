import type { CSSProperties } from 'react'
import { resolveTopic } from '../navigation'
import { comparisonChoices, studyView, studyViews } from './loading-view'
import { teaching } from '../data/teaching'
import { inUnit, modules, unit, type Algorithm } from '../data/catalog'
import { ordered, paths } from '../data/paths'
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

function Heading({ button = false, sub }: { button?: boolean; sub?: string }) {
  if (sub)
    return (
      <div className="sk-page-heading">
        <S className="sk-page-title" width="min(260px, 75%)" />
        <Paragraph copy={sub} />
      </div>
    )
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

// Decorative controls use the existing button typography and wrapping rules without
// mounting focusable form elements or presenting the copy to assistive technology.
function ControlShape({ copy, icon = false }: { copy: string; icon?: boolean }) {
  return (
    <span className="btn sk-shape sk-control" aria-hidden="true">
      {icon && <S width={16} height={16} />}
      {copy}
    </span>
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
    <div className={visualizers ? undefined : 'card'}>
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
  const data = useStore((s) => s.data)
  const path = paths[data.studyPath ?? 0] ?? paths[0]
  const track = path[1].flatMap(inUnit)
  const next = track.find((d) => !data.done.includes(d.id))
  const suggested =
    next &&
    unit(next.module)
      .needs.flatMap(inUnit)
      .find((d) => !data.done.includes(d.id))
  const last = resolveTopic(data.lastLesson || (!data.lastLab ? data.recent[0] : '') || '')
  const lesson = last || suggested || next || ordered[0]
  return (
    <div className="dash stack page">
      <div className="row wrap space">
        <div>
          <S className="sk-page-title" width={150} />
          <Paragraph
            copy={fresh ? 'Start with a lesson or choose a path.' : 'Study activity in this browser.'}
          />
        </div>
        <ControlShape copy={data.studyPath == null ? 'Choose a path' : 'Change path'} icon />
      </div>
      <div className="dash-top">
        <Card className="resume">
          <small className="sk-copy">
            {last ? 'Continue' : 'First lesson'} · {unit(lesson.module).title}
          </small>
          <h2>
            <span className="sk-copy">{lesson.title}</span>
          </h2>
          <Paragraph copy={lesson.concept} />
          <div className="row wrap">
            <ControlShape copy={last ? 'Continue lesson' : 'Start lesson'} icon />
            <ControlShape copy={data.lastLab ? 'Resume visualizer' : 'Visualize'} icon />
          </div>
        </Card>
        <Card className="daily">
          <div className="row space">
            <S width="62%" height={24} />
            <S width={22} height={22} />
          </div>
          <div>
            <strong className="sk-copy">{fresh ? path[0] : 'Actions today'}</strong>
            <div className="dash-meter" />
            <Paragraph
              copy={
                fresh
                  ? track.length + ' lessons · ' + data.daily + ' actions a day'
                  : 'Actions in the last 7 days'
              }
            />
          </div>
          <div className="row space wrap">
            <S width={96} height={15} />
            <S width={104} height={15} />
          </div>
        </Card>
      </div>
      {fresh ? (
        <div className="stack">
          <S width={220} height={22} />
          <div className="dash-links">
            {[0, 1, 2].map((i) => (
              <div className="dash-shortcut" key={i}>
                <S width={22} height={22} />
                <SkeletonText widths={['70%', '90%']} />
                <S width={16} height={16} />
              </div>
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

function ProblemLibrary({ search }: { search: string }) {
  const selected = [...new URLSearchParams(search)].filter(
    ([key, value]) => key !== 'page' && key !== 'sort' && value,
  )
  return (
    <div className="stack page">
      <Heading sub="Practice problems across seven platforms. Track your practice in this browser." />
      <Card className="practice-tools">
        <div className="searchrow">
          <S className="sk-flex" height={38} />
          <S className="sk-mobile-filter" height={42} />
          <S className="sk-reset-filter" width={112} height={38} />
        </div>
        <div className="desktop-facets">
          <div className="facet-options">
            {Array.from({ length: 8 }, (_, i) => (
              <S key={i} height={36} />
            ))}
            <div className="rate">
              <S height={36} />
              <S height={36} />
            </div>
          </div>
          <S className="sk-filter-help" width="85%" height={12} />
        </div>
        {!!selected.length && (
          <div className="row wrap">
            {selected.slice(0, 5).map((_, i) => (
              <S key={i} width={82} height={24} radius={12} />
            ))}
          </div>
        )}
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

function Directory({
  visualizers,
  road,
  search,
}: {
  visualizers?: boolean
  road?: boolean
  search: string
}) {
  const params = new URLSearchParams(search)
  const path = paths[Number(params.get('path'))] || paths[0]
  const order = visualizers ? modules.map((m) => m.id) : path[1]
  const done = useStore((s) => s.data.done)
  const openModule = road ? order.find((n) => inUnit(n).some((d) => !done.includes(d.id))) : order[0]
  return (
    <div className="stack page">
      <Heading
        sub={
          visualizers
            ? 'Explore working labs and extra exercises. Change an input, follow the highlighted code or step backward to inspect a decision.'
            : road
              ? 'Choose a path. Every module is open, including those with suggested prerequisites.'
              : 'Worked lessons and modules. Select a lesson to study or play its trace.'
        }
      />
      {visualizers ? (
        <>
          <div className="filters card row wrap sk-directory-filters">
            <S className="sk-directory-search" height={38} />
            <S width={160} height={38} />
            <S width={96} height={38} />
          </div>
          <S width={120} height={13} />
          {order.slice(0, 3).map((n) => (
            <section className="card" key={n}>
              <div className="cardhead">
                <S width="52%" height={22} />
                <S width={32} height={15} />
              </div>
              <Rows count={Math.min(5, Math.max(1, inUnit(n).length))} visualizers />
            </section>
          ))}
        </>
      ) : (
        <>
          <Controls count={road ? 4 : 4} />
          <div className="course-progress">
            <S width={130} />
            <S height={7} />
            <S width={48} />
          </div>
          <div className={road ? 'road stack' : 'stack'}>
            {order.slice(0, 4).map((n) => (
              <div className="milestone" key={n}>
                {road && <S className="sk-milestone" width={26} height={26} shape="circle" />}
                <div className="card">
                  <div className="sk-summary">
                    <div className="stack">
                      <S width="62%" height={11} />
                      <S width="86%" height={20} />
                    </div>
                    <S width={50} height={16} />
                  </div>
                  {(n === openModule || !!params.get('q')) && (
                    <div className="pad stack">
                      <SkeletonText widths={['95%', '82%', '65%']} />
                      <S width="76%" height={13} />
                      <TopicRows count={Math.min(inUnit(n).length, 6)} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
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
        <div className="tablewrap sk-distance-table">
          <table className="matrix">
            <caption>
              <S width={116} height={13} />
            </caption>
            <tbody>
              <tr>
                {Array.from({ length: 6 }, (_, i) => (
                  <td key={i}>
                    <S width={22} height={14} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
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

function Paragraph({ copy }: { copy: string }) {
  return <p className="sk-paragraph">{copy || 'Educational explanation'}</p>
}

function DrySkeleton({ d }: { d?: Algorithm }) {
  const rows = Math.max(4, Math.min(9, d?.lines.length || 5))
  return (
    <div className="card pad stack">
      <S width="34%" height={24} />
      <S width="85%" height={13} />
      <div className="dry sk-dry">
        {Array.from({ length: rows }, (_, i) => (
          <div className="row sk-dry-row" key={i}>
            <S width={24} height={18} />
            <S width={i % 3 === 0 ? '78%' : '62%'} height={15} />
          </div>
        ))}
      </div>
    </div>
  )
}

function ConceptSkeleton({ d }: { d?: Algorithm }) {
  const info = d && teaching[d.module - 1]
  const unit = d && modules[d.module - 1]
  return (
    <div className="grid2 learn">
      <div className="stack">
        <Card>
          <S width="50%" height={13} />
          <S width="52%" height={24} />
          <Paragraph
            copy={info?.intro || 'Learn the key steps and invariants in this worked example.'}
          />
          <Paragraph copy={d?.concept || 'Understand the concept and its applications.'} />
          {!!unit?.needs.length && <S width="86%" height={13} />}
          <S width="58%" height={16} />
          <Paragraph copy={d?.tip || 'Check the boundary conditions and the invariant.'} />
          <S width="52%" height={16} />
          <S width="72%" height={18} />
          <Paragraph copy="Result of the worked example." />
          <Controls count={2} />
        </Card>
        <Card>
          <S width="38%" height={20} />
          <Paragraph
            copy={'Which time bound does this ' + (d?.title || 'algorithm') + ' implementation use?'}
          />
          <div className="row wrap">
            {Array.from({ length: 3 }, (_, i) => (
              <S key={i} width={82} height={38} />
            ))}
          </div>
        </Card>
      </div>
      <DrySkeleton d={d} />
    </div>
  )
}

function PseudocodeSkeleton({ d }: { d?: Algorithm }) {
  return (
    <div className="codecol stack">
      <div className="card pseudo">
        <div className="cardhead">
          <S width="55%" height={20} />
          <S width={28} height={28} />
        </div>
        <SkeletonCode lines={Math.max(4, Math.min(12, d?.lines.length || 8))} />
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
  )
}

function HanoiStageSkeleton() {
  return (
    <div className="hanoi" data-family="hanoi">
      <div className="rod-setup">
        {[52, 70, 94].map((width, i) => (
          <div className="sk-rod-field" key={i}>
            <S width="74%" height={12} />
            <S width={width} height={36} />
          </div>
        ))}
        <S className="sk-try-puzzle" width={98} height={36} />
      </div>
      <svg className="towers sk-towers" viewBox="0 0 556 343" aria-hidden="true">
        {[94, 278, 462].map((x) => (
          <g key={x} fill="var(--skeleton-base)">
            <rect x={x - 6} y={58} width={12} height={228} rx={6} />
            <rect x={x - 86} y={282} width={172} height={10} rx={5} />
            <rect x={x - 40} y={311} width={80} height={12} rx={4} />
          </g>
        ))}
      </svg>
      <div className="transfer">
        <S width="84%" height={14} />
        <S width="48%" height={12} />
      </div>
      <div className="rod-count">
        <S width={82} height={15} />
        <S width={95} height={13} />
      </div>
      <S height={6} radius={8} />
      <div className="row wrap rod-actions">
        {[116, 102, 58].map((width, i) => (
          <S className="sk-rod-action" key={i} width={width} height={36} />
        ))}
      </div>
    </div>
  )
}

function HanoiCodeSkeleton() {
  return (
    <div className="stack">
      <div className="codecol stack hanoi-code">
        <div className="card pad">
          <S width="76%" height={20} />
          <SkeletonCode lines={8} />
          <S width="84%" height={13} />
        </div>
        <div className="card pad">
          <S width="70%" height={20} />
          <S width="84%" height={13} />
          <SkeletonText widths={['62%', '45%']} />
        </div>
      </div>
      <div className="hanoi-inspector">
        <div className="sk-summary card">
          <S width="74%" height={15} />
          <S width={14} height={14} />
        </div>
      </div>
    </div>
  )
}

function PlaybackSkeleton({ hanoi }: { hanoi: boolean }) {
  return (
    <>
      <div className="legend sk-canvas-legend">
        {Array.from({ length: hanoi ? 1 : 3 }, (_, i) => (
          <S key={i} width={hanoi ? 144 : 54} height={14} />
        ))}
        <div className="sk-predict">
          <S width={64} height={14} />
        </div>
      </div>
      <div className="controls stack">
        <div className="row timeline">
          <S width={92} height={12} />
          <div className="sk-timeline-track">
            <S height={5} />
          </div>
        </div>
        <div className="row space transport">
          <S className="sk-transport-control" width={32} height={36} />
          <div className="row sk-playback">
            <S width={30} height={32} />
            <S className="sk-play" width={107} height={40} />
            <S width={30} height={32} />
          </div>
          <S className="sk-transport-control" width={52} height={36} />
        </div>
      </div>
    </>
  )
}

function LessonOrStudio({
  lesson,
  family,
  id,
  search,
}: {
  lesson: boolean
  family: CanvasFamily
  id: string
  search: string
}) {
  const d = resolveTopic(id)
  const tab = studyView(search, lesson)
  const hanoi = family === 'hanoi'
  return (
    <div className="lab" data-study-view={tab.toLowerCase()}>
      {lesson && (
        <div className="lesson-context">
          <S width={180} height={14} />
        </div>
      )}
      <div className="labintro row space sk-lab-intro">
        <div className="row wrap sk-lab-heading-text">
          <S className="sk-lab-title" width={`min(100%, ${(d?.title.length || 12) * 0.49 + 0.75}em)`} />
          <S width={46} height={22} radius={12} />
        </div>
        <div className="row tight sk-lab-actions">
          {!!d && comparisonChoices(d).length > 0 && (
            <S className="sk-compare-action" width={98} height={36} />
          )}
          <S width={36} height={36} />
        </div>
      </div>
      <div className="lead">
        <Paragraph copy={d?.concept || 'Learn the algorithm with an interactive worked example.'} />
      </div>
      <div className="tabs sk-tabs">
        {studyViews.map((name) => (
          <span className="sk-tab" key={name} data-active={name === tab}>
            <S width={name.length * 7 + 18} height={16} />
          </span>
        ))}
      </div>
      {tab === 'Concept' ? (
        <ConceptSkeleton d={d} />
      ) : tab === 'Examples' ? (
        <DrySkeleton d={d} />
      ) : tab === 'Approaches' ? (
        <div className="grid2 learn">
          <Card>
            <S width="65%" height={24} />
            <SkeletonText />
            <S width="64%" height={20} />
            <SkeletonText />
            <SkeletonText />
            <S width="50%" height={20} />
            <SkeletonText />
            <S width="72%" />
            <S width="52%" height={22} />
            <SkeletonText />
          </Card>
          <PseudocodeSkeleton d={d} />
        </div>
      ) : tab === 'Code' ? (
        <Card>
          <div className="row wrap space">
            <S width="56%" height={24} />
            <Controls count={3} />
          </div>
          <SkeletonText widths={['84%', '60%']} />
          <SkeletonCode lines={12} />
          <SkeletonText widths={['88%', '52%']} />
        </Card>
      ) : tab === 'Notes' ? (
        <Card>
          <S width="58%" height={15} />
          <S height={144} />
          <S width="32%" height={12} />
        </Card>
      ) : tab === 'Practice' ? (
        <Card>
          <S width="42%" height={24} />
          <SkeletonText widths={['93%', '66%']} />
          <Controls count={2} />
        </Card>
      ) : (
        <>
          <div className="split sk-split" style={{ '--size': '65%' } as CSSProperties}>
            <div className="card player sk-player">
              <div className="cardhead work-toolbar">
                <S width="44%" height={20} />
                <div className="row tight">
                  <S width={32} height={36} />
                  {!hanoi && <S width={32} height={36} />}
                  <S width={28} height={32} />
                </div>
              </div>
              {!hanoi && (
                <div className="work-guide">
                  <S width="56%" height={13} />
                </div>
              )}
              <div className="studio-viewport">
                <div className="studio-scale">
                  {hanoi ? <HanoiStageSkeleton /> : <Canvas family={family} />}
                </div>
              </div>
              <PlaybackSkeleton hanoi={hanoi} />
            </div>
            <div className="sk-divider" />
            {hanoi ? <HanoiCodeSkeleton /> : <PseudocodeSkeleton d={d} />}
          </div>
          <div className="card insight">
            <SkeletonText widths={['64%', '94%']} />
            <S width="26%" height={22} />
          </div>
          <Card>
            <S width="48%" height={20} />
            <SkeletonText />
          </Card>
        </>
      )}
    </div>
  )
}

function EditorSkeleton() {
  return (
    <div className="stack page">
      <Heading sub="Your drafts stay in this profile. Run JavaScript or a TypeScript subset with a two-second limit." />
      <div className="row wrap editor-tools sk-editor-tools">
        <S className="sk-editor-starter" height={38} />
        {[120, 76, 62, 68, 92, 38].map((width, i) => (
          <S key={i} width={width} height={38} />
        ))}
      </div>
      <div className="coding-grid">
        <div className="card">
          <div className="cardhead filebar wrap">
            <S width={120} />
            <S width={62} />
            <S width={120} />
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
      <Heading
        sub={
          route === 'profiles'
            ? 'Each learner has separate progress, notes, drafts and preferences. Anyone using this browser can switch profiles. There is no password or cross-device sync.'
            : route === 'bookmarks'
              ? 'Your saved lessons and practice problems.'
              : route === 'interview preparation'
                ? 'Build a mock set. State your assumptions, explain a baseline, then justify each optimization.'
                : route === 'revision'
                  ? 'Recall the invariant first. Flip the card to check your answer, then try the quiz.'
                  : 'Manage your local learning preferences and progress.'
        }
      />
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
            <div className="row wrap sk-mock-controls">
              {['Easy', 'Medium', 'Hard'].map((name) => (
                <div className="sk-mock-number" key={name}>
                  <span className="sk-copy">{name}</span>
                  <S width={90} height={38} />
                </div>
              ))}
              <S className="sk-mock-topic" height={38} />
              <ControlShape copy="Generate set" />
            </div>
            <small className="sk-paragraph">
              Up to ten per level, limited to the problems available in the chosen topic.
            </small>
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
              <S height={36} />
              <h2>
                <span className="sk-copy">{ordered[0].title}</span>
              </h2>
              <Paragraph copy="Explain the main idea and one edge case. What must remain true at each step?" />
              <div className="row">
                <ControlShape copy="Flip" />
                <ControlShape copy="Next card" />
                <span className="sk-copy">Review lesson</span>
              </div>
            </Card>
            <Card>
              <h3>
                <span className="sk-copy">Quick check</span>
              </h3>
              <Paragraph copy={`Which time bound does this ${ordered[0].title} implementation use?`} />
              <div className="row wrap">
                {Array.from(new Set([ordered[0].time, 'O(n)', 'O(n²)', 'O(log n)']))
                  .sort()
                  .map((option) => (
                    <ControlShape key={option} copy={option} />
                  ))}
              </div>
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
            <div className="stack">
              <span className="sk-copy sk-field-label">Profile name</span>
              <S height={38} />
            </div>
            <div className="row wrap">
              <ControlShape copy="Create profile" icon />
              <ControlShape copy="Rename current" />
              {!guest && <ControlShape copy="Delete current" icon />}
            </div>
          </Card>
          <Card>
            <S width="48%" height={22} />
            <p className="sk-paragraph">
              Use <ControlShape copy="Settings" /> for this learner. A single-profile export is
              compatible with version 1. Import replaces the selected profile’s records after
              confirmation.
            </p>
            <Paragraph copy="Each domain has separate browser storage. Export JSON from the old address in the original browser, create or select a profile here, then import it in Settings." />
            <S height={36} />
            <div className="stack">
              <span className="sk-copy sk-field-label">Import all profiles</span>
              <S height={38} />
            </div>
            <small className="sk-paragraph">
              Archives contain private notes and drafts. Store them somewhere safe. Backups are never
              uploaded.
            </small>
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
        <ProblemLibrary search={search} />
      ) : route === 'problem detail' ? (
        <Detail />
      ) : route === 'visualizer directory' ? (
        <Directory visualizers search={search} />
      ) : route === 'roadmap' || route === 'lesson directory' ? (
        <Directory road={route === 'roadmap'} search={search} />
      ) : route === 'lesson' || route === 'visualization' ? (
        <LessonOrStudio
          lesson={route === 'lesson'}
          family={family}
          id={path.split('/')[2] || 'bubble'}
          search={search}
        />
      ) : route === 'coding playground' ? (
        <EditorSkeleton />
      ) : (
        <Personal route={route} />
      )}
    </SkeletonGroup>
  )
}
