# Writing for learners

Start with a small problem in your own words. State the precondition, invariant and termination condition before presenting code. Use a failing counterexample for a common mistake. Distinguish an outline from a tested lesson. Explain why an operation is valid before describing how to animate it.

For binary search an inclusive range retains every possible answer. If the middle value is too small, the next lower bound is mid + 1. On a single key, retaining mid can prevent termination. This is more useful than describing a highlighted cell alone.

- State what n, V, E or capacity means. Separate worst-case, expected and amortized claims. Include recursion stack space and distinguish auxiliary space from output. Never use playback duration or snapshot overhead as algorithm runtime.
- Supply independently verified examples, Java first. Label pseudocode and simulations honestly. Python and C++ are reference languages here. Only JavaScript and the documented TypeScript subset support custom local execution.
- Use plain words, meaningful headings, keyboard-accessible controls and text equivalents for diagrams. Avoid color-only differences and screenshots as the sole explanation.
- Retain platform IDs, source URLs and attribution. Write original coaching. Do not import proprietary statements, test banks, editorial code or illustrations. Review [sources](SOURCES.md) and [rights](LICENSING.md).
- Keep private data, accounts, real learner notes and credentials out of examples. Use synthetic inputs and link to stable existing routes.
