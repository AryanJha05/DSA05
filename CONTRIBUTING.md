# Contribute to DSA05

Start with something you can explain and test. A precise report showing where an algorithm diverges from an expected state is valuable even without a patch.

## Your first change

1. Check [existing issues](https://github.com/AryanJha05/DSA05/issues) for the same problem. Use [the issue chooser](https://github.com/AryanJha05/DSA05/issues/new/choose) for a bug, idea, algorithm, educational, visualization, accessibility or documentation report. Include one small input and observable acceptance criteria. Route sensitive reports through [SECURITY](SECURITY.md).
2. Use **Fork** on [DSA05](https://github.com/AryanJha05/DSA05). Clone your fork using the URL under **Code**. Sync your fork's main first. Create a short branch such as `test/binary-boundaries`, `fix/queue-replay` or `docs/first-run`.
3. Follow [setup](docs/DEVELOPMENT.md). Run `npm ci` and `npm run dev`. Open `/lab/binary` and try `1 3 5 7 9:7`. Find the trace in `src/algorithms/arrays.ts`. The result should be index 3. An absent target should produce −1.
4. Make one focused change. Use TypeScript with explicit domain types and named checks. Keep existing theme variables, React component boundaries and stable IDs. Use an imperative commit subject such as “Test binary search at the final index”. Avoid unrelated formatting changes, snapshots of private data or generated output.
5. Run the [test matrix](docs/TESTING.md) for the touched area. Reproduce defects on the parent first. Make the new case fail for the original reason, then pass with the fix. Include exact commands and results, including tests you could not run.
6. Push the branch to your fork, select **Compare & pull request**, target `AryanJha05/DSA05:main` and fill out the checklist. Link an issue when one exists. A well-scoped fix does not need a manufactured issue.

## What reviewers look for

- [Educational text](docs/CONTENT_GUIDELINES.md) must be original, precise about assumptions and traceable to a worked example. Java comes first. Keep third-party statements and solutions on their source sites.
- [New algorithms](docs/ADDING_ALGORITHMS.md) need an independent expected result, edge cases and a bounded example. [New visualizers](docs/ADDING_VISUALIZERS.md) also need synchronized pseudocode, replay and input replacement checks.
- UI changes need keyboard and reduced-motion checks, light and dark themes, phone and desktop evidence and [accessible labels](docs/ACCESSIBILITY.md). Never trade correct state for smoother animation.
- Explain any dependency, license, backup, URL, security or release implications. Confirm that you can contribute original work under the [project terms](docs/LICENSING.md). Credit separately licensed material.
- The [maintainer](MAINTAINERS.md) checks scope, evidence and CI, and may request a smaller patch, a regression test or a correction. Address review in the same PR. Only an authorized maintainer merges a green head. No contribution requires access to Vercel, private analytics or paid services.

Read the [code of conduct](CODE_OF_CONDUCT.md). Discuss broad design changes before beginning implementation.
