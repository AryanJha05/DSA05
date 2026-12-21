import modules from './modules.json' with { type: 'json' }
export { modules }
const rows = `bubble|5|Bubble Sort|n²|1|64 34 25 82 46 12 73 51 92 38|Compare adjacent elements and swap them if they are in the wrong order.|for i = 0 to n - 2;  swapped = false;  for j = 0 to n - i - 2;    if A[j] > A[j + 1];      swap(A[j], A[j + 1]);      swapped = true;  if not swapped: break;return A|A full pass puts the largest remaining key last. Equal keys must stay in order.
selection|5|Selection Sort|n²|1|*|Keep the smallest key seen in the unsorted suffix. One swap seals the next position.|for each start;  scan for minimum;  swap minimum into start|Moving the minimum across equal keys can break stability.
insertion|5|Insertion Sort|n²|1|*|Grow a sorted prefix by sliding each new key left until its predecessor fits.|for i from 1;  compare to previous;  swap left while smaller|A sorted array needs just one comparison per new key.
merge|5|Merge Sort|n log n|n|*|Split a range in half. Merging only needs the first unconsumed item of each sorted half.|divide range;compare heads;copy smaller into buffer;write merged range|Choose the left key on a tie to preserve stability.
quick|5|Quick Sort|n² worst|n worst|*|Partition around the last value. Keys at or below the pivot move to a growing left region.|choose final pivot;compare with pivot;move small key left;place pivot and recurse|An extreme pivot on every call creates a linear recursion depth.
heap|5|Heap Sort|n log n|1|*|Build a max heap, move its root to the end and repair only the shortened heap.|compare children;compare with parent;swap and sift down;extract maximum|Exclude the sorted suffix when checking children.
count|5|Counting Sort|n + k|k|*|Count each integer in a bounded range of width k. Emit its bucket as many times as it occurred.|count by offset;write buckets in order|A small array can still have a huge key range. Offset negative keys.
radix|5|Radix Sort|d(n + b)|n + b|*|Sort shifted keys by least significant digit first. Each stable pass preserves the lower d digits already processed.|distribute into digit bins;gather in bin order|Keep insertion order inside each base-b bin.
gcd|1|Euclidean GCD|log max(a,b)|1|48 18|A divisor of a and b divides a − qb. Replace the larger problem by b and the remainder until b reaches zero.|while b ≠ 0;  a, b = b, a mod b;return a|Use absolute values. Test b before computing a remainder.
walk|2|Array Traversal|n|1|*|Read one cell at a time. The running total covers exactly the visited prefix.|sum = 0;for x in A: sum += x|An empty sum is zero.
insert|2|Array Insertion|n|1|3 6 8 11:1 5|Make space at an index by moving the suffix one position right, starting at the tail.|extend array;shift right;write new value|Moving from the left would overwrite an unread element.
delete|2|Array Deletion|n|1|3 6 8 11:1|Close the gap by shifting later keys toward the deleted position.|choose index;shift left;shorten by one|Deleting the last key takes no shifts.
twoSum|4|Two Sum|n expected|n|2 7 11 15:9|Ask whether the complement of the current number has appeared. Store earlier indices for constant expected lookup.|need = target − x;if seen: return pair;remember x|Look up before inserting so one position cannot pair with itself.
rotate|2|Array Rotation|n|1|1 2 3 4 5:2|Reverse all values, then restore the order within both blocks to rotate right by k.|reverse whole range;reverse first k;reverse suffix|Reduce k modulo the length only for nonempty input.
kadane|2|Kadane’s Algorithm|n|1|-2 1 -3 4 -1 2 1 -5 4|A best subarray ending here either extends the previous best ending or starts afresh at this cell.|end = max(x, end + x);best = max(best, end)|Starting best at zero loses the correct answer on all-negative input.
binary|6|Binary Search|log n|1|3 7 11 14 21 28 35 42 59:35|In a sorted range the middle key rules out one entire side. Keep both endpoints inclusive.|while lo ≤ hi;  mid = lo + floor((hi-lo)/2);  if A[mid] = x: return mid;  if A[mid] < x: lo = mid + 1;  else: hi = mid - 1;return -1|Move beyond the tested middle or a one-key range can loop forever.
linear|6|Linear Search|n|1|*|Inspect each cell until it matches. This works even if no order is known.|compare key;return first match|Failure requires scanning the entire range.
pair|7|Two Pointers|n|1|1 3 5 8 12:11|On sorted input, a sum below target rules out the current left endpoint even with the largest partner.|sum = A[l] + A[r];move l or r inward|Stop before the two indices coincide.
window|7|Sliding Window|n|1|2 1 5 1 3 2:3|Maintain the sum of the last k cells. Add one arrival and remove one departure to find the maximum full window.|add incoming value;remove outgoing value;update best full sum|Do not compare a partial window against a full one.
prefix|2|Prefix Sum|n|n|2 5 -1 4 3|Store sums before each boundary. Subtract P[l] from P[r] for the half-open range [l, r).|P[0] = 0;P[i+1] = P[i] + A[i]|The prefix table has one extra entry for the empty prefix.
flag|2|Dutch National Flag|n|1|2 0 1 2 1 0 0|Keep zeros left of low and twos right of high. Only the middle still needs classification.|inspect middle;0: swap with low and advance;1: advance;2: swap with high and shrink|Reinspect a key swapped from the right.
palindrome|3|Palindrome Check|n|1|racecar|Compare characters equally far from the ends, ignoring the center when the length is odd.|while left < right;  check mirrored characters;  move inward|Case and punctuation matter unless you normalize first.
factorial|8|Factorial|n|n|5|Choosing the first object gives n choices. Every choice leaves the same smaller ordering problem.|call F(n);if n < 2: return 1;return n × F(n−1)|The empty arrangement counts once.
fib|8|Recursive Fibonacci|φⁿ|n|6|Expand F(n−1) and F(n−2) independently. Repeated parameter values reveal redundant work.|call F(n);if n < 2: return n;return F(n−1) + F(n−2)|The stack depth is linear even though the total number of calls grows exponentially.
recBinary|8|Recursive Binary Search|log n|log n|2 5 8 9 11 14 19:14|Give each call its own sorted interval. A child handles the only remaining possible half.|search(lo, hi);check empty or equal;recurse on one half;return index|An empty interval means absence.
subseq|8|Subsequences|n·2ⁿ|n + output|abc|Each character is either skipped or included. Keeping the original order distinguishes subsequences from permutations.|visit position;skip;include;emit at end|Repeated characters may produce equal strings from distinct positions.
perms|9|Permutations|n·n!|n + output|abc|Append an unused character, explore, then release it for the next sibling branch.|visit prefix;choose unused;emit complete word;undo choice|Use different positions only once per path.
maze|8|Maze Paths|h·P + w·P|h+w + output|3 3|Enumerate P monotone paths. Each legal move increases either the row or column by one.|visit cell;branch down or right;emit at goal;return|A one-cell maze has one empty path.
hanoi|8|Tower of Hanoi|2ⁿ|n|3|Move the top n−1 discs to the spare peg so the largest can move. Recursively restore the smaller tower.|enter and move smaller to spare;transfer disk n to dst;restore smaller from spare;return|Swap the roles of the spare and destination pegs on the first descent.
queens|9|N-Queens|n·n!|n|4|Place one queen per row. A column or diagonal shared with an earlier queen invalidates the choice.|visit row;try column;reject conflict;place and descend;undo on failure|A diagonal has equal absolute row and column differences.
sudoku|9|Sudoku · 4×4|4ᵉ|e|1 0 0 4 0 4 1 0 0 1 4 0 4 0 0 1|Fill e empty cells one by one. Reject digits already used in the row, column or 2×2 box.|find empty square;try digit;reject conflict;place and descend;erase on failure|A board with no holes still needs valid givens.
rat|9|Rat in a Maze|4ⁿ|n|1 0 1 1 1 0 0 1 1|Follow connected open cells in four directions. Mark the current path so a branch never revisits itself.|enter cell;try a neighbor;reject wall or revisit;move;undo|Only cells containing one are open. Here n counts cells.
combo|9|Combination Sum|k^(T/m)·T|T/m + output|2 3 6 7:7|Choose from k distinct positive numbers without decreasing their index. Reuse is allowed until the remaining target vanishes.|visit remainder;try candidate;prune overshoot;take candidate;backtrack|Zero would allow infinite reuse. Depth is bounded by target T divided by the minimum m.
subsets|9|Subsets|n·2ⁿ|n + output|1 2 3|Emit the current set, then add each later element as its next member. The start index prevents reordered duplicates.|visit subset;emit;choose later index;undo|The empty set is a valid result.
word|9|Word Search|n·4ᵐ|m|abcd efgh ijkl:abfg|Try each grid cell as the first character. Match the remaining m letters through unused orthogonal neighbors.|visit cell;match letter;reject mismatch or revisit;recurse;undo|One cell cannot spell repeated letters on the same path.
listAdd|10|List Insertion|n|1|4 6 9:1 5|Walk to the predecessor. Link the new node to its successor before updating the predecessor.|follow next;attach successor;splice into chain|A dummy head makes insertion at zero uniform.
listDel|10|List Deletion|n|1|4 6 9:1|Find the node before the victim. Redirect its next link to skip one node.|follow next;identify victim;bypass victim|Handle removal of the head with a sentinel.
reverse|10|Linked List Reversal|n|1|4 7 2 9 5|Save the successor before reversing the current link. The processed prefix grows in reverse order.|save next;point to previous;advance both pointers|Reassigning next too early loses the suffix.
cycleList|10|List Cycle Detection|n|1|5 2 8 4 1:1|Connect the tail to a chosen index. If there is a cycle, the faster runner gains one position each step.|start at head;advance slow by one, fast by two;check identity|Compare node identity, since different nodes can have equal values. Use −1 for no link.
middle|10|Fast and Slow Pointers|n|1|4 7 2 9 5|Move one runner twice as fast. When it reaches the end, the slower one is halfway through.|start at head;advance slow and fast;return slow|For even lengths this returns the second middle.
listMerge|10|Merge Sorted Lists|n+m|1|1 4 7:2 3 9|Relink the smaller available head onto a result tail. Both remainders stay sorted.|compare heads;append smaller;finish remaining nodes|Check for exhaustion before reading either key.
stack|11|Stack Push and Pop|n|n|4 9 3 5|The most recent unmatched push leaves first. Push the whole input and observe the reversed output.|push each value;pop until empty|Never pop an empty stack.
balance|11|Balanced Brackets|n|n|{[()]}|A closer must match the most recent unclosed opener. Store pending openers in a stack.|push opener;compare closing bracket;pop match|Any leftover opener at end is a failure.
greater|11|Next Greater Element|n|n|2 1 4 3 6|Keep unresolved positions in decreasing value order. A larger arrival settles each smaller top once.|while top is smaller;  record current as next greater;push index|Equal values are not strictly greater.
mono|11|Monotonic Stack|n|n|3 1 4 2 5|Maintain an increasing stack. Its surviving top is the nearest strictly smaller item on the left.|pop larger or equal;record previous smaller;push current|Store indices when distances matter.
queue|12|Queue Operations|n|n|7 3 9 1|The oldest pending item leaves first. Track a head offset and a growing tail.|enqueue;dequeue from front|Repeatedly shifting a dynamic array can add linear work per removal.
circular|12|Circular Queue|n|k|4 2 6 8 3 5:3|A ring reuses freed slots by wrapping both indices modulo capacity. Dequeue when full before each arrival.|check size;dequeue if full;write tail and wrap|Head equals tail in both full and empty states. Store the size.
maxWindow|12|Sliding Window Maximum|n|k|1 3 -1 -3 5 3 6 7:3|Keep a deque of decreasing candidates. A newer, larger key outlives a smaller old one.|expire front;drop smaller tails;push current;read front|Store indices to tell exactly when a candidate expires.`

