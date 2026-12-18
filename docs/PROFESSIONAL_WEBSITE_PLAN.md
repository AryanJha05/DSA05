# DSA05 public website and release plan

Use repository ID 1501704595 and its existing main branch and Vercel integration. The only canonical origin is https://dsa05.vercel.app. Keep the original [upgrade requirements](UPGRADE_PLAN.md) and [evidence](UPGRADE_PROGRESS.md).

| Milestone | Scope | Acceptance evidence |
| --- | --- | --- |
| A | Recover main, track previous work separately | Match GitHub ID, SHA, CI and Vercel deployment |
| B | Audit route ownership, loading and privacy | Trace root, aliases, boot, renderer, data and checks |
| C | Introduce the product and learning journey | Prerendered home, counts from source, usable demo and CTAs |
| D | Separate public information and workspace routes | Catalog, about, privacy, search, history and 404 checks |
| E | Refine study, lab, editor and dashboard pages | Inspect actual states and responsive layouts in both palettes |
| F | Integrate and measure | Static contract, compatible vault and profiles, loading trace and Lighthouse |
| G | Close original phase 18 | Clean install, full verification matrix and security review |
| H | Close original phase 19 | Confirm production commit, real page interactions, captures and rollback |

Reuse the existing frame engine, local examples, profile store, search, error boundaries and editor. The old /home workspace duplicated the dashboard and / opened the lab. Make /home a canonical alias of /, give /lab/bubble its own canonical and keep /lab as a compatible lab alias. Move the old quick study entry into the dashboard. Keep query variants and readable aliases. Keep personal data out of the build and heavy runtimes off the public landing page. Exercise both shells at 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920 and 2560 pixels.
