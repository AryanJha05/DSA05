# Problem metadata and verification

Collected on 18 December 2026. No statements or editorials are mirrored. Count unique official entries by platform and ID, with an additional normalized title check during selection. Different names can describe the same technique. Links open externally, and solved state is local.

| Source | Evidence | Selection |
| --- | --- | --- |
| [LeetCode](https://leetcode.com/studyplan/top-interview-150/) | Study plan headings, official problem links and difficulty | Top Interview 150, without tracking parameters |
| [HackerRank](https://www.hackerrank.com/domains/data-structures) | Individual challenge pages, canonical URL and difficulty | Data structures and foundational tasks |
| [CodeChef](https://www.codechef.com/practice) | Individual canonical problem URLs and page titles | Introductory arithmetic, arrays, sorting and input |
| [GeeksforGeeks](https://www.geeksforgeeks.org/explore) | Individual canonical problem URLs and page titles | Topic drills |
| [CSES](https://cses.fi/problemset/) | Official task index links, IDs and section headings | Up to 24 per selected noninteractive section |
| [AtCoder](https://atcoder.jp/contests/dp/tasks) | Official educational contest table | All 26 tasks |
| [Codeforces](https://codeforces.com/api/problemset.problems) | Official API task and solve-statistic records matched by contest and index. URLs use the platform problemset route. | High solve counts within 800–1100, 1200–1600 and 1700–2300 with per-tag caps. No special or interactive tasks. |

LeetCode and HackerRank levels are from the sites. Other levels are study recommendations. Codeforces carries its numerical rating separately. Modules are learning suggestions and can cover several approaches. Problem-specific hints are identified in the interface. General coaching does not assert a particular solution works. Full official requirements remain at the linked source.

Run `npm run links` to check up to three representative URLs per source. Set LIMIT to increase the total for a longer sequential check. The script waits between requests and backs off blocked hosts. HTTP status cannot confirm metadata. Index verification cannot guarantee ongoing URL availability. Follow up manually before removing redirects or suspected missing pages.

## Phase 23 additions

See the [inventory and importer](PHASE_23_PROBLEM_DATA_REPORT.md) for added records, editorial difficulty rules and provenance. The sampling script leaves LeetCode for manual review. All entries remain subject to structural validation.

## Maintainer-supplied tree and graph practice (21 December 2026)

A manually supplied problem-link sheet dated 15 October 2026 contained 79 rows, including one repeated URL and ten unique records already in the catalog. Added 68 missing entries (45 LeetCode and 23 GeeksforGeeks) to modules 13 (Trees), 14 (Binary Search Trees) and 17 (Graphs), retaining the original IDs of all existing entries. The sheet's Vertical Traversal link pointed to Vertical Width; the new record instead links to the official [Vertical Tree Traversal](https://www.geeksforgeeks.org/problems/print-a-binary-tree-in-vertical-order/1) exercise. Intake dates identify manual curation, not a successful HTTP check of every external URL. No access status is inferred. LeetCode uses numbered IDs and existing coaching format; GeeksforGeeks uses study difficulty bands. Only titles, links, categorization and original study hints are included; no email, PDF, statements or proprietary solutions are redistributed.
