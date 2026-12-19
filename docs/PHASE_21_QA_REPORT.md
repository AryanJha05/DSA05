# Phase 21 verification · 19 December 2026

Tested [application a39217de8ae5744f2d6d0f6816eb94dbf34962d8](https://github.com/AryanJha05/DSA05/commit/a39217de8ae5744f2d6d0f6816eb94dbf34962d8) on main. Linux x86-64, Node 24.24.0, Vitest 4.1.12, Playwright 1.66.1, Chromium 143.0.7499.0 with GPU disabled. The [GitHub job](https://github.com/AryanJha05/DSA05/actions/runs/50444271516/job/155647551452) independently passed on Ubuntu with Node 24 and its Playwright Chromium install.

## Clean run

|Command|Result|
|---|---|
|`npm ci`|277 packages installed. npm emitted an install-script advisory for esbuild.|
|`npm run typecheck` and `npm run lint`|Both exited successfully.|
|`npm test`|298 passed in nine suites. Zero failed or skipped.|
|`npm run validate`|22 modules, 87 existing labs and guides, 20 patterns, 10 paths, 1,671 distinct practice records. Five embedded exercises checked separately.|
|`python3 scripts/check_examples.py`|92 Java, 87 C++ and 87 Python examples executed. Local Java compiler used ECJ in Java 17 mode. CI used javac. The runtime unit suite checked all 87 JavaScript examples. 353 examples total.|
|`npm run build`|2,202 prerendered routes, 333 unique canonical URLs, titles and descriptions, 324 breadcrumbs. Runner hash and social image valid. The existing lazy Monaco bundle still exceeds the Vite warning threshold.|
|`npm audit`|0 known vulnerabilities at run time.|
|`npm run e2e`|65 passed locally in 3.9 minutes, zero failed, skipped or blocked. CI logs confirm 65 passed in 3.7 minutes.|
|`node scripts/verify-production.mjs --relay`|46 distinct live responses matched local bytes. Production walkthrough completed without console or page errors.|

Set `CHROME_BIN` to a compatible Chromium executable when using a system browser. The optional relay retained the production URL and fetched public HTTPS GET requests through Node's trusted transport. It rejected unexpected origins and byte differences. It served no local fallback. The direct cloud browser also exercised live linked-list editing and rewind.

## What was checked

- For every original lab, [browser.spec.ts](../tests/browser.spec.ts) compares an intermediate explanation, mapped pseudocode line, terminal output and reset state with the deterministic trace. [Algorithm tests](../tests/algorithms.test.ts) use separate expected results. Event tests cover reference identity, graph reachability, DP cell inputs and repeatability. Five additional exercises have [independent checks](../tests/exercises.test.ts).
- The studio suite verifies predictions, retry scoring, profile isolation, shared inputs, incompatible comparisons, cell edits, speed, input replacement, classroom focus, shortcuts, zoom, cancellation and multi-digit labels. Three structure tests exercise list references, graph paths and DP read/write order. Existing tests check route changes, reduced motion, resizing, bookmarks, notes, migration, backup round trips, malformed storage and stale tabs.
- Touch, keyboard, width and both theme checks ran at 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920 and 2560 CSS pixels with portrait and landscape dimensions. The five new exercises were also navigated at 320 px. Visual inspection covered [phone](studio/binary.webp), [tablet](studio/predict.webp) and [desktop](studio/compare.webp). Viewports were emulated. No physical-device or cross-browser certification.
- Axe scans used tagged WCAG A/AA rules on sampled pages in both themes. The studio checks include reversal, LCS, Bubble Sort, queue and BFS. No violations surfaced in the final tested states. Keyboard focus, dialog exit, reduced motion and step announcements were separately exercised. This is not a full WCAG or screen-reader certification.
- The existing runner remained isolated. Tests exercise blocked network and storage APIs, untrusted string rendering, execution limits, cancellation, output handling, trace validation and actual edited TypeScript. The sandbox, CSP, data schema, Google proof, homepage component, original theme and navigation source were left intact. No new service, runtime dependency or telemetry.

## Performance

[Measurement data](studio/measurements.json) come from local production builds, not real-user field data. Lighthouse 12.8.2 used mobile defaults and the desktop preset, headless with GPU disabled, one run per configuration. Root mobile performance stayed at 96 and desktop at 100. Mobile LCP was 2.341 s versus 2.339 s before. Desktop was 0.492 s versus 0.559 s. Both recorded CLS 0 and total blocking time 0 ms. Accessibility, best practices and SEO were 100 on both. No Lab, GSAP, Monaco or runner JavaScript loaded on the homepage.

Lab JS grew from 55,820 to 89,455 bytes, approximately 33.88 kB gzip in the final build. The extra event data, renderers, exercises and controls account for the larger lazy route. Homepage scripts remained separate. `node scripts/performance.mjs` at 4× Bubble Sort recorded 216 frame intervals with 16.7 ms median and p95, maximum 33.3 ms. The p95 time to two animation frames over 16 synthetic steps was 34.2 ms versus 33.6 ms before. This is a lab responsiveness proxy, not field INP.

`node scripts/measure-studio.mjs` records requestAnimationFrame intervals for approximately 2.1 seconds per run at 4×. CPU is Chrome DevTools TaskDuration delta in milliseconds, not total device utilization. The missed-frame estimate counts intervals rounded to multiples of 1/60 s. Heap values are retained JS bytes after forced GC before playback and after restart.

|Lab and viewport|Samples|p95 ms|Estimated missed intervals|Task ms|Heap before → after|
|---|---:|---:|---:|---:|---:|
|Bubble 1440 × 900|126|16.7|0|162|4,431,228 → 5,208,712|
|BFS 1440 × 900|127|16.7|0|174|4,458,640 → 5,267,592|
|LCS 390 × 844|127|16.7|0|153|4,431,684 → 5,184,608|
|Reversal 390 × 844|127|16.7|0|115|4,403,280 → 5,174,252|

Post-run heap was about 0.75–0.81 MB higher. The short samples do not establish long-session memory stability or a 60 FPS guarantee. The separate longer Bubble run contained a 33.3 ms interval. Large inputs remain bounded and the timeline skips motion during scrubbing.

## Deployment and issues

[Vercel deployment](https://vercel.com/aryan-jha-s-projects/dsaverse/dpl_7sfuDu1ejcU49KvcKkLiQ5DbgoYC) was READY for main at the application SHA. [Live evidence](studio/production.txt) includes 30 expected 200 responses and three expected 404s, all byte-matched. The public browser exercised entrance CTAs, lesson and alias routing, linked references, DP dependencies, matrix and hash exercises, prediction, comparison, classroom mode, legacy progress migration, practice, the sandbox, mobile graph playback and navigation.

Resolved during verification: clipping of list SVGs, wrapped digits in comparison, duplicate identity movement, an empty recursive search inconsistency and the prerender chunk naming regression. A transient contrast scan during a theme transition was rerun after paint settled. Concurrent preview contention was resolved by sequencing builds and browser suites. No open release-blocking defect was observed. Remaining limits include oversized scrolling diagrams, the editor bundle warning, short synthetic measurements, Chromium-only coverage and limited competitive testing.
