# DSA05 — Implementation roadmap: phases 11–19

**Status: REQUIREMENTS / IN PROGRESS.** See UPGRADE_PROGRESS.md for verified checkpoints. This is the authoritative handoff for the next GPT-6 Astra Extra High development session. Continue from the latest verified checkpoint when explicitly instructed. Do not mark a phase complete without reproducible evidence.

- Brand: **DSA05**; canonical production URL: https://dsa05.vercel.app/
- Existing GitHub repository ID: 1501704595; work on its current main branch. Resolve the current repository name before starting; the requested repository rename is DSA05. Do not create a replacement repository or rewrite history.
- Existing release baseline before rebranding: `86fa7367dc88f2960cca60028946f64707af3a2d`. Read the latest main, README, ARCHITECTURE.md, IMPLEMENTATION_PLAN.md, PROGRESS.md, COVERAGE.md, FINAL_IMPLEMENTATION_REPORT.md and actual source. Do not assume the baseline remains HEAD.
- Current measured historical release: React + TypeScript + Vite, React Router, Zustand + Zod, Monaco, 22 modules, 87 worked guides and deterministic visualizers, 1,671 problem links, Java-first with Python/C++/JavaScript examples. The historical release is not evidence that these future phases are complete.

## Non-negotiable scope

Preserve working functionality, routes, curriculum, stable content IDs, language examples, practice data, existing progress and the established visual identity. Improve incrementally; do not rewrite from scratch. Remain a frontend-only static application with all necessary content and assets bundled locally. No backend, database service, server-side auth, serverless functions, external code-execution service, mandatory API key, paid API or telemetry. Use free, compatible, maintained dependencies with verified licenses. Hosting is Vercel only; do not create Cloudflare infrastructure. No paid resource provisioning. Keep existing public URLs functional where possible; use DSA05 as canonical URL. No unrelated changes to other projects.

Java remains default. Offer honest language support and clearly distinguish actual execution, precomputed traces, and illustrative visualization. Local profiles are not secure authentication and do not sync across devices. Never silently delete, overwrite or transmit learner records. Export/import remains available and compatible.

## Phase 11 — SEO and static prerendering

- Audit current routes, title/description, robots.txt, site structure and current build output. Create deterministic route metadata from catalog IDs, with unique title, description, canonical URL and appropriate Open Graph/Twitter tags; no false claims about lesson coverage or rankings.
- Prerender public learning pages, roadmap, catalog and suitable lab/problem pages at build time using a compatible static approach. Preserve Vite static output, React hydration and deep links; avoid accessing browser-only APIs during prerender. Personal dashboards, settings, drafts and profile routes must not expose personal data to crawlers; apply noindex where appropriate.
- Generate sitemap from valid public canonical routes and robots.txt referencing it. Set real canonical URLs to dsa05.vercel.app, not deployment-preview aliases; avoid duplicate indexing. Provide accessible metadata, internal links, semantic headings and appropriate structured data only where content qualifies.
- Verify rendered HTML without JS, unique metadata, sitemap route integrity, no invalid/indexed private URLs, no hydration errors, actual status behavior on unknown routes, and record Lighthouse SEO metrics (aim for 100 where feasible; report measured values, not promises).

## Phase 12 — Routing and navigation

- Audit and preserve current React Router route IDs, direct refreshes and existing links; introduce meaningful nested routes and lazy boundaries where beneficial, descriptive slugs or compatible aliases, search params for shareable filters, breadcrumbs, loading/error states and a useful 404.
- Keep Vercel static deep-link handling and /runner.html, JS/CSS assets and prerendered routes correct; no indiscriminate fallback masking missing assets. Verify back/forward, direct links, route restoration, keyboard search, route-specific metadata and accessibility. No hash-only migration or broken old links.

## Phase 13 — Local learner profiles and persistence

