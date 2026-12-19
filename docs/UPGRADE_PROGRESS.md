# DSA05 upgrade ledger

## Baseline · 18 December 2026

- Pinned main at 6b5820f4ccef36deadd43191907c40a04f8c4505 using GitHub repository ID 1501704595 (AryanJha05/DSAverse). Verified the archive against tree 91ff1c62ea0587399129f9e7f35a696b2b11c561 and reproduced the exact commit object. No earlier upgrade ledger existed. Direct Git transport failed TLS validation, so GitHub's connector and verified source archive carry the changes.
- Vercel production project dsaverse linked to the same SHA. The Yuktie domain returned the existing shell. GitHub Actions 50288125460 passed. Keep this project, repository and all aliases.
- Reviewed the complete roadmap, release and architecture documents, CI, routes, store, runner, algorithms, tests and local data. Baseline npm ci and production build passed. JS entry gzip 130.24 kB, lab 20.92 kB, editor 950.54 kB. Generic head, empty root without JS and wildcard rewrite need correction.
- Risks include stale tab writes, profile leakage, hydration mismatch, sandbox capability expansion and Vercel path handling. Preserve v1 and legacy keys and the historical reports. Keep custom code separate from catalog playback.
- Checkpoints run in numerical order. Next is phase 11. No user decision blocks implementation.

| Phase | Initial status | Scope |
| --- | --- | --- |
| 11 | IN PROGRESS | Static routes, metadata, sitemap |
| 12 | PENDING | Navigation, compatibility and missing pages |
| 13 | PENDING | Scoped profiles, imports and recovery |
| 14 | PENDING | Timed state transitions |
| 15 | PENDING | Isolated custom execution and tracing |
| 16 | PENDING | Workspace refinements |
| 17 | PENDING | Performance and responsive measurements |
| 18 | PENDING | Full QA and security review |
| 19 | PENDING | Production verification and rollback |

## Checkpoints

Entries below supersede the initial checklist. Only verified local changes are committed. The next entry records the preceding commit and its CI status. The last documentation SHA is available from main history.

### 11 · Prerender catalog pages and publish canonical route metadata

Previous main 6b5820f4ccef36deadd43191907c40a04f8c4505 · Actions 50288125460 completed success at checkpoint.

IMPLEMENTED. src/seo.ts and scripts/prerender.tsx generate 1,947 route files including 330 unique indexable URLs, 150 individual interview problems and all learning and lab topics. Thin task and private pages stay out of the sitemap. Public pages hydrate from a neutral snapshot. Query variants mount with their requested state. Production build, typecheck, lint, 267 tests and two Chromium static checks passed, including JS disabled and clean hydration on eight pages. Local missing paths and assets returned 404. Baseline Lighthouse mobile/desktop SEO was 100/100. Remeasure in phase 17. Next improve navigation.

### 12 · Preserve deep links and add topic aliases, breadcrumbs and history

Previous main 4e1b7385605d9a5e91f49704f16867b955caab79 · Actions 50297122066 in_progress  at checkpoint.

IMPLEMENTED. Nested lessons, labs and exercises keep stable IDs. 168 readable aliases share existing canonicals. Tab views, module filters, challenge days, page state and browser history round-trip. Missing URLs have a useful 404, and private and static files bypass the SPA. Production build, lint, 267 tests and 3 Playwright checks passed including hydration, back and forward, refresh and return codes. The previous release returned the expected production learning HTML and sitemap. Next migrate local profiles.

### 13 · Isolate local learners and migrate version-one backups safely

Previous main a00cb25a82ce560beb45b06f2c0e4041cb06d50c · Actions 50297511573 in_progress  at checkpoint.

IMPLEMENTED. Guest plus up to 15 named profiles use one validated atomic localStorage value (292 characters empty). This fits small progress records and avoids partial multi-key writes. Old keys remain untouched. Quota errors keep session edits exportable. Stale tabs are blocked on detected conflict. No cross-origin transfer occurs. Typecheck, lint, 272 tests and 6 Playwright checks passed including archive restore, guest separation, legacy data, stale tabs, runner and hydration. Phase 11 CI passed and its Vercel deployment returned real 404s on an unknown page and asset. Next add GSAP transitions.

### 14 · Animate deterministic snapshots with scoped GSAP timelines

Previous main 98054f054fb4fd5bf9204b4eb7c2f722e4c88a3c · Actions 50297942072 in_progress  at checkpoint.

IMPLEMENTED. GSAP 3.15.1 under its standard no-charge license loads on interaction. A scoped layout hook matches value occurrences, handles insert/remove transitions, highlights active graph nodes, call frames, pointers and table edits. Playback remains owned by the deterministic cursor. Scrubbing, reset and reduced motion bypass transitions. Timelines are reverted on every interruption. Lint, build, 273 tests and four targeted browser tests passed. Performance measurements follow in phase 17. Phase 12 Actions 50297511573 succeeded. Next isolate edited programs.

### 15 · Isolate edited JS and TypeScript execution and replay bounded source traces

