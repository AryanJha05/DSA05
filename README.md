# DSA05

[Visit DSA05](https://dsa05.vercel.app/) · [Studio release](docs/PHASE_21_FINAL_REPORT.md) · [Earlier release](docs/FINAL_UPGRADE_REPORT.md) · [Learn DSA](https://dsa05.vercel.app/learn) · [Explore visualizers](https://dsa05.vercel.app/visualizers) · [Open the playground](https://dsa05.vercel.app/playground) · [GitHub Actions](https://github.com/AryanJha05/DSA05/actions)

DSA05 is a free, frontend-only learning platform for data structures and algorithms. Start with Java, follow an algorithm one operation at a time and try a related problem. The site has 22 modules, 87 published lessons, 87 deterministic visualizers, 10 study paths, 20 patterns and 1,671 external practice problems. A module’s wider syllabus can include topics without a published lesson.

![DSA05 homepage with an insertion sort demonstration](docs/website/homepage.png)

## Visualization studio

[Explore 87 labs and five new exercises](https://dsa05.vercel.app/visualizers). Try the [linked-list reversal](https://dsa05.vercel.app/lab/reverse) to inspect the saved successor, or use [Bubble Sort](https://dsa05.vercel.app/lab/bubble) to compare three algorithms. Predict pauses for a question. Inspect operation shows recorded changes. In classroom view, press Escape to exit.

The [verified application](https://github.com/AryanJha05/DSA05/commit/a39217de8ae5744f2d6d0f6816eb94dbf34962d8) passed [298 unit/component and 65 browser tests](https://github.com/AryanJha05/DSA05/actions/runs/50444271516). [QA evidence](docs/PHASE_21_QA_REPORT.md) · [Recording](docs/studio/playback.webm) · [Architecture](docs/PHASE_21_ARCHITECTURE.md)

## Earlier website release · 19 December 2026

[Application 83f387e](https://github.com/AryanJha05/DSA05/commit/83f387e9b4d6034c1268cd9db99e623ce64e9e8c) passed [GitHub Actions](https://github.com/AryanJha05/DSA05/actions/runs/50355893720) with 279 unit and component tests and 52 browser tests. All 348 language examples passed. The production checks covered the public homepage, deep links, practice, both themes, saved progress, profile isolation, code execution and mobile navigation. [Release evidence](docs/FINAL_UPGRADE_REPORT.md) · [HTTP response hashes](docs/production-checks.json) · [Deployment and rollback](docs/DEPLOYMENT.md)

## A first study session

1. Choose a [roadmap](https://dsa05.vercel.app/roadmap) or start with [binary search](https://dsa05.vercel.app/learn/binary). Check the running time, then predict the next comparison.
2. Try the [binary search lab](https://dsa05.vercel.app/lab/binary) with `1 3 7 9:7`. Space plays or pauses and the arrow keys step outside form controls. The [Bubble Sort lab](https://dsa05.vercel.app/lab/bubble) also supports side-by-side comparison.
3. Open the code tab or playground. Save a draft or download the solution. Open [Two Sum](https://dsa05.vercel.app/problems/LeetCode-1) for an example of the linked practice library. Submissions happen at the original provider.
4. Mark a lesson complete. Return to the [dashboard](https://dsa05.vercel.app/dashboard) for local progress, goals, recent lessons and revision. Ctrl+K or Cmd+K opens search.

| Language | Worked example | Edit and download | Execute and trace locally |
| --- | --- | --- | --- |
| Java (default), Python, C++ | Yes | Yes | No |
| JavaScript | Yes | Yes | Synchronous `solve(input)` |
| TypeScript | Shared JS starter | Yes | Erasable annotation subset |

[Execution details](docs/EXECUTION.md) cover supported syntax, isolation and limits. Lab playback always uses a built-in algorithm. Edited-code traces come from a separate sandboxed run.

## Keep your progress

Guest and named profiles live in browser storage. They have no passwords, server accounts or automatic sync. Anyone with access to the browser can switch learners. Keep a local backup before resetting, clearing site data or moving.

- For one learner, open **Settings → Export JSON** in the original browser at the original address. At the destination, create or select the learner first, then use **Settings → Import a backup**. Confirm only after checking the target.
- For every learner, use **Profiles → Export all profiles** and **Import all profiles**. A confirmed full restore replaces the whole destination archive. Back it up first.
- The same browser on a different hostname has separate storage. Old same-origin keys are retained. If storage is unavailable or full, export the current session before closing. [Privacy details](https://dsa05.vercel.app/privacy)

## Development

Use Node 24 and npm. Run `npm ci` and `npm run dev`. All site assets are local. No API key or backend is required. For production preview use `npm run build` followed by `npm run preview`. The build generates the static route tree, SEO metadata and isolated runner, then checks the output.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run validate
python3 scripts/check_examples.py
npm run build
npx playwright install --with-deps chromium
npm run e2e
npm audit
```

The example checker uses Python 3, a JDK and g++ with C++17. Set `ECJ_JAR` to the absolute Eclipse compiler path as an alternative to javac. Only execute trusted sample files. `CHROME_BIN` can point to an existing Chromium installation. After a build, `node scripts/screenshots.mjs` refreshes [website captures](docs/website). `npm run links` is an optional rate-limited probe of external exercise links.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN_SYSTEM.md) · [Vercel deployment](docs/DEPLOYMENT.md)
- [Curriculum](docs/CURRICULUM_MAP.md) · [Coverage](docs/COVERAGE.md) · [Sources](docs/SOURCES.md)
- [Phase 20: advanced SEO and organic growth](docs/SEO_PHASE_20.md)
- [Upgrade requirements](docs/UPGRADE_PLAN.md) · [Upgrade ledger](docs/UPGRADE_PROGRESS.md) · [Website plan](docs/PROFESSIONAL_WEBSITE_PLAN.md) · [Website checkpoints](docs/PROFESSIONAL_WEBSITE_PROGRESS.md)
- [Original implementation report](docs/FINAL_IMPLEMENTATION_REPORT.md) · [Original phase evidence](docs/PROGRESS.md)

To add a lesson, preserve existing IDs, extend the catalog, trace producer and example set, and add independent expected results. Regenerate coverage and review the expected indexed URL count in `scripts/inspect.mjs`.
