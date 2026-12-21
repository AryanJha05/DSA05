# DSA05 on Vercel

Use the existing Vite project [dsaverse](https://vercel.com/aryan-jha-s-projects/dsaverse) and [AryanJha05/DSA05](https://github.com/AryanJha05/DSA05), repository ID 1501704595. The project’s internal name is retained. Use a [reviewed pull request](MAINTENANCE.md) to land verified commits on main. Merging can publish immediately. Record the previous working deployment and verify production approval before merging. Vercel builds from the repository root with `npm run build` and serves `dist`. No server functions, analytics, paid services or environment secrets are required.

The canonical public address is https://dsa05.vercel.app/. Keep old aliases available for exporting existing learners. The generated canonical and sitemap use the primary origin. Equivalent paths are excluded from indexing. Avoid blanket redirects that would prevent recovery from an old origin. Preserve the CSP, referrer, frame and permissions headers in vercel.json. Apply the app script policy separately from the isolated runner’s script hash and WebAssembly policy.

## Verification

1. Confirm the GitHub main SHA and successful [quality check](https://github.com/AryanJha05/DSA05/actions/workflows/ci.yml). Verify production target, main branch, commit SHA and READY state for the existing project and domain.
2. Fetch /, /home, /learn/binary, /lab/bubble, /visualizers, /playground/bubble, /runner.html, /LICENSE.txt, /third-party-notices.txt, /sitemap.xml and /robots.txt. Check HTML, headers, scripts, canonical URLs and actual HTTP 404s for missing pages and assets.
3. In a clean browser profile, exercise homepage links, mobile navigation, lesson completion and persistence, the lab and a real runner invocation. Check console errors. Do not import a test archive into a learner’s browser.

## Rollback

For a serious regression, identify the last verified working deployment in the same project’s deployment history. Use its production rollback action and verify the alias, HTTP responses, interactive controls, console and backup access again. Preserve all domains. Keep a version 2 export before testing a build that predates profiles. A rollback does not revert browser data. Revert the faulty source through a new commit on main, repeat the complete quality run, then verify the replacement SHA. Never force-push or delete learner storage.

## Browser smoke test

Run `node scripts/verify-production.mjs` after the canonical domain points to the intended SHA. It uses a fresh browser context with synthetic local data. It does not access an existing learner session or write to a server. If standalone Chromium cannot use a managed network’s certificate store, build the same revision first and use `node scripts/verify-production.mjs --relay`. The optional path requests the canonical HTTPS resources through Node, keeps browser execution and response policies, and compares each response body byte for byte with the local build. It fails on a mismatch or an unexpected request. It does not serve local substitutes.

The experiment changes only the temporary context. Check provider status and the production SHA separately. Deployment URLs and provider dashboards can require access to the project.

## Verified production baseline · 19 December 2026

The application release is [83f387e9b4d6034c1268cd9db99e623ce64e9e8c](https://github.com/AryanJha05/DSA05/commit/83f387e9b4d6034c1268cd9db99e623ce64e9e8c), verified by [Actions 50355893720](https://github.com/AryanJha05/DSA05/actions/runs/50355893720/job/155344996176). Vercel reported production deployment [dpl_6vVj1gEebNXmWUzWbU7agNVEx6XS](https://vercel.com/aryan-jha-s-projects/dsaverse/6vVj1gEebNXmWUzWbU7agNVEx6XS) READY for main. The domain dsa05.vercel.app was verified on project `prj_rw0l01slgRChlRs9OP7GDO8aaoiY` with no redirect. No aliases were removed. The [response manifest](production-checks.json) records the exact application revision, HTTP statuses, byte lengths and SHA-256 hashes. The [release report](FINAL_UPGRADE_REPORT.md) covers interactive checks and their limitations.

The release closure commit changes only documentation and verification records. If the Git integration builds it automatically, compare its tree with the release SHA using `git diff --name-only 83f387e9b4d6034c1268cd9db99e623ce64e9e8c HEAD` and confirm only README.md and docs files differ. Verify the active deployment and public responses before considering any manual release action.

## Phase 21 production verification

Build the matching checkout, then run `node scripts/verify-production.mjs`. Where the browser lacks the system HTTPS trust store, use `node scripts/verify-production.mjs --relay`. The relay compares actual production bodies to dist and rejects mismatches. It uses fresh browser storage and verifies both original labs and embedded exercise controls. Check the public Google proof, sitemap, robots, static images and real 404s separately. Match the application SHA, deployment ID and alias before drawing conclusions. [Phase 21 evidence](PHASE_21_QA_REPORT.md) distinguishes the tested build from later documentation commits.

## Phase 23 rollout checks

Keep the existing project, aliases and Git integration. Before merging, confirm the production SHA, previous deployment and PR head. Open a signed-out session, complete a lesson and leave that tab open. After the production alias switches, follow a lazy route in that tab. If an old chunk is unavailable, reload the current page once. Verify the learner and completion before testing in a fresh browser. The stable startup handler is present only in pages delivered by the upgraded build.

Verify `/startup.js`, the 333-entry sitemap, `/google55de79c1352b97ce.html` and real 404s for missing labs and assets. Run `node scripts/verify-production.mjs` after the alias resolves to the intended build. In environments where embedded Chromium lacks the HTTPS trust store, `node scripts/verify-production.mjs --relay` uses Node's verified HTTPS and compares responses byte-for-byte against the matching local dist. It rejects a different application build, cross-origin requests and missing resources. Preview-only Vercel feedback markup is outside this production check.

The pre-Phase-23 production fallback is [cb5320d](https://github.com/AryanJha05/DSA05/commit/cb5320da68d028503f3b7527e36b640b5140a483), deployment [2MokciGRAsfQdY9kTMwk1avf9u6a](https://vercel.com/aryan-jha-s-projects/dsaverse/2MokciGRAsfQdY9kTMwk1avf9u6a). For a severe regression use the project’s instant rollback to that known-good deployment, repeat the old revision's checks, and repair main by reviewed PR. Use a compatible forward fix for storage incidents where possible. Older validators can reject profiles containing new optional lastLesson, lastLab or studyPath keys. Preserve the raw recovery export and leave protected storage untouched. Restore access using a compatible release. Never reset a profile to force a rollback.
