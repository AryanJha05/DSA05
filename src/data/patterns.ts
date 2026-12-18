const text = `Two pointers|pair|A sorted pair must meet a target.|The values have no useful order and reordering would lose identity.|while l < r: test(l,r) then discard one end|For [1,4,6] and 5, drop 6 after 1+6 overshoots. Now 1+4 works.
Sliding window|window|A score depends on a contiguous block of fixed length.|The requested elements need not be adjacent.|add right, remove right−k, measure when full|For [3,1,5] with k=2 the sum moves from 4 to 4−3+5=6.
Fast and slow pointers|middle|Repeatedly following one successor produces a chain.|Each node has many outgoing choices.|while fast and fast.next: slow=next(slow), fast=next(next(fast))|In A→B→C, fast reaches C just as slow reaches B.
Prefix sum|prefix|A fixed array gets repeated range queries.|Frequent point changes would invalidate later prefixes.|P[i+1]=P[i]+a[i], range(l,r)=P[r]−P[l]|[2,3,9] gives boundaries [0,2,5,14]. The last two sum to 14−2.
Hashing|twoSum|A complement or frequency needs repeated exact lookup.|The query asks for the nearest larger key.|if need in seen: return seen[need], i. Otherwise store x|For target 7, remember 2 at index 0. On 5 the complement 2 is present.
Binary search|binary|A predicate changes from false to true once.|The answer can alternate between true and false.|while lo < hi: if feasible(mid) then hi=mid else lo=mid+1|In [F,F,T,T], mid 1 fails. Search [2,3]. Mid 2 works, so 2 is first.
Monotonic stack|greater|Find the first later key that beats each value.|You need all later larger keys.|while smaller(top,x): answer[pop()]=x. Push i|On [2,1,3], a single 3 resolves first 1 then 2.
Monotonic queue|maxWindow|The maximum must survive a moving expiry boundary.|You need the median of the active keys.|expire front, pop dominated backs, append i, read front|In [4,2,3] with k=2, 4 expires and 3 replaces 2 as candidate.
Backtracking|queens|A partial choice can be shown impossible early.|An unconstrained large search has no useful pruning.|for legal choice: apply, explore, undo|A queen at (0,0) excludes column 0 and diagonal (1,1). Try (1,2) next.
Divide and conquer|merge|Independent halves have a cheap combination rule.|Subproblems overlap heavily without caching.|solve(left), solve(right), combine|[4,1] splits to two singletons. Emit 1 then 4 when merging.
BFS|bfs|All edges cost one and you want the fewest hops.|Edge costs vary.|mark(source), enqueue(source), then expand FIFO|With A→B, A→C, B→C, the first discovery of C is one hop from A.
DFS|dfs|Reachability or subtree exit order matters.|You need a shortest path in an arbitrary unweighted graph.|mark u, recurse into unseen neighbors, finish u|A→B→C finishes C before B and A.
Topological sorting|topo|Every item must follow its prerequisites.|A dependency cycle makes a full order impossible.|queue zero indegrees, pop, decrement successors|For A→C and B→C, C waits until both A and B are removed.
Union-find|dsu|Connections accumulate and queries ask whether endpoints share a component.|Edges must be deleted online.|if find(u) differs from find(v): union by size|After joining 0–1 and 1–2, finding 0 and 2 gives the same root.
Greedy|interval|An exchange argument protects a local choice.|Jobs have arbitrary weights and a short job may destroy a valuable option.|sort by finish, accept when start ≥ lastFinish|[1,3] and [3,5] fit together. Taking [1,5] first would allow only one.
Dynamic programming|rob|Different histories lead to the same smaller decision.|The state needs nearly the full history and cannot be compressed.|best[i]=max(best[i−1], value[i]+best[i−2])|[4,5,4] yields prefix optima 4,5,8. The outer pair beats the middle.
Interval merging|interval|Overlapping spans must be replaced with their union.|The goal is selecting the most disjoint intervals.|sort by start, extend end on overlap, else emit|[1,4] and [2,6] coalesce into [1,6]. Contrast this with interval scheduling in the lab.
Top K elements|heapAdd|Only k large values from a stream must survive.|You need the entire sorted sequence anyway.|push into min heap, pop minimum if size exceeds k|Keep two of [4,1,7]. Inserting 7 evicts 1 and leaves 4 and 7.
Trie|trieFind|Many words share searchable prefixes.|Only exact membership is needed and memory is tight.|follow each character edge, then check terminal|Inserting cat and car shares c→a. Query ca reaches an internal node only.
Bit manipulation|bits|Membership fits in a small fixed set of flags.|Indices exceed the word width without a larger representation.|test with mask AND (1 shifted left by i)|The bit mask 1010 has flags 1 and 3. Clearing the lowest set bit leaves 1000.`
export const patterns = text.split('\n').map((r) => {
  const [title, id, when, avoid, template, example] = r.split('|')
  return { title, id, when, avoid, template, example }
})
