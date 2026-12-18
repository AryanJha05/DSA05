# DSA05 architecture

Vite emits static assets. The browser router owns deep links, the shell owns navigation and local search, and feature routes load on demand. React renders semantic controls, CSS tokens and SVG. Keep state local to a workspace except for learner records in a versioned Zustand store. Validate records with Zod before replacing state. The current profile vault uses the existing yuktie.profiles.v2 storage key; legacy same-origin records are read only if that key is absent. These internal keys remain stable across rebranding to preserve learner data. JSON export/import transfers progress between domains.

## Execution

An algorithm accepts a validated small example and returns snapshots. Each frame owns its values, highlighted indices, line, explanation, auxiliary structures and counters. A bounded history is computed once per input. The playback cursor alone changes on a clock tick. Comparison mode advances two independent histories, clamping the shorter at its result. The editor uses a separately loaded Monaco bundle with a local worker. User programs belong in a disposable worker under a sandboxed origin. No client grading service is involved.

## Quality

Content IDs connect prerequisites, practice, notes and search. Check graph cycles and referential integrity before packaging. Test algorithm outputs independently from rendering. Drive the production preview in Chromium for navigation, persistence, accessibility and responsive checks.
