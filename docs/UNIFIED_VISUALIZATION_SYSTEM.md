# Unified visualization workspace

This work starts at `533ddc6` and covers 87 labs and five additional exercises. Exercises retain their parent URL and the original study history. No migration or service is required.

## Interaction model

The lab owns one cursor. Playback, prediction, comparison, operation history and the Java panel all read the same immutable trace. Selecting data pauses playback. The editor keeps changes in a draft. Apply validates all active lanes before resetting the cursor. Escape discards the draft. The comparison view keeps a single shared input editor to avoid editing the wrong lane.

- Sort by selecting a bar. Drag at step one or move the selected item left or right in the editor. For search, choose a value as the target. Algorithms that require ascending input validate the order.
- In graphs, drag or use arrow keys to move a vertex. Select a vertex for endpoints, incident edges or deletion. Vertex removal renumbers later vertices. Pan, zoom, fit and reset layout leave the trace unchanged.
- Select a tree node to see its parent and descendants. Traversal changes carry the level-order input in navigation state. BSTs retain insertion order. Heaps use their recorded sift and extraction events.
- Select linked nodes by identity. The stack, queue and deque shortcuts seek the next recorded operation. An unavailable operation stays disabled. Change the input to create a different run.
- Select a running call to revisit it. Hanoi retains its separate legal-move puzzle, source and destination setup, call stack and move-based seeking. Its move counter deliberately differs from the trace counter, which also includes calls and returns.
- Edit board cells in row order. Matrix resizing preserves the top-left intersection. Select a computed DP cell to see its last recorded evaluation and its highlighted dependencies. Base cases with no computation stay read-only.

## Sizing and access

Before this change, the code column stretched the player, the narrow-screen toolbar inherited fixed icon widths, and the generic stage imposed the same minimum on a short call stack and a dense table. The player now takes the available column width, independently of the code panel. The toolbar and transport respond to the player width. Standard diagrams use a responsive minimum of 208–338 px. Short scalar, search and recursion states use 136–230 px. The graph and tree viewport follows the column width. Stacked heap views and wide tables keep their natural height and allow local scrolling. Hanoi retains its measured SVG aspect ratio and transfer path. Landscape and classroom modes account for short screens. The document should never scroll sideways.

Use Tab and Enter or Space on interactive marks. The timeline supports Home, End and arrow keys. Escape closes an editor before exiting classroom mode. Use Fit for a panned graph or tree and 100% for classroom zoom. The existing route skeleton, error boundary, playback speed, reduced-motion policy and GSAP cleanup remain in place.

## Verification

Run `npm run build`, `npm run e2e` and `node --import tsx scripts/verify-workspaces.mjs`. The last command uses the local production build. Set `CHROME_BIN` when using an existing Chromium executable. It prints one result per activity. To reproduce a single case, append its ID. The browser checks compare the rendered steps to the trace. Independent output checks live in the algorithm tests.

The matrix reports canvas viewport height in CSS pixels on a 390 px phone and 1440 px desktop. The original input column identifies the main way to change the data before this pass. Each passing row covers default and custom runs, forward and backward steps, speed changes, pause and resume, end seeking, restart, fullscreen and Escape, both themes, a direct interaction, validation and horizontal bounds. Restricted graph choices prevent invalid edges. Weighted graphs also reject an out-of-range weight. Hanoi rejects an illegal transfer. The additional touch and drag cases are in `tests/canvas.spec.ts`.

Browser results cover 0 of 92 activities.

