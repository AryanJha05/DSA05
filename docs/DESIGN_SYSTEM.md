# DSA05 design system

Use the local Inter Variable family for prose and JetBrains Mono for indices, metrics and code. The yellow code mark in `public/logo.svg` doubles as the favicon. The wordmark links to the public homepage. Reuse theme variables from `src/theme.css` in both layouts. Gold marks actions and the current operation, lilac marks untouched data and mint marks completed work. Pair color with labels, selected indicators and descriptions.

Public pages use `src/features/public.css`, a centered 1,232px content limit and responsive gutters. The header changes to a native navigation dialog on narrow screens. The preview stacks below the headline on smaller screens. Examples use locally rendered SVG and links to working labs. Course counts come from the catalog, path data, language selector and practice records.

The workspace keeps collapsible navigation, contextual breadcrumbs, searchable commands and compact panels. Large displays place the editor beside its input and results. Smaller screens stack panels and retain local horizontal scrolling for code, graphs, tab strips and tables. Provide visible keyboard focus, concise empty states, accessible control names, progress announcements and explicit destructive confirmation. Motion follows actual changes, honors reduced motion and never hides essential content behind an entrance animation.

Run `node scripts/screenshots.mjs` after a build to refresh captures in [website](website). Historical screenshots are preserved separately.
