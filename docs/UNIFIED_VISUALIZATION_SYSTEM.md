# Unified visualization workspace

This work starts at `533ddc6` and covers 87 labs and five additional exercises. Exercises retain their parent URL and the original study history. No migration or service is required.

## Interaction model

The lab owns one cursor. Playback, prediction, comparison, operation history and the Java panel all read the same immutable trace. Selecting data pauses playback. The editor keeps changes in a draft. Apply validates all active lanes before resetting the cursor. Escape discards the draft. The comparison view keeps a single shared input editor to avoid editing the wrong lane.

- Sort by selecting a bar. At step one, drag a bar to reorder it. On a touch screen, a wide row uses swipes for scrolling. Move left and Move right remain available in the editor. Counting Sort writes values into slots, so editing a written duplicate uses its occurrence in the original input. For search, choose a value as the target. Algorithms that require ascending input validate the order.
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

The matrix reports canvas viewport height in CSS pixels on a 390 px phone and 1440 px desktop. The original input column identifies the main way to change the data before this pass. Each passing row covers default and custom runs, forward and backward steps, speed changes, pause and resume, end seeking, restart, fullscreen and Escape, both themes, a direct interaction, validation and horizontal bounds. Restricted graph choices prevent invalid edges. Weighted graphs also reject an out-of-range weight. Hanoi rejects an illegal transfer. The additional cases in `tests/canvas.spec.ts` cover drag, focus restoration, duplicate keys, editing a merged list, scrolling without advancing the cursor, replacing the run while inspecting a step and selection after heap extraction.

The two screenshot sets use light mode at 390 × 844 and dark mode at 1440 × 960. The interaction tests rotate through eight emulated Chromium viewports, including landscape. Each row names its test viewport. These checks compare the interface with recorded events. Correctness checks against independent expected results remain in the algorithm tests.

Independent Chromium review at 390 and 1440 px accepted the corrected input selection and keyboard behavior. Selecting a duplicate after a counting-sort write opens its original occurrence. Escape returns focus to a graph vertex or list node. Scrolling a list leaves the trace paused at its current step. The recorded-step field keeps focus after Enter and resets when a run is replaced. Wide tables and lists can still scroll within the player.

Browser results cover 92 of 92 activities.

