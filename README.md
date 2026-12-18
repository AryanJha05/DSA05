# DSA05

[Open the learning platform](https://dsa05.vercel.app/) · [Choose a path](https://dsa05.vercel.app/roadmap) · [Read the release report](docs/FINAL_IMPLEMENTATION_REPORT.md)

DSA05 is a static React and TypeScript application for studying algorithms. Follow 22 modules, step through 87 worked algorithms, and track practice across 1,671 linked problems. Java is the default. Each lesson also has a Python, C++ and JavaScript example.

![Interactive lab showing the first comparison in Bubble Sort](docs/screenshots/laboratory.png)

## Start learning

1. In the [roadmap](https://dsa05.vercel.app/roadmap), choose a study path. Prerequisites are recommendations. The full syllabus is wider than the published lesson catalog.
2. Open a lesson and predict its output. Select an operation in the dry run to see that frame. Try [binary search](https://dsa05.vercel.app/lab/binary) or [N-Queens](https://dsa05.vercel.app/lab/queens).
3. In the lab, use the title menu to choose an algorithm. Edit input keeps the example’s field order. For binary search, enter `1 3 7 9:7`. Space toggles playback and arrow keys step when focus is outside form controls. Ctrl+K or Cmd+K opens search.
4. Try a [problem](https://dsa05.vercel.app/problems/LeetCode-1). Reveal hints one at a time. Open the official site for requirements and submissions. Use the attempted, solved, difficulty and review controls to maintain your record.
5. [Export your progress](https://dsa05.vercel.app/settings) before clearing site data or moving to a different browser. Notes, activity, settings and drafts stay in local storage. No account, automatic sync or telemetry is used. Browser storage is scoped to the website origin: if you previously used a different Vercel URL, export your JSON backup there and import it at the new URL. Same-origin legacy progress is read automatically. Existing browser storage keys are retained to preserve compatibility.

The playground provides Monaco editing in all four languages. JavaScript runs on demand as `solve(input)` in a two-second disposable worker. When a sample takes several arguments, its JavaScript function unpacks one JSON array. Java, C++ and Python are for reading, editing and downloading. The precomputed lab trace and expected sample are independent of the edited code.

## Run locally

Use Node.js 24 and npm. No API key, server code or database is required.

```sh
npm ci
npm run dev
```

Build the production assets with `npm run build`, then run `npm run preview`. To publish on Vercel, import the repository, set production to `main`, leave the root at the repository root, use Vite with `npm run build`, and serve `dist`. The connected project already deploys automatically. The SPA fallback is in [vercel.json](vercel.json). Preserve the separate `/runner.html` file when using another static host.

## Reproduce verification

```sh
npm run typecheck
npm run lint
npm test
npm run validate
python3 scripts/check_examples.py
npm run build
npx playwright install --with-deps chromium
npm run e2e
node scripts/screenshots.mjs
npm audit
```

The example check uses Python 3, a JDK with javac and g++ with C++17. Set `ECJ_JAR` to an absolute Eclipse compiler path to use that compiler instead. Only run checks against trusted source files. To use an existing Chromium binary for tests or screenshots, set `CHROME_BIN` to its absolute path. `npm run links` is an optional, rate-limited live link sample, separate from deterministic CI.

## Project guide

- [Architecture](docs/ARCHITECTURE.md), [design](docs/DESIGN_SYSTEM.md) and [requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Syllabus](docs/CURRICULUM_MAP.md), [measured coverage](docs/COVERAGE.md) and [sources](docs/SOURCES.md)
- [Upcoming upgrade roadmap (phases 11–19)](docs/UPGRADE_PLAN.md) — requirements for the upgrade cycle; see the [upgrade ledger](docs/UPGRADE_PROGRESS.md) for actual progress.
- [Delivery plan](docs/IMPLEMENTATION_PLAN.md), [phase ledger](docs/PROGRESS.md), [screenshots](docs/screenshots) and [CI](https://github.com/AryanJha05/DSAverse/actions)

When adding an algorithm, use a stable ID in `src/data/catalog.ts`, provide a trace producer under `src/algorithms` and a four-language entry in `src/data`. Add an independent expected-output assertion. Rerun validation to regenerate the coverage report.

