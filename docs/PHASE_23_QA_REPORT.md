# Phase 23 verification · 21 December 2026

Tested application [fbf80e2](https://github.com/AryanJha05/DSA05/commit/fbf80e2abcdb583f8a271e1118c74a90bd9cd055) in a separate, clean Git worktree. Linux, Node 24.24.0, npm 11.21.3, headless Chromium 143.0.7499.0. The clean run used Playwright's default one worker and zero retries. See [progress](PHASE_23_PROGRESS.md) for earlier focused evidence. The pull request retains the final check and deployment links.

## Build and content

|Check|Observed result|
|---|---|
|`npm ci`|Passed. 277 packages. Existing ESLint 9 support warning and esbuild postinstall advisory remain.|
|`npm run format:check`, `npm run repo:check`, `npm run typecheck`, `npm run lint`|Passed. No unrelated workflow, manifest or lock changes.|
|`npm run licenses`, `npm audit`, actionlint, Gitleaks|Passed. 328 lock records, notices for 24 packages plus runner, zero reported dependency vulnerabilities. The local history scan found no leaks in 41 available commits. Produced a CycloneDX SBOM. These checks cannot guarantee security.|
|`npm test`|326 passed in 15 files, no failures or skips. Includes the JavaScript reference programs in the sandbox, algorithm and component tests, inventory, storage and profile isolation.|
|`python3 scripts/check_examples.py` and `npm run validate`|Passed. 87 each in Java, Python and C++ plus five Java exercises. Together with 87 JavaScript examples that is 353. 22 modules, 87 guides, 92 simulations, 4,640 practice records. Generated coverage unchanged.|
|`npm run build` and postbuild|5,171 routes. 333 distinct canonical titles and descriptions, 324 breadcrumb records, 209 distinct linked page paths, social image and runner hash checked. Sitemap byte-identical to cb5320d. Google proof SHA-256 starts b565c8bc0b42 in both sources and build.|
|`npm run links` on 7609137|Same metadata and link checker as the release. 15 of 16 sampled destinations responded successfully. Codeforces 4A returned 403 and remains inconclusive. LeetCode was excluded from automated sampling. This does not establish accessibility of every provider URL.|

## Browser verification

|Check|Result on fbf80e2|
|---|---|
|`npm run e2e`|80 passed, zero failed, zero skipped, 5.6 minutes. Includes the unchanged sweep of all 87 core routes and exercise checks.|
|`node scripts/browser-smoke.mjs`|24 routes per browser, 72 route visits passed. Chromium 143.0.7499.0, Firefox 162.0.1 and WebKit 27.2. Includes real static missing-page status, Monaco and JS execution.|
|Additional 375 × 812 touch journey|All three engines passed Start Learning, light theme, navigation, the filter drawer, two-platform union, removal and Back. Each stepped and reversed Dijkstra, BST deletion and Hanoi. Eight disks reset the count to 0 / 255. No reported page or console errors.|

## Regression evidence

- The first 79-case browser pass on 7609137 reported 78 passes and one failure. The all-labs check found an omitted shared Hanoi inspector. Restored the underlying component, retained the original assertion and added an interaction regression. The board test also prevented an intermediate phone sizing regression. See the [expanded inspector](phase23/inspector.webp).
- All 1,671 old practice identities and destinations are retained. Tests independently filter nine platform-group and level combinations, a Codeforces 900–1,100 inclusive greedy selection, invalid bounds, secondary tags, search aliases and eight personal states. Recent, title, rating and difficulty sorts preserve the full result set. Browser checks cover 4,640 → 150 → 1,150, chip removal, history, Random, filtered detail returns and keyboard exit from the drawer.
- The phone workflow tests complete a lesson, restart a browser profile, restore theme, recover dropped modules and retry without deleting data. The guest workflow follows Start Learning, Dashboard, Learn DSA, Binary Search visualization, Two Sum and saved Revision, then reloads.
- The width matrix covers 320, 375, 390, 414, 768, 1,024, 1,280, 1,440, 1,920 and 2,560 px with both orientations and themes. Automated accessibility work includes axe on selected pages and active scenes, keyboard operation, focus, Escape and reduced motion. These checks sample accessibility. No complete WCAG claim.

## Browser performance

Local Lighthouse on the same Chromium setup, production builds via Vite preview, one mobile simulation and one desktop preset per revision. Results are lab observations. A single run cannot establish a real-world change.

|Revision and preset|Performance|Accessibility|Best practices|SEO|LCP|CLS|
|---|---:|---:|---:|---:|---:|---:|
|cb5320d mobile|96|100|100|100|2.354 s|0|
|fbf80e2 mobile|96|100|100|100|2.435 s|0|
|cb5320d desktop|100|100|100|100|0.559 s|0|
|fbf80e2 desktop|100|100|100|100|0.511 s|0|

Entry 422.60 kB (136.55 gzip), separate lab 113.63 kB (43.30 gzip), problems 692.65 kB (109.46 gzip) and editor 3,682.72 kB (954.66 gzip). The editor remains a large deferred resource. The stable recovery script is about 1.7 kB. See [five-run route measurements](PHASE_23_PROGRESS.md#2314--mobile-loading-and-measurement) for the catalog tradeoff.

`node scripts/performance.mjs` measured 16 two-frame interactions on Bubble Sort with median 33.3 ms, p95 33.5 ms and maximum 33.5 ms. The longest frame during autoplay was 150 ms. Heap rose from 4.50 to 5.32 MB in the short sample. No long-session memory conclusion follows. `node scripts/measure-studio.mjs` measured about 2.1 seconds of playback per case at 4×. All seven advanced without a reported exception.

|Scene|Viewport width|Median / p95 frame interval|Maximum|
|---|---:|---:|---:|
|Dijkstra|390|16.7 / 16.8 ms|16.8 ms|
|BST deletion|1,440|16.7 / 16.8 ms|83.3 ms|
|Hanoi|390|16.7 / 16.7 ms|16.8 ms|
|BFS|1,440|16.7 / 16.8 ms|133.4 ms|

Occasional long frames remain in the sample. Hardware, background tasks and lazy initialization affect these figures. None measures field INP.

## Visible changes

Chromium captures use a fresh local guest. Desktop 1,440 px and phone 390 px are viewport widths before image compression. The graph and tree captures use the fourth snapshot.

|Workspace|Desktop before → after|Phone before → after|Motion|
|---|---|---|---|
|Personal overview|[Before](phase23/before-1440-dashboard.webp) → [After](phase23/after-1440-dashboard.webp)|[Before](phase23/before-390-dashboard.webp) → [After](phase23/after-390-dashboard.webp)|Guest onboarding|
|Dijkstra|[Before](phase23/before-1440-lab-dijkstra.webp) → [After](phase23/after-1440-lab-dijkstra.webp)|[Before](phase23/before-390-lab-dijkstra.webp) → [After](phase23/after-390-lab-dijkstra.webp)|[Playback](phase23/dijkstra.mp4)|
|BST deletion|[Before](phase23/before-1440-lab-bstDel.webp) → [After](phase23/after-1440-lab-bstDel.webp)|[Before](phase23/before-390-lab-bstDel.webp) → [After](phase23/after-390-lab-bstDel.webp)|[Playback](phase23/bstDel.mp4)|
|Practice|[Before](phase23/before-1440-problems.webp) → [After](phase23/after-1440-problems.webp)|[Before](phase23/before-390-problems.webp) → [After](phase23/after-390-problems.webp)|[Filter drawer](phase23/after-390-problems-drawer.webp)|
|Hanoi|[Three rods](phase23/after-1440-lab-hanoi.webp) · [Inspector](phase23/inspector.webp)|[Three disks](phase23/after-390-lab-hanoi.webp) · [Eight disks](phase23/after-320-lab-hanoi-light.webp)|[Playback](phase23/hanoi.mp4)|

## Recovery and limits

Chromium covered a persistent browser profile across restarts and isolated contexts, a removed entry module, an initial import rejection while static content remains readable, a dropped route request, offline/online transitions and delayed hydration. Simulated latency does not reproduce a specific mobile carrier. The original device incident had no diagnostic capture. No physical handset, assistive technology certification or real-user speed data was available.

No automatic reload, browser data purge, API service or telemetry. No change to the Google verification file. Keep the prior release available as a rollback. See [deployment](DEPLOYMENT.md#rollback) and the [architecture notes](PHASE_23_ARCHITECTURE.md).
