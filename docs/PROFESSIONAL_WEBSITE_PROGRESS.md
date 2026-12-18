# DSA05 website checkpoints

Each checkpoint names the verified parent. Subsequent entries and [main history](https://github.com/AryanJha05/DSA05/commits/main) identify the recorded commit. The original [phase ledger](UPGRADE_PROGRESS.md) remains separate.

## A · Recovery

Parent 61dcf1c70d570b2b24b257ebe0a66228b30f1932. Verified the repository by ID, read both upgrade documents and current architecture and README, and reviewed the last eight commits, CI and production. Direct Git TLS failed. The GitHub connector and API supplied the one new commit and its exact diff. Verified git write-tree fdd03f584e76c4d00311bed68b3774cc4074968e and reconstructed the matching SHA before editing. The previous working tree had 15 modified files and two new checks. Preserved a stash and secondary patch. Its draft contains the old canonical in the inspector and requires reconciliation. Changes here are the two progress ledgers only. No tests claimed for the unmerged draft.

Next audit the route and layout boundaries. The public experience and phases 18–19 remain pending.

## B · Architecture audit

Same recovery parent. Confirmed root and /home map to different workspaces in Shell, main, prerender, SEO and browser checks. The home variant of Dashboard depends on the problem catalog. Existing lazy boundaries, UI controls, profile keys, deterministic labs and worker remain reusable. Reviewed CI, mobile rules and data relationships. Documented scope in PROFESSIONAL_WEBSITE_PLAN.md. Verification used git log, git diff --check and direct route and dependency inspection. Next restore the interrupted hardening into the current brand, split out the public home and move lab tests to /lab/bubble. C–H pending.

## B · Reconcile the interrupted security and accessibility changes

Parent f7709c0bcf257dacc84ee7e88a094ae4918b8df6. Actions 50351743328 completed success when recorded.

Recovered the phase 18 draft over the new brand. Retained vault keys, fixed the inspector origin, aligned visible and accessible names, bounded trace expansion, separated page and iframe policies, and guarded slow hydration. Reproduced an extra click after keyboard search and prevented the Enter default. Lint, typecheck, 279 tests, production build with 2,115 HTML pages and nine focused Chromium tests passed after the fix. Vercel reported the new DSA05 repo on the existing project. Full QA remains open. Next implement C and keep /lab/bubble functional.

Files include index.html, package.json, scripts/prerender.tsx, src/Shell.tsx, src/components/ui.tsx, src/features/Editor.tsx, src/features/Lab.tsx, src/runner/bridge.ts, src/runner/instrument.ts, src/store.ts, src/theme.css, tests/browser.spec.ts, tests/runtime.test.ts, tests/static.spec.ts, vercel.json, scripts/inspect.mjs, tests/access.spec.ts, plus both ledgers.
