# Navigation and action inventory

Captured from a clean Guest in Chromium at 1440 px. Rows group visible controls by route and preserve names and destinations. Repeated catalog rows follow the same ID contract. Dynamic controls are checked by family. The public header and footer intentionally provide access at both ends of a long page. The mobile drawer replaces the sidebar. Duplicate instances of one target in the same list are counted once.

|Control family|Intended effect and disposition|
|---|---|
|Website brand and Home|Landing only. Keep the website separate from the workspace.|
|Start Learning|Replace curriculum target with /dashboard across entry points.|
|Workspace brand, Home, Workspace and goal|Remove Home, point brand and root to dashboard, show the goal as status. Keep site access in settings.|
|Search, theme, skip, profile, drawer|Open palette, toggle theme, focus main, select profile and open navigation. Keep these keyboard and mobile alternatives.|
|Continue, recommended, recent|Use the real last lesson, first unfinished item and last visited resources. Avoid repeating a current recommendation.|
|Lab tabs and playback|Change the query view, play, seek, reset or edit the recorded run. Keep step and timeline as distinct keyboard and pointer controls.|
|Problem search, filters, sort and paging|Change URL state. Random opens a matching record. Detail links should restore the selection.|
|Completion, save, flag, review and notes|Different profile fields. Keep separate toggles and labels.|
|Settings and recovery|Export, validate before importing, restore or reset only after explicit confirmation.|
|404|Preserve real missing status and useful links back to valid content.|

## Baseline visible actions

The following index records the pre-change destinations. An action without a URL operates on the page or opens a dialog. Inert labels and data are omitted.

### /

`Skip to content` · `DSA05 home → /` · `Home → /` · `Learn DSA → /learn` · `Roadmap → /roadmap` · `Visualizers → /visualizers` · `Practice → /problems` · `Playground → /playground` · `Search DSA05` · `Toggle theme` · `Start Learning → /learn` · `Explore Visualizers → /visualizers` · `Open lab → /lab/insertion` · `Restart preview` · `Previous preview step` · `Play preview` · `Next preview step` · `All visualizers → /visualizers` · `Sorting Merge Sort → /lab/merge` · `2 6 9 14 20 23 30 Searching Binary Search → /lab/binary` · `Graphs Breadth-First Search → /lab/bfs` · `Graphs Dijkstra’s Algorithm → /lab/dijkstra` · `Backtracking N-Queens → /lab/queens` · `0 1 1 2 3 5 8 13 21 34 55 89 144 233 377 Dynamic Programming Fibonacci → /lab/fibDP` · `01 Read a concept → /learn` · `02 Study the Java code → /learn/binary?view=code` · `03 Run a visualizer → /visualizers` · `04 Step through a dry run → /learn/binary?view=examples` · `05 Choose a problem → /problems` · `06 Track your progress → /dashboard` · `07 Revisit tricky topics → /revision` · `08 Try interview prep → /interview` · `Browse lessons → /learn` · `01 Programming and Algorithm Foundations 1 lesson → /learn?q=Programming%20and%20Algorithm%20Foundations` · `02 Arrays and Matrices 7 lessons → /learn?q=Arrays%20and%20Matrices` · `03 Strings 1 lesson → /learn?q=Strings` · `04 Hashing 1 lesson → /learn?q=Hashing` · `05 Sorting 8 lessons → /learn?q=Sorting` · `06 Searching 2 lessons → /learn?q=Searching` · `07 Problem-Solving Patterns 2 lessons → /learn?q=Problem-Solving%20Patterns` · `08 Recursion 6 lessons → /learn?q=Recursion` · `Show all 22 modules` · `Explore roadmap → /roadmap` · `Beginner Roadmap 8 modules → /roadmap?path=1` · `Placement Preparation 13 modules → /roadmap?path=2` · `SDE Interview Preparation 11 modules → /roadmap?path=3` · `Dynamic Programming Mastery 6 modules → /roadmap?path=8` · `Graph Algorithms Mastery 7 modules → /roadmap?path=9` · `Open playground → /playground` · `Problem patterns Recognize which technique fits a new problem. → /patterns` · `Coding playground Edit a solution and replay a supported run. → /playground` · `Local profiles Keep notes and progress separate on a shared browser. → /profiles` · `Bookmarks Keep lessons and problems together for later. → /bookmarks` · `Lesson notes Write down a mistake or a useful invariant. → /learn/binary?view=notes` · `Study preferences Set goals, switch themes and back up your work. → /settings` · `Dashboard → /dashboard` · `Profiles → /profiles` · `About → /about` · `Privacy → /privacy` · `GitHub → https://github.com/AryanJha05/DSA05` · `Documentation → https://github.com/AryanJha05/DSA05#readme`

