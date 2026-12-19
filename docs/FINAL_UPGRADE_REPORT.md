# DSA05 · Final upgrade report

[Production](https://dsa05.vercel.app/) · [Source and history](https://github.com/AryanJha05/DSA05/commits/main/) · [Website checkpoints](PROFESSIONAL_WEBSITE_PROGRESS.md) · [Upgrade ledger](UPGRADE_PROGRESS.md) · [Screenshots](website)

**Released 19 December 2026.** Milestones A–H and phases 11–19 are complete. The verified application commit is [83f387e9b4d6034c1268cd9db99e623ce64e9e8c](https://github.com/AryanJha05/DSA05/commit/83f387e9b4d6034c1268cd9db99e623ce64e9e8c). This report and the closing ledgers are a later documentation checkpoint. Check [main history](https://github.com/AryanJha05/DSA05/commits/main/) for that checkpoint and [Actions](https://github.com/AryanJha05/DSA05/actions/workflows/ci.yml) for its independent run.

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
| G release candidate and H production verification | [83f387e](https://github.com/AryanJha05/DSA05/commit/83f387e9b4d6034c1268cd9db99e623ce64e9e8c) | [Actions 50355893720](https://github.com/AryanJha05/DSA05/actions/runs/50355893720/job/155344996176) · passed |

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
| `npm run e2e` | 52/52 passed locally and on GitHub Actions, zero failed or skipped. Earlier 51-test runs predated the mobile active-trace check. |
| `npm audit` | Zero known vulnerabilities reported |
| `npm run links` | 21 of 21 sampled provider URLs returned HTTP 200 in the release sample. A prior probe received a LeetCode 403. Network success does not validate problem statements or prove all links live. |

The recovered local run finished in 3.7 minutes. [Actions 50355893720](https://github.com/AryanJha05/DSA05/actions/runs/50355893720/job/155344996176) checked out the exact application SHA. Its log confirmed 279 tests in six files, 87 examples each for Java, C++ and Python, 2,202 generated routes and all 52 Playwright tests in 3.2 minutes. JavaScript sample checks are included in the unit suite. The dependency audit and external URL sample ran separately from CI. The same tests across environments are counted once.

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

## Phase 19 · Production verification

On 19 December 2026, Vercel reported **READY** for production deployment [dpl_6vVj1gEebNXmWUzWbU7agNVEx6XS](https://vercel.com/aryan-jha-s-projects/dsaverse/6vVj1gEebNXmWUzWbU7agNVEx6XS) on the existing project `prj_rw0l01slgRChlRs9OP7GDO8aaoiY`. The source was `AryanJha05/DSA05`, branch `main`, commit `83f387e9b4d6034c1268cd9db99e623ce64e9e8c`. The verified [production domain](https://dsa05.vercel.app/) was assigned directly, with no redirect. The existing deployment was tested in place. No manual deployment, domain changes or new infrastructure were needed.

| Production check | Observed result |
| --- | --- |
| Entry and navigation | The public homepage opened with the insertion-sort preview. No lab or sidebar opened. Stepping the preview, Start Learning, browser Back and Explore Visualizers led to the expected states. All 87 labs appeared. |
| Lessons and playback | /learn/binary-search pointed to /learn/binary. Completion survived reload. Bubble Sort supported play, pause, speed adjustment, step, rewind, scrub to the sorted frame and restart. |
| Practice and profiles | Filtered the library to LeetCode Two Sum. Its solved state survived reload. A fresh named learner started separately. Switching back restored the guest’s lesson status and light theme. Both themes worked. A version 1 record migrated without removing the original. |
| Execution | The sandbox returned `[1,2,4,7]` and a trace for the JavaScript starter. An edited TypeScript example returned `107`. |
| Mobile | At 390 × 844 the homepage and Dijkstra lab fit the viewport. The drawer reached About and Dashboard. Tapping the graph controls advanced a frame. |
| SEO and transport | The [27 response hashes](production-checks.json) matched the production build. 24 requests returned HTTP 200. An unknown page, invalid lab and missing asset each returned HTTP 404. The [sitemap](https://dsa05.vercel.app/sitemap.xml) and [robots file](https://dsa05.vercel.app/robots.txt) matched the validated files. The canonical origin is https://dsa05.vercel.app. |
| Policy and diagnostics | Verified frame, content security, permissions, referrer and MIME-sniffing headers. Both isolated Chromium runs completed without page or console errors. |

The browser checks used fresh test profiles. `node scripts/verify-production.mjs --relay` matched 42 distinct live files to the build. A second run covered profile switching, theme, practice and transport controls, matching 27 files. These sets overlap. The managed Chromium binary could not use the network’s TLS trust store directly. Node fetched the public HTTPS responses, retained the security policies and passed the verified bodies to Chromium. The site executed in Chromium, without substituting local responses. Independent HTTPS requests checked route status and content. No real learner archive was altered.

No release-blocking defect remains from this verification. Keep the application SHA above as the reference when comparing a later documentation-only deployment. For rollback, use the last known working deployment in the [existing Vercel project](https://vercel.com/aryan-jha-s-projects/dsaverse), verify the public alias and repeat the smoke checks. Revert faulty source through a new commit. Browser storage stays on its origin. See the [rollback procedure](DEPLOYMENT.md#rollback) and [transfer instructions](../README.md#keep-your-progress).
