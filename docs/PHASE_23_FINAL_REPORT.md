# Phase 23 · learning platform release

The implementation runs entirely in the browser. [Application commit fbf80e2](https://github.com/AryanJha05/DSA05/commit/fbf80e2abcdb583f8a271e1118c74a90bd9cd055) follows [main cb5320d](https://github.com/AryanJha05/DSA05/commit/cb5320da68d028503f3b7527e36b640b5140a483). The release review covers the complete branch, including the work recovered from 039d5c8. Deployment is gated on the exact pull request head, green checks and preview verification. Use the [Phase 23 pull request record](https://github.com/AryanJha05/DSA05/pulls?q=is%3Apr+head%3Aphase-23%2Fprofessional-ux) for the subsequent merge SHA, Actions and live rollout evidence. A branch build by itself establishes no production status.

## Verified application

The second clean checkout passed all 326 unit and component tests and all 80 Chromium browser tests, followed by 24 route checks each in Chromium, Firefox and WebKit. All 353 examples passed. The sitemap matches the previous release byte for byte. One sampled Codeforces URL was blocked. See the [QA report](PHASE_23_QA_REPORT.md) for measurements and the earlier failed run.

## What changed for learners

- **23.1–4** [Public Start Learning](https://dsa05.vercel.app/) opens the guest dashboard. Brand and Workspace stay in the learning shell. Settings retains Return to website. The sidebar persists through lesson, lab, practice and revision navigation. [Action inventory](PHASE_23_NAVIGATION_AUDIT.md).
- **23.5–7** Beginners get a first activity and path selection. Returning learners see their own recent lesson and lab, completions, streak, goals, revision, prediction and manually recorded practice data. Existing typography, themes and educational URLs remain. Short transitions respect reduced motion.
- **23.8–10** The graph workspace has deterministic layouts, boundary-aware edges, editable inputs, manual positioning, keyboard alternatives and trace-specific explanations. Hierarchical trees retain child sides and replay the real BST successor change. [Visual evidence and input limits](PHASE_23_VISUALIZATION_REPORT.md).
- **23.10A** [Hanoi](PHASE_23_HANOI_VISUALIZATION.md) is one of the existing 87 core labs. Lift, cross and lower can be paused and reversed. The inspector distinguishes recursive steps from committed transfers. Learners can also solve a separate puzzle.
- **23.11–13** The reference library retains every legacy ID and adds 2,969 links. Search, repeated choices, secondary patterns, rating limits, attempt state, due review, paging, random selection and Recent use the same matching set. Mobile users get a filter dialog. Official destinations, notes, flags and schedules stay with the learner. [Counts and provenance](PHASE_23_PROBLEM_DATA_REPORT.md).
- **23.14–15** [Startup recovery](PHASE_23_ARCHITECTURE.md) handles missing or interrupted modules. [QA and captures](PHASE_23_QA_REPORT.md), [checkpoint history](PHASE_23_PROGRESS.md) and [defect register](PHASE_23_DEFECT_REGISTER.md) provide the evidence.

## What stays local and what remains limited

The catalog contains 22 modules, 87 guides, 92 simulations including five extra exercises, 10 learning paths and 20 patterns. Java is the first teaching language. Browser execution remains limited to the existing sandbox for JavaScript and supported TypeScript. Solves on other sites require manual recording. No account or telemetry was added.

The 10,000-record ambition remains open. Site restrictions and missing access information limit further coverage. No premium status is inferred. No physical-phone diagnosis, exhaustive external URL guarantee, real-user Web Vitals or accessibility certification is claimed.

Old backups are accepted by the upgraded schema. Existing storage is origin-specific. Use Profiles to export and import when changing origin or device. For serious regressions see [rollback and storage precautions](DEPLOYMENT.md#phase-23-rollout-checks). The production domain remains [dsa05.vercel.app](https://dsa05.vercel.app/).