### /dashboard

`Skip to content` · `DSA05 home → /` · `Home → /` · `Dashboard → /dashboard` · `Roadmap → /roadmap` · `Learn DSA → /learn` · `Problem Library → /problems` · `Visualizers → /visualizers` · `Pattern Library → /patterns` · `Playground → /playground` · `Revision → /revision` · `Interview Prep → /interview` · `Bookmarks → /bookmarks` · `Profiles → /profiles` · `Daily goal 0 / 3 → /dashboard` · `Settings → /settings` · `Collapse sidebar` · `Workspace → /` · `Search anything… Ctrl K` · `Toggle theme` · `Manage profiles · Guest → /profiles` · `Study lesson → /learn/gcd` · `Visualize → /lab/gcd` · `Adjust goals → → /settings` · `Next unfinished · Euclidean GCD → → /learn/gcd` · `Revisit practice attempts → → /problems?status=Attempted` · `0 due for review → /revision` · `0 bookmarks → /bookmarks` · `Explore the catalog → → /learn`

### /lab/dijkstra

`Skip to content` · `Dijkstra’s Algorithm` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · relax · line 3` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /lab/bstDel

`Skip to content` · `BST Deletion` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · insert · line 1` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /problems

`Skip to content` · `Find problems` · `All platforms` · `Difficulty` · `All topics` · `All patterns` · `Status` · `Clear filters` · `Recommended` · `Random` · `Merge Sorted Array LeetCode · 88 → /problems/LeetCode-88` · `Bookmark` · `Remove Element LeetCode · 27 → /problems/LeetCode-27` · `Remove Duplicates from Sorted Array LeetCode · 26 → /problems/LeetCode-26` · `Remove Duplicates from Sorted Array II LeetCode · 80 → /problems/LeetCode-80` · `Majority Element LeetCode · 169 → /problems/LeetCode-169` · `Rotate Array LeetCode · 189 → /problems/LeetCode-189` · `Best Time to Buy and Sell Stock LeetCode · 121 → /problems/LeetCode-121` · `Best Time to Buy and Sell Stock II LeetCode · 122 → /problems/LeetCode-122` · `Jump Game LeetCode · 55 → /problems/LeetCode-55` · `Jump Game II LeetCode · 45 → /problems/LeetCode-45` · `H-Index LeetCode · 274 → /problems/LeetCode-274` · `Insert Delete GetRandom O(1) LeetCode · 380 → /problems/LeetCode-380` · `Product of Array Except Self LeetCode · 238 → /problems/LeetCode-238` · `Gas Station LeetCode · 134 → /problems/LeetCode-134` · `Candy LeetCode · 135 → /problems/LeetCode-135` · `Trapping Rain Water LeetCode · 42 → /problems/LeetCode-42` · `Roman to Integer LeetCode · 13 → /problems/LeetCode-13` · `Integer to Roman LeetCode · 12 → /problems/LeetCode-12` · `Length of Last Word LeetCode · 58 → /problems/LeetCode-58` · `Longest Common Prefix LeetCode · 14 → /problems/LeetCode-14` · `Previous` · `Next`

