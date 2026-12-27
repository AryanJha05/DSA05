# DSA05

[![Quality](https://github.com/AryanJha05/DSA05/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AryanJha05/DSA05/actions/workflows/ci.yml) · [Live website](https://dsa05.vercel.app/) · [MIT for original work](LICENSE) · [Contribute](CONTRIBUTING.md)

DSA05 teaches data structures and algorithms with Java examples and interactive traces. Pause a binary search to see which half gets discarded, or rewind a linked list reversal to see when a pointer changes.

![DSA05 learning homepage](docs/website/homepage.png)

## Learn, demonstrate or contribute

|Goal|Where to begin|
|---|---|
|Understand a concept|Choose a [learning path](https://dsa05.vercel.app/roadmap). Follow a worked example and dry run before attempting a problem.|
|Explore recursion|Open [Tower of Hanoi](https://dsa05.vercel.app/lab/hanoi). Compare a recursive step with a disk transfer, rewind and try the puzzle yourself. [Watch a run](docs/phase23/hanoi.mp4).|
|Teach a class|Open [linked list reversal](https://dsa05.vercel.app/lab/reverse). Use input `1 2 3` and ask which reference must be saved. Step forward and rewind to check.|
|Prepare for interviews|Pick a [pattern](https://dsa05.vercel.app/patterns), practice on the original problem site and use [revision](https://dsa05.vercel.app/revision) to revisit gaps.|
|Make a first contribution|Reproduce a small issue or add an independent edge case with [the contributor guide](CONTRIBUTING.md).|

The [visualizer catalog](https://dsa05.vercel.app/visualizers) offers **87 core labs and five additional exercises**. The exercises cover transpose, clockwise rotation, spiral traversal, separate chaining and linear probing. They share existing pages. The curriculum spans 22 modules, 87 published guides, 10 study paths, 20 patterns and 4,708 linked practice records. Some syllabus topics are outlines. See [coverage by module](docs/COVERAGE.md) and [data provenance](docs/SOURCES.md).

Topics include arrays, strings, complexity, search, sorting, hashing, linked structures, stacks, queues, recursion, backtracking, trees, heaps, tries, graphs, greedy methods, dynamic programming and bit operations. Compare compatible traces, turn on Predict for guided practice or use classroom mode to present. See [graph and tree recordings](docs/PHASE_23_VISUALIZATION_REPORT.md), [practice filters and provenance](docs/PHASE_23_PROBLEM_DATA_REPORT.md) and the [original studio report](docs/PHASE_21_FINAL_REPORT.md).

![Three independent sorting traces on a shared input](docs/studio/compare.webp)

## Aryan AI assistant

Aryan, built by Aryan Jha, answers DSA questions and links to lessons and labs. The server can answer some questions from the course index. For model-generated answers, it may send your question and up to six recent chat messages to Groq. The chat does not automatically include editor drafts or learner records. See the [assistant architecture](docs/ARYAN_AI.md) for scope and privacy controls.

## A first study session

**Start Learning** opens your [dashboard](https://dsa05.vercel.app/dashboard) as a guest. A new profile can choose a path immediately. Returning learners see recorded activity, due reviews and next actions. Solves on external platforms are recorded manually.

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

## Run locally

Use Node 24 with npm. From a checkout, run the following in the repository root. The lessons, labs and practice library work without credentials. Vite alone does not serve the optional chat endpoint.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use `npm run build` to produce `dist/` and `npm run preview` to inspect that build. The complete checks also require Python 3, Java with javac, g++ with C++17 support and Chromium. [Development setup](docs/DEVELOPMENT.md) covers compilers and browser installation.

```sh
npm run typecheck
npm run lint
npm test
npm run validate
python3 scripts/check_examples.py
npm run licenses
npm run build
npx playwright install chromium
npm run e2e
npm audit
```

See [testing](docs/TESTING.md) for focused checks, formatting, external link sampling and limits of running untrusted examples.

## Architecture and repository map

The production site is static. React Router selects a prerendered public route or a browser-only workspace. A TypeScript producer records bounded snapshots. React and SVG display the current snapshot and GSAP interpolates the transition. An isolated worker runs supported custom code. Personal data stays in local profiles.

|Location|Purpose|
|---|---|
|`src/main.tsx`, `src/Shell.tsx`, `src/navigation.tsx`|Bootstrap, public and workspace layouts, routes and aliases|
|`src/data/`, `src/algorithms/`|Guides, examples, problem references, deterministic producers and events|
|`src/features/`, `src/components/`|Labs, diagrams, lessons, Monaco, shared controls|
|`src/store.ts`, `src/runner/`|Zustand, Zod validation, browser storage and QuickJS isolation|
|`scripts/`, `tests/`, `public/`|Vite build helpers, static SEO, validation, Vitest, Playwright, axe and public assets|

[Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Execution](docs/EXECUTION.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Deployment](docs/DEPLOYMENT.md)

## Community and releases

[Aryan Jha](https://github.com/AryanJha05) is the primary maintainer. [Ask for help](SUPPORT.md), [report an issue](https://github.com/AryanJha05/DSA05/issues/new/choose), [review the roadmap](docs/ROADMAP.md) or [submit a contribution](CONTRIBUTING.md). Use the [security process](SECURITY.md) for suspected vulnerabilities. Keep sensitive details out of public issues.

[Conduct](CODE_OF_CONDUCT.md) · [Governance](GOVERNANCE.md) · [Maintainers](MAINTAINERS.md) · [Changelog](CHANGELOG.md) · [Release process](docs/MAINTENANCE.md) · [GitHub releases](https://github.com/AryanJha05/DSA05/releases)

Original project material is available under the [MIT License](LICENSE). GSAP, fonts, icons, the embedded runner, third-party references and the adapted community policy have separate terms. Review [licensing](docs/LICENSING.md) and [third-party notices](THIRD_PARTY_NOTICES.md) before redistribution.

## Engineering records

[Phase 22 assessment](docs/OSS_READINESS_REPORT.md) · [Phase 22 checks](docs/PHASE_22_PROGRESS.md) · [Phase 20 SEO](docs/SEO_PHASE_20.md) · [Phase 21 verification](docs/PHASE_21_QA_REPORT.md) · [Website release](docs/FINAL_UPGRADE_REPORT.md) · [Upgrade history](docs/UPGRADE_PROGRESS.md) · [Implementation history](docs/FINAL_IMPLEMENTATION_REPORT.md)