const more = `tree|13|Binary Tree Construction|n|n|6 4 9 1 5 7 12|Fill each level left to right. The children of index i have positions 2i+1 and 2i+2.|make root;attach child to parent|This dense layout assumes no missing interior nodes.
pre|13|Preorder Traversal|n|h|*|Record the root before exploring its left and right subtrees. This preserves the order of creation.|enter node;record root;visit left;visit right;return|A leaf still contributes its own value.
in|13|Inorder Traversal|n|h|*|Finish the left subtree before the root, then process the right subtree.|enter node;visit left;record root;visit right;return|Only a search tree guarantees sorted inorder values.
post|13|Postorder Traversal|n|h|*|Finish both children before recording the parent. This lets a parent depend on child results.|enter node;visit left;visit right;record root;return|A reversed preorder needs the opposite child order.
level|13|Level Order|n|width|*|Remove the oldest discovered node and queue its children. The frontier advances one level at a time.|enqueue root;visit front;enqueue children|A wide level can hold a linear number of nodes.
bstAdd|14|BST Insertion|h per key|h|*|Descend left for smaller keys and right for larger keys. Stop at the first empty child.|compare key;follow ordered branch;attach at empty slot|This version ignores duplicates. Sorted insertions can create a chain.
bstDel|14|BST Deletion|h after build|h|6 4 9 1 5 7 12:6|Remove a one-child node by promoting its child. For two children, substitute the smallest key from the right subtree.|compare key;descend;find successor if needed;remove and relink|Remove the successor from its old location too.
bstFind|14|BST Search|h after build|h|6 4 9 1 5 7 12:7|The ordering invariant excludes one subtree per comparison. A null link ends an unsuccessful search.|compare key;follow ordered branch;report match|Height h can reach n in an unbalanced search tree.
heapAdd|15|Heap Insertion|log n per key|1 extra|5 7 3 6 9 1|Append a leaf and move it upward while it beats its parent. Only one ancestor chain changes.|append leaf;compare parent;exchange upward|A min heap orders ancestors and descendants, not siblings.
heapDel|15|Heap Deletion|log n after build|1 extra|5 7 3 6 9 1|Replace the smallest root with the last leaf. Exchange with the smaller child until order returns.|build min heap;remove root;compare children;exchange downward|Always choose the smaller child or the other edge can remain invalid.
heapify|15|Heapify|n|1 extra|5 7 3 6 9 1|Sift internal nodes down from last to first. Most nodes are already leaves or near them.|select parent;compare children;exchange downward|Charging full height for every node hides the tighter linear bound.
trie|16|Trie Insertion|L|L|cat car dog|Each edge consumes a character. Words sharing a prefix share the same path. L counts all letters.|start at root;follow or add letter;mark end|An internal node can be a complete word too.
trieFind|16|Trie Search|m after build|1 extra|cat car dog:ca|Follow the query of length m. An existing path proves a prefix, while the terminal flag proves a full word.|build trie;follow query letters;check terminal|A prefix alone is not an exact match.
bfs|17|Breadth-First Search|V + E|V|graph|A FIFO frontier visits all vertices at distance d before any at d+1. Each edge costs one hop.|enqueue source;remove front;discover unseen neighbors|Mark on enqueue so two parents cannot queue the same vertex twice.
dfs|17|Depth-First Search|V + E|V|graph|Follow one branch before returning to try its siblings. A visited set bounds work on cyclic graphs.|enter vertex;follow unseen neighbor;backtrack|A single source may miss disconnected components.
dijkstra|17|Dijkstra’s Algorithm|V² + E|V|graph|With nonnegative weights, the smallest tentative distance among unsettled vertices is final.|set source distance to zero;settle nearest;relax outgoing edges|A negative edge can invalidate a settled distance.
bellman|17|Bellman–Ford|VE|V|graph|Relax every edge repeatedly. A shortest simple path uses at most V−1 edges. A further improvement signals a reachable negative cycle.|initialize distances;start pass;relax edge;check negative cycle|Ignore unreachable negative cycles in a single-source query.
floyd|17|Floyd–Warshall|V³|V²|graph|After processing k, each entry is the best route using intermediates from the first k vertices.|initialize distance matrix;allow intermediate k;relax through k;check diagonal|The intermediate loop must be outermost. A negative diagonal signals a negative cycle.
prim|17|Prim’s Algorithm|VE|V|graph|Grow a tree by choosing the lightest edge crossing from the visited side to an unseen vertex.|start at source;choose lightest crossing;extend tree|A disconnected graph has no spanning tree.
kruskal|17|Kruskal’s Algorithm|E log E + V|V + E|graph|Sort undirected edges by weight. A cheap edge is safe if it connects two different components.|sort edges;find both roots;join distinct components;skip cycle|If fewer than V−1 edges are accepted, the result is a forest.
topo|17|Topological Sort|V + E|V|dag|A vertex with zero incoming edges has no remaining prerequisites. Remove it and update successors.|count incoming edges;remove zero-degree vertex;decrement successors;check count|Unprocessed vertices indicate a directed cycle.
cycle|17|Graph Cycle Detection|V + E|V|graph|An edge to an ancestor in the active DFS path closes a cycle. In an undirected graph skip the parent edge.|enter vertex;inspect edge;detect back edge;leave vertex|An edge to a finished vertex alone does not prove a directed cycle.
bipartite|17|Bipartite Check|V + E|V|graph|Assign each new neighbor the opposite color. A same-color edge exposes an odd cycle.|start component;visit vertex;assign opposite color;check conflicts|Restart in every uncolored component.
dsu|17|Disjoint Set Union|(V + E) α(V)|V|graph|Represent each component by a root. Compress paths on lookup and attach smaller components to larger ones.|make singleton sets;find roots;union by size;skip existing connection|Compare representatives rather than immediate parents.
interval|18|Interval Scheduling|n log n|n|1 4 3 5 5 7 6 9|The earliest finishing job leaves at least as much room as any alternative first job.|sort by finish;accept compatible job;skip overlap|These intervals allow a new job at the previous finish. Weighted rewards need a different argument.
fibDP|19|Fibonacci Table|n|n|7|Compute each Fibonacci state once in increasing index order. Adjacent dependencies allow two rolling values.|seed F(0), F(1);F[i] = F[i−1] + F[i−2]|Use F(0)=0 and F(1)=1.
stairs|19|Climbing Stairs|n|n|6|Partition routes by whether the final move climbed one or two stairs. Their counts add without overlap.|ways[0] = ways[1] = 1;ways[i] = ways[i−1] + ways[i−2]|There is one way to take no steps at all.
rob|19|House Robber|n|n|2 7 9 3 1|The best prefix either skips the final house or takes it plus the prefix ending two houses earlier.|dp[0] = 0;dp[i] = max(skip, take)|Adding the current reward to the previous optimum may select neighbors.
knapsack|19|0/1 Knapsack|nW|nW|2 3 4:4 5 7:6|Index a state by items considered and remaining capacity W. Taking an item consumes its weight and advances to a new row.|zero items yield zero;copy previous row or take once|Read the previous row when taking to avoid reusing an item.
coin|19|Coin Change|nT|T|1 3 4:6|For a target T, minimize one plus the best cost for the amount left after choosing a final coin.|cost[0] = 0;try each affordable coin|Unreachable amounts must start at infinity, not zero.
paths|19|Unique Paths|hw|hw|3 5|Every move enters from above or from the left. Border cells have only one possible route.|seed top and left borders;ways = above + left|Count the start once, even on a one-cell grid.
subset|19|Subset Sum|nT|nT|2 3 7 8:10|A sum is reachable either without the newest item or by taking it from a smaller sum on the previous row.|empty set makes zero;exclude or include once|Use a boolean table. A false entry differs from an unknown one.
lcs|19|Longest Common Subsequence|mn|mn|abcde:ace|Equal trailing letters extend the diagonal. Otherwise skip one trailing letter and keep the better prefix pair.|empty prefix gives zero;match: diagonal + 1;else: max(up, left)|Subsequence letters can have gaps. Substrings cannot.
lis|19|Longest Increasing Subsequence|n²|n|10 9 2 5 3 7 18|Let each state end exactly at its index. Extend every earlier state whose last value is smaller.|start lengths at one;extend from a smaller value;take maximum|The longest chain may end before the last element.
edit|19|Edit Distance|mn|mn|kitten:sitting|Align prefixes. A match costs nothing, otherwise pay one to delete, insert or replace a character.|initialize empty prefixes;match: diagonal;else: 1 + min(left, up, diagonal)|Each empty-prefix boundary equals the opposite prefix length.
mcm|19|Matrix Chain Multiplication|n³|n²|10 20 30 5|For each interval try every final split. Add both optimal child costs and the scalar cost of joining their result shapes.|one matrix costs zero;increase chain length;minimize over splits|n matrices need n+1 dimensions. Parentheses change costs without changing order.
bits|20|Count Set Bits|popcount(x)|1|45|Subtracting one flips the rightmost one and every trailing zero. AND with the original clears that one bit.|while x ≠ 0;  x = x AND (x−1);  count += 1|Use nonnegative integers in this demo.
fenwick|21|Fenwick Tree|n log n build|n|1 3 2 5 4|A one-based index i stores a block of length i AND −i. Add a value to every enclosing block.|start at i;add value to block;advance by low bit|Index zero would never advance.
compress|22|Coordinate Compression|n log n|n|90 4 90 21 7|Map each distinct value to its sorted rank. This preserves ordering and makes sparse coordinates dense.|sort distinct keys;map keys to ranks|Distances are lost. Keep the original values when lengths matter.`
export const catalog = (rows + '\n' + more).split('\n').map((r) => {
  const [id, m, title, t, s, raw, concept, code, tip] = r.split('|')
  const module = Number(m)
  const input =
    raw === '*'
      ? module === 13 || module === 14
        ? '6 4 9 1 5 7 12'
        : module === 6
          ? '4 7 8 1 5:8'
          : '64 34 25 82 46 12 73 51 92 38'
      : raw
  return {
    id,
    module,
    title,
    time: 'O(' + t + ')',
    space: 'O(' + s + ')',
    input,
    concept,
    lines: code.split(';'),
    tip,
    level: ['sudoku', 'mcm', 'queens', 'floyd', 'word', 'fenwick', 'bellman'].includes(id)
      ? 'Hard'
      : (module < 7 && !['heap', 'quick', 'merge', 'radix', 'flag', 'kadane'].includes(id)) ||
          ['stack', 'queue', 'factorial', 'middle', 'reverse', 'bits'].includes(id)
        ? 'Easy'
        : 'Medium',
  }
})
export type Algorithm = (typeof catalog)[number]
export const find = (id: string) => catalog.find((x) => x.id === id)!
export const inUnit = (n: number) => catalog.filter((x) => x.module === n)
export const unit = (n: number) => modules[n - 1]
