# First checkout

Fork [the repository](https://github.com/AryanJha05/DSA05), clone your fork and open its root. Use Node 24 (see .nvmrc) and npm. Keep package-lock.json. The app needs no API keys, global Vite install or database. CI uses Linux. Other systems need an equivalent compiler toolchain.

1. Run `npm ci`. A lock mismatch is a reproducibility defect. Do not delete the lockfile to make it pass.
2. Run `npm run dev` and use the URL Vite prints. Try /, /lab/binary and /playground/bubble. Stop the dev server with Ctrl+C. Dev uses the Vite plugin to serve the sandbox.
3. Run `npm test` for fast feedback. To verify examples install Python 3, a JDK with javac, and g++ with C++17 support. Alternatively set ECJ_JAR to an absolute path to the Eclipse compiler and install a suitable Java runtime.
4. Run `npm run build`, then `npm run preview`. The output includes actual HTML per route, runner.html, sitemap, license texts and static assets. Check an unknown URL on preview. Dev fallback behavior is different.
5. For browser tests, install Chromium with `npx playwright install chromium`. Install Playwright's operating system prerequisites where needed. CHROME_BIN can select an existing compatible Chromium binary. Stop other preview servers on 4173 before `npm run e2e`.

## Find the right code

|Goal|Start here|Check|
|---|---|---|
|Fix a missed search boundary|src/algorithms/arrays.ts and src/data/catalog.ts|tests/algorithms.test.ts and tests/events.test.ts|
|Change a reference program|src/data/programs.ts or its imported JSON|tests/runtime.test.ts and scripts/check_examples.py|
|Fix frame alignment|src/features/Diagram.tsx and motion.ts|tests/motion.spec.ts and tests/studio.spec.ts|
|Change a route|src/navigation.tsx, src/Shell.tsx, src/seo.ts and scripts/prerender.tsx|tests/routes.spec.ts and tests/static.spec.ts|
|Fix profile switching|src/store.ts and src/features/Profiles.tsx|tests/profiles.test.ts and tests/profile.spec.ts|

Never commit dist, browser traces, node_modules, .env, exported progress or developer machine paths. Use an isolated machine for unreviewed code. See [tests](TESTING.md), [architecture](ARCHITECTURE.md) and [contributing](../CONTRIBUTING.md).
