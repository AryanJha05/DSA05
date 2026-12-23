# DSA05 skeleton loading system

## Loading audit and design

The baseline is the released Phase 23 commit `f0d8f0b025019f9124e7a1f4917de370b30c1517`. The released route boundary showed a generic two-block workspace loader. Dashboard practice statistics and lazy lesson examples used text-only fallbacks. The Monaco editor and algorithm engine are delivered as route chunks, while their available controls and synchronous calculations do not need additional loading state. Public pages have no asynchronous demonstration boundary and retain the existing prerendered content and startup behavior.

## Architecture

- `components/Skeleton.tsx`: composable decorative rectangle/circle/text primitives, group, code, card and chart layouts. The group announces one status and marks the loading region busy; all decorative shapes are hidden from assistive technology.
- `components/RouteSkeleton.tsx`: pathname-based route selection and lightweight algorithm-family selection using the existing catalog. Dashboard layout respects the fresh/nonempty learner distinction. Existing grids, cards, rows, tabs, problem rows, canvas and editor containers provide responsive alignment.
- `components/skeleton.css` and `route-skeleton.css`: native color tokens, 1.8-second CSS transform shimmer, theme-specific highlights, reduced-motion static placeholders, bounded shapes.
- `Shell.tsx`: Suspense fallback only in the workspace content boundary. Sidebar, header, breadcrumbs and existing focus handling stay mounted. Indexed educational HTML is retained for unchanged views; meaningful query changes mask only stale view content during startup.
- `Dashboard.tsx` and `Lab.tsx`: localized deferred statistics and code-example fallbacks. Existing content remains visible.
- The playground fallback reserves the default editor height (48dvh, clamped), file bar, gutter, toolbar and execution panels while its lazy module loads. The existing synchronous Monaco creation and draft lifecycle are unchanged.

## Lifecycle

A genuine suspended import renders the corresponding placeholder; ready/cached content renders normally with no artificial wait or timer. Synchronous filter changes do not suspend. Rejected lazy imports remove the fallback and enter the existing error boundary. Initial static educational content is preserved until hydration when the view is unchanged. The stable startup recovery script clears private placeholders or masks stale query content on failure. No algorithm traces, data schemas, canonical URL policy or dependencies change.

## Verification

Tests intercept actual built JavaScript chunks and hold them only in the test browser. Capture loading and completed views using the same viewport. Verify busy/hidden semantics, bounded placeholder elements, shell stability, cached route behavior, reduced motion, theme, responsive widths, failed chunk recovery and static hydration. The normal Quality workflow remains required. Compare actual candidate performance with the released baseline under the same test conditions before release. The protected Vercel preview must be verified separately; previous release exceptions do not automatically transfer.

## Limits

Skeletons are structural approximations, not fake educational output. Content-dependent card heights and filtered result lengths can vary. Static SVG topology placeholders intentionally do not represent real algorithm states. Public HTML and synchronously available data are not replaced by skeletons. Browser/device evidence and performance results belong in the release PR; do not claim unexecuted tests.

## Checkpoint evidence