### /learn

`Skip to content` · `Filter modules` · `Lesson difficulty` · `Lesson progress` · `Next · Euclidean GCD → /learn/gcd` · `MODULE 01 · ~20 MIN Programming and Algorithm Foundations 0 / 1` · `Euclidean GCD → /learn/gcd` · `Visualize Euclidean GCD → /lab/gcd` · `Bookmark` · `Full syllabus · 14 topics` · `Practice this module → → /problems?module=1` · `MODULE 02 · ~140 MIN Arrays and Matrices 0 / 7` · `Visualize Array Traversal → /lab/walk` · `Visualize Array Insertion → /lab/insert` · `Visualize Array Deletion → /lab/delete` · `Visualize Array Rotation → /lab/rotate` · `Visualize Kadane’s Algorithm → /lab/kadane` · `Visualize Prefix Sum → /lab/prefix` · `Visualize Dutch National Flag → /lab/flag` · `MODULE 03 · ~20 MIN Strings 0 / 1` · `Visualize Palindrome Check → /lab/palindrome` · `MODULE 04 · ~20 MIN Hashing 0 / 1` · `Visualize Two Sum → /lab/twoSum` · `MODULE 05 · ~160 MIN Sorting 0 / 8` · `Visualize Bubble Sort → /lab/bubble` · `Visualize Selection Sort → /lab/selection` · `Visualize Insertion Sort → /lab/insertion` · `Visualize Merge Sort → /lab/merge` · `Visualize Quick Sort → /lab/quick` · `Visualize Heap Sort → /lab/heap` · `Visualize Counting Sort → /lab/count` · `Visualize Radix Sort → /lab/radix` · `MODULE 06 · ~40 MIN Searching 0 / 2` · `Visualize Binary Search → /lab/binary` · `Visualize Linear Search → /lab/linear` · `MODULE 07 · ~40 MIN Problem-Solving Patterns 0 / 2` · `Visualize Two Pointers → /lab/pair` · `Visualize Sliding Window → /lab/window` · `MODULE 08 · ~120 MIN Recursion 0 / 6` · `Visualize Factorial → /lab/factorial` · `Visualize Recursive Fibonacci → /lab/fib` · `Visualize Recursive Binary Search → /lab/recBinary` · `Visualize Subsequences → /lab/subseq` · `Visualize Maze Paths → /lab/maze` · `Visualize Tower of Hanoi → /lab/hanoi` · `MODULE 09 · ~140 MIN Backtracking 0 / 7` · `Visualize Permutations → /lab/perms` · `Visualize N-Queens → /lab/queens` · `Visualize Sudoku · 4×4 → /lab/sudoku` · `Visualize Rat in a Maze → /lab/rat` · `Visualize Combination Sum → /lab/combo` · `Visualize Subsets → /lab/subsets` · `Visualize Word Search → /lab/word` · `MODULE 10 · ~120 MIN Linked Lists 0 / 6` · `Visualize List Insertion → /lab/listAdd` · `Visualize List Deletion → /lab/listDel` · `Visualize Linked List Reversal → /lab/reverse` · `Visualize List Cycle Detection → /lab/cycleList` · `Visualize Fast and Slow Pointers → /lab/middle` · `Visualize Merge Sorted Lists → /lab/listMerge` · `MODULE 11 · ~80 MIN Stacks 0 / 4` · `Visualize Stack Push and Pop → /lab/stack` · `Visualize Balanced Brackets → /lab/balance` · `Visualize Next Greater Element → /lab/greater` · `Visualize Monotonic Stack → /lab/mono`

### /learn/binary