| Activity | Original input | Phone, before → after | Desktop, before → after | Interaction | Test viewport | Result |
|---|---|---:|---:|---|---|---|
| [Bubble Sort](https://dsa05.vercel.app/lab/bubble) | Cell editor | 225 → 262 | 317 → 298 | Edit item | 320 × 740 | Pass |
| [Selection Sort](https://dsa05.vercel.app/lab/selection) | Cell editor | 225 → 262 | 317 → 298 | Edit item | 390 × 844 | Pass |
| [Insertion Sort](https://dsa05.vercel.app/lab/insertion) | Cell editor | 225 → 262 | 317 → 298 | Edit item | 844 × 390 | Pass |
| [Merge Sort](https://dsa05.vercel.app/lab/merge) | Cell editor | 248 → 262 | 347 → 309 | Edit item | 768 × 1024 | Pass |
| [Quick Sort](https://dsa05.vercel.app/lab/quick) | Cell editor | 248 → 262 | 371 → 309 | Edit item | 1024 × 768 | Pass |
| [Heap Sort](https://dsa05.vercel.app/lab/heap) | Cell editor | 518 → 530 | 729 → 769 | Edit item | 1440 × 960 | Pass |
| [Counting Sort](https://dsa05.vercel.app/lab/count) | Cell editor | 339 → 321 | 399 → 361 | Edit item | 1920 × 1080 | Pass |
| [Radix Sort](https://dsa05.vercel.app/lab/radix) | Cell editor | 261 → 262 | 360 → 322 | Edit item | 2560 × 1440 | Pass |
| [Euclidean GCD](https://dsa05.vercel.app/lab/gcd) | Text | 225 → 169 | 280 → 192 | Edit item | 320 × 740 | Pass |
| [Array Traversal](https://dsa05.vercel.app/lab/walk) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 390 × 844 | Pass |
| [Array Insertion](https://dsa05.vercel.app/lab/insert) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 844 × 390 | Pass |
| [Array Deletion](https://dsa05.vercel.app/lab/delete) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 768 × 1024 | Pass |
| [Two Sum](https://dsa05.vercel.app/lab/twoSum) | Text | 225 → 262 | 280 → 298 | Edit item | 1024 × 768 | Pass |
| [Array Rotation](https://dsa05.vercel.app/lab/rotate) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 1440 × 960 | Pass |
| [Kadane’s Algorithm](https://dsa05.vercel.app/lab/kadane) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 1920 × 1080 | Pass |
| [Binary Search](https://dsa05.vercel.app/lab/binary) | Cell editor | 225 → 216 | 280 → 192 | Edit item | 2560 × 1440 | Pass |
| [Linear Search](https://dsa05.vercel.app/lab/linear) | Cell editor | 225 → 169 | 280 → 192 | Edit item | 320 × 740 | Pass |
| [Two Pointers](https://dsa05.vercel.app/lab/pair) | Text | 225 → 262 | 280 → 298 | Edit item | 390 × 844 | Pass |
| [Sliding Window](https://dsa05.vercel.app/lab/window) | Text | 225 → 262 | 280 → 298 | Edit item | 844 × 390 | Pass |
| [Prefix Sum](https://dsa05.vercel.app/lab/prefix) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 768 × 1024 | Pass |
| [Dutch National Flag](https://dsa05.vercel.app/lab/flag) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 1024 × 768 | Pass |
| [Palindrome Check](https://dsa05.vercel.app/lab/palindrome) | Text | 225 → 216 | 280 → 192 | Edit item | 1440 × 960 | Pass |
| [Factorial](https://dsa05.vercel.app/lab/factorial) | Text | 225 → 169 | 280 → 192 | Revisit call | 1920 × 1080 | Pass |
| [Recursive Fibonacci](https://dsa05.vercel.app/lab/fib) | Text | 225 → 169 | 280 → 192 | Revisit call | 2560 × 1440 | Pass |
| [Recursive Binary Search](https://dsa05.vercel.app/lab/recBinary) | Cell editor | 286 → 280 | 280 → 215 | Edit item | 320 × 740 | Pass |
| [Subsequences](https://dsa05.vercel.app/lab/subseq) | Text | 225 → 193 | 280 → 219 | Edit item | 390 × 844 | Pass |
| [Permutations](https://dsa05.vercel.app/lab/perms) | Text | 225 → 262 | 280 → 298 | Edit item | 844 × 390 | Pass |
| [Maze Paths](https://dsa05.vercel.app/lab/maze) | Text | 248 → 262 | 280 → 298 | Revisit call | 768 × 1024 | Pass |
| [Tower of Hanoi](https://dsa05.vercel.app/lab/hanoi) | Puzzle | 491 → 505 | 599 → 611 | Legal and rejected moves | 1024 × 768 | Pass |
| [N-Queens](https://dsa05.vercel.app/lab/queens) | Text | 277 → 271 | 305 → 298 | Revisit call | 1440 × 960 | Pass |
| [Sudoku · 4×4](https://dsa05.vercel.app/lab/sudoku) | Cell editor | 277 → 303 | 305 → 328 | Board cell | 1920 × 1080 | Pass |
| [Rat in a Maze](https://dsa05.vercel.app/lab/rat) | Cell editor | 248 → 264 | 302 → 298 | Board cell | 2560 × 1440 | Pass |
| [Combination Sum](https://dsa05.vercel.app/lab/combo) | Text | 225 → 262 | 280 → 298 | Edit item | 320 × 740 | Pass |
| [Subsets](https://dsa05.vercel.app/lab/subsets) | Text | 225 → 262 | 280 → 298 | Edit item | 390 × 844 | Pass |
| [Word Search](https://dsa05.vercel.app/lab/word) | Text | 248 → 264 | 302 → 298 | Board cell | 844 × 390 | Pass |
| [List Insertion](https://dsa05.vercel.app/lab/listAdd) | Cell editor | 261 → 301 | 281 → 298 | Edit item | 768 × 1024 | Pass |
| [List Deletion](https://dsa05.vercel.app/lab/listDel) | Cell editor | 261 → 301 | 281 → 298 | Edit item | 1024 × 768 | Pass |
| [Linked List Reversal](https://dsa05.vercel.app/lab/reverse) | Cell editor | 261 → 301 | 281 → 298 | Edit item | 1440 × 960 | Pass |
| [List Cycle Detection](https://dsa05.vercel.app/lab/cycleList) | Cell editor | 300 → 340 | 281 → 298 | Edit item | 1920 × 1080 | Pass |
| [Fast and Slow Pointers](https://dsa05.vercel.app/lab/middle) | Cell editor | 300 → 340 | 281 → 298 | Edit item | 2560 × 1440 | Pass |
| [Merge Sorted Lists](https://dsa05.vercel.app/lab/listMerge) | Cell editor | 300 → 340 | 281 → 319 | Edit item | 320 × 740 | Pass |
| [Stack Push and Pop](https://dsa05.vercel.app/lab/stack) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 390 × 844 | Pass |
| [Balanced Brackets](https://dsa05.vercel.app/lab/balance) | Text | 225 → 262 | 280 → 298 | Edit item | 844 × 390 | Pass |
| [Next Greater Element](https://dsa05.vercel.app/lab/greater) | Text | 225 → 262 | 280 → 298 | Edit item | 768 × 1024 | Pass |
| [Monotonic Stack](https://dsa05.vercel.app/lab/mono) | Text | 225 → 262 | 280 → 298 | Edit item | 1024 × 768 | Pass |
| [Queue Operations](https://dsa05.vercel.app/lab/queue) | Cell editor | 225 → 262 | 280 → 298 | Edit item | 1440 × 960 | Pass |
| [Circular Queue](https://dsa05.vercel.app/lab/circular) | Text | 225 → 262 | 280 → 298 | Edit item | 1920 × 1080 | Pass |
| [Sliding Window Maximum](https://dsa05.vercel.app/lab/maxWindow) | Text | 315 → 309 | 280 → 298 | Edit item | 2560 × 1440 | Pass |
| [Binary Tree Construction](https://dsa05.vercel.app/lab/tree) | Cell editor | 290 → 306 | 422 → 484 | Branch and edit | 320 × 740 | Pass |
| [Preorder Traversal](https://dsa05.vercel.app/lab/pre) | Cell editor | 350 → 370 | 490 → 556 | Branch and edit | 390 × 844 | Pass |
| [Inorder Traversal](https://dsa05.vercel.app/lab/in) | Cell editor | 350 → 370 | 490 → 556 | Branch and edit | 844 × 390 | Pass |
| [Postorder Traversal](https://dsa05.vercel.app/lab/post) | Cell editor | 350 → 370 | 490 → 556 | Branch and edit | 768 × 1024 | Pass |
| [Level Order](https://dsa05.vercel.app/lab/level) | Cell editor | 297 → 313 | 429 → 491 | Branch and edit | 1024 × 768 | Pass |
| [BST Insertion](https://dsa05.vercel.app/lab/bstAdd) | Cell editor | 290 → 306 | 422 → 484 | Branch and edit | 1440 × 960 | Pass |
| [BST Deletion](https://dsa05.vercel.app/lab/bstDel) | Cell editor | 290 → 306 | 422 → 484 | Branch and edit | 1920 × 1080 | Pass |
| [BST Search](https://dsa05.vercel.app/lab/bstFind) | Cell editor | 290 → 306 | 422 → 484 | Branch and edit | 2560 × 1440 | Pass |
| [Heap Insertion](https://dsa05.vercel.app/lab/heapAdd) | Cell editor | 297 → 313 | 429 → 491 | Branch and edit | 320 × 740 | Pass |
| [Heap Deletion](https://dsa05.vercel.app/lab/heapDel) | Cell editor | 297 → 313 | 429 → 491 | Branch and edit | 390 × 844 | Pass |
| [Heapify](https://dsa05.vercel.app/lab/heapify) | Cell editor | 297 → 313 | 429 → 491 | Branch and edit | 844 × 390 | Pass |
| [Trie Insertion](https://dsa05.vercel.app/lab/trie) | Text | 290 → 306 | 422 → 484 | Branch and edit | 768 × 1024 | Pass |
| [Trie Search](https://dsa05.vercel.app/lab/trieFind) | Text | 290 → 306 | 422 → 484 | Branch and edit | 1024 × 768 | Pass |
| [Breadth-First Search](https://dsa05.vercel.app/lab/bfs) | Graph editor | 394 → 414 | 499 → 565 | Vertex and path preset | 1440 × 960 | Pass |
| [Depth-First Search](https://dsa05.vercel.app/lab/dfs) | Graph editor | 350 → 370 | 490 → 556 | Vertex and path preset | 1920 × 1080 | Pass |
| [Dijkstra’s Algorithm](https://dsa05.vercel.app/lab/dijkstra) | Graph editor | 381 → 401 | 492 → 558 | Vertex and path preset | 2560 × 1440 | Pass |
| [Bellman–Ford](https://dsa05.vercel.app/lab/bellman) | Graph editor | 381 → 401 | 492 → 558 | Vertex and path preset | 320 × 740 | Pass |
| [Floyd–Warshall](https://dsa05.vercel.app/lab/floyd) | Graph editor | 551 → 571 | 683 → 748 | Vertex and path preset | 390 × 844 | Pass |
| [Prim’s Algorithm](https://dsa05.vercel.app/lab/prim) | Graph editor | 311 → 327 | 422 → 484 | Vertex and path preset | 844 × 390 | Pass |
| [Kruskal’s Algorithm](https://dsa05.vercel.app/lab/kruskal) | Graph editor | 413 → 433 | 524 → 590 | Vertex and path preset | 768 × 1024 | Pass |
| [Topological Sort](https://dsa05.vercel.app/lab/topo) | Graph editor | 367 → 387 | 499 → 565 | Vertex and path preset | 1024 × 768 | Pass |
| [Graph Cycle Detection](https://dsa05.vercel.app/lab/cycle) | Graph editor | 350 → 370 | 490 → 556 | Vertex and path preset | 1440 × 960 | Pass |
| [Bipartite Check](https://dsa05.vercel.app/lab/bipartite) | Graph editor | 367 → 387 | 499 → 565 | Vertex and path preset | 1920 × 1080 | Pass |
| [Disjoint Set Union](https://dsa05.vercel.app/lab/dsu) | Graph editor | 392 → 412 | 524 → 590 | Vertex and path preset | 2560 × 1440 | Pass |
| [Interval Scheduling](https://dsa05.vercel.app/lab/interval) | Text | 225 → 262 | 280 → 298 | Edit item | 320 × 740 | Pass |
| [Fibonacci Table](https://dsa05.vercel.app/lab/fibDP) | Text | 225 → 262 | 280 → 298 | Replay computation | 390 × 844 | Pass |
| [Climbing Stairs](https://dsa05.vercel.app/lab/stairs) | Text | 225 → 262 | 280 → 298 | Replay computation | 844 × 390 | Pass |
| [House Robber](https://dsa05.vercel.app/lab/rob) | Text | 240 → 262 | 280 → 298 | Replay computation | 768 × 1024 | Pass |
| [0/1 Knapsack](https://dsa05.vercel.app/lab/knapsack) | Text | 336 → 354 | 356 → 371 | Replay computation | 1024 × 768 | Pass |
| [Coin Change](https://dsa05.vercel.app/lab/coin) | Text | 240 → 262 | 280 → 298 | Replay computation | 1440 × 960 | Pass |
| [Unique Paths](https://dsa05.vercel.app/lab/paths) | Text | 225 → 262 | 280 → 298 | Replay computation | 1920 × 1080 | Pass |
| [Subset Sum](https://dsa05.vercel.app/lab/subset) | Text | 368 → 394 | 388 → 411 | Replay computation | 2560 × 1440 | Pass |
| [Longest Common Subsequence](https://dsa05.vercel.app/lab/lcs) | Text | 275 → 311 | 295 → 328 | Replay computation | 320 × 740 | Pass |
| [Longest Increasing Subsequence](https://dsa05.vercel.app/lab/lis) | Text | 331 → 333 | 280 → 298 | Replay computation | 390 × 844 | Pass |
| [Edit Distance](https://dsa05.vercel.app/lab/edit) | Text | 307 → 351 | 327 → 368 | Replay computation | 844 × 390 | Pass |
| [Matrix Chain Multiplication](https://dsa05.vercel.app/lab/mcm) | Text | 304 → 314 | 324 → 331 | Replay computation | 768 × 1024 | Pass |
| [Count Set Bits](https://dsa05.vercel.app/lab/bits) | Text | 225 → 169 | 280 → 192 | Edit item | 1024 × 768 | Pass |
| [Fenwick Tree](https://dsa05.vercel.app/lab/fenwick) | Text | 243 → 262 | 280 → 298 | Edit item | 1440 × 960 | Pass |
| [Coordinate Compression](https://dsa05.vercel.app/lab/compress) | Text | 225 → 262 | 280 → 298 | Edit item | 1920 × 1080 | Pass |
| [Matrix Transpose](https://dsa05.vercel.app/lab/walk?exercise=transpose) | Cell editor | 319 → 337 | 339 → 354 | Board cell | 2560 × 1440 | Pass |
| [Clockwise Matrix Rotation](https://dsa05.vercel.app/lab/walk?exercise=rotateMatrix) | Cell editor | 319 → 337 | 339 → 354 | Board cell | 320 × 740 | Pass |
| [Spiral Traversal](https://dsa05.vercel.app/lab/walk?exercise=spiral) | Cell editor | 225 → 262 | 372 → 298 | Board cell | 390 × 844 | Pass |
| [Separate Chaining](https://dsa05.vercel.app/lab/twoSum?exercise=chainMap) | Cell editor | 329 → 323 | 350 → 298 | Edit item | 844 × 390 | Pass |
| [Linear Probing](https://dsa05.vercel.app/lab/twoSum?exercise=probeMap) | Cell editor | 329 → 323 | 372 → 298 | Edit item | 768 × 1024 | Pass |
