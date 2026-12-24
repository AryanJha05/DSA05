# DSA05 AI Tutor — QA checkpoint

Status: draft feature PR #11. Production remains the previously released skeleton-enabled main. This report distinguishes mocked CI, local real Redis validation, deployed disabled-endpoint HTTP and actual inference.

## First isolated verification

[Run 51472215720](https://github.com/AryanJha05/DSA05/actions/runs/51472215720) on candidate `4a8cb5472de9eeac9ad9f271b80102b070fd7e8d` after formatting: TypeScript, lint, 362 unit tests (including 14 new AI tests), production build (5239 routes, 333 canonical URLs), browser-bundle secret and static history scan passed. 4/5 targeted Playwright passed. Accessibility failure: generic global input styling exposed the hidden file input without a label. Actual screenshots also identified empty-state autoscroll and theme capture timing. The [first evidence archive](https://github.com/AryanJha05/DSA05/actions/runs/51472215720/artifacts/17721318703) contains screenshots and recordings, including failed test; SHA-256 bc0c13f22d653c86be33e470270689c9033bb9046f0eb08cb006b65f6340edf4.

## Runtime finding

Initial preview deployment returned 500 on GET /api/ai/chat. Runtime logs identified ERR_MODULE_NOT_FOUND on extensionless server import in Node ESM. Fixed explicit .js imports in cb35ac3. Corrected preview returned HTTP 200 with {"configured":false}. No genuine Groq response was requested or claimed. The next correction d9e7935 adds labelled hidden file input, theme-native controls, welcome feed scroll reset, visualViewport sizing, profile deletion cleanup and screenshot settling.

## Outstanding verification

Final exact-head full regression, final targeted browser and paired performance results, actual authorized Groq credentials/model benchmark/stream/cancellation, actual free-tier Redis account and live quota test, protected preview interactive browser testing and independent acceptance. Real mobile software keyboard behavior, exact launcher overlap across all page/control combinations and long-session/multi-tab behavior require further independent review. No image capability claimed. The QA-only branch is not a merge candidate.