`Skip to content` · `Module 06 · Searching → /learn?q=Searching` · `Binary Search` · `Compare` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Visualize` · `Mark complete` · `O(log n)` · `O(n)` · `O(n²)` · `1 Check the middle value 21` · `2 Discard the left half including mid.` · `3 Check the middle value 35` · `4 Found 35` · `5 Result · 6`

### /roadmap

`Skip to content` · `Learning path` · `Filter modules` · `Next · Euclidean GCD → /learn/gcd` · `MODULE 01 · ~20 MIN Programming and Algorithm Foundations 0 / 1` · `Euclidean GCD → /learn/gcd` · `Visualize Euclidean GCD → /lab/gcd` · `Bookmark` · `Full syllabus · 14 topics` · `Practice this module → → /problems?module=1` · `MODULE 02 · ~140 MIN Arrays and Matrices 0 / 7` · `Visualize Array Traversal → /lab/walk` · `Visualize Array Insertion → /lab/insert` · `Visualize Array Deletion → /lab/delete` · `Visualize Array Rotation → /lab/rotate` · `Visualize Kadane’s Algorithm → /lab/kadane` · `Visualize Prefix Sum → /lab/prefix` · `Visualize Dutch National Flag → /lab/flag` · `MODULE 03 · ~20 MIN Strings 0 / 1` · `Visualize Palindrome Check → /lab/palindrome` · `MODULE 04 · ~20 MIN Hashing 0 / 1` · `Visualize Two Sum → /lab/twoSum` · `MODULE 05 · ~160 MIN Sorting 0 / 8` · `Visualize Bubble Sort → /lab/bubble` · `Visualize Selection Sort → /lab/selection` · `Visualize Insertion Sort → /lab/insertion` · `Visualize Merge Sort → /lab/merge` · `Visualize Quick Sort → /lab/quick` · `Visualize Heap Sort → /lab/heap` · `Visualize Counting Sort → /lab/count` · `Visualize Radix Sort → /lab/radix` · `MODULE 06 · ~40 MIN Searching 0 / 2` · `Visualize Binary Search → /lab/binary` · `Visualize Linear Search → /lab/linear` · `MODULE 07 · ~40 MIN Problem-Solving Patterns 0 / 2` · `Visualize Two Pointers → /lab/pair` · `Visualize Sliding Window → /lab/window` · `MODULE 08 · ~120 MIN Recursion 0 / 6` · `Visualize Factorial → /lab/factorial` · `Visualize Recursive Fibonacci → /lab/fib` · `Visualize Recursive Binary Search → /lab/recBinary` · `Visualize Subsequences → /lab/subseq` · `Visualize Maze Paths → /lab/maze` · `Visualize Tower of Hanoi → /lab/hanoi` · `MODULE 09 · ~140 MIN Backtracking 0 / 7` · `Visualize Permutations → /lab/perms` · `Visualize N-Queens → /lab/queens` · `Visualize Sudoku · 4×4 → /lab/sudoku` · `Visualize Rat in a Maze → /lab/rat` · `Visualize Combination Sum → /lab/combo` · `Visualize Subsets → /lab/subsets` · `Visualize Word Search → /lab/word` · `MODULE 10 · ~120 MIN Linked Lists 0 / 6` · `Visualize List Insertion → /lab/listAdd` · `Visualize List Deletion → /lab/listDel` · `Visualize Linked List Reversal → /lab/reverse` · `Visualize List Cycle Detection → /lab/cycleList` · `Visualize Fast and Slow Pointers → /lab/middle` · `Visualize Merge Sorted Lists → /lab/listMerge` · `MODULE 11 · ~80 MIN Stacks 0 / 4` · `Visualize Stack Push and Pop → /lab/stack` · `Visualize Balanced Brackets → /lab/balance` · `Visualize Next Greater Element → /lab/greater` · `Visualize Monotonic Stack → /lab/mono` · `MODULE 12 · ~60 MIN Queues 0 / 3`

### /visualizers

`Skip to content` · `Find a visualizer` · `Visualizer category` · `Reset filters` · `Euclidean GCD O(log max(a,b)) Easy → /lab/gcd` · `Array Traversal O(n) Easy → /lab/walk` · `Array Insertion O(n) Easy → /lab/insert` · `Array Deletion O(n) Easy → /lab/delete` · `Array Rotation O(n) Easy → /lab/rotate` · `Kadane’s Algorithm O(n) Medium → /lab/kadane` · `Prefix Sum O(n) Easy → /lab/prefix` · `Dutch National Flag O(n) Medium → /lab/flag` · `Matrix Transpose O(rows × columns) Easy → /lab/walk?exercise=transpose` · `Clockwise Matrix Rotation O(rows × columns) Medium → /lab/walk?exercise=rotateMatrix` · `Spiral Traversal O(rows × columns) Medium → /lab/walk?exercise=spiral` · `Palindrome Check O(n) Easy → /lab/palindrome` · `Two Sum O(n expected) Easy → /lab/twoSum` · `Separate Chaining O(n) expected, O(n²) worst Medium → /lab/twoSum?exercise=chainMap` · `Linear Probing O(n) expected, O(n²) worst Medium → /lab/twoSum?exercise=probeMap` · `Bubble Sort O(n²) Easy → /lab/bubble` · `Selection Sort O(n²) Easy → /lab/selection` · `Insertion Sort O(n²) Easy → /lab/insertion` · `Merge Sort O(n log n) Medium → /lab/merge` · `Quick Sort O(n² worst) Medium → /lab/quick` · `Heap Sort O(n log n) Medium → /lab/heap` · `Counting Sort O(n + k) Easy → /lab/count` · `Radix Sort O(d(n + b)) Medium → /lab/radix` · `Binary Search O(log n) Easy → /lab/binary` · `Linear Search O(n) Easy → /lab/linear` · `Two Pointers O(n) Medium → /lab/pair` · `Sliding Window O(n) Medium → /lab/window` · `Factorial O(n) Easy → /lab/factorial` · `Recursive Fibonacci O(φⁿ) Medium → /lab/fib` · `Recursive Binary Search O(log n) Medium → /lab/recBinary` · `Subsequences O(n·2ⁿ) Medium → /lab/subseq` · `Maze Paths O(h·P + w·P) Medium → /lab/maze` · `Tower of Hanoi O(2ⁿ) Medium → /lab/hanoi` · `Permutations O(n·n!) Medium → /lab/perms` · `N-Queens O(n·n!) Hard → /lab/queens` · `Sudoku · 4×4 O(4ᵉ) Hard → /lab/sudoku` · `Rat in a Maze O(4ⁿ) Medium → /lab/rat` · `Combination Sum O(k^(T/m)·T) Medium → /lab/combo` · `Subsets O(n·2ⁿ) Medium → /lab/subsets` · `Word Search O(n·4ᵐ) Hard → /lab/word` · `List Insertion O(n) Medium → /lab/listAdd` · `List Deletion O(n) Medium → /lab/listDel` · `Linked List Reversal O(n) Easy → /lab/reverse` · `List Cycle Detection O(n) Medium → /lab/cycleList` · `Fast and Slow Pointers O(n) Easy → /lab/middle` · `Merge Sorted Lists O(n+m) Medium → /lab/listMerge` · `Stack Push and Pop O(n) Easy → /lab/stack` · `Balanced Brackets O(n) Medium → /lab/balance` · `Next Greater Element O(n) Medium → /lab/greater` · `Monotonic Stack O(n) Medium → /lab/mono` · `Queue Operations O(n) Easy → /lab/queue` · `Circular Queue O(n) Medium → /lab/circular` · `Sliding Window Maximum O(n) Medium → /lab/maxWindow` · `Binary Tree Construction O(n) Medium → /lab/tree` · `Preorder Traversal O(n) Medium → /lab/pre` · `Inorder Traversal O(n) Medium → /lab/in` · `Postorder Traversal O(n) Medium → /lab/post` · `Level Order O(n) Medium → /lab/level` · `BST Insertion O(h per key) Medium → /lab/bstAdd` · `BST Deletion O(h after build) Medium → /lab/bstDel` · `BST Search O(h after build) Medium → /lab/bstFind`

### /lab/bubble

`Skip to content` · `Bubble Sort` · `Compare` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · swap · line 5` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /lab/bfs