- Design separate optional local learner profiles; default guest remains available. Profile switch, create, rename, delete with confirmation; protect against duplicate IDs and invalid input. Scope progress, solved/attempted/bookmarked, notes, drafts, quizzes, review, activity, goals, preferences and relevant history per profile.
- Use versioned localStorage or IndexedDB according to measured size and complexity; use existing Zustand/Zod, transaction-safe migrations, quotas and error recovery. Preserve current yuktie.v1 and legacy same-origin records; migrate into a default profile, never overwrite valid new data or remove legacy backup prematurely. Keep existing JSON version 1 import support, validated profile-level and full backup export/import, conflict rules and explicit destructive confirmation.
- Explain browser-origin separation, no login or cross-device sync, and how to transfer previous-domain backups. Test multiple profiles, refresh, corruption, storage denied/full, old backups, import/export round trip and no data leakage across profiles or into runner.

## Phase 14 — GSAP-powered realistic visualizations

- Audit deterministic frame model before introducing GSAP. Render actual algorithm states, not decorative simulations; animate compare, swap, insert/remove, traversal, pointers, recursion call stacks, DP cells, graph visits, heap/tree operations and linked structures where relevant.
- Add scoped GSAP timelines with safe lifecycle cleanup; no mutation of algorithm source state. Synchronize playback, speed, pause, step, rewind, scrub, reset, compare, custom input and code line highlighting; avoid racing timelines or stale callbacks. Respect reduced motion and allow immediate frame rendering. Maintain deterministic results and accessible text explanations.
- Test replay and reverse boundaries, speed changes, route unmount, reduced motion, rapid input changes, mobile and dense structures; measure frame time and memory. Keep existing visualizer coverage and validate against independent expected results.

## Phase 15 — Custom code execution and visualization

- Audit existing Monaco and sandboxed runner: JavaScript solve(input) already runs in a disposable worker; the current lab trace is independent of edited code. Preserve this distinction until real trace support is implemented.
- Design a versioned bounded trace event contract (line, variables, operation, indices, structure snapshot/delta, result/error). Separate execution, trace validation and rendering. Instrument a documented safe subset of JS/TS via a parser/transpiler, map source locations, support input and console output, detect unsupported constructs, provide explicit manual trace helpers where appropriate.
- Explore browser-only Python (e.g. Pyodide loaded on demand with bundled/pinned assets); investigate a practical limited Java subset or browser-compatible interpreter/WASM compiler, and feasibility of C++. Never claim arbitrary Java/C++ execution unless proven; preserve existing reading/editing/download mode for unsupported languages. Avoid fake traces or presenting precomputed examples as execution. Report feasibility and limitations by language; prioritize secure working JS/TS first.
- Treat code as untrusted. Use isolated sandboxed origin/worker, strict message schema and sender checks, no access to app storage or DOM, block network/exfiltration and unauthorized capabilities, time and event/output limits, terminate runaway code, bound memory where possible, lazy-load runtimes. Do not use eval in the main app context. Test infinite loops, malformed/oversized traces, exceptions, attempted data access, network attempts, timeout, cancellation and output consistency; document browser sandbox limits. No external runner/backend.

## Phase 16 — Premium UI/UX

- Audit current dark/light themes and shared components; preserve the existing functional workspace and content. Improve visual hierarchy, typography, spacing, token system, navigation, search, editor, lab, lesson, problems, roadmap and dashboard with a cohesive original developer-oriented design.
- Favor restrained accents, meaningful motion, compact usable interfaces; avoid excessive gradients, glassmorphism, glow, generic giant heroes, repetitive cards, distractions and empty whitespace. Use consistent focus/hover/disabled/loading/error/empty states. No copying proprietary UI or assets.
- Ensure all existing controls remain discoverable and keyboard usable. Use collapsible desktop sidebar, optional topic navigation, practical adjustable editor/visualization panels and mobile drawers; maintain feature parity. Update branding, favicon and documentation if needed without breaking progress.

## Phase 17 — Responsiveness, smoothness and performance

