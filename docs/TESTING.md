# Testing a contribution

Use [a prepared checkout](DEVELOPMENT.md). A passing unit test does not verify a prerendered route or an animation. Run the checks appropriate to the diff and include exact outcomes in your PR. The full merge check includes every required gate.

|Change|Local verification|What to look for|
|---|---|---|
|Any code|`npm run typecheck`, `npm run lint`, `npm test`|No type escapes or weakened assertions. Vitest includes React component tests and QuickJS execution.|
|Catalog, data or problem links|`npm run validate` and `npm run build`|Review the generated coverage diff, source labels, duplicate IDs, route counts and canonical metadata.|
|Programs or simulations|`python3 scripts/check_examples.py` and `npm test`|Compare to independently computed results. Java, Python and C++ run on the host. JS runs in QuickJS.|
|UI and routing|`npm run build` then `npm run e2e`|Playwright starts production preview on 4173. Check traces, deep links, navigation, console, themes and both orientations.|
|Dependencies and distribution|`npm ci`, `npm run licenses`, `npm audit` and a fresh build|Review new transitive dependencies and integrity. Inspect combined notice output and any advisories.|
|External resources|`npm run links`|Bounded sample across the seven platforms. Results go to ignored link-check.jsonl. Rate limits, timeouts, login walls and 403s are inconclusive. Confirm 404/410 manually before changing a URL.|

## Reproduce before fixing

For search, try `1 3 5 7 9:7` and `1 3 5 7 9:6`. The first returns index 3 and the second −1. Select an intermediate step, note the inclusive bounds, press Previous and then Next. Compare the variables, explanation, active cell and mapped teaching line. Change input during playback and ensure the old timer stops. Also test the smallest permitted input, duplicates, all-negative arrays and out-of-range parameters for the affected family.

For profile or persistence changes use disposable browser contexts. Test guest migration, two separate profiles, malformed backups, storage denial and export after a write failure. Never run import or reset tests on a learner's real browser.

Performance checks use `node scripts/performance.mjs` for Bubble and `node scripts/measure-studio.mjs` for representative structures after a build. Record browser version, viewport, warm-up, p95 intervals and GC conditions. Compare like with like. Local rAF and input samples are not field INP. Review [accessibility](ACCESSIBILITY.md) manually even when axe passes.

Example checking compiles and runs repository code, including Python via exec. Inspect changes before running them. Use a disposable, unprivileged environment with no tokens, cloud credentials or personal files. Never fetch an untrusted PR into an authenticated deployment job.

## Repository and supply-chain gates

Run `npm run format:check` and `npm run repo:check` after installation. The former verifies TypeScript, scripts, JSX and CSS formatting. The latter checks contributor forms, dependency update configuration, workflow policy and local Markdown file targets. It does not verify remote anchors. `npm sbom --package-lock-only --sbom-format=cyclonedx` emits a machine-readable dependency inventory to standard output, including build tools and platform variants. Treat the lockfile inventory separately from what is bundled.

CI uses a read-only token, pinned actions, checksum-verified actionlint and Gitleaks binaries, and a disposable runner. Failed checks must be reviewed at the exact source SHA. A weekly or manual external-link sample distinguishes inaccessible sites from missing destinations. A confirmed missing HTTP response or no successful samples makes that check fail. Artifacts expire after seven days. Do not upload browser profiles or a raw secret scan.

## Cross-engine smoke

With Chromium, Firefox and WebKit installed for the locked Playwright version, run `node scripts/browser-smoke.mjs` after a build. It starts a loopback preview on port 4197. Each engine loads 22 routes including a real 404, checks phone and desktop reflow on the valid pages, restores theme on reload, rewinds Bubble Sort and executes JavaScript in Monaco's isolated playground. CHROME_BIN overrides Chromium only. Missing engines fail this optional local check and must be recorded as blocked. The full automated regression suite runs in Chromium.