`Skip to content` · `Breadth-First Search` · `Compare` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · traverse · line 3` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /lab/in

`Skip to content` · `Inorder Traversal` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · visit · line 3` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /lab/heap

`Skip to content` · `Heap Sort` · `Compare` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · swap · line 3` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /lab/lcs

`Skip to content` · `Longest Common Subsequence` · `Bookmark` · `Visualization` · `Concept` · `Examples` · `Approaches` · `Code` · `Practice` · `Notes` · `Random input` · `Edit input` · `Fullscreen` · `Predict` · `Timeline` · `Restart` · `Previous step` · `Play` · `Next step` · `Playback speed` · `Resize panels` · `Toggle code panel` · `Inspect operation · read · line 3` · `Recorded step` · `submit` · `Animate steps` · `Mark complete`

### /problems/LeetCode-1

`Skip to content` · `Library → /problems` · `Bookmark` · `Open on LeetCode → https://leetcode.com/problems/two-sum/` · `Reveal hint 1` · `Study Two Sum → → /learn/twoSum` · `Open related visualization → → /lab/twoSum` · `Attempted` · `Solved` · `Review later` · `Difficult for me` · `What went wrong? Which invariant helped?`

### /playground

`Skip to content` · `Choose a starter` · `Programming language` · `Font size` · `Copy` · `Reset` · `Download` · `Toggle fullscreen` · `Built-in example → → /lab/bubble` · `textarea` · `Editor height` · `Sample input` · `Open the JavaScript draft` · `Execution, trace controls and limits`