Previous main 5d47aef27476a06c89bc9101f0dea5909674f8e7 · Actions 50298269974 completed success at checkpoint.

Replaced the JS worker with a locally bundled QuickJS VM in a disposable worker inside the opaque sandbox. Added a restricted, location-aware parser, trace schema, input, console, replay, Monaco highlighting and cancellation. See EXECUTION.md for the language study and limits. Java, Python and C++ remain read/edit/download. Typecheck, lint, build (2,115 paths), 277 tests including all 87 JS starters and three browser checks passed. Fixed timeout errors appearing as [object Object] and reran. Network, storage, runaway loops and cancellation checked. Prior phases 11–14 now green on Actions. Next is the workspace UI.

### 16 · Refine learner navigation, path progress and editor controls

Previous main 8f107c1435a5a015c8710b1b3538c60819d8d7a6 · Actions 50299335882 in_progress  at checkpoint.

Refined spacing and contrast in both themes. Kept the layered logo and compact workspace, added keyboard search guidance, profile name, visible panel grip, lesson module link, scoped picker, path progress and empty results, applied filters, activity summary, starter selector, editor height and execution modes. Lint, typecheck, build, 277 tests and 7 browser checks passed (including 320 and 1440px). Reviewed new lab, editor, library, roadmap and mobile screenshots locally. Vercel READY at phase 15. Next measure the expanded viewport matrix and page performance.

### 17 · Defer source examples and measure responsive lab performance

Previous main 11a7f2368d2a3c24f20f7d0bed8194e1d856b7b3 · Actions 50299759902 completed success at checkpoint.

Improved graph panning, short landscape screens, touch controls and selected-tab visibility. Scoped draft subscriptions and preloaded the primary font and lab on relevant pages. Examples now load with Code. Existing pagination (20 rows) and palette cap (50) make list virtualization unnecessary. Lint, build, 277 unit tests and all ten targeted browser tests passed, including 7 widths × 2 orientations × 2 themes × 6 routes. Measurements in measurements.json. Initial gzip JS fell from 178728 to 163713 bytes. Lighthouse 12.8.2 mobile 94 to 96, LCP 2689 to 2429 ms. Desktop 100 both runs. SEO and accessibility 100 in all four. Post-upgrade 4× playback p95 frame interval 16.8 ms, max 50 ms. Two-frame p95 71.7 ms is a lab proxy only. No field INP. Actions for 15 and 16 succeeded. Next run clean QA and security checks.

## Branding checkpoint

The owner selected DSA05 and assigned https://dsa05.vercel.app/ as the new canonical domain. Historical results above remain tied to their original commits and domain. Existing storage keys, backup schema, aliases, and upgrade checkpoints are intentionally preserved. Re-run CI and verify the new domain in phase 18/19; do not treat the previous measurements as validation of the rebrand.

## Recovery · DSA05 website cycle

Milestone A recovered main 61dcf1c70d570b2b24b257ebe0a66228b30f1932. GitHub ID 1501704595 now resolves to AryanJha05/DSA05. The rename commit follows phase 17 at 1801e1dacf3bc30590f2abb7e5428f6460b1c8db. Actions 50300285187 and 50301956693 passed. Production dpl_FdKgWzXQqEEbuKVUeYJuyddRvjFP was READY at the rename commit on dsa05.vercel.app. Vercel still reported the previous repository slug in its commit metadata. Verify the next automatic deployment by SHA.

Phases 11–17 are present. No phase 18 or 19 commit existed. The interrupted phase 18 run had 36 of 39 browser tests passing before fixes to two accessibility assertions and an early theme click. Its follow-up stopped at the audit stage. The draft security, hydration and testing work is saved separately for reconciliation. Follow [the website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md) for milestones A–H and final QA. The new public homepage supersedes the old lab-at-root behavior.

### B · Reconcile the interrupted security and accessibility changes

Parent f7709c0bcf257dacc84ee7e88a094ae4918b8df6. Recovered the phase 18 draft over the new brand. Retained vault keys, fixed the inspector origin, aligned visible and accessible names, bounded trace expansion, separated page and iframe policies, and guarded slow hydration. Reproduced an extra click after keyboard search and prevented the Enter default. Lint, typecheck, 279 tests, production build with 2,115 HTML pages and nine focused Chromium tests passed after the fix. Vercel reported the new DSA05 repo on the existing project. Full QA remains open. Next implement C and keep /lab/bubble functional. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

### C · Open DSA05 on a public learning homepage

Parent 81494a6fd3faf5e0f3669c47abd6ada40116d1d7. Added the branded public layout, a small independent insertion-sort preview, real counts, course workflow, curriculum, featured labs, language matrix, paths and footer. Included landing destinations for catalog, about and privacy so CTAs work on this commit. Updated metadata, prerender and test assumptions. Lint, build, 279 unit tests and 6 focused browser checks passed, including disabled JS, axe and lab playback. Inspected desktop, tablet and phone. A transient sidebar resize at 320px was corrected and retested on 5 widths. Next verify route boundaries, discovery, keyboard search, back and forward in D. E–H pending. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

