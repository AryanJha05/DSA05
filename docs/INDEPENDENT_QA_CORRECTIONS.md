# Independent QA corrections

Baseline main f81b1506458ec7ad0cf6076804b72b1f2bf9a62e. Four reported findings addressed on a review branch. No inventory rows, stable identifiers, official URLs, design tokens, route identities or hosting settings changed. PR #8 is a separate content update; reconcile overlapping data/coaching changes before merging either branch over the other.

- DSA-QA-001: reviewed all 24 Array / String entries, preserved the provider heading, used explicit educational tags, and stopped deriving topic membership from related labs. Generic tree BFS/DFS does not imply the Graphs module.
- DSA-QA-002: LeetCode 88 uses the Two Pointers learning concept. Existing coaching text is retained, including specific hints for entries without an appropriate lab. Reviewed the existing 150 associations and removed particularly misleading links or selected a closer concept. The UI labels remaining labs as related concepts, not exact problem simulators.
- DSA-QA-003: local civil-date ordinals for activity/revision, no backup schema changes or data rewrite. See architecture. Explicit tests cover UTC, Kolkata and UTC-08:00 midnight and legacy backups.
- DSA-QA-004: homepage total includes 87 core labs and five extra exercises.

## Verification scope

Targeted regression tests are added for the four findings and six requested independent algorithm outputs. Existing Hanoi tests cover all 48 disk-count/rod pairs and legal optimal transfers. Full CI, preview and manual browser checks are release gates, not presumed passes. This editing environment cannot resolve the production or GitHub host using its local browser/network. Therefore no fresh browser screenshots, Lighthouse, geometry, physical-device or accessibility results are claimed here. The existing production site remains unchanged until a reviewed release.

