# Release ledger

The original main branch at 8936817 contained a single README heading. All release references below are GitHub main commits. The latest source checkpoint is [1839c18](https://github.com/AryanJha05/DSAverse/commit/1839c18a5136c397dfda88cd4140602c4cf23713). The report and screenshot commit follows it.

| Phase | Status | Work and checkpoint | Verification | Remaining work |
| --- | --- | --- | --- | --- |
| 1. Planning | VERIFIED | 059508c · docs and src/data/modules.json | Reviewed 22 prerequisite groups. Validation checks cycles and references. | Maintain the syllabus as topics change. |
| 2. Core application | VERIFIED | 550c9a7 and 4ec9eae · src/main.tsx, store and shared UI | Strict typing, navigation, theme and persistence passed. | More device coverage would improve confidence. |
| 3. Content | IMPLEMENTED | 2579b5d, e110b42 and 1839c18 · catalog, teaching and examples | 87 guides and all 348 language samples passed default tests. | Some of the 269 syllabus items are outline or grouped topics. Expand theory and quizzes. |
| 4. Practice library | IMPLEMENTED | 2579b5d, 4ec9eae and 1839c18 · practice, contests, coaching and Problems | 1,671 distinct records, seven sources. 21 sampled HTTP checks returned 200. | Extend individual coaching beyond 150 LeetCode entries. Recheck destinations periodically. |
| 5. Visualization | VERIFIED | 3e12f18, 4ec9eae and 1839c18 · algorithms, Lab and Diagram | All 87 traces replayed deterministically and reached the expected end state in Chromium. Graph validation, custom input and stepping passed. | More visual layouts for dense graphs. Sudoku uses 4×4. |
| 6. Learning tools | IMPLEMENTED | 4ec9eae, e110b42 and 1839c18 · Study, Lessons, Editor, runner | JavaScript sample, timeout, storage separation and revision flows exercised. | Four-method DP comparison is available on Fibonacci and stairs. Expand it to other families. |
| 7. Personalization | VERIFIED | 4ec9eae and 1839c18 · store, Study and Problems | Round trip, malformed import, history, notes, status and theme checks passed. | User-managed data only. Keep version migrations explicit. |
| 8. Interface | VERIFIED | 4ec9eae through 1839c18 · theme.css and browser tests | Fixed mobile panel width, heading order and robots file. Seven widths passed. Automated accessibility passed on six routes in both themes. | Test physical devices and screen readers. |
| 9. Quality | VERIFIED | b5a2317, e110b42 and 1839c18 · tests, scripts and CI | 266 unit/component checks and 16 Playwright tests passed locally. No dependency audit findings. | Recheck performance when changing the editor bundle. |
| 10. Delivery | VERIFIED | 1839c18 · Vercel production and docs | Verified deployment alias and source SHA. Production binary-search step and JavaScript output checked in a browser. | See final report for scope and CI links. |

## Recovery

Fetch main, inspect the latest [Actions runs](https://github.com/AryanJha05/DSAverse/actions) and compare the current source with the checkpoint above. Run the README checks before extending the catalog. Use the generated coverage table to choose a module with few published guides. The first graph assertion counted toolbar circles. Its corrected locator is scoped to the SVG network. The local Chromium wrapper lacked an executable, so a separate Chromium 143 binary was provided through CHROME_BIN. No special browser configuration is required in GitHub Actions.


## Next development cycle

The new public address is https://dsa05.vercel.app/. See [Upgrade plan (phases 11–19)](UPGRADE_PLAN.md). See UPGRADE_PROGRESS.md for the current implementation checkpoints; the upgrades are not part of the historical release. Historical commit and CI links remain valid under the existing repository path until its administrator renames it. Refresh screenshots and record actual verification during the next cycle.