GitHub Actions run [51357050070](https://github.com/AryanJha05/DSA05/actions/runs/51357050070) passed typechecking, lint, 338 unit tests, the 5,239-route build with 333 indexable canonical URLs, and all 11 skeleton browser tests. Its [evidence archive](https://github.com/AryanJha05/DSA05/actions/runs/51357050070/artifacts/17671314681) contains actual browser screenshots and recordings. Seven delayed route tests checked 11 viewport widths plus landscape, theme switching, reduced motion and completed-page replacement. The suite also checked cached navigation, failed chunk recovery, prerender preservation, local code loading and populated dashboard statistics. The earlier build failure was corrected by moving CSS imports to the browser entry; narrow viewport overflow was corrected by aligning skeleton grids and disabling the desktop margin transition at the mobile breakpoint. The temporary checkpoint workflow is excluded from the release tree. Final Quality CI and preview verification remain mandatory before merge.

## Independent QA corrections — PR #10

Original independent audit: [51368524498](https://github.com/AryanJha05/DSA05/actions/runs/51368524498), [findings](https://github.com/AryanJha05/DSA05/pull/10#issuecomment-7998293461), feature checkpoint `21711e08c91328af247bc431d99793fb7948b3c5`. This remains the same development branch and draft PR, not a new release phase.

| Defect | Root cause | Correction |
| --- | --- | --- |
| P0 blank private startup | Private HTML had an empty root | Render an inert, privacy-safe static workspace shell and a single loading announcement, retaining noindex; replace on initialization without duplicating the shell. |
| P0 query navigation | Any search string discarded static content | Share view classification; preserve unchanged education and mask stale view-specific sections before the entry initializes. |
| P0 public navigation | Full-page lazy Public boundary | Render the existing synchronous public content directly; keep real header, footer, and education. |
| P1 lesson geometry | Single concept placeholder and unrelated row layout | Share seven study-view definitions and compare eligibility; use actual study grid, title/actions, dry-run, code, notes, practice and visualization structures. |
| P1 Hanoi | Generic visualizer player | Dedicated rod controls, shared 556:343 SVG canvas, static rods, transfer/count/progress, playback, Java and recursive-call panels. |
| P1 workspace layout | Generic headers/controls or mismatched row components | Use real grid/row/card classes, text flow, facet and rating controls, lesson milestones, editor file bar and toolbar. |
| P2 shimmer/failure | Immediate animation and incomplete startup lifecycle | Native 1.8s CSS transform animation with 120ms onset; reduced motion static; no production delay; clear failed startup loading state. |

Changes: `src/Shell.tsx`, `src/main.tsx`, `scripts/prerender.tsx`, `public/startup.js`, `src/components/{RouteSkeleton.tsx,loading-view.ts,route-skeleton.css,skeleton.css}`, `src/features/{Lab.tsx,session.ts}`, `tests/skeleton-acceptance.{test.tsx,spec.ts}` and this document. Implementation commits: a0e8e7c, 3433891, e167ed2, b54bd7f, 6827840. No new dependency, data schema, algorithm trace or public canonical policy.

### Geometry (actual pixels, 390px viewport)

| Corresponding region | Baseline skeleton / actual | Refined skeleton / actual | Absolute refined difference |
| --- | ---: | ---: | ---: |
| Binary Search concept grid | 548 / 1085 | 1071 / 1085 | 14 (1.3%) |
| Hanoi player | 480 / 692 | 676 / 692 | 16 (2.3%) |
| Dijkstra player | 516 / 582 | 571 / 582 | 11 (1.9%) |
| BST player | 480 / 491 | 509 / 491 | 18 (3.7%) |
| Monaco editor | 405 / 405 | 405 / 405 | 0 |
| Dashboard first card group | 445 / 526 | 475 / 526 | 51 (9.7%) |
| Problem filter toolbar | — | 118 / 118 | 0 |
| Visualizer directory toolbar | — | 114 / 113 | 1 (0.9%) |

Desktop 1440px: concept 681/708 (3.8%), Hanoi player 820/837 (2.0%), graph 726/730 (0.5%), tree 664/660 (0.6%), editor 470/470. Hanoi SVG 340×210 mobile and 683×375 desktop matches exactly; graph/tree canvas height matches at 212/340px and mobile width differs 8px (2.3%). Studio toolbars match exactly. Editor toolbar 130/124 mobile and 38/36 desktop; editor itself remains fixed. The geometry targets apply to comparable predictable regions, not total educational content. Dashboard, profile, interview, revision and full stacked studio cards have residual content-dependent height differences: e.g. mobile profile 689/770, interview 272/318, revision 540/465, graph whole split 928/1106. Do not pad or clip content to falsify these measurements. Independent tester must assess whether these approximations are visually acceptable; they are not blanket 5% passes.

### Evidence and performance

- [First corrected audit and browser run](https://github.com/AryanJha05/DSA05/actions/runs/51376057591): 348 unit/component, 33 targeted browser tests passed; all 33 observations reproduced. [90 screenshots and 36 WebM recordings](https://github.com/AryanJha05/DSA05/actions/runs/51376057591/artifacts/17681865277).
- [Refined audit](https://github.com/AryanJha05/DSA05/actions/runs/51378139865): 348 unit/component passed; 32/33 targeted passed, one ambiguous back-link locator matched three valid anchors (fixed by scoping to main). All 33 independent observations completed. [63 fresh screenshots and geometry/CLS JSON](https://github.com/AryanJha05/DSA05/actions/runs/51378139865/artifacts/17680888940), [targeted recordings including failure evidence](https://github.com/AryanJha05/DSA05/actions/runs/51378139865/artifacts/17681427422). All 11 requested width checks (320–2560) and landscape, dark/light/reduced motion, automated axe checks of dashboard/Hanoi loading states passed in the refined run. This is automated accessibility coverage, not a complete manual audit.
- Layout Shift API session-window calculation excludes recent user input; maximum measured candidate transition CLS 0.0004003118, most zero. Small CLS does not erase geometric differences.
- [Paired performance](https://github.com/AryanJha05/DSA05/actions/runs/51378139715) / [raw reports and screenshots](https://github.com/AryanJha05/DSA05/actions/runs/51378139715/artifacts/17682665528): same-runner three-run median against released main. Mobile Lighthouse LCP 905→904ms, desktop 245→248ms; all median performance/accessibility/best practices/SEO scores 100; CLS 0 both. Mobile TBT 9.5→14.5ms. Entry JS gzip 136693→155243 bytes (+18550, +13.6%); CSS gzip 16563→18262 (+1699). Eager public content increases entry size but removes its cold public fallback. These are controlled lab results, not field guarantees.
- Build verified 5239 routes / 333 canonical indexable URLs. Protected preview HTTP checked private startup placeholders, noindex, and real public/indexed headings; browser authentication remains a separate gate. No production protection settings changed. Final feature-head Quality and targeted recheck are separate checks; do not infer their results from these artifacts.
- PR [#10](https://github.com/AryanJha05/DSA05/pull/10) stays draft. No merge, no production deployment, no reuse of earlier preview waiver. Verification workflows and audit artifacts stay on QA-only branches. Short loads may show a brief static shape (shimmer starts after 120ms); ready content is never deliberately held.

### Final acceptance refinement (pending verification)

Independent inspection of the refined audit's original mobile screenshot pairs found decorative text showing through the profile/interview/revision placeholder bars, and control layout mismatches in the four remaining personal sections. The refined candidate preserves existing text flow and button typography using non-focusable decorative shapes; uses the dashboard's public lesson copy, matching review/quiz button wrapping, interview count/topic control arrangement, and profile backup text structure. No full-card fixed heights, changes to actual learner controls, or data/schema changes. New browser regressions check invisible decorative copy, inert shapes, width parity and overflow, and record paired personal-region geometry and screenshots. Repeat exact-head acceptance before release; previous geometry and CI evidence apply to the earlier checkpoint only.
