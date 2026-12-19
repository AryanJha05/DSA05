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
