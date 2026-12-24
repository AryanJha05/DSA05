# DSA05 AI Tutor — QA checkpoint

Status: draft feature PR #11. Production remains the previously released skeleton-enabled main. This report distinguishes mocked CI, local real Redis validation, deployed disabled-endpoint HTTP and actual inference.

## First isolated verification

[Run 51472215720](https://github.com/AryanJha05/DSA05/actions/runs/51472215720) on candidate `4a8cb5472de9eeac9ad9f271b80102b070fd7e8d` after formatting: TypeScript, lint, 362 unit tests (including 14 new AI tests), production build (5239 routes, 333 canonical URLs), browser-bundle secret and static history scan passed. 4/5 targeted Playwright passed. Accessibility failure: generic global input styling exposed the hidden file input without a label. Actual screenshots also identified empty-state autoscroll and theme capture timing. The [first evidence archive](https://github.com/AryanJha05/DSA05/actions/runs/51472215720/artifacts/17721318703) contains screenshots and recordings, including failed test; SHA-256 bc0c13f22d653c86be33e470270689c9033bb9046f0eb08cb006b65f6340edf4.

## Runtime finding

Initial preview deployment returned 500 on GET /api/ai/chat. Runtime logs identified ERR_MODULE_NOT_FOUND on extensionless server import in Node ESM. Fixed explicit .js imports in cb35ac3. Corrected preview returned HTTP 200 with {"configured":false}. No genuine Groq response was requested or claimed. The next correction d9e7935 adds labelled hidden file input, theme-native controls, welcome feed scroll reset, visualViewport sizing, profile deletion cleanup and screenshot settling.

## Corrected candidate results

[Run 51473001196](https://github.com/AryanJha05/DSA05/actions/runs/51473001196) built d9e793502556931db953966eda39e4e91c4f055b with the exact emitted formatting corrections. All 362 unit/component tests, typecheck, lint, 5/5 targeted browser scenarios and build passed. Actual isolated Redis Lua test verified shared requests/token budgets, per-client cap, concurrency lease release/expiry. This is a real local Redis engine, not a provisioned Upstash account. Browser tests verified 11 widths, landscape, light/dark, reduced motion, main rectangle parity, axe, local history, explicit code sharing, mocked response Markdown, rate limit and cancellation. [Evidence archive](https://github.com/AryanJha05/DSA05/actions/runs/51473001196/artifacts/17721448516): five PNG, six WebM and four Lighthouse JSON reports, SHA-256 3c638843e2f607545a57e9388767b4b90fe71549ad5d5869d4b38d02ed6e911b. Inspected corrected mobile and desktop screenshots. No real model inference in these tests.

| Paired homepage metric (one lab run per configuration) | Released baseline | Corrected candidate |
| --- | ---: | ---: |
| Mobile Lighthouse performance | 96 | 96 |
| Desktop performance | 100 | 100 |
| Accessibility / best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| Mobile LCP | 2305 ms | 2308 ms |
| Desktop LCP | 501 ms | 542 ms |
| Mobile TBT | 72.5 ms | 80.5 ms |
| Homepage CLS | 0 | 0 |
| Initial JS gzip | 156012 B | 156569 B |
| Initial CSS gzip | 18375 B | 18654 B |
| Lazy Tutor JS gzip | — | 8776 B |
| Lazy Tutor CSS gzip | — | 2212 B |

The entry adds 557 compressed JS bytes and 279 compressed CSS bytes; single-run performance figures are observations, not field guarantees. Build preserved 5239 routes, 333 canonical URLs, and the existing inventory tests passed. Server prompt and credential-variable names absent from browser JS/CSS; no AI history in dashboard prerender.

Corrected exact preview at d9e7935: dpl_Cwcp1sY9WqXdHw7hfAzjKUKKZx61 READY; authenticated GET /api/ai/chat HTTP 200 {"configured":false}; dashboard static placeholder, public educational heading, 333 sitemap URLs, robots.txt and Google verification returned 200. Protected interactive browser access not established. No credentials or protection changed.

## Outstanding verification

Final exact-head full regression, actual authorized Groq credentials/model benchmark/stream/cancellation, actual free-tier Redis account and live quota test, protected preview interactive browser testing and independent acceptance. Real mobile software keyboard behavior, exact launcher overlap across all page/control combinations and long-session/multi-tab behavior require further independent review. No image capability claimed. The QA-only branch is not a merge candidate.

## Full-regression release correction

Quality run [51473886905](https://github.com/AryanJha05/DSA05/actions/runs/51473886905) completed 124/126 browser tests; both failures were WCAG label-content-name mismatch on the launcher (visible label AI Tutor, accessible name Ask DSA05 AI). Corrected visible label to match accessible name without weakening either accessibility test. Re-run exact-head Quality. No Groq or Redis environment variables are configured in the Vercel project; live inference remains fail-closed until actual provider and quota account verification.


## Simple chat hotfix (supersedes previous optional-context UI)

Based on production merge 3e4961268cae626f7cef1d3e16e2769f80383027. Root cause of configured:false: AI_ENABLED=false, missing GROQ_MODEL and redundant quota verification flags. This change removes mode/context/attachment/history controls, uses one session chat with bounded follow-ups, retains safe Markdown, cancellation and persistent quota enforcement, and defines conservative defaults. No previously stored AI or learner data is transmitted or deleted by the hotfix. Existing history is not exposed in the new UI. Focused typecheck, lint and 14/14 AI unit tests passed on the isolated Hobby sandbox before commit. Exact-head CI and genuine deployed-provider verification are required before enabling production.

Authenticated preview deployment dpl_ABUwh27drcsW5VYCecoxynncdkhv at 70c951a71bb35fa4dc105ad3553a422c0c311e6a returned configured:true. Two genuine streamed Groq responses through the deployed quota-protected API: binary search time O(log n) (18 deltas, first text 790 ms, total 1006 ms); iterative auxiliary space O(1) (16 deltas, first text 593 ms, total 805 ms). This also exercises hosted Redis reservation. Local browser run: 2/4 passed; corrected the size assertion to check layout CSS rather than an animated transform and made Stop immediately clear pending state while ignoring stale stream callbacks. Recheck exact candidate before release.

Exact earlier candidate aa61eaa passed targeted CI 51550977648, including duplicate prevention during Stop. Independent screenshot review then identified a visual defect: the feed was accidentally included in the close-animation selector and its original styling removed. Restored message feed/bubble/Markdown/composer CSS, added explicit opacity, pointer-event, composer-bottom geometry and actual clipboard assertions. This visual fix is confined to the AI stylesheet and tests. The prior live-preview end-to-end session at fb2c484 generated genuine Java code, correct O(1) follow-up, observed a cancelled POST, and new chat/mobile/theme checks passed. Verify final exact-head UI and production before declaring completion.