### /playground/binary

`Skip to content` · `Choose a starter` · `Programming language` · `Font size` · `Copy` · `Reset` · `Download` · `Toggle fullscreen` · `Built-in example → → /lab/binary` · `textarea` · `Editor height` · `Sample input` · `Open the JavaScript draft` · `Execution, trace controls and limits`

### /patterns

`Skip to content` · `Find pattern` · `Two pointers` · `Trace Two Pointers → /lab/pair` · `Practice → /problems?module=7` · `Sliding window` · `Fast and slow pointers` · `Prefix sum` · `Hashing` · `Binary search` · `Monotonic stack` · `Monotonic queue` · `Backtracking` · `Divide and conquer` · `BFS` · `DFS` · `Topological sorting` · `Union-find` · `Greedy` · `Dynamic programming` · `Interval merging` · `Top K elements` · `Trie` · `Bit manipulation`

### /revision

`Skip to content` · `Review topic` · `Flip` · `Next card` · `Review lesson → /learn/gcd` · `O(log max(a,b))` · `O(log n)` · `O(n)` · `O(n²)` · `Time and space · all algorithms` · `Java collections and Python equivalents` · `Algorithm templates → → /patterns`

### /interview

`Skip to content` · `Easy` · `Medium` · `Hard` · `Mock topic` · `Generate set` · `Why replace repeated subtraction with a remainder?` · `When is preprocessing worth the effort?` · `Can you check a palindrome without creating a reversed copy?` · `What is the tradeoff between scanning and indexing?` · `Why compare both operations and memory?` · `What must hold for binary search on an answer?` · `When does a window fail?` · `Why can time be exponential while stack space is linear?` · `How do you test whether an undo step is correct?` · `Why does a dummy head help?` · `How can a nested while loop be linear?` · `Why is a ring useful for a fixed capacity?` · `How would you compute height and diameter together?` · `How do you validate a whole BST?` · `How do you retain only the k largest values?` · `When is a trie preferable to a hash set?` · `Which shortest-path algorithm fits?` · `Why does earliest finish work for unweighted scheduling?` · `When can a table be compressed?` · `Why does x AND (x−1) remove exactly one set bit?` · `How does a Fenwick query avoid double counting?` · `What information does coordinate compression preserve?` · `What pattern fits this clue? A sorted pair must meet a target.` · `What pattern fits this clue? A score depends on a contiguous block of ` · `What pattern fits this clue? Repeatedly following one successor produc` · `What pattern fits this clue? A fixed array gets repeated range queries` · `What pattern fits this clue? A complement or frequency needs repeated ` · `What pattern fits this clue? A predicate changes from false to true on` · `What pattern fits this clue? Find the first later key that beats each ` · `What pattern fits this clue? The maximum must survive a moving expiry ` · `What pattern fits this clue? A partial choice can be shown impossible ` · `What pattern fits this clue? Independent halves have a cheap combinati` · `What pattern fits this clue? All edges cost one and you want the fewes` · `What pattern fits this clue? Reachability or subtree exit order matter` · `What pattern fits this clue? Every item must follow its prerequisites.` · `What pattern fits this clue? Connections accumulate and queries ask wh` · `What pattern fits this clue? An exchange argument protects a local cho` · `What pattern fits this clue? Different histories lead to the same smal` · `What pattern fits this clue? Overlapping spans must be replaced with t` · `What pattern fits this clue? Only k large values from a stream must su` · `What pattern fits this clue? Many words share searchable prefixes.` · `What pattern fits this clue? Membership fits in a small fixed set of f`

