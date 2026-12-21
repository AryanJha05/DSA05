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
