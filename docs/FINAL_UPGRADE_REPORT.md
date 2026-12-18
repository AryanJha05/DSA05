# DSA05 · Final upgrade report

[Production](https://dsa05.vercel.app/) · [Source and history](https://github.com/AryanJha05/DSA05/commits/main/) · [Website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md) · [Upgrade ledger](UPGRADE_PROGRESS.md) · [Screenshots](website)

## Recovery and implementation

The repository’s stable ID is 1501704595. GitHub resolved it to [AryanJha05/DSA05](https://github.com/AryanJha05/DSA05). Recovery matched main `61dcf1c70d570b2b24b257ebe0a66228b30f1932`, one commit newer than the interrupted checkout. The original phases 11–17 introduced static HTML, compatible aliases, local profiles, GSAP transitions, bounded edited-code execution, workspace controls and performance measurement. The new cycle preserved those implementations. An uncommitted security and accessibility patch was reconciled over the owner’s rename.

The root now introduces DSA05. A small insertion-sort example runs inside the page. It neither opens the algorithm lab nor records a lesson visit. [Bubble Sort](https://dsa05.vercel.app/lab/bubble) retains its own workspace. Public pages use top navigation and a footer. Workspace pages retain the drawer, sidebar, search, breadcrumbs, theme and learner controls. The [visualizer catalog](https://dsa05.vercel.app/visualizers) lists only implemented labs. Filter lessons by topic, level and completion. Resume an actual lesson from the dashboard. Large displays place test input and output alongside Monaco.

| Checkpoint | Verified source | GitHub Actions |
| --- | --- | --- |
| Previous phase 17 | [1801e1d](https://github.com/AryanJha05/DSA05/commit/1801e1dacf3bc30590f2abb7e5428f6460b1c8db) | [50300285187](https://github.com/AryanJha05/DSA05/actions/runs/50300285187) |
| Owner’s rename | [61dcf1c](https://github.com/AryanJha05/DSA05/commit/61dcf1c70d570b2b24b257ebe0a66228b30f1932) | [50301956693](https://github.com/AryanJha05/DSA05/actions/runs/50301956693) |
| A–B recovery and audit | [f7709c0](https://github.com/AryanJha05/DSA05/commit/f7709c0bcf257dacc84ee7e88a094ae4918b8df6) | [50351743328](https://github.com/AryanJha05/DSA05/actions/runs/50351743328) |
| B recovered controls and security | [81494a6](https://github.com/AryanJha05/DSA05/commit/81494a6fd3faf5e0f3669c47abd6ada40116d1d7) | [50352575399](https://github.com/AryanJha05/DSA05/actions/runs/50352575399) |
| C public home | [a41623c](https://github.com/AryanJha05/DSA05/commit/a41623cad940622ce3656d80446be18762fae53e) | [50353218820](https://github.com/AryanJha05/DSA05/actions/runs/50353218820) |
| D routes and discovery | [c65a484](https://github.com/AryanJha05/DSA05/commit/c65a4841826291cc3d32414d8ce7305a495d12ac) | [50353526244](https://github.com/AryanJha05/DSA05/actions/runs/50353526244) |
| E learner workspace | [7b1c49b](https://github.com/AryanJha05/DSA05/commit/7b1c49b027bac8e30cf0554dcceefc9e4092068a) | [50353844329](https://github.com/AryanJha05/DSA05/actions/runs/50353844329) |
| F integration and measurements | [0eed831](https://github.com/AryanJha05/DSA05/commit/0eed8316824a5e06c00e6bd1f4a229de122caadd) | [50354554166](https://github.com/AryanJha05/DSA05/actions/runs/50354554166) |

## Test conditions

Linux, Node 24.24.0, npm 11.21.3, Python 3.12.16, OpenJDK 21.0.13.1 with Eclipse compiler 3.40 targeting Java 17, g++ 14.2.0 with C++17, Playwright 1.66.1, Chromium 143.0.7499.0 and axe-core 4.14.1. Local browser runs used a disposable profile, GPU disabled, one test worker and zero retries. `CHROME_BIN` selected the local executable and `ECJ_JAR` selected the Java compiler. GitHub runs the repository’s Ubuntu workflow with its JDK and Playwright Chromium.

## Phase 18 · Quality and security

| Command | Observed result |
| --- | --- |
| `npm ci` | 277 packages installed from the lockfile |
| `npm run typecheck` and `npm run lint` | Passed |
| `npm test` | 279 unit and component tests across six files, including independent algorithm outputs, deterministic replay and the bounded JS engine |
| `npm run validate` | 22 modules, 87 published lessons and visualizers, 20 patterns, 10 paths, 1,671 unique external exercise records |
| `python3 scripts/check_examples.py` | 87 Java, 87 C++ and 87 Python samples. Vitest separately ran all 87 JavaScript samples. 348 distinct examples. |
| `npm run build` | 2,202 route documents plus the isolated runner. 333 distinct indexed titles, descriptions and canonical URLs. Five linked initial assets, 209 distinct rendered internal destinations and the script hash checked. |
| `npm run e2e` | 51/51 passed after the heading correction. A separate active-trace contrast check passed after the marker fix. Final expanded suite pending. |
| `npm audit` | Zero known vulnerabilities reported |
| `npm run links` | 21 of 21 sampled provider URLs returned HTTP 200 in the release sample. A prior probe received a LeetCode 403. Network success does not validate problem statements or prove all links live. |

### Coverage and manual review

- The page matrix covers 21 representative routes at 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920 and 2560 pixels. The touch matrix additionally exercises nine routes across all ten widths, both themes and portrait and landscape viewport proportions. Browser tests drove every lab to its final frame.
- Browser automation checked both palettes with axe across 17 route variants, including editor, dashboard, profiles and public pages. An additional phone-width check covers six pages in both themes including a running JS trace. Inspected [desktop](website/homepage.png), [tablet](website/tablet.png), [mobile](website/mobile.png), [light mode](website/light.png), [editor](website/playground.png), [discovery](website/visualizers.png), [lesson](website/lesson.png), [dashboard](website/dashboard.png) and [lab](website/laboratory.png) views. Checked focus return, skip link, keyboard search, mobile navigation, reduced motion and step announcements.
- Reviewed Chromium’s accessibility tree on five phone-width pages. Visible app buttons outside Monaco met the 24px size check on those samples. A skipped heading level in the editor was fixed. No human screen-reader audio session, physical-device lab or formal WCAG certification was performed. Safari and Firefox were not part of the Chromium run.
- Verified version 1 migration on both legacy keys, per-profile and full archive imports, separation, reload, invalid input, stale tab, corruption, denied storage and quota behavior. Local profiles have no password protection. Export at the old origin on the original browser before importing at the new address. [Transfer instructions](../README.md#keep-your-progress)
- Checked VM timeouts, cancellation, output and event bounds, memory rejection, malformed messages, storage, network and DOM isolation, text rendering and external link protections. Build checks include known credential patterns and sample learner strings. This is a targeted scan. It cannot prove the absence of every possible secret or engine vulnerability. [Execution limits](EXECUTION.md)

### Performance

Measured the homepage from milestone F, before the private editor’s heading and active-line corrections. Used Lighthouse 12.8.2 on the local Vite production preview of / in Chromium 143. One run per preset with simulated throttling. [Raw measurements and trace samples](website-measurements.json) are separate from the [earlier lab baseline](measurements.json).

| Preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Default mobile | 96 | 100 | 100 | 100 | 2.348 s | 0 | 100 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.493 s | 0 | 0 ms |

The initial homepage scripts totaled 142,844 gzip bytes. The landing page deferred Monaco, the lab, problem data, GSAP and the runner. A 1440 × 900 local browser sample measured navigation start to ready controls in 206 ms for Learn, 127 ms for Visualizers, 490 ms for the playground and 134 ms for Dijkstra. Browser cache and machine load affect these timings.

The 16 homepage clicks took about 33 ms at the median and at most 151.7 ms to the second animation frame. During 4× Bubble Sort playback, p95 frame spacing was 16.8 ms with a 50 ms maximum. Post-GC heap readings were 4.30 and 5.01 MB around the short run. These are lab samples, with no field INP, long-session leak guarantee or production speed guarantee.

Reproduce after building with `node scripts/measure-landing.mjs` and `node scripts/performance.mjs`. Run `npm run preview`, then Lighthouse 12.8.2 on the root URL using the default mobile settings and repeat with `--preset=desktop`. Restrict categories to performance, accessibility, best-practices and seo.

### Defects and limits

| Priority | Finding | Outcome |
| --- | --- | --- |
| High | Root opened the lab and used a lab canonical | Fixed with a public homepage, compatible alias and dedicated lab canonical |
| Medium | Enter in search could trigger the previous button and undo the theme switch | Reproduced the extra click, prevented default activation and verified persistence |
| Medium | Early clicks before hydration, mismatched labels and temporary phone overflow | Guarded controls, aligned names, constrained sidebar transitions and retested |
| Medium | A validation feature probe triggered a CSP issue | Enabled jitless validation. No relaxation of the script policy. Browser and Lighthouse checks cleared. |
| Medium | Dark-mode active line reduced keyword contrast to 3.73:1 on the phone test | Switched to a gold edge marker. Both themes passed the repeated trace check. |
| Low | Monaco’s on-demand chunk is about 955 kB gzip, and the build warns about its size | Retained the editor and verified it stays off the initial page. Further reduction is optional. |
| Low | Existing ESLint 9 emits a support warning. Rollup strips misplaced source annotations in Zod. | Lint, validation, bundling and audit passed. Review a tooling-only upgrade separately. |

Java remains the primary teaching language. Java, Python and C++ support examples, editing and downloads. Browser execution and trace replay cover synchronous JavaScript and a limited TypeScript subset. There is no Java or C++ compiler in the site. External platforms handle submissions. Progress is browser-local. The static application adds no account service, database, server functions or analytics.

## Release status

Phase 18 expanded verification is in progress. Phase 19 requires a new deployment and a live recheck against the final application commit. The existing project and aliases are intact. See [deployment and rollback](DEPLOYMENT.md).
