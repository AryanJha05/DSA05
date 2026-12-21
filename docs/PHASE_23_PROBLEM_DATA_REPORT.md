# Practice data · 21 December 2026

|Site|Retained|Added|Total|Evidence|
|---|---:|---:|---:|---|
|AtCoder|26|974|1,000|Joined tasks with contest membership in the [AtCoder Problems API](https://github.com/kenkoooo/AtCoderProblems/blob/master/doc/api.md) to avoid training-contest aliases.|
|Codeforces|1,100|1,900|3,000|[Problemset API](https://codeforces.com/api/problemset.problems) matched on contest and index.|
|CSES|336|53|389|[Task index](https://cses.fi/problemset/) section and ID, excluding six interactive entries and five other title collisions.|
|HackerRank|19|20|39|Hand-selected warm-ups and implementation challenges.|
|CodeChef|21|10|31|Individual introductory, arithmetic, sorting and recurrence links.|
|GeeksforGeeks|19|12|31|Individual array, tree, stack and graph drills.|
|LeetCode|150|0|150|Maintained original study-plan mappings and hints. [Terms](https://leetcode.com/terms/) restrict automated collection.|
|**Unique**|**1,671**|**2,969**|**4,640**|Static metadata only.|

A listing check establishes identity and title, not lifetime availability or account access. Manual additions in scripts/practice-curation.json carry their source URLs. Only reviewed page headings and links were used. No statements, submissions, editorials, test data, illustrations or solutions are redistributed. Providers retain their rights. The live app makes no inventory API calls. A general-purpose bulk feed with clear reuse terms was not established for the four smaller interview practice sites. The 10,000 target remains open.

## Rebuild and update

Place public index snapshots in a working directory outside Git. For this run the directory was ../support/p23. Use the source links above for cses.html and cf.json. Use [problems.json](https://kenkoooo.com/atcoder/resources/problems.json) as atcoder.json and [contest-problem.json](https://kenkoooo.com/atcoder/resources/contest-problem.json) as pairs.json. Follow the provider's rate and caching rules. Use the real acquisition date on later updates.

```sh
python3 scripts/import_practice.py ../support/p23 --date 2026-12-21
npm run validate
npm test
npm run links
```

The importer retains existing rows and dates. It rejects invalid IDs, sites and bands and skips duplicate URLs, provider IDs and normalized titles. Verify diffs and review conflicts before any rename. A second import on the same inputs added zero records and matched all three output checksums. The original two JSON sets remain byte-for-byte intact. New rows are in supplement, beginner and rated. Updates append rather than reassigning a learner key. Recheck future growth against the 5,000 entries per learner-list validation bound before increasing inventory.

Added Codeforces tasks use the existing study thresholds through ratings 1100, 1600 and 2300. Selection uses solved counts only for ordering. Interactive and special entries are excluded. Beginner Contest A/B, C/D and E/F are approximate learning bands. CSES and curated additions have editorial bands. These are preparation suggestions. Contest position alone never establishes a technique. Exercises without an identified technique stay in competitive programming. No current record is assigned a verified free or premium flag. Unavailable ratings are excluded from numeric ranges.

All added problem details are excluded from indexing. The original 150 curated problem guides remain indexable. The public count is injected at build time. Individual titles are read from an ID map. New titles are not added to the canonical sitemap.

## Using the filters

Repeated query keys combine choices within a facet. Different facets intersect. Search ignores case and extra spaces and matches title, ID, topic and source tags. Algorithm includes the preparation mapping. Rating bounds are inclusive. Recently viewed first retains unvisited matches. Attempted includes solved work, Attempted, unsolved excludes it. Revision due uses the stored due day, All scheduled includes future dates. Changes start at page one. Detail links, breadcrumbs and the workspace sidebar preserve the library search. Clear filters resets sorting and paging. No access tier is offered without verified data.