| Activity | Original input | Phone, before → after | Desktop, before → after | Interaction | Test viewport | Result |
|---|---|---:|---:|---|---|---|
| [Bubble Sort](https://dsa05.vercel.app/lab/bubble) | Cell editor | 225 → … | 317 → … | — | — | Pending |
| [Selection Sort](https://dsa05.vercel.app/lab/selection) | Cell editor | 225 → … | 317 → … | — | — | Pending |
| [Insertion Sort](https://dsa05.vercel.app/lab/insertion) | Cell editor | 225 → … | 317 → … | — | — | Pending |
| [Merge Sort](https://dsa05.vercel.app/lab/merge) | Cell editor | 248 → … | 347 → … | — | — | Pending |
| [Quick Sort](https://dsa05.vercel.app/lab/quick) | Cell editor | 248 → … | 371 → … | — | — | Pending |
| [Heap Sort](https://dsa05.vercel.app/lab/heap) | Cell editor | 518 → … | 729 → … | — | — | Pending |
| [Counting Sort](https://dsa05.vercel.app/lab/count) | Cell editor | 339 → … | 399 → … | — | — | Pending |
| [Radix Sort](https://dsa05.vercel.app/lab/radix) | Cell editor | 261 → … | 360 → … | — | — | Pending |
| [Euclidean GCD](https://dsa05.vercel.app/lab/gcd) | Text | 225 → … | 280 → … | — | — | Pending |
| [Array Traversal](https://dsa05.vercel.app/lab/walk) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Array Insertion](https://dsa05.vercel.app/lab/insert) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Array Deletion](https://dsa05.vercel.app/lab/delete) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Two Sum](https://dsa05.vercel.app/lab/twoSum) | Text | 225 → … | 280 → … | — | — | Pending |
| [Array Rotation](https://dsa05.vercel.app/lab/rotate) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Kadane’s Algorithm](https://dsa05.vercel.app/lab/kadane) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Binary Search](https://dsa05.vercel.app/lab/binary) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Linear Search](https://dsa05.vercel.app/lab/linear) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Two Pointers](https://dsa05.vercel.app/lab/pair) | Text | 225 → … | 280 → … | — | — | Pending |
| [Sliding Window](https://dsa05.vercel.app/lab/window) | Text | 225 → … | 280 → … | — | — | Pending |
| [Prefix Sum](https://dsa05.vercel.app/lab/prefix) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Dutch National Flag](https://dsa05.vercel.app/lab/flag) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Palindrome Check](https://dsa05.vercel.app/lab/palindrome) | Text | 225 → … | 280 → … | — | — | Pending |
| [Factorial](https://dsa05.vercel.app/lab/factorial) | Text | 225 → … | 280 → … | — | — | Pending |
| [Recursive Fibonacci](https://dsa05.vercel.app/lab/fib) | Text | 225 → … | 280 → … | — | — | Pending |
| [Recursive Binary Search](https://dsa05.vercel.app/lab/recBinary) | Cell editor | 286 → … | 280 → … | — | — | Pending |
| [Subsequences](https://dsa05.vercel.app/lab/subseq) | Text | 225 → … | 280 → … | — | — | Pending |
| [Permutations](https://dsa05.vercel.app/lab/perms) | Text | 225 → … | 280 → … | — | — | Pending |
| [Maze Paths](https://dsa05.vercel.app/lab/maze) | Text | 248 → … | 280 → … | — | — | Pending |
| [Tower of Hanoi](https://dsa05.vercel.app/lab/hanoi) | Puzzle | 491 → … | 599 → … | — | — | Pending |
| [N-Queens](https://dsa05.vercel.app/lab/queens) | Text | 277 → … | 305 → … | — | — | Pending |
| [Sudoku · 4×4](https://dsa05.vercel.app/lab/sudoku) | Cell editor | 277 → … | 305 → … | — | — | Pending |
| [Rat in a Maze](https://dsa05.vercel.app/lab/rat) | Cell editor | 248 → … | 302 → … | — | — | Pending |
| [Combination Sum](https://dsa05.vercel.app/lab/combo) | Text | 225 → … | 280 → … | — | — | Pending |
| [Subsets](https://dsa05.vercel.app/lab/subsets) | Text | 225 → … | 280 → … | — | — | Pending |
| [Word Search](https://dsa05.vercel.app/lab/word) | Text | 248 → … | 302 → … | — | — | Pending |
| [List Insertion](https://dsa05.vercel.app/lab/listAdd) | Cell editor | 261 → … | 281 → … | — | — | Pending |
| [List Deletion](https://dsa05.vercel.app/lab/listDel) | Cell editor | 261 → … | 281 → … | — | — | Pending |
| [Linked List Reversal](https://dsa05.vercel.app/lab/reverse) | Cell editor | 261 → … | 281 → … | — | — | Pending |
| [List Cycle Detection](https://dsa05.vercel.app/lab/cycleList) | Cell editor | 300 → … | 281 → … | — | — | Pending |
| [Fast and Slow Pointers](https://dsa05.vercel.app/lab/middle) | Cell editor | 300 → … | 281 → … | — | — | Pending |
| [Merge Sorted Lists](https://dsa05.vercel.app/lab/listMerge) | Cell editor | 300 → … | 281 → … | — | — | Pending |
| [Stack Push and Pop](https://dsa05.vercel.app/lab/stack) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Balanced Brackets](https://dsa05.vercel.app/lab/balance) | Text | 225 → … | 280 → … | — | — | Pending |
| [Next Greater Element](https://dsa05.vercel.app/lab/greater) | Text | 225 → … | 280 → … | — | — | Pending |
| [Monotonic Stack](https://dsa05.vercel.app/lab/mono) | Text | 225 → … | 280 → … | — | — | Pending |
| [Queue Operations](https://dsa05.vercel.app/lab/queue) | Cell editor | 225 → … | 280 → … | — | — | Pending |
| [Circular Queue](https://dsa05.vercel.app/lab/circular) | Text | 225 → … | 280 → … | — | — | Pending |
| [Sliding Window Maximum](https://dsa05.vercel.app/lab/maxWindow) | Text | 315 → … | 280 → … | — | — | Pending |
| [Binary Tree Construction](https://dsa05.vercel.app/lab/tree) | Cell editor | 290 → … | 422 → … | — | — | Pending |
| [Preorder Traversal](https://dsa05.vercel.app/lab/pre) | Cell editor | 350 → … | 490 → … | — | — | Pending |
| [Inorder Traversal](https://dsa05.vercel.app/lab/in) | Cell editor | 350 → … | 490 → … | — | — | Pending |
| [Postorder Traversal](https://dsa05.vercel.app/lab/post) | Cell editor | 350 → … | 490 → … | — | — | Pending |
| [Level Order](https://dsa05.vercel.app/lab/level) | Cell editor | 297 → … | 429 → … | — | — | Pending |
| [BST Insertion](https://dsa05.vercel.app/lab/bstAdd) | Cell editor | 290 → … | 422 → … | — | — | Pending |
| [BST Deletion](https://dsa05.vercel.app/lab/bstDel) | Cell editor | 290 → … | 422 → … | — | — | Pending |
| [BST Search](https://dsa05.vercel.app/lab/bstFind) | Cell editor | 290 → … | 422 → … | — | — | Pending |
| [Heap Insertion](https://dsa05.vercel.app/lab/heapAdd) | Cell editor | 297 → … | 429 → … | — | — | Pending |
| [Heap Deletion](https://dsa05.vercel.app/lab/heapDel) | Cell editor | 297 → … | 429 → … | — | — | Pending |
| [Heapify](https://dsa05.vercel.app/lab/heapify) | Cell editor | 297 → … | 429 → … | — | — | Pending |
| [Trie Insertion](https://dsa05.vercel.app/lab/trie) | Text | 290 → … | 422 → … | — | — | Pending |
| [Trie Search](https://dsa05.vercel.app/lab/trieFind) | Text | 290 → … | 422 → … | — | — | Pending |
| [Breadth-First Search](https://dsa05.vercel.app/lab/bfs) | Graph editor | 394 → … | 499 → … | — | — | Pending |
| [Depth-First Search](https://dsa05.vercel.app/lab/dfs) | Graph editor | 350 → … | 490 → … | — | — | Pending |
| [Dijkstra’s Algorithm](https://dsa05.vercel.app/lab/dijkstra) | Graph editor | 381 → … | 492 → … | — | — | Pending |
| [Bellman–Ford](https://dsa05.vercel.app/lab/bellman) | Graph editor | 381 → … | 492 → … | — | — | Pending |
| [Floyd–Warshall](https://dsa05.vercel.app/lab/floyd) | Graph editor | 551 → … | 683 → … | — | — | Pending |
| [Prim’s Algorithm](https://dsa05.vercel.app/lab/prim) | Graph editor | 311 → … | 422 → … | — | — | Pending |
| [Kruskal’s Algorithm](https://dsa05.vercel.app/lab/kruskal) | Graph editor | 413 → … | 524 → … | — | — | Pending |
| [Topological Sort](https://dsa05.vercel.app/lab/topo) | Graph editor | 367 → … | 499 → … | — | — | Pending |
| [Graph Cycle Detection](https://dsa05.vercel.app/lab/cycle) | Graph editor | 350 → … | 490 → … | — | — | Pending |
| [Bipartite Check](https://dsa05.vercel.app/lab/bipartite) | Graph editor | 367 → … | 499 → … | — | — | Pending |
| [Disjoint Set Union](https://dsa05.vercel.app/lab/dsu) | Graph editor | 392 → … | 524 → … | — | — | Pending |
| [Interval Scheduling](https://dsa05.vercel.app/lab/interval) | Text | 225 → … | 280 → … | — | — | Pending |
| [Fibonacci Table](https://dsa05.vercel.app/lab/fibDP) | Text | 225 → … | 280 → … | — | — | Pending |
| [Climbing Stairs](https://dsa05.vercel.app/lab/stairs) | Text | 225 → … | 280 → … | — | — | Pending |
| [House Robber](https://dsa05.vercel.app/lab/rob) | Text | 240 → … | 280 → … | — | — | Pending |
| [0/1 Knapsack](https://dsa05.vercel.app/lab/knapsack) | Text | 336 → … | 356 → … | — | — | Pending |
| [Coin Change](https://dsa05.vercel.app/lab/coin) | Text | 240 → … | 280 → … | — | — | Pending |
| [Unique Paths](https://dsa05.vercel.app/lab/paths) | Text | 225 → … | 280 → … | — | — | Pending |
| [Subset Sum](https://dsa05.vercel.app/lab/subset) | Text | 368 → … | 388 → … | — | — | Pending |
| [Longest Common Subsequence](https://dsa05.vercel.app/lab/lcs) | Text | 275 → … | 295 → … | — | — | Pending |
| [Longest Increasing Subsequence](https://dsa05.vercel.app/lab/lis) | Text | 331 → … | 280 → … | — | — | Pending |
| [Edit Distance](https://dsa05.vercel.app/lab/edit) | Text | 307 → … | 327 → … | — | — | Pending |
| [Matrix Chain Multiplication](https://dsa05.vercel.app/lab/mcm) | Text | 304 → … | 324 → … | — | — | Pending |
| [Count Set Bits](https://dsa05.vercel.app/lab/bits) | Text | 225 → … | 280 → … | — | — | Pending |
| [Fenwick Tree](https://dsa05.vercel.app/lab/fenwick) | Text | 243 → … | 280 → … | — | — | Pending |
| [Coordinate Compression](https://dsa05.vercel.app/lab/compress) | Text | 225 → … | 280 → … | — | — | Pending |
| [Matrix Transpose](https://dsa05.vercel.app/lab/walk?exercise=transpose) | Cell editor | 319 → … | 339 → … | — | — | Pending |
| [Clockwise Matrix Rotation](https://dsa05.vercel.app/lab/walk?exercise=rotateMatrix) | Cell editor | 319 → … | 339 → … | — | — | Pending |
| [Spiral Traversal](https://dsa05.vercel.app/lab/walk?exercise=spiral) | Cell editor | 225 → … | 372 → … | — | — | Pending |
| [Separate Chaining](https://dsa05.vercel.app/lab/twoSum?exercise=chainMap) | Cell editor | 329 → … | 350 → … | — | — | Pending |
| [Linear Probing](https://dsa05.vercel.app/lab/twoSum?exercise=probeMap) | Cell editor | 329 → … | 372 → … | — | — | Pending |
