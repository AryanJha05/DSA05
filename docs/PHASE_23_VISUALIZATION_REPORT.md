# Spatial labs

The earlier renderer mixed level rows, circular positions and one canvas. Diagram now delegates the spatial stage to Network. Select **Layers**, **Circle** or **Branches**. **Directed** adds topological ranks for DAGs and bounded traversals for cyclic remainders. Edges use trimmed endpoints and quadratic routes scored against nodes and previous weight labels. Dense or adversarial manual placements can still cross. Use Fit, zoom, drag, pinch or focus a vertex and press arrows. Focus the canvas for arrow panning and Home to fit. Reset node positions restores the chosen layout. Positions survive playback and rewind within a trace. Replacing the graph or layout starts fresh.

Edit input supports a pair of vertex buttons to connect or disconnect and an equivalent endpoint and weight editor. Nodes are numbered continuously, so deletion removes the last node and its incident edges. The engine rejects invalid pairs, oversize inputs, unsupported direction and negative Dijkstra weights. Source and endpoint controls appear only on algorithms that use them.

- BFS records the live queue and parent chain. DFS uses real calls and the active path. Topological sorting records indegree changes and a count check. Coloring exposes partitions.
- Dijkstra scans for the next minimum and shows settled vertices, prior costs, parents and the final path. Bellman–Ford records passes and a reachable improvement witness. Floyd–Warshall emits a dependency read before updating a cell.
- Prim scans crossing edges. Kruskal and disjoint sets retain real selections and rejection states. Totals are sums of selected edges.
- Level input is dense. Trees preserve child sides and separate sibling subtrees. BST deletion copies the successor key into the same node then unlinks the successor. Instance keys distinguish the temporary equal values. Heaps pair each occurrence with its array cell. The trie retains ordered children. No new tree algorithm is claimed.

The playback cursor remains the sole source of truth. Spatial motion uses SVG units for matching nodes and interpolates shared edge paths, with transient exit labels removed on cleanup. Adjacent steps can animate, seeks jump directly. Reduced motion skips the timeline. The operation inspector uses Java teaching fragments alongside pseudocode, separate from the full reference programs and the JS/TS sandbox.

See tests/spatial.test.ts, spatial.spec.ts, structures.spec.ts and access.spec.ts. The [QA report](PHASE_23_QA_REPORT.md) tracks presentation checks.

## Browser captures

[Graph playback](phase23/dijkstra.mp4) and [tree playback](phase23/bstDel.mp4) are cropped recordings of the Chromium workspace. At 375 px, Chromium, Firefox and WebKit also completed a step and rewind in both scenes. The [Hanoi report](PHASE_23_HANOI_VISUALIZATION.md) includes the separate disk-transfer recording.