- Test 320, 375, 390, 768, 1024, 1440 and 1920px, portrait and landscape, and touch/keyboard use. Adapt panels, SVG/canvas, controls, dense graphs, tables and code; horizontal scroll only where appropriate; no unintended page overflow or cut-off content.
- Profile initial load and interactions, lazy-load Monaco, animation and optional language runtimes; split routes and chunks, minimize unnecessary React renders, virtualize large lists where measured benefit exists. Keep stable layout, reduced motion, responsive input, clean animation cleanup, offline-friendly local content where practical.
- Record before/after bundle sizes, Lighthouse mobile/desktop metrics, console errors, performance traces and accessibility. Aim for LCP <=2.5s, INP <=200ms, CLS <=0.1 under documented test conditions; distinguish lab metrics from field data and report gaps honestly.

## Phase 18 — Comprehensive QA, security and accessibility

- Maintain and expand unit/component tests, deterministic algorithm traces, content validator, four-language examples, Playwright integration and axe checks. Test profiles, backups/migrations, SEO output, navigation, animation controls, editor sandbox, performance and seven widths in both themes.
- Run npm ci, npm run typecheck, npm run lint, npm test, npm run validate, python3 scripts/check_examples.py, npm run build, npm run e2e, npm audit and optional rate-limited npm run links. Use the existing Node/JDK/Python/C++ and Chromium requirements in README/CI; preserve lockfile reproducibility. Document exact commands, environment, counts and failures.
- Review CSP/runner isolation, dependency vulnerabilities, XSS, malformed inputs, external links, storage quotas and resource exhaustion; do not weaken sandbox to make a demo work. Check WCAG 2.2 AA with automation plus keyboard/focus, screen reader spot checks, color contrast, motion and touch target review. Fix regressions before release; label blocked, skipped and manual-only tests accurately.

## Phase 19 — Production release and verification

- Keep Vercel as the only host. Validate production Vite configuration, static assets, headers, deep links, runner, canonical metadata, sitemap and robots on production output; ensure no secret or personal data in the bundle.
- Inspect connected Vercel project and Git repository identity, production branch main and new canonical domain. Preserve deployment integration after repository rename. Use existing project; avoid duplicate projects, paid services and Cloudflare. Deploy only with authorization for this future implementation cycle (normal Git auto-deploy may run on main pushes).
- Verify exact deployed commit and READY state, then exercise public URL and representative direct routes, actual JS runner, mobile rendering, SEO HTML, profile migration, browser console and old links. A verified domain alone is not proof of public rendering. Do not claim tests or production verification without actual results. Record rollback instructions, known limitations, screenshots and links to CI/deployment.

## Execution protocol for the next agent

1. Fetch and inspect latest main, repository status, existing reports and CI; verify the current URL. Create or update `docs/UPGRADE_PROGRESS.md` before implementation with baseline SHA, phase checklist, actual status, decisions, risks, blockers, test evidence and next checkpoint. Reuse an existing progress file rather than duplicate work.
2. Implement sequentially in small reviewable checkpoints; use stable IDs, avoid unrelated changes, add tests with each phase. Commit meaningful changes to main only after local verification; do not force-push. Check CI after each checkpoint and record actual SHA. On interrupted work, inspect Git state and progress ledger, recover safely, and resume exactly where stopped.
3. Keep `docs/UPGRADE_PLAN.md` as requirements; update progress and architecture/README where behavior changes. Do not overwrite historical release evidence. For every phase list implemented, verified, pending, blocked and intentionally unsupported items with concrete evidence.
4. Final deliverables: working source, tests, updated documentation, refreshed screenshots, final verification report and public production URL. Explain supported languages, privacy/storage limits, migration path, measured performance and known defects. Never silently reduce scope or invent coverage; record trade-offs when a browser-only capability cannot be safely delivered.

## Resume prompt

Read `docs/UPGRADE_PLAN.md` and latest `docs/UPGRADE_PROGRESS.md` (create if absent), inspect the current repository and execute phases 11–19 under the above constraints. Recover any previous work, verify baseline, implement incrementally, run all relevant tests, commit/push verified checkpoints and maintain evidence. Do not claim completion for unimplemented or unverified work.
