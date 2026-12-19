# DSA05 visualization studio release

[Production](https://dsa05.vercel.app/) · [Visualizer catalog](https://dsa05.vercel.app/visualizers) · [Application commit](https://github.com/AryanJha05/DSA05/commit/a39217de8ae5744f2d6d0f6816eb94dbf34962d8) · [GitHub Actions](https://github.com/AryanJha05/DSA05/actions/runs/50444271516) · [QA evidence](PHASE_21_QA_REPORT.md)

The Phase 21 core release is verified at `a39217de8ae5744f2d6d0f6816eb94dbf34962d8`. The original 87 labs gained event-driven playback and inspection. Five additional algorithms run as exercises inside existing labs, for **92 distinct simulations across 87 indexed lab pages**. The longer-term goal of 600+ remains open. The release record is a separate documentation checkpoint.

## Try the changes

- [Bubble Sort](https://dsa05.vercel.app/lab/bubble) supports two or three synchronized lanes. Enable Predict on a single trace to reason about the next operation. Open Inspect operation to jump and review old and new values.
- [Reversal](https://dsa05.vercel.app/lab/reverse) displays IDs, links, nulls and the saved successor. [BFS](https://dsa05.vercel.app/lab/bfs) and [Dijkstra](https://dsa05.vercel.app/lab/dijkstra) distinguish frontier, traversal, parent and final path. [LCS](https://dsa05.vercel.app/lab/lcs) separates reads from writes. [Fibonacci](https://dsa05.vercel.app/lab/fib) supports call-tree jumps and comparison with memoization and tabulation.
- Try [transpose](https://dsa05.vercel.app/lab/walk?exercise=transpose), [clockwise rotation](https://dsa05.vercel.app/lab/walk?exercise=rotateMatrix), [spiral](https://dsa05.vercel.app/lab/walk?exercise=spiral), [chaining](https://dsa05.vercel.app/lab/twoSum?exercise=chainMap) or [linear probing](https://dsa05.vercel.app/lab/twoSum?exercise=probeMap). Each has a Java method, bounds, complexity and practice reference. The simulations are TypeScript. Custom execution remains limited to JavaScript and a TypeScript subset.
- Fullscreen opens classroom view. Space toggles playback, arrows step, Home and End seek, and Escape exits. Stage zoom, native scrolling, optional code and explanation panels and instant rendering support different presentation needs.

## Evidence and limits

[Release ledger](PHASE_21_PROGRESS.md) · [Architecture](PHASE_21_ARCHITECTURE.md) · [Coverage matrix](PHASE_21_VISUALIZATION_AUDIT.md) · [Benchmark](PHASE_21_BENCHMARK.md) · [Measurements](studio/measurements.json) · [Production responses](studio/production.txt)

298 unit/component and 65 browser tests passed locally and in CI. 353 teaching examples passed. The dependency audit reported zero known vulnerabilities. The existing Vercel project served the exact main application SHA at dsa05.vercel.app. The home page retained mobile/desktop Lighthouse performance of 96/100, with no lab engine on entry. All 333 canonical URLs and the exact Google verification file were preserved.

Observed strengths include inspectable references, dependency order and matched inputs. The public three-node reversal comparison showed reversible successor tracking on both sites. No superiority or learner-outcome claim follows. Other platforms were not evaluated under identical hardware or a full matched suite. Mobile comparison can require vertical scrolling. Physical device testing, longer memory runs, further algorithms and human learner studies remain future work.

## Gallery

[Classroom playback recording](studio/playback.webm) · [Three lanes](studio/compare.webp) · [Tablet prediction](studio/predict.webp) · [Mobile binary search](studio/binary.webp) · [List](studio/reverse.webp) · [Tree](studio/tree.webp) · [BFS](studio/bfs.webp) · [Recursion](studio/fib.webp) · [LCS](studio/lcs.webp) · [Spiral](studio/spiral.webp) · [Probing](studio/hash.webp) · [Classroom](studio/classroom.webp)

![Three sort algorithms at the same recorded step](studio/compare.webp)

For a serious regression, follow the [rollback procedure](DEPLOYMENT.md#rollback). The pre-expansion deployment `dpl_Eva6gdpNiaEj4hxbg9BxS4tZp3tf` corresponds to `2cdfaa9`. The pre-Phase 21 deployment was `dpl_4deuREKRdR9hzq8wtGN6ZPN5UZ1N` at `1c6e23d`. Restore only within the existing Vercel project. Confirm the alias and repeat production checks against the matching build. Reconcile main with a normal revert commit. Keep the learner storage and existing domains.
