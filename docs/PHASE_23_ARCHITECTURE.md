# Phase 23 integration notes

## Routing and data

The static builder still emits route-specific HTML and a real 404. Shell keeps workspace navigation mounted. A public Start Learning link opens the private dashboard. A current route entry loads before hydration when populated server markup exists. Query variants render client-side. Link history, scroll, sidebar and focus are handled in the existing router.

Dashboard computes learner summaries from the active local profile. History distinguishes labs from lessons and falls back safely for older exports. PracticeStats can resolve difficulty and platform in a separate chunk. Problem metadata stays out of the homepage. The library reads repeated URL keys, normalizes terms, intersects facets and slices after ordering. A selection within a single facet is a union. The detail link keeps those keys so Library restores the exact list. See [data provenance and filter definitions](PHASE_23_PROBLEM_DATA_REPORT.md).

## Rendering and playback

Lab owns navigation through immutable algorithm frames. [Network](../src/features/Network.tsx) separates the view transform and node positions from the trace. [Hanoi](PHASE_23_HANOI_VISUALIZATION.md) distinguishes a pending flight from a committed frame. A step through a call or return can leave the towers unchanged. Cancellation and motion preferences never rewrite the algorithm.

## Deployment recovery

The browser can hold old HTML after a deployment. A hashed entry cannot recover from its own absence. A small, independent, deferred [listener](../public/startup.js) loads before the module. Missing module scripts, initial preload errors and startup rejections converge on one alert. The same page can be reloaded once per explicit click. The action follows online/offline events. No automatic retries, storage clearing, remote script, service worker or new backend.

After startup, the workspace error boundary handles a rejected page chunk. Optional prefetch failure does not interrupt navigation. If command search cannot load the catalog, local destinations remain usable. If both the listener and entry are unreachable the browser's normal Reload remains the fallback. An already-open pre-upgrade tab cannot receive a new handler until navigation or reload. A blocked storage API can restrict persistence.

Run `npm run e2e -- tests/recovery.spec.ts tests/workflow.spec.ts` on the build. Run `node scripts/measure-workspace.mjs` to compare five fresh mobile contexts per route. The readiness mark records data-ready with a rendered heading. Search timing ends two frames after URL selection. These local measurements include browser work and scheduling, without a physical cellular network.
