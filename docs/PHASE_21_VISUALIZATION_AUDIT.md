# DSA05 visualization audit

Baseline 1c6e23d. Each row reports two deep-equal default runs, frame count and distinct mapped pseudocode lines reached out of all lines. Result frame 0 is excluded from line coverage. Unreached branches need separate inputs. Motion is a source review of available cues, not a per-lab FPS score. Each target is pending at this checkpoint.

|Lab|ID|Baseline view|Trace frames|Motion cues|Lines|Gap / upgrade target|Verification|
|---|---|---|---:|---|---:|---|---|
|Bubble Sort|bubble|bars|70|value matching|3/8|identity on duplicate swaps, buffers|repeat OK|
|Selection Sort|selection|bars|62|value matching|2/3|identity on duplicate swaps, buffers|repeat OK|
|Insertion Sort|insertion|bars|56|value matching|3/3|identity on duplicate swaps, buffers|repeat OK|
|Merge Sort|merge|bars|77|value matching|4/4|identity on duplicate swaps, buffers|repeat OK|
|Quick Sort|quick|bars|42|value matching|4/4|identity on duplicate swaps, buffers|repeat OK|
|Heap Sort|heap|bars|72|value matching|4/4|identity on duplicate swaps, buffers|repeat OK|
|Counting Sort|count|bars|21|value matching|2/2|identity on duplicate swaps, buffers|repeat OK|
|Radix Sort|radix|bars|23|value matching|2/2|identity on duplicate swaps, buffers|repeat OK|
|Euclidean GCD|gcd|numeric cells|7|value matching|2/3|pair changes|repeat OK|
|Array Traversal|walk|cells + prefix|12|value matching|2/2|show writes|repeat OK|
|Array Insertion|insert|cells + prefix|6|value matching|3/3|show writes|repeat OK|
|Array Deletion|delete|cells + prefix|4|value matching|2/3|show writes|repeat OK|
|Two Sum|twoSum|map keys|4|value matching|2/3|show key-index pairs|repeat OK|
|Array Rotation|rotate|cells + prefix|5|value matching|3/3|show writes|repeat OK|
|Kadane’s Algorithm|kadane|cells + prefix|19|value matching|2/2|show writes|repeat OK|
|Binary Search|binary|indexed cells|5|value matching|3/6|discarded range|repeat OK|
|Linear Search|linear|indexed cells|4|value matching|1/2|discarded range|repeat OK|
|Two Pointers|pair|range|6|value matching|2/2|show boundary|repeat OK|
|Sliding Window|window|range|14|value matching|3/3|show boundary|repeat OK|
|Prefix Sum|prefix|cells + prefix|7|value matching, cell flash|2/2|show writes|repeat OK|
|Dutch National Flag|flag|cells + prefix|15|value matching|4/4|show writes|repeat OK|
|Palindrome Check|palindrome|characters|4|value matching|1/3|mirror markers|repeat OK|
|Factorial|factorial|call stack|11|stack fade|3/3|call and return history|repeat OK|
|Recursive Fibonacci|fib|call stack|51|stack fade|3/3|call and return history|repeat OK|
|Recursive Binary Search|recBinary|call stack|6|value matching, stack fade|4/4|call and return history|repeat OK|
|Subsequences|subseq|call stack|38|value matching, stack fade|4/4|call and return history|repeat OK|
|Permutations|perms|board or stack|53|value matching, stack fade|4/4|undo history|repeat OK|
|Maze Paths|maze|call stack|63|cell flash, stack fade|4/4|call and return history|repeat OK|
|Tower of Hanoi|hanoi|call stack|22|cell flash, stack fade|3/4|call and return history|repeat OK|
|N-Queens|queens|board or stack|39|cell flash, stack fade|4/5|undo history|repeat OK|
|Sudoku · 4×4|sudoku|board or stack|29|cell flash, stack fade|3/5|undo history|repeat OK|
|Rat in a Maze|rat|board or stack|13|cell flash, stack fade|3/5|undo history|repeat OK|
|Combination Sum|combo|board or stack|49|value matching, stack fade|5/5|undo history|repeat OK|
|Subsets|subsets|board or stack|31|value matching, stack fade|4/4|undo history|repeat OK|
|Word Search|word|board or stack|13|cell flash, stack fade|3/5|undo history|repeat OK|
|List Insertion|listAdd|linked cells|4|value matching|3/3|actual next links|repeat OK|
|List Deletion|listDel|linked cells|4|value matching|3/3|actual next links|repeat OK|
|Linked List Reversal|reverse|linked cells|11|value matching, cell flash|2/3|actual next links|repeat OK|
|List Cycle Detection|cycleList|linked cells|6|value matching|2/3|actual next links|repeat OK|
|Fast and Slow Pointers|middle|linked cells|4|value matching|2/3|actual next links|repeat OK|
|Merge Sorted Lists|listMerge|linked cells|13|value matching, cell flash|2/3|actual next links|repeat OK|
|Stack Push and Pop|stack|stack row|9|value matching, cell flash|2/2|top and removal|repeat OK|
|Balanced Brackets|balance|stack row|10|value matching, cell flash|3/3|top and removal|repeat OK|
|Next Greater Element|greater|stack row|10|value matching, cell flash|2/3|top and removal|repeat OK|
|Monotonic Stack|mono|stack row|8|value matching, cell flash|2/3|top and removal|repeat OK|
|Queue Operations|queue|queue row|9|value matching, cell flash|2/2|front and rear|repeat OK|
|Circular Queue|circular|queue row|10|value matching, cell flash|2/3|front and rear|repeat OK|
|Sliding Window Maximum|maxWindow|queue row|22|value matching, cell flash|4/4|front and rear|repeat OK|
|Binary Tree Construction|tree|tree|8|node fade|2/2|visited path|repeat OK|
|Preorder Traversal|pre|tree|22|node fade, stack fade|3/5|visited path|repeat OK|
|Inorder Traversal|in|tree|22|node fade, stack fade|3/5|visited path|repeat OK|
|Postorder Traversal|post|tree|22|node fade, stack fade|3/5|visited path|repeat OK|
|Level Order|level|tree|8|node fade|1/3|visited path|repeat OK|
|BST Insertion|bstAdd|BST|18|node fade|2/3|path or rewiring|repeat OK|
|BST Deletion|bstDel|BST|13|node fade|3/4|path or rewiring|repeat OK|
|BST Search|bstFind|BST|11|node fade|1/3|path or rewiring|repeat OK|
|Heap Insertion|heapAdd|heap|18|node fade|3/3|reheapification|repeat OK|
|Heap Deletion|heapDel|heap|12|node fade|3/4|reheapification|repeat OK|
|Heapify|heapify|heap|9|node fade|2/3|reheapification|repeat OK|
|Trie Insertion|trie|trie|13|node fade|2/3|prefix walk|repeat OK|
|Trie Search|trieFind|trie|15|node fade|2/3|prefix walk|repeat OK|
|Breadth-First Search|bfs|network|13|node fade, cell flash|3/3|edge and parent evidence|repeat OK|
|Depth-First Search|dfs|network|22|node fade, stack fade|3/3|edge and parent evidence|repeat OK|
|Dijkstra’s Algorithm|dijkstra|network|13|node fade, cell flash|3/3|edge and parent evidence|repeat OK|
|Bellman–Ford|bellman|network|10|node fade, cell flash|3/4|edge and parent evidence|repeat OK|
|Floyd–Warshall|floyd|network|28|node fade, cell flash|3/4|edge and parent evidence|repeat OK|
|Prim’s Algorithm|prim|network|12|node fade|3/3|edge and parent evidence|repeat OK|
|Kruskal’s Algorithm|kruskal|network|16|node fade, cell flash|4/4|edge and parent evidence|repeat OK|
|Topological Sort|topo|network|15|node fade, cell flash|3/4|edge and parent evidence|repeat OK|
|Graph Cycle Detection|cycle|network|10|node fade, stack fade|3/4|edge and parent evidence|repeat OK|
|Bipartite Check|bipartite|network|13|node fade, cell flash|3/4|edge and parent evidence|repeat OK|
|Disjoint Set Union|dsu|network|16|node fade, cell flash|4/4|edge and parent evidence|repeat OK|
|Interval Scheduling|interval|jobs|6|value matching|3/3|accept history|repeat OK|
|Fibonacci Table|fibDP|table|8|cell flash|2/2|dependency inputs|repeat OK|
|Climbing Stairs|stairs|table|7|cell flash|2/2|dependency inputs|repeat OK|
|House Robber|rob|table|7|value matching, cell flash|2/2|dependency inputs|repeat OK|
|0/1 Knapsack|knapsack|table|23|value matching, cell flash|2/2|dependency inputs|repeat OK|
|Coin Change|coin|table|15|value matching, cell flash|2/2|dependency inputs|repeat OK|
|Unique Paths|paths|table|16|cell flash|2/2|dependency inputs|repeat OK|
|Subset Sum|subset|table|46|value matching, cell flash|2/2|dependency inputs|repeat OK|
|Longest Common Subsequence|lcs|table|17|cell flash|3/3|dependency inputs|repeat OK|
|Longest Increasing Subsequence|lis|table|13|value matching, cell flash|2/3|dependency inputs|repeat OK|
|Edit Distance|edit|table|44|cell flash|3/3|dependency inputs|repeat OK|
|Matrix Chain Multiplication|mcm|table|8|value matching, cell flash|3/3|dependency inputs|repeat OK|
|Count Set Bits|bits|bits|9|value matching|2/3|changed bits|repeat OK|
|Fenwick Tree|fenwick|blocks|10|value matching, cell flash|1/3|block coverage|repeat OK|
|Coordinate Compression|compress|rank|7|value matching, cell flash|2/2|rank changes|repeat OK|

