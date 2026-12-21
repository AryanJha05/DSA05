# Learner experience findings

Reproduce against cb5320d using the [original screenshots](phase23). Rows describe the starting state. The [ledger](PHASE_23_PROGRESS.md) tracks fixes and tests by group.

|Priority and area|Steps and observed result|Cause and expected correction|
|---|---|---|
|High · Public → dashboard|Select Start Learning at 1440 or 390. It opens Learn DSA.|The shared Start has a hardcoded curriculum path. All primary entry actions should open the dashboard.|
|Medium · Shell|In a lab use Workspace or the brand. Both exit the learning area. Collapse and reload to lose the preference.|Three links to the landing page, transient component state and no route focus handoff. Use dashboard as root and a secondary website action.|
|Medium · Study|Visit dashboard with fresh guest data. Empty charts compete with the first task. A visualization overwrites the lesson history.|A single recent list and no onboarding branch. Distinguish activities, preserve old history, compute meaningful profile metrics.|
|High · Diagram / graph|Step through Dijkstra. Diagonals cross, labels sit on strokes, small nodes lack room for state. Phone uses the same compressed ring.|One circular SVG, unscaled coordinate offsets and no independent viewport. Provide stable layouts, screen-relative controls and trace context.|
|High · Diagram / tree|Advance BST deletion to the fourth frame. Node 1 appears on the right of 4.|Generic depth-row placement loses left/right semantics. Use hierarchy and child slots with stable keys, inspect links on reverse.|
|High · Problems|Select Recent on a fresh guest. The 1,671 matching records disappear.|Mapping the viewed IDs replaces the result set. Rank matches without dropping unvisited items.|
|High · Problem filters|Use a secondary tag, combine platforms, return via Library or look for overdue work.|Only first tag is indexed, scalar query parsing, detail link drops state, Revision uses every scheduled key. Match facets, preserve navigation and distinguish due dates.|
|Medium · Library content|Compare Codeforces with other sources. Platform coverage ranges from 19 to 1,100.|Prior selection concentrated on one contest source. Expand verified reference metadata while preserving attribution.|
|High risk · startup|Maintainer observed a transient normal-browser failure after release. Exact device failure unconfirmed.|Initial module failures lack an actionable recovery path. Simulate missing chunks and interrupted loading. Never erase progress.|

## Resolution and evidence

|Area|Disposition|How to verify|
|---|---|---|
|Start, shell, dashboard|Fixed in 2591423|The two workflow journeys check every Start href, path persistence, real DOM identity and back/forward. Dashboard tests check calculations and profile boundaries.|
|Graph and tree|Fixed in b0d31b7 within existing input models|Spatial tests cover topology, controls, edge editing and identity during rewind. Compare [Dijkstra](phase23/dijkstra.mp4) and [BST deletion](phase23/bstDel.mp4) against the baseline shots. Dense or manually colliding geometry remains possible.|
|Problem sources|Expanded in 039d5c8|Inventory tests compare all old identifiers and URLs. Review [source limits](PHASE_23_PROBLEM_DATA_REPORT.md) before expanding.|
|Recent, facets and return path|Fixed in d3370f5|Use Recent with a new profile. Check 4,640 results. Select LeetCode then AtCoder for 1,150. Remove AtCoder, search Two Sum, open Random and return to the same URL. See facets tests.|
|Hanoi display|Fixed in 125a248|Generic SVG height had reduced the entire board to icon size. Check rendered board size at 320 and desktop, followed by the real [transfer recording](phase23/hanoi.mp4).|
|Initial or deferred module failure|Mitigated in 7609137|Block the entry script then restore it, or remove a route chunk in a loaded session. The recovery suite checks bounded reload and learner state. The historical normal-Chrome incident cannot be attributed to a specific cause without the original logs.|
|Hanoi inspector regression · high|Fixed in fbf80e2 after clean browser run on 7609137|Scrub to the midpoint. The dedicated Java view replaced the common pseudocode, copy and variable inspector. Restored it as an expandable view. Both the shared line and Java transfer are covered. See the [QA report](PHASE_23_QA_REPORT.md).|