### /bookmarks

`Skip to content` · `Select the bookmark icon on a lesson or problem. Explore lessons → → /learn`

### /profiles

`Skip to content` · `Guest · default` · `Enter a new name` · `Create profile` · `Rename current` · `Settings → /settings` · `Export all profiles` · `Import all profiles`

### /settings

`Skip to content` · `Manage local profiles → /profiles` · `Programming language` · `Dark` · `Daily goal` · `Weekly goal` · `Export JSON` · `Import a backup` · `Reset progress`

### /about

`Skip to content` · `Aryan Jha → https://github.com/AryanJha05` · `developer portfolio → https://aryanjha05.vercel.app/#projects` · `worked lesson → /learn` · `binary search lesson → /learn/binary` · `interactive lab → /lab/binary` · `Bubble Sort visualizer → /lab/bubble` · `Merge Sort lab → /lab/merge` · `breadth-first search → /lab/bfs` · `Dijkstra's algorithm → /lab/dijkstra` · `problem-solving patterns → /patterns` · `DSA roadmap → /roadmap` · `playground → /playground` · `sources → https://github.com/AryanJha05/DSA05/blob/main/docs/SOURCES.md` · `project on GitHub → https://github.com/AryanJha05/DSA05` · `Return home → /`

### /privacy

`Skip to content` · `Settings → /settings` · `Profiles → /profiles` · `Return home → /`

### /missing

`Skip to content` · `Return home → /` · `Explore lessons → /learn` · `Open roadmap → /roadmap`

## Release changes to the baseline inventory

- The public brand and Home remain on the website. Each Start Learning action opens Dashboard. Learn DSA opens the curriculum and Explore Visualizers opens the catalog.
- Workspace brand, breadcrumb root and Dashboard share the learner overview intentionally. Settings contains Return to website. Collapse, expand and the mobile drawer are responsive alternatives. The daily goal shows status.
- A lesson and lab share the same stable ID and open their respective study and playback views. Search distinguishes the two. The problem detail link preserves the entire query and the Library link restores it. Review later adds a revision record for the current profile.
- Earlier and later steps move through execution events. Hanoi's Previous move and Next move cross transfers. Try puzzle starts a separate challenge. Reset and a direct timeline seek cancel motion.
- See [guest workflows](../tests/workflow.spec.ts), [practice history](../tests/facets.spec.ts), [lab interactions](../tests/hanoi.spec.ts) and [load failures](../tests/recovery.spec.ts). The inventory above records the old labels for comparison.
