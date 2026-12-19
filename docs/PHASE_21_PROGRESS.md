# Phase 21 checkpoints

## 21.1 · 19 December 2026

Recovered main 1c6e23d, Quality [50436072156](https://github.com/AryanJha05/DSA05/actions/runs/50436072156) successful, production dpl_4deuREKRdR9hzq8wtGN6ZPN5UZ1N READY. Local Git transport failed TLS verification. Reconstructed upstream Git objects and verified tree and commit hashes. Use GitHub's authenticated, non-force ref update and re-read main for checkpoints.

Added [plan](PHASE_21_PLAN.md), [audit](PHASE_21_VISUALIZATION_AUDIT.md), [benchmark](PHASE_21_BENCHMARK.md) and six browser captures in studio/. Clean install and build succeeded. Default traces checked for repeatability, mapped line bounds and a terminal result. Performance baseline recorded in benchmark. Competitive assessment limited to public evidence. No runtime changes here.

Next implement events and validate identity and isolation before binding motion and renderers. 21.2–15 pending.

## 21.2 · event engine

Parent 7002fc0. Updated src/algorithms, tests/events.test.ts and [architecture](PHASE_21_ARCHITECTURE.md). Events now carry stable references, actual dependencies and independent operation totals. Corrected unreachable graph completion, list merge snapshots and binary bounds. npm run typecheck, npm run lint, npm test (286 passed) and npm run validate passed. No browser performance claim for this layer. Next bind scoped motion and specialized views, then check browser playback.

## 21.3–4 · scoped motion and structures

Parent 8e5c7f7. Changed Diagram, Structures, motion, Lab, scoped studio CSS, main CSS import, DP and completion snapshots, tests/structures.spec.ts. Element IDs drive FLIP, edges draw along recorded paths, references stay explicit through reversal and cycles. Added queue/stack/deque roles, digit bins, merge boundaries, synchronized heap, graph costs, frontier, paths, table coordinates and a separate read step before each dependent DP write. Conceptual Map shows actual entries. No claim of browser hash internals, AVL rotations or an implemented priority queue for linear-scan Dijkstra.

Typecheck, lint, 286 unit/component tests and build passed. 333 distinct canonicals, titles and descriptions. Seven targeted Chromium tests passed including all 87 result routes and reduced motion. Visual inspection found and corrected the 18px SVG height inherited from icons. A first attempt to split CSS renamed the Lab JS chunk and failed the prerender guard. Kept the original JS chunk and a small scoped stylesheet instead. JS lab chunk 69.67 kB before studio controls. Next add history, comparison, prediction, builders and classroom controls together on the single playback clock.

## 21.5–11 · studio controls and recovered work

Resumed from 8051bec9e6771be39231239ed9fc45a3fd3372eb, [Quality 50440165433](https://github.com/AryanJha05/DSA05/actions/runs/50440165433) passed, Vercel dpl_AkuDR1xhuxRecJo15aHooyPKtsba READY on main. Quality also passed for 7002fc0 (50439499784) and 8e5c7f7 (50439744383). Recovered Lab.tsx, Studio.tsx, session.ts, studio.css and tests/session.test.ts and studio.spec.ts. Also updated motion.ts, algorithms/index.ts, tests/browser.spec.ts and the architecture notes.

Delivered shared-clock two/three-lane comparison, frame deltas and arbitrary jumps, first-attempt profile statistics, deterministic predictions, cell editors and classroom controls. Fixed empty recursive search, pointer prediction with duplicate values and zoom compensation. A preliminary accessibility scan ran during a theme transition, and another test process competed for the preview port. Re-tested the fully settled themes on one server. Typecheck, lint, 289 unit/component tests, build (81.70 kB lab JS, 31.10 kB gzip) and 14 selected Chromium tests passed. The all-lab test checked the middle instruction and pseudocode, final result and return to step one on all 87 routes. The empty recursive search adjustment has a unit test and will be included in the final clean build.

Next add a small, separately tested batch of matrix and hash exercises using the existing lab UI. Re-measure performance, run full QA, verify CI and production. Expansion beyond this batch is a long-term goal.

## 21.12 · first expansion batch and responsive correction

Parent [2cdfaa9](https://github.com/AryanJha05/DSA05/commit/2cdfaa92d305f5234a51dd6c0c4aa3b472201656). [Quality 50443717536](https://github.com/AryanJha05/DSA05/actions/runs/50443717536) passed all job steps. Production dpl_Eva6gdpNiaEj4hxbg9BxS4tZp3tf READY for that SHA.

Added five distinct exercises after the 87-lab check. The visualizer catalog now opens transpose, clockwise rotation and spiral traversal in Array Traversal, and separate chaining and linear probing in Two Sum. Query selections preserve the parent canonical, the current learning catalog and storage IDs. Each exercise has a real trace, validated input, Java reference, worked output, complexity and related practice. Created src/algorithms/exercises.ts, src/data/exercises.ts and exerciseCode.ts. Updated Lab, Studio, Structures, Visualizers, scoped CSS and motion, scripts/check_examples.py, scripts/verify-production.mjs, tests/exercises.*, routes and studio specs. Added scripts/measure-studio.mjs for the next checks.

Typecheck, lint, build, 298 unit/component tests and 11 targeted browser tests passed. The Python checker ran 87 Python, 87 C++ and 92 Java examples, including all five new methods. Fixed line breaks in the Java harness and corrected the expected probe order after rehashing in old slot order. Checked 16 rectangular shapes, incomplete matrices, wrap-around, negative keys and repeated resizes. Corrected wrapped digits found by visual inspection of three lanes. Lab chunk 89.46 kB / 33.88 kB gzip. Still 333 canonicals. No additional indexed pages or effect on completion denominators.

Next finish 21.13–15 measurements, clean full QA, GitHub Actions, live browser verification and release records. The long-term 600+ target remains open.

## 21.13–15 · verification and production closure

Application [a39217de8ae5744f2d6d0f6816eb94dbf34962d8](https://github.com/AryanJha05/DSA05/commit/a39217de8ae5744f2d6d0f6816eb94dbf34962d8). [Quality 50444271516](https://github.com/AryanJha05/DSA05/actions/runs/50444271516) passed. Job 155647551452 reported 298 unit/component tests and 65 Chromium tests passed, with no failures or skips. Clean local npm ci, typecheck, lint, test, validate, Python checker, build, audit and e2e passed. The checker and runtime suite verified 353 examples. Zero known dependencies flagged. The controls checkpoint also passed 289 tests and 63 Chromium cases on GitHub.

- 21.13 verified. Scoped movement and zoom, instant seek, 10 widths and both themes. Lighthouse mobile/desktop performance 96/100, CLS 0. Four sampled traces showed 16.7 ms p95. The longer Bubble run had one 33.3 ms maximum interval. Lab JS 33.88 kB gzip. See [measurements](studio/measurements.json).
- 21.14 verified. [QA report](PHASE_21_QA_REPORT.md) records setup, coverage and limitations. The seven DSA05 benchmark tasks passed. Matched live comparison was limited to reversal. No claim of educational superiority.
- 21.15 verified. Production dpl_7sfuDu1ejcU49KvcKkLiQ5DbgoYC READY in the existing Vercel project at the application SHA. Public checks matched 33 HTTP responses and 46 distinct browser-requested files, including working runner and mobile navigation. No critical console errors. The website, 333 canonicals and ownership proof were preserved.

Documentation-only checkpoint updates README, DEPLOYMENT, ARCHITECTURE, the Phase 21 plan, audit, benchmark and ledger, plus the QA and [final report](PHASE_21_FINAL_REPORT.md). Eleven screenshots, a silent capture and evidence files are in studio/. Next confirm the documentation push, its Quality run and the final production alias. For any future enhancement start from verified remote main and compare the application tree against a39217d. No known core blocker. Expansion beyond the five new exercises, further matched tasks and physical-device testing remain open.
