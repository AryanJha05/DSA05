# DSA05 architecture

## Rendering and route boundaries

Vite builds a React and TypeScript static site. The build uses React’s server renderer in Node, so reading a lesson does not require a server render. The optional [Aryan chat](ARYAN_AI.md) runs separately as a Vercel function at `/api/ai/chat`. Its credentials stay on the server. `scripts/prerender.tsx` iterates route IDs, resolves metadata, renders public content with a neutral Zustand snapshot and emits nested index files, a standalone 404, sitemap and robots file. Only canonical indexable URLs enter the sitemap. The inspector verifies metadata, internal links, assets, privacy exclusions and the runner script hash. All canonical URLs use https://dsa05.vercel.app.

`src/main.tsx` loads the initial feature and hydrates matching HTML. Query variants and private pages mount directly. A disabled fieldset protects interactive controls during startup while normal reading links remain available. React Router owns navigation. Shell tracks title, metadata, theme, common search, bounded history positions and error boundaries.

| Entry | Content and loading |
| --- | --- |
| / and /home | Public layout with navigation, footer and insertion sort preview. /home points to the root canonical. Vite derives the practice count from the real data at build time. |
| /about and /privacy | Public information pages |
| /learn, /roadmap, /patterns and /interview | Study routes with shared module and path IDs |
| /visualizers | Searchable discovery across the catalog. No lab engine needed to list algorithms. |
| /learn/:id, /lab/:id and /lab | Shared workspace with concept or visualization selected by route. /lab retains its Bubble Sort default. |
| /problems and /problems/:id | Searchable external records and coaching. The list renders 20 items per page. |
| /playground and /playground/:id | Lazy Monaco and local language workers. Noindex. |
| /dashboard, /revision, /bookmarks, /settings and /profiles | Noindex with no learner HTML at build time |
| Unknown path | Static HTTP 404 and navigation recovery |

Readable lesson, lab and starter aliases resolve to stable IDs. Query parameters express study views and filters. The host serves real files and 404s without a global SPA rewrite. The public bundle defers the large problem dataset, lesson examples, GSAP, editor and VM until their features are requested.

## Learner data

The Zustand store validates JSON using Zod in jitless mode. One `yuktie.profiles.v2` archive holds Guest and up to 15 named learners. Stable keys preserve compatibility. If absent, read `yuktie.v1` then `dsaverse.v1`, preserving the source. A single storage write updates the archive. Compare the saved string with the last observed value before writing to catch stale tabs. This check cannot serialize exactly simultaneous writers. Invalid saved archives block normal replacement. Export a recovery copy first.

Profile switches remount workspace state to isolate notes, schedules, history, drafts and preferences. One learner can export version 1. The complete archive uses version 2. Imports validate before confirmation. Limits are 3,000,000 characters per profile and 4,200,000 per archive, subject to a browser’s lower quota. No silent eviction, backend, login, external grading service, tracking or cross-device sync. Moving between origins requires a backup. See [instructions](../README.md#keep-your-progress).

Activity and revision scheduling use the learner's current local calendar date. Activity labels remain YYYY-MM-DD; revision due dates remain integer day ordinals (the UTC encoding of that calendar label). Existing version 1/2 backups are accepted unchanged. Previous UTC-based due numbers retain their encoded date; they now become due at local midnight, so the instant of expiry can move by the local UTC offset. The original scheduling time zone is not recorded and cannot be reconstructed. A time-zone change intentionally follows the new local date. Dashboard and review views refresh on focus, visibility changes and a bounded periodic check.

## Playback and execution

Validated input produces a bounded sequence of immutable algorithm snapshots. Each records values, marked indices, pseudocode line, explanatory text and auxiliary state. The playback cursor determines the active frame. Comparison clamps the shorter history. GSAP interpolates changes in rendered positions and reverts timelines on interruption. Reduced motion and scrubbing display immediate frames. The homepage runs a small separate insertion-sort example without importing the lab.

The [playground](EXECUTION.md) uses a sandboxed iframe, disposable worker and QuickJS. Edited code never runs in the app context. The code panel displays real trace events only after bounded schema validation. Selecting unsupported runtime languages leaves editing and downloads available. The executable runner has its own CSP. No key or remote compiler is required.

## Phase 21 lab implementation

The [trace contract](PHASE_21_ARCHITECTURE.md) explains event snapshots, GSAP cleanup, prediction statistics and shared-input comparisons. Additional exercises are allowlisted view states under existing lab IDs. They keep their parent canonical, use the same bounded playback controller and leave the original curriculum denominator unchanged. The visualizer index imports descriptive data separately from the simulation engine.

## Contributor data flow

```mermaid
flowchart TD
  Browser --> Entry["main.tsx and Shell.tsx"]
  Entry --> Public["Public pages"]
  Entry --> Lab["Lab workspace"]
  Lab --> Run["Validated built-in algorithm"]
  Run --> Frame["Cloned frame plus operation"]
  Frame --> Cursor["One playback cursor"]
  Cursor --> UI["Diagram, teaching line and state inspector"]
  Lab --> Profiles["Zustand and Zod profile store"]
  Profiles --> Storage["Origin-local storage"]
  Entry --> Editor["Lazy Monaco editor"]
  Editor --> Bridge["Sandboxed iframe"]
  Bridge --> Worker["Disposable QuickJS worker"]
```

The active profile supplies the theme to the shell. CSS variables in src/theme.css define the shared palette. Public and studio styles are scoped. A profile change remounts workspace state. Route metadata is independent of personal state. The static build runs code generation, prerendering, distribution notices and output inspection. See [development](DEVELOPMENT.md), [teaching content](CONTENT_GUIDELINES.md) and [verification](TESTING.md).
