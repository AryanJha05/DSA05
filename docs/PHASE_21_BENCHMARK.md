# Learning tasks and baseline

Use the same tasks wherever public access allows. Start paused. Score 0 when an observed step is wrong or missing, 1 for the correct endpoint alone, 2 for a visible transition with an explanation and recoverable previous state. Mark unobserved capabilities unknown. No totals across unequal coverage. This is an engineering heuristic. No student learning outcomes were measured.

1. Sort 3 2 3 1. Follow the two equal keys through a swap.
2. Find 7 in 1 3 5 7 9 and explain which positions were excluded.
3. Reverse 1 2 3 and identify the saved successor before overwriting a link.
4. Walk a three-node BST in order and name the next subtree.
5. Follow the first BFS discovery, queue and parent on the default graph.
6. Inspect F(4), rewind a call and find the result returned to its parent.
7. Compute LCS of ab and ac. Identify the candidate cells for the mismatch.

Cross-cutting checks cover direct seek, mapping to code, variable history, input recovery, mobile pan, keyboard control, contrast, reduced motion and frame intervals. A feature description alone earns no interactive score.

Public references reviewed for teaching goals only. [AlgoMaster course introduction](https://algomaster.io/learn/dsa/course-introduction) describes step-by-step visualization with code. [VisuAlgo sorting](https://visualgo.net/en/sorting?slide=6-9) exposes keyboard playback guidance. No restricted lessons, designs, transition sequences or assets used. Comparative latency and learner outcomes remain unknown.

## Original DSA05 observations

[Bubble](studio/before-bubble.webp) showed sorting and the current line but matched equal values by occurrence. [Binary](studio/before-binary.webp) showed pointer labels. [Reversal](studio/before-reverse.webp) separated the prefix from the remaining nodes without visualizing actual next references. [BFS](studio/before-bfs.webp) highlighted endpoints without the traversal direction. [Fibonacci](studio/before-fib.webp) supported jumping into calls. [LCS](studio/before-lcs.webp) highlighted the destination alone.

Chromium 143 on the local production build, GPU disabled. Bubble Sort at 4× had 217 frame samples, median 16.7 ms, p95 16.8 ms and p95 33.6 ms to two animation frames after a step. GC heap samples were 4,304,252 and 5,017,064 bytes. Lab JS chunk 55,820 bytes. Lighthouse root mobile performance 96, desktop 100, LCP 2.34 s / 0.56 s and CLS 0. Accessibility, best practices and SEO each scored 100 on both. Single synthetic runs.

## Release observations · a39217d

Chromium 143, 1440 × 980, local production build. In each lab set the input above, select the one-based step below, inspect the visible explanation and line, step back, step forward and press End on the timeline. [Recorded observations](studio/measurements.json) include both explanations and the final result. Each score applies only to that task.

|Task|Step / line|Observable evidence|Score|
|---|---|---|---:|
|Bubble|2 / 5|The original keys after the first swap were 1, 0, 2, 3. The equal threes kept their order. Result 1, 2, 3, 3.|2|
|Binary|2 / 4|Three excluded cells after inspecting 5. Result index 3.|2|
|Reverse|2 / 2|The saved successor was node #1 when node #0 started pointing to null. Result 3, 2, 1.|2|
|Inorder|5 / 3|On the level-order input 2 1 3, leaving 1 preceded recording 2. The remaining right child was 3.|2|
|BFS|3 / 3|Discovery showed parent 0 → 1 and the queue. Target 5 was three hops away.|2|
|Fibonacci|8 / 3|The F(2) return of 1 followed the F(0) return of 0. F(4) finished at 3.|2|
|LCS|8 / 3|Both [1, 2] and [2, 1] appeared before writing [2, 2]. Length 1.|2|

### Public comparison

A separate direct browser check used input 1, 2, 3 on [AlgoMaster's public reversal](https://algomaster.io/animations/dsa/reverse-linked-list) and the [live DSA05 reversal](https://dsa05.vercel.app/lab/reverse). In both, the first reassignment was reversible and exposed the saved successor. Both score 2 on this task. The public reference included an explicit initialization step and used a custom input panel. DSA05 starts on the first read, identifies nodes independently of their values, and supplies a separate prediction prompt. The number of steps does not measure speed or instructional quality.

The [public course overview](https://algomaster.io/learn/dsa/course-introduction) describes stepping, code tracking, custom input and speed adjustment. The [animation catalog](https://algomaster.io/animations/dsa) lists binary search. The public VisuAlgo modules describe [sorting input distributions](https://visualgo.net/en/sorting), [list variants](https://visualgo.net/en/list), [inorder traversal](https://visualgo.net/en/bst), [BFS queue order](https://visualgo.net/en/dfsbfs) and [Fibonacci recursion graphs](https://visualgo.net/en/recursion). The last two provide useful ways to check the distinction between discovery and visit, and repeated calls versus unique subproblems. DSA05 shows a call tree and separate memo lane. It lacks an interactive collapsed recursion DAG and the breadth of balanced tree structures seen in the public tree material.

Only reversal received a matched interactive comparison. For the other six tasks the external score is unknown. No competitor performance instrumentation, device matrix, restricted material or student study was used. DSA05's own limitations include extra scrolling for three lanes on phones, a finite trace budget, and code mapping to educational pseudocode rather than a running Java VM. See [QA](PHASE_21_QA_REPORT.md) for measured frame timing and accessibility checks.