## Release verification supplement · a39217d

The 87 rows above retain their original measurements. Every row now uses versioned events, a bounded shared clock, synchronized teaching lines, change history, replay, opt-in prediction where choices exist and classroom mode. The [event tests](../tests/events.test.ts) assert identity and isolated snapshots across the catalog. The [browser loop](../tests/browser.spec.ts) checked the middle operation and its mapped line, final output, then the restored starting explanation for every row. This is automated route and state verification, not a manual evaluation of every possible branch. The implementation and QA status below apply to all rows in the indicated groups.

|Groups|Released evidence|Scope limit|
|---|---|---|
|Sorting, arrays, search, strings and two pointers|Identity-based motion, auxiliary buffer and bin views, bounds and delta display. Eight sort families verified against independent sorted results.|Counting writes into slots. No claim of original key movement for newly emitted counts.|
|Lists, stacks and queues|Nullable IDs, saved successors, cycles, front, rear, top, capacity and deque indices.|Singly linked operations. No doubly linked implementation claimed.|
|Trees, heaps, trie and graph|SVG structure, calls, recorded edge direction and selected paths, distances, parents and reachable completion.|No AVL or red-black mutations. Dijkstra uses an actual linear scan.|
|Recursion, backtracking and DP|Call jumps and returns, branch and board state, explicit dependency read before each dependent table write.|Large call trees and wide tables scroll. Reconstructing an optimal sequence is not offered by length-only algorithms.|
|Number operations, greedy, bit operations, compression and Fenwick|Instruction and state deltas, accepted intervals and one-based block bounds.|Teaching snapshots omit internal CPU instructions.|

Five extra exercises have separate IDs. All passed unit and mobile browser checks with independent Java examples. They are embedded in existing labs to preserve parent canonicals. The total is 87 original labs and 5 additional algorithms. No translation or alternate input counts toward coverage.

|ID|View|Checks|
|---|---|---|
|transpose|Source and destination matrices|All 16 rectangular dimensions up to 4 × 4|
|rotateMatrix|Source and destination matrices|Clockwise target coordinates, including nonsquare cases|
|spiral|Shrinking bounds and output stream|Unique visit coverage, single axes and explicit 3 × 4 order|
|chainMap|Buckets with frequency chains|Negative remainders, collisions, repeated keys and resizes|
|probeMap|Wrapped open addressing|Distinct occupied slots, wrap and rehash order|
