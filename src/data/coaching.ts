// Original concise coaching. The complete prompts remain on the official platform.
const raw = `80|pair|Keep up to two copies of each key in a sorted sequence.|Which retained key would certify a third copy?|Write x if fewer than two values exist or x differs from output[write−2].
122|interval|Maximize profit across repeated nonoverlapping trades.|Decompose a long rise into daily gains.|Add positive consecutive differences and skip every decline.
55|interval|Decide if the last index is reachable.|Track a frontier of reachable positions.|Stop when an index exceeds the frontier. Otherwise extend it with i + jump[i].
45|bfs|Minimize the jumps needed to cross an array.|All positions within a jump layer cost the same.|Track the next farthest reach and commit one jump at each current boundary.
274|count|Find the largest citation threshold supported by enough papers.|A threshold cannot exceed the paper count.|Cap citations at n, build buckets and scan cumulative counts downward.
380|twoSum|Support random access alongside insertion and removal.|Arrays sample well. Maps locate values quickly.|Map each key to a slot. On deletion move the last key into the gap and repair its index.
238|prefix|Compute each product while excluding its own factor.|Separate the factors before and after an index.|Write running left products, then multiply by a rolling right product in reverse.
134|interval|Find a viable starting station on a circular trip.|Check total fuel minus total cost first.|If a running balance turns negative, discard the entire attempted segment and restart after it.
135|walk|Minimize rewards while respecting higher-rated neighbors.|First satisfy the left-neighbor rule alone.|Scan backward to enforce the right rule. Keep the larger requirement at each child.
42|pair|Count water retained between height barriers.|A column depends on the smaller of its two boundary maxima.|Advance the side with the lower limiting wall, adding its maximum minus the current height.
13|walk|Decode a numeral with subtractive pairs.|Compare a symbol with the one following it.|Subtract a smaller symbol before a larger one. Add every other symbol.
12|interval|Encode an integer using Roman symbols.|Treat subtractive pairs as single denominations.|Consume values in descending order, including pairs such as 900 and 400.
58|linear|Measure the final word despite trailing spaces.|Start at the last character.|Skip trailing spaces and count characters until the preceding space or the start.
14|trieFind|Find the prefix shared by every string.|No answer can exceed the shortest word.|Check one column at a time and stop at the first mismatch or end.
151|reverse|Reverse word order while normalizing whitespace.|Keep each word’s internal order intact.|Scan from the end, locate one word at a time and join extracted words with a single space.
6|walk|Read text after arranging it in a zigzag.|Only row and direction need to change.|Append to the current row, reverse direction at either boundary and handle one row separately.
28|linear|Find the first full match of a pattern.|Try starting positions only where the pattern can fit.|For a linear version, store proper prefix lengths and fall back through them on mismatches.
68|interval|Pack words into evenly justified fixed-width lines.|Choose the words before distributing spaces.|Divide spare space among gaps, give any remainder to earlier gaps, and left-align the last line.
392|pair|Check whether a sequence survives deletions from another.|Each required symbol can take its earliest possible match.|Scan the longer string once, advancing the required pointer only on a match.
11|pair|Choose endpoints enclosing the greatest water area.|Width shrinks whenever an endpoint moves.|Discard the shorter wall because keeping it while shrinking width cannot improve the area.
15|pair|List distinct triples summing to zero.|Fix one key and solve a pair problem.|Sort, skip repeated anchors, then move inward and skip duplicate pairs after a hit.
209|window|Minimize the length of a positive-sum window meeting a threshold.|Positive entries make expansion monotone.|Grow until the sum qualifies, then shrink while it still qualifies and record the shortest length.
3|window|Maximize the length of a substring with unique symbols.|Record each symbol’s most recent index.|Move the left boundary past a repeated symbol without ever moving backward.
30|window|Locate windows that use a given multiset of equal-length words.|Try every possible offset modulo word length.|Slide in word-sized jumps, shrinking when a word exceeds its allowed frequency.
76|window|Find the shortest substring covering all required character counts.|Track fulfilled requirements separately from window length.|Expand until all counts qualify. Remove left characters while coverage remains valid.
36|sudoku|Reject repeated filled digits in any Sudoku unit.|Each filled cell belongs to three independent groups.|Maintain sets per row, column and box. Compute box ID from integer-divided coordinates.
54|walk|Visit matrix cells in an inward spiral.|Maintain four inclusive boundaries.|Consume each outer side and tighten its boundary. Recheck bounds before reversing direction.
48|rotate|Turn a square matrix clockwise in place.|Track where row r and column c move.|Transpose across the diagonal, then reverse each row.
73|walk|Clear every row and column containing an original zero.|Avoid letting new zeros become new triggers.|Reserve the first row and column as markers, preserving their original status separately.
289|bits|Update neighboring cells simultaneously on a board.|Store the old and new states in separate bits.|Count only low bits, write the next state in the second bit, then shift every cell.
383|twoSum|Check if a supply of characters can cover a request.|Repeated characters consume separate copies.|Build supply counts and reject the first demand that drives a count negative.
205|twoSum|Check for a one-to-one character mapping.|A forward map alone allows collisions.|Require consistent assignments in both directions, or compare last-seen positions.
290|twoSum|Match pattern letters bijectively to words.|Check the number of tokens first.|Maintain both letter-to-word and word-to-letter mappings and reject conflicting pairs.
242|twoSum|Check whether two strings use the same multiset of letters.|Equal length is necessary but insufficient.|Increment counts for one string, decrement for the other and require zero remaining balance.
49|twoSum|Group words that differ only in letter order.|Find a representation unchanged by rearrangement.|Use a sorted word or a tuple of letter counts as a map key.
202|cycleList|Detect whether repeated squared-digit sums reach one.|Every number has a single successor.|Run slow and fast iterates. A meeting at one succeeds. A different common value proves a loop.
219|window|Find equal keys close enough in index.|Only the most recent copy can be closest.|Record last indices and test i − last[x] before overwriting the entry.
128|twoSum|Find the longest consecutive run without sorting.|A run has a unique smallest member.|Put keys in a set. Extend only from keys whose predecessor is missing.
228|walk|Summarize consecutive runs as ranges.|Remember the start of the current run.|Flush a range when the next key is missing or the array ends. Widen before adding one.
56|interval|Compute the union of overlapping intervals.|Sort by start to make possible overlaps adjacent.|Extend the active end with the larger finish. Emit only when a gap begins.
57|interval|Insert one span into ordered disjoint intervals.|Separate strictly earlier and later intervals.|Copy earlier spans, absorb overlaps into the new bounds and append the untouched suffix.
452|interval|Minimize points needed to hit every closed interval.|Consider the smallest right endpoint.|Shoot there and skip all intervals covering it. A touching endpoint is covered.
71|stack|Normalize an absolute path with parent and current-directory markers.|Split on separators and ignore empty segments.|Push ordinary names and pop for a parent marker only if the stack is nonempty.
155|stack|Support constant-time minimum queries on a stack.|Remember the minimum at each depth.|Store each value alongside the smaller of itself and the previous minimum.
150|stack|Evaluate a postfix expression.|An operator consumes two earlier results.|Pop the right operand first, then the left. Apply the operator and push the result.
224|stack|Evaluate signed sums across nested parentheses.|A parenthesis begins a fresh subtotal.|Save the outer total and sign on entry. Combine them with the inner value on return.
141|cycleList|Decide whether a chain revisits a node.|Two runners can reveal a loop without storing a visited set.|Advance by one and two links. Compare node references after moving.
2|listAdd|Add two numbers represented by reversed digit chains.|Only a carry connects neighboring columns.|Continue while either list or the carry remains. Append the digit modulo ten.
21|listMerge|Combine two ordered lists without rebuilding every node.|Use a sentinel to simplify the first link.|Append the smaller head and move that input forward. Connect the remainder once a list ends.
138|listAdd|Clone a list with arbitrary cross-links.|Each old node needs one corresponding new node.|Build an identity map in one pass. Resolve next and random references through it in another.
92|reverse|Reverse only an inclusive section of a list.|Retain the link immediately before the section.|Move each following section node to the front of the section while keeping the suffix attached.
25|reverse|Reverse complete groups of k nodes.|Locate the kth node before changing links.|Use the next group’s head as the initial previous pointer. Leave an incomplete group untouched.
19|middle|Remove a node identified by distance from the tail.|Use two pointers with a fixed gap.|Start from a dummy node. Advance one k steps and move both until the leader reaches the tail.
82|listDel|Remove all keys that occur in duplicated runs.|Remember the predecessor of each run.|If the run contains multiple nodes, bypass every copy. Advance the predecessor only for unique keys.
61|rotate|Move the final k list nodes to the front.|Normalize k by the length.|Temporarily join tail to head. Cut the ring after the new tail at position n−k−1.
86|listMerge|Stably partition a chain around a pivot value.|Keep separate tails for two groups.|Append nodes in encounter order, terminate the second list and join the first tail to its head.
146|listDel|Evict the least recently used key in constant expected time.|Separate key lookup from recency ordering.|Map keys to doubly linked nodes. Move accesses to one end and evict from the other.
104|post|Count nodes along the deepest root-to-leaf path.|An empty subtree has depth zero.|Return one plus the maximum child depth.
100|pre|Check two trees for equality of structure and keys.|Handle the null cases before reading values.|Compare root values, then require both corresponding subtree pairs to match.
226|post|Reflect a binary tree.|Each node contributes one left-right exchange.|Invert both subtrees and reconnect them to opposite sides.
101|pre|Check whether a tree mirrors itself.|Compare two nodes from opposite sides.|Match first.left with second.right and first.right with second.left.
105|pre|Reconstruct a tree from preorder and inorder keys.|Preorder identifies the next root.|Map each key to its inorder position. Split there and build the left subtree first.
106|post|Rebuild a tree from inorder and postorder.|Read postorder from the back.|Split inorder at each root and build the right subtree before the left.
117|level|Connect each node to its next neighbor at the same depth.|Complete one level before linking another.|Keep a previous node per level. Link it to the current node and reset at the boundary.
114|pre|Rewire a tree into preorder along right links.|Store pending subtrees before overwriting links.|Push right then left children on a stack. Connect the previous node and clear its left link.
112|dfs|Find a root-to-leaf path with the desired sum.|Track how much remains to be matched.|Subtract each key on descent and test zero only at leaves.
129|pre|Sum numbers spelled by all paths to leaves.|Moving down appends one digit.|Pass prefix × 10 + digit to children. Contribute the accumulated value at each leaf.
124|post|Find the maximum-weight connected path in a tree.|A path through a node can use two branches, but an upward extension can use only one.|Update a global best with both nonnegative child gains. Return only the best single arm.
173|in|Produce BST values in ascending order on demand.|Keep pending nodes on a left spine.|Pop the next key, then push the left spine of its right subtree.
222|tree|Count nodes in a complete tree efficiently.|Compare the extreme left and right heights.|Equal heights identify a perfect subtree with 2^h−1 nodes. Otherwise recurse into both parts.
236|post|Find the lowest ancestor shared by two nodes.|Each subtree can report a discovered target.|If both sides return a candidate, the current node is the split. Otherwise propagate the nonempty side.
199|level|List the rightmost visible node at each depth.|Process one breadth-first layer at a time.|With children enqueued left first, capture the final node in each layer.
637|level|Compute one mean per tree depth.|Save the queue size before expanding a level.|Sum exactly that many values in a wide type, then divide by the saved count.
102|level|Group tree values by depth.|Children belong to the next layer.|Snapshot queue length, remove that many nodes and collect their values together.
103|level|Alternate the displayed direction of successive levels.|Separate visitation order from output order.|Keep normal BFS and write each level into forward or reversed output positions.
530|in|Find the minimum key difference in a BST.|The closest pair in sorted order is adjacent.|Inorder traversal needs only the previous key and smallest gap seen.
230|in|Select a key by its sorted position.|BST inorder is sorted.|Count visits at the root-processing point and stop at the kth.
98|bstFind|Determine whether a tree satisfies strict search ordering.|A parent-only comparison misses distant violations.|Pass open lower and upper bounds through recursion and tighten one side at each child.
200|dfs|Count connected land components.|An unvisited land cell starts one new island.|Mark its entire four-neighbor component before resuming the outer scan.
130|bfs|Capture open regions isolated from the border.|Start from the cells that definitely survive.|Flood-fill border-connected open cells, then flip only unmarked open cells.
133|bfs|Build an independent copy of a possibly cyclic graph.|Create a clone before following its edges.|Map original nodes to clones. Reuse existing clones when adding neighbor links.
399|dfs|Infer ratios along linked equations.|Represent each equation with two reciprocal directed edges.|Multiply weights along a visited-guarded path. Unknown variables cannot produce a valid ratio.
207|topo|Check whether all course dependencies can be met.|A directed cycle prevents completion.|Process zero-indegree courses and count removals. Any unprocessed courses imply a cycle.
210|topo|Return one valid course sequence.|Track how many prerequisites remain per course.|Queue eligible courses, emit each once, decrement successors and reject a partial order.
909|bfs|Minimize dice rolls across a board with forced jumps.|Each die outcome costs one turn.|BFS over cell numbers. Translate alternating rows carefully and apply at most one jump per roll.
433|bfs|Minimize valid single-letter changes to a gene.|Treat allowed strings as vertices.|Generate one-letter substitutions and mark valid neighbors when queued.
127|bfs|Find the shortest chain of allowed word transformations.|Equal-cost edits suggest layered exploration.|Generate all one-letter neighbors in the dictionary. Count both endpoints in the path length.
208|trie|Separate exact-word searches from prefix checks.|A shared path alone cannot prove a complete word.|Mark only completed insertions as terminal. Prefix queries need just the path.
211|trieFind|Match dictionary words containing wildcard query positions.|Ordinary letters select a single edge.|At a wildcard try every child. Require a terminal node when all positions are consumed.
212|word|Locate several words on one character grid.|Share work between words with a common prefix.|Traverse a trie during grid DFS. Stop on missing edges, restore visited cells and suppress duplicate hits.
17|perms|Generate letter choices for successive phone digits.|Each digit defines one level of choices.|Append each mapped letter, recurse on the next digit and restore the prefix.
77|subsets|List fixed-size groups without order duplicates.|Select values in strictly increasing order.|Continue from the next unused number and prune when too few numbers remain.
46|perms|Enumerate orderings of distinct elements.|Each position consumes one unused choice.|Swap a candidate into the current slot, recurse and swap back for the next branch.
39|combo|Find combinations that sum to a target with reuse.|Avoid generating the same choices in different orders.|Recurse from the chosen index with a smaller remainder. Record only exact zero.
52|queens|Count nonattacking placements of n queens.|One queen per row removes one dimension of choice.|Track occupied columns, row−column and row+column values. Undo all three after each branch.
22|balance|Generate all balanced strings of n bracket pairs.|A prefix cannot contain more closes than opens.|Open if fewer than n were used. Close only with an unmatched opener available.
79|word|Check whether a word follows a simple grid path.|One matched cell cannot serve two letters on a path.|Mark before trying four neighbors and restore the cell before leaving.
108|tree|Build a height-balanced BST from ordered values.|Choose a root that balances the two remaining ranges.|Use the middle key and recurse on the ranges strictly before and after it.
148|merge|Sort a linked list by recursively splitting it.|A slow and fast pointer can locate the midpoint.|Cut the link between halves, sort independently and merge via a dummy head.
427|tree|Represent a binary grid recursively using quadrants.|A uniform square needs no children.|Test uniformity or use prefix counts. Split mixed squares into four equal subregions.
23|heapAdd|Merge many sorted chains.|Only the current head of each list can be next.|Heapify available heads. After removing one, insert its successor if present.
918|kadane|Maximize a nonempty sum on a circular array.|A wrapping range excludes a contiguous middle.|Compare ordinary maximum with total minus minimum. Guard against selecting an empty complement.
74|binary|Search a globally ordered rectangular matrix.|Imagine consecutive rows flattened into one sorted sequence.|Convert midpoint m to row m/width rounded down and column m modulo width.
162|binary|Find any peak using neighboring slopes.|An uphill step points toward a side containing a peak.|Compare mid with mid+1. Move right on a rise, otherwise retain mid as a possible peak.
33|binary|Find a key after a sorted sequence was rotated.|One half remains sorted when keys are distinct.|Determine the sorted side and retain it only when its endpoint bounds contain the target.
34|binary|Find both endpoints of a target run.|Two boundary searches avoid a linear scan across duplicates.|Use first ≥ target and first > target. Verify presence before subtracting one from the second bound.
153|binary|Locate the minimum of a rotated array of distinct keys.|Compare the middle value with the right endpoint.|If mid is larger, the pivot is strictly to its right. Otherwise keep mid and discard later keys.
4|binary|Find the median across two sorted arrays.|Partition the shorter array and derive the other cut from total left size.|Adjust until both left maxima fit before both right minima. Use sentinels for empty sides.
215|heapAdd|Return the kth key in descending order with duplicates counted.|Only k large candidates must survive.|Keep a min heap capped at k. The root is the smallest retained value.
502|heapAdd|Choose profitable projects as available capital grows.|Separate affordability from reward.|Sort projects by capital. Push newly affordable profits into a max heap before each choice.
373|heapAdd|Produce k low-sum pairs from two sorted inputs.|For each fixed first key, the possible sums form a sorted row.|Seed a min heap with row starts and advance only the row whose pair was removed.
295|heapAdd|Maintain a median while values arrive.|Separate the lower and upper halves.|Use a max heap below and a min heap above. Rebalance sizes and read the central root or roots.
67|bits|Add binary strings without converting the complete numbers.|Process the least significant characters first.|Add two bits and carry. Emit sum modulo two and carry the quotient to the next column.
190|bits|Reverse a fixed-width binary representation.|Leading zeros belong to the representation.|Repeat exactly 32 times, shifting the answer left and appending the current low bit.
191|bits|Count the ones in a bit pattern.|Subtract one to affect the lowest set bit.|Repeatedly AND with the predecessor and count until the value vanishes.
136|bits|Recover a single key among identical pairs.|Equal keys cancel under XOR.|XOR every value starting from zero. Pair order does not matter.
137|bits|Recover one key when all others occur three times.|Each bit position has a count modulo three.|Reconstruct remaining bits independently and interpret the sign bit consistently.
201|bits|Compute the AND of all integers in a range.|Changing low bits cannot survive the whole interval.|Shift both endpoints right until equal, then restore the common prefix with zero low bits.
9|palindrome|Test decimal symmetry without storing a reversed string.|Only half the digits need reversing.|Reject negatives and nonzero numbers ending in zero. Compare halves, dropping an odd middle digit.
66|walk|Increment a digit array by one.|A carry travels left only across nines.|Replace trailing nines with zeros and increment the first other digit. All nines need a new leading one.
172|gcd|Count trailing zeros in a factorial.|Each zero needs a pair of factors two and five.|Sum floor(n/5), floor(n/25) and successive powers, counting extra fives repeatedly.
69|binary|Compute a floor square root.|Squares grow monotonically on nonnegative keys.|Search for the largest positive x with x ≤ n/x. Handle zero separately.
50|factorial|Raise a base to a signed integer exponent efficiently.|Halve the remaining exponent each round.|Square the base and multiply the accumulator on set bits. Widen negative exponents before negation.
149|gcd|Count the largest collinear subset of points.|Fix one point and group all directions from it.|Reduce coordinate differences by their GCD and normalize signs. Handle vertical directions consistently.
198|rob|Maximize a total without choosing neighboring positions.|At each position choose between taking and skipping.|Compare the preceding optimum with the current key plus the optimum two positions back.
139|subset|Check if dictionary words can cover a string in sequence.|Record which prefix boundaries are reachable.|Start with the empty prefix. Mark an end when a reachable start leaves a dictionary word.
300|lis|Find the maximum strictly increasing subsequence length.|A chain ending lower is easier to extend.|Maintain the smallest possible tail at each length. Replace the first tail at least as large as x.
120|paths|Minimize a path sum down a triangular grid.|Each position has two child choices.|Process upward from the last row, adding the smaller child total at each parent.
64|paths|Minimize accumulated grid cost while moving right or down.|Every interior cell has two potential predecessors.|Add its cost to the smaller path total above or to the left. Initialize the two borders separately.
63|paths|Count monotone grid paths avoiding blocked cells.|Blocked states contribute zero.|Seed the start only when free. Reset blocked cells and add the counts above and left elsewhere.
5|palindrome|Find the longest contiguous symmetric segment.|A palindrome has either a cell center or a gap center.|Expand outward from every center while characters match and retain the longest interval.
97|lcs|Check if a target merges two strings without reordering either.|The lengths consumed from both inputs fix the next target index.|At state i,j accept a matching next character from either reachable predecessor.
72|edit|Minimize single-character edits between strings.|A state describes two prefix lengths.|A match copies the diagonal. Otherwise add one to the cheapest of deletion, insertion and replacement.
123|rob|Maximize stock profit using at most two completed trades.|Track whether each trade is holding or closed.|Maintain first buy, first sell, second buy and second sell states in chronological order.
188|knapsack|Maximize profit under a transaction budget.|Track holdings by completed or available trade count.|For each day update cash and holding states from the previous day. Large budgets reduce to unlimited trades.
221|paths|Find the area of the largest all-one square.|Record the side length of a square ending at each cell.|At a one, add one to the minimum of left, above and diagonal. Square the largest side.
572|pre|Find a rooted subtree with the required structure and values.|Compare a candidate root only when its value matches.|Test both child pairs for equality, and try every possible root.
257|pre|Enumerate root-to-leaf routes.|Carry the path to each visited node.|Record a path only at a leaf; undo the last choice when returning.
1448|pre|Count nodes at least as large as every ancestor on their path.|What information from ancestors is sufficient?|Carry the maximum so far into both child calls.
863|bfs|Find nodes at the specified distance from a target.|Add a way to travel from a child to its parent.|Run a breadth-first search from the target, marking visited nodes.
652|post|Identify repeated rooted subtree structures.|A parent signature must distinguish left and right children.|Intern tuples of value and child identities; collect a root when its count reaches two.
968|post|Cover every tree node with as few cameras as possible.|Reason about a node after its children have been processed.|Distinguish uncovered, covered and camera states; handle an uncovered root at the end.
116|level|Connect neighbors on each level of a perfect binary tree.|A level provides the connections needed for its children.|Link siblings, then link the right child to the next parent's left child when present.
366|post|Group nodes by the round in which they become leaves.|A leaf belongs to the first group.|Assign each node one plus the larger child height and group equal heights.
1372|post|Find the longest downward path with alternating directions.|Track lengths for the two possible starting directions.|A left edge extends the child's right-starting length, and conversely.
337|post|Select nonadjacent nodes to maximize their total value.|Each subtree needs two values, selected and omitted.|Selecting a parent requires omitting both children; omitting it permits either child state.
1339|post|Choose an edge cut that maximizes the product of the two resulting sums.|Compute the total sum first.|For every nonroot subtree sum s, compare s times the remaining sum before applying the modulus.
979|post|Count transfers needed to leave one coin per node.|A child subtree can report a signed surplus.|Sum the absolute child surpluses and return the combined surplus including the current node.
865|post|Find the lowest root containing every deepest node.|Compare the deepest heights of the two children.|Return the deeper child's candidate or the current node when depths tie.
993|level|Check whether two nodes share a depth but have different parents.|Record a parent alongside each visited node.|Compare both depths and parents, not only the level number.
2641|level|Replace node values with sums of cousins on the same level.|Collect original values before mutating the level.|Subtract each sibling group's original sum from the full level sum.
513|level|Find the leftmost value on the deepest level.|A queue can isolate each level.|Save the first node of each level and return the last saved value.
1609|level|Validate the parity and strict order required on each level.|Use the level index to choose both rules.|Reset the previous value at each new level and reject any parity or ordering violation.
623|tree|Insert a row while retaining the previous subtrees.|Handle insertion above the root separately.|At the parent level attach new nodes and reconnect each original child to the appropriate side.
1110|post|Remove selected nodes and collect remaining component roots.|A child becomes a new root if its parent is removed.|Return null for deleted nodes and add surviving roots whose parents are absent.
1161|level|Find the earliest level with the greatest total value.|Sum one queue layer at a time.|Update the best level only when its sum strictly increases.
515|level|Find a maximum for every level.|The current queue length identifies the layer.|Initialize each maximum for possibly negative values and append it after processing the layer.
783|in|Find the smallest difference between values in a search tree.|Inorder lists the keys in sorted order.|Only adjacent sorted keys can achieve the minimum gap.
501|in|Find the most frequent keys of a search tree.|Equal keys are consecutive in inorder.|Track run length and the maximum frequency; reset or append the answer accordingly.
1008|bstAdd|Construct a search tree from the specified traversal.|Preorder gives a root before its descendants.|Consume values within recursive lower and upper bounds.
109|tree|Build a height-balanced search tree from a sorted list.|Choose a middle key as the root.|Recursively divide the range or construct inorder while advancing a list cursor.
897|in|Rearrange a search tree into an increasing right-only chain.|Use inorder to obtain the correct ordering.|Append each visited node to a tail and clear its left link.
1791|bfs|Identify the vertex shared by all star edges.|Every edge touches the center.|Compare the endpoints of any two different edges.
997|topo|Identify a vertex trusted by everyone else but trusting nobody.|Count incoming and outgoing relations separately.|The target has incoming count n minus one and outgoing count zero.
841|dfs|Determine whether all rooms can be reached from the initial room.|Treat each key as a directed edge.|Traverse from room zero, marking each room only once.
797|dfs|Enumerate directed paths from source to target.|A path is separate from the global traversal order.|Append each neighbor, recurse, and remove it on return; save at the target.
1557|topo|Choose the smallest set of starting vertices reaching a directed acyclic graph.|A zero-indegree vertex cannot be reached from another vertex.|Return exactly those vertices with no incoming edge.
1466|dfs|Count directed tree edges requiring reversal to reach vertex zero.|Explore undirected neighbors while retaining original direction.|Count edges pointing away from the root as the traversal discovers children.
1905|dfs|Count components in one grid fully contained in land of another.|Visit an entire component even after one invalid cell.|Combine the land-containment checks for every cell in the component.
1020|bfs|Count land that cannot reach the grid boundary.|Start from every boundary land cell.|Mark all reachable land and count the unmarked land cells.
1162|bfs|Find the farthest water cell by distance to nearest land.|All land cells begin at distance zero.|Expand a single queue from every land source; the final water layer gives the distance.
1091|bfs|Find the shortest permitted route across a binary grid.|Each valid move costs one, including diagonals.|Run BFS from the start and mark cells when enqueued; reject blocked endpoints.
752|bfs|Find the fewest wheel rotations to a target configuration.|Treat each legal configuration as a vertex.|Generate both rotations for each wheel, skip forbidden states, and use BFS.
934|bfs|Minimize water cells changed to connect two islands.|First identify every cell of one island.|Expand from that island in layers until another island is reached.
815|bfs|Minimize the number of buses needed to connect two stops.|Boarding a route is the unit cost, not passing a stop.|Index routes by stop and expand each bus route only once.
1306|dfs|Check whether a zero-valued position is reachable by allowed jumps.|Positions are vertices with up to two outgoing moves.|Explore valid indices and mark visited ones to prevent cycles.
886|bipartite|Split vertices into two groups respecting all dislikes.|Adjacent vertices must receive opposite colors.|Restart coloring for every unvisited component and reject equal-color neighbors.
1136|topo|Find the minimum semesters needed under prerequisites.|All currently zero-indegree courses can share a semester.|Process each queue layer together and detect a cycle if courses remain.
743|dijkstra|Find the time for a signal to reach every vertex.|Compute shortest distances from the source.|Return the largest finite distance, or failure when some vertex is unreachable.
332|dfs|Reconstruct an itinerary that uses every directed ticket once.|A locally smallest edge may lead to a dead end.|Consume outgoing edges in lexical order and append vertices on backtracking, then reverse.
1192|dfs|Find edges whose removal disconnects an undirected graph.|Track discovery times and the earliest reachable ancestor.|An edge to a DFS child is a bridge when its low-link exceeds the parent's discovery time.`
export type Coach = [string, string, string, string]
export const coaching: Record<string, Coach> = Object.fromEntries(
  raw.split('\n').map((row) => {
    const [id, algorithm, summary, h1, h2] = row.split('|')
    return ['LeetCode-' + id, [algorithm, summary, h1, h2] as Coach]
  }),
)
Object.assign(coaching, {
  'LeetCode-1': [
    'twoSum',
    'Locate distinct positions whose sum is the requested value.',
    'What must you have seen before reading x?',
    'Index earlier values by key and check target − x before storing x.',
  ],
  'LeetCode-88': [
    'listMerge',
    'Merge two sorted sequences into the spare space of the first array.',
    'Which end has space for a final answer?',
    'Write the larger remaining tail backward. Finish any leftover second array.',
  ],
  'LeetCode-27': [
    'pair',
    'Shrink a logical prefix by excluding all instances of a chosen key.',
    'Where should the next retained element go?',
    'Move a write cursor only when the read value survives.',
  ],
  'LeetCode-26': [
    'pair',
    'Compact a sorted run into a single representative.',
    'Duplicates are adjacent.',
    'Compare to the last retained key before writing.',
  ],
  'LeetCode-53': [
    'kadane',
    'Find the largest total over a nonempty contiguous range.',
    'Does the best range ending here need yesterday’s total?',
    'Choose between a restart at x and an extension by x.',
  ],
  'LeetCode-189': [
    'rotate',
    'Move the final k cells to the front, preserving their order.',
    'Model the answer as two adjacent blocks.',
    'Reverse the full range and then reverse each block separately.',
  ],
  'LeetCode-35': [
    'binary',
    'Locate the insertion boundary for a target in sorted data.',
    'Keep a candidate position even when equality fails.',
    'Find the first position whose value is at least the target.',
  ],
  'LeetCode-70': [
    'stairs',
    'Count routes to a step using one- and two-step moves.',
    'Classify routes by their last move.',
    'The two possible predecessor counts add. Seed the empty path with one.',
  ],
  'LeetCode-322': [
    'coin',
    'Minimize the number of reusable coins needed to reach an amount.',
    'Leave unreachable totals at infinity.',
    'Try each possible last coin for every increasing total.',
  ],
  'LeetCode-20': [
    'balance',
    'Determine whether brackets are paired and nested correctly.',
    'Which opener should a closer match?',
    'Pop exactly one compatible opener. Require an empty stack at the end.',
  ],
  'LeetCode-121': [
    'walk',
    'Choose a buy day and later sale to maximize a single profit.',
    'Carry the cheapest earlier price.',
    'At every sale, compare price minus the earlier minimum against the best profit.',
  ],
  'LeetCode-169': [
    'walk',
    'Identify the value occupying more than half of the positions.',
    'Cancel unequal pairs.',
    'Keep a candidate and a count, replacing the candidate when the count reaches zero.',
  ],
  'LeetCode-125': [
    'palindrome',
    'Check symmetry after ignoring punctuation and case.',
    'Skip irrelevant characters from each end.',
    'Compare normalized letters or digits and advance both cursors.',
  ],
  'LeetCode-167': [
    'pair',
    'Choose two different entries of a sorted array with the desired total.',
    'Start at the two extremes.',
    'If the sum is too large, discard the right endpoint. Return one-based positions.',
  ],
})