### D · Verify public navigation, workspace discovery and deep links

Parent a41623cad940622ce3656d80446be18762fae53e. Extended keyboard search with lessons and information pages. Catalog filters, workspace breadcrumbs, mobile menus, history and starter aliases now have browser checks. The build also verifies internal page destinations and metadata, and renders the useful 404 without scripts. Typecheck, lint, build, 279 tests and six Chromium flows passed. C deployed as dpl_G6F1vt2aeJAhGu2Cfef6EBwXErCm. Next refine page-level study and practice workflows in E, then integration, QA and production checks. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

### E · Personalize study and practice and place test cases beside the editor

Parent c65a4841826291cc3d32414d8ce7305a495d12ac. Dashboard resumes the current learner’s lesson, links to their study queue and preserves a useful empty state. Added completion and difficulty filters, shareable pattern search, practice result ranges, due-first revision, mock-set feedback and responsive side-by-side editing. Kept the existing playback, lessons, bookmarks, profile and backup controls. Build, lint, typecheck, 279 tests and nine targeted browser tests passed. Reviewed dashboard, visualizer list, editor and light-mode landing page. Next measure performance, test all ten widths and integrate release checks in F. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

### F · Test responsive layouts, record performance and disable dynamic validation probes

Parent 7b1c49b027bac8e30cf0554dcceefc9e4092068a. All 10 widths passed both orientations and themes on nine routes. A Zod feature probe raised a DevTools CSP issue. Enabled jitless validation, kept the CSP intact and added a regression check. Lint, build, 279 tests and five integration checks passed. Lighthouse mobile and desktop performance 96 and 100 with accessibility, SEO and best practices 100 each. See website-measurements.json and website captures. Updated README, architecture, design and deployment guidance. Next run the full clean release suite for G, then verify H on production. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

### G · Guard active trace contrast and verify the browser release candidate

Parent 0eed8316824a5e06c00e6bd1f4a229de122caadd. Two clean 51-test runs passed before adding the phone trace assertion. The extra scan found low contrast on highlighted syntax. Switched to an edge marker and reran the new test on six mobile routes in both themes. All five access tests passed on the corrected build. Clean npm ci, typecheck, lint, 279 tests, content validation, three-language compiler checks, build and npm audit passed with zero known vulnerabilities. All 21 sampled external URLs returned HTTP 200. Refreshed the playground capture. The expanded 52-test sweep is running. Next close phase 18 on its results and compare the new main deployment and interactive behavior for H. See [website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md).

## Release closure · 19 December 2026

This entry supersedes the earlier pending statuses. The clean checkout matched [83f387e9b4d6034c1268cd9db99e623ce64e9e8c](https://github.com/AryanJha05/DSA05/commit/83f387e9b4d6034c1268cd9db99e623ce64e9e8c). No newer application changes or uncommitted edits needed recovery. The final checkpoint changes documentation and response evidence only.

### 18 · Comprehensive QA complete (G)

Recovered the 52-test run and checked [Actions 50355893720](https://github.com/AryanJha05/DSA05/actions/runs/50355893720/job/155344996176), including its checkout and individual step results. Both runs passed 279 unit and component tests and 52 browser tests with no failures or skips. The prior 51-test runs remain historical. The additional mobile contrast case covers the running editor. The build checked 2,202 route documents and 333 canonical pages. Typecheck, lint, content validation and all 348 examples passed. Local npm audit found no known vulnerabilities. The optional sample returned HTTP 200 for 21/21 links.

### 19 · Vercel release complete (H)

Verified production deployment [dpl_6vVj1gEebNXmWUzWbU7agNVEx6XS](https://vercel.com/aryan-jha-s-projects/dsaverse/6vVj1gEebNXmWUzWbU7agNVEx6XS) against the same application SHA on main. The verified canonical domain served the public homepage, deep links, sandbox and mobile navigation. Two isolated live browser runs passed, including theme changes, profile isolation, progress recovery, execution, practice and playback. [HTTP evidence](production-checks.json) covers 24 successful responses and three expected 404s. No manual redeployment was necessary.

No mandatory work is pending. [Final report](FINAL_UPGRADE_REPORT.md) contains test scope, performance, limitations and optional work. [Deployment instructions](DEPLOYMENT.md) include rollback. Preserve all existing learner keys and aliases.

## Phase 20 · Advanced SEO and organic discovery

The owner verified the Google Search Console URL-prefix property, submitted the sitemap (333 discovered URLs), and observed an indexed homepage. A manual recrawl request encountered a daily quota. The previous Google proof deployment and build-inspector correction are preserved. Phase 20 strengthens brand-first metadata, WebSite identity, breadcrumb markup, genuine preview imagery, useful on-page educational copy and automated SEO validation without changing routes or the learner engine. See [Phase 20 scope and verification](SEO_PHASE_20.md). CI and production results must be checked against the Phase 20 commit; organic ranking remains an ongoing external outcome.
