# DSA05 skeleton loading system

## Loading audit and design

The baseline is the released Phase 23 commit `f0d8f0b025019f9124e7a1f4917de370b30c1517`. The route boundary previously showed a generic two-block workspace loader. Dashboard practice statistics and lazy lesson examples used text-only fallbacks. The Monaco editor and algorithm engine are delivered as route chunks, while their available controls and synchronous calculations do not need additional loading state. Public pages have no asynchronous demonstration boundary and retain the existing prerendered content and startup behavior.

## Architecture

- `components/Skeleton.tsx`: composable decorative rectangle/circle/text primitives, group, code, card and chart layouts. The group announces one status and marks the loading region busy; all decorative shapes are hidden from assistive technology.
- `components/RouteSkeleton.tsx`: pathname-based route selection and lightweight algorithm-family selection using the existing catalog. Dashboard layout respects the fresh/nonempty learner distinction. Existing grids, cards, rows, tabs, problem rows, canvas and editor containers provide responsive alignment.
- `components/skeleton.css` and `route-skeleton.css`: native color tokens, 1.8-second CSS transform shimmer, theme-specific highlights, reduced-motion static placeholders, bounded shapes.
- `Shell.tsx`: Suspense fallback only in the workspace content boundary. Sidebar, header, breadcrumbs and existing focus handling stay mounted. Indexed initial HTML and hydration are untouched.
- `Dashboard.tsx` and `Lab.tsx`: localized deferred statistics and code-example fallbacks. Existing content remains visible.
- The playground fallback reserves the default editor height (48dvh, clamped), file bar, gutter, toolbar and execution panels while its lazy module loads. The existing synchronous Monaco creation and draft lifecycle are unchanged.

## Lifecycle

A genuine suspended import renders the corresponding placeholder; ready/cached content renders normally with no artificial wait or timer. Synchronous filter changes do not suspend. Rejected lazy imports remove the fallback and enter the existing error boundary. Initial static educational content is preserved until hydration; the stable startup recovery script remains unchanged. No algorithm traces, data schemas, canonical URL policy or dependencies change.

## Verification

Tests intercept actual built JavaScript chunks and hold them only in the test browser. Capture loading and completed views using the same viewport. Verify busy/hidden semantics, bounded placeholder elements, shell stability, cached route behavior, reduced motion, theme, responsive widths, failed chunk recovery and static hydration. The normal Quality workflow remains required. Compare actual candidate performance with the released baseline under the same test conditions before release. The protected Vercel preview must be verified separately; previous release exceptions do not automatically transfer.

## Limits

Skeletons are structural approximations, not fake educational output. Content-dependent card heights and filtered result lengths can vary. Static SVG topology placeholders intentionally do not represent real algorithm states. Public HTML and synchronously available data are not replaced by skeletons. Browser/device evidence and performance results belong in the release PR; do not claim unexecuted tests.
