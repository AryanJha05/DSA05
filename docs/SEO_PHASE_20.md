# Phase 20 — Advanced SEO and organic growth

## Baseline and goals

Baseline application commit: `c05e3b1c2b7f8ccc83578efacefb70b6b4bc7353`. Production origin: https://dsa05.vercel.app/. The owner supplied Search Console evidence of verified ownership, successful sitemap submission with 333 discovered pages, and an indexed homepage. Discovery does not mean every URL is indexed; no search position, impressions or traffic baseline was established. The manual indexing quota was exhausted. Do not retry repeatedly.

The goal is to clarify DSA05's identity and search relevance, not promise rankings. Preserve the existing design, public URLs, 333 canonical URLs, noindex rules, local storage compatibility, sandbox, verification proof, Vercel-only hosting and free frontend architecture.

## Implemented scope

- Brand-first homepage title, accurate search description, clearer descriptions for the existing public topic hubs and original homepage copy. Keep per-page titles and descriptions distinct. No meta keyword stuffing.
- Canonical WebSite JSON-LD with concise DSA05 name, canonical homepage URL, creator and alternate hostname. Both homepage variants share the same identity; the /home alias remains excluded from indexing. Lesson, lab and eligible problem detail pages have BreadcrumbList markup reflecting their parent catalog and canonical URL.
- Real screenshot reused from docs/website/homepage.png as public/social-preview.png; Open Graph and Twitter large-image metadata use a stable absolute URL and truthful alt text. The image is a metadata asset, not eagerly downloaded by the homepage.
- Existing About page now includes a beginner learning guide with concrete search, sorting and graph examples, links into existing lessons and labs, and a link to the author's portfolio. No new UI or routes; no invented facts or unsupported runtime claims.
- Build inspector validates structured data, breadcrumb paths, social metadata, unchanged sitemap count, private page policy and the exact Google ownership proof. Added unit and browser regression checks.
- No dependencies, paid services, analytics, redirects, CSS, runtime execution or storage changes. Existing aliases continue to work with canonical metadata pointing to the production origin.

## Acceptance and reproducibility

Run npm ci, npm run typecheck, npm run lint, npm test, npm run validate, python3 scripts/check_examples.py, npm run build and npm run e2e; existing GitHub Quality CI covers these. Confirm final Vercel deployment is READY and uses the intended main SHA. Inspect public homepage, representative lab, lesson, problem, sitemap, robots, social image and Google verification file. Do not claim test results until observed. CI and Vercel links belong in verification evidence. Historical release evidence is retained, not overwritten.

## Organic growth and monitoring (ongoing, not completed by a code commit)

1. In Search Console Performance, filter queries by DSA05 and DSA05 Aryan Jha. Record clicks, impressions, CTR and average position for an initial 28-day window when data is available. Compare later equivalent windows, rather than day-to-day personalized searches.
2. Check Page indexing for discovered vs indexed URLs, canonical conflicts or crawl errors. Inspect representative lessons and labs; request recrawling once after material updates when quota permits. Google periodically processes the submitted sitemap; no need to resubmit every URL.
3. Share genuine project links through the existing portfolio, GitHub README, relevant student communities and an optional LinkedIn announcement. Do not buy links, spam communities or invent endorsements. Links and rankings are external outcomes.
4. Publish future original educational guides only when they provide unique value, verified examples and useful internal links. Maintain accurate counts and update lesson coverage. The current About guide is the initial content improvement; a full article series is an optional next content cycle.
5. Validate homepage site-name markup with Schema Markup Validator; use Rich Results Test for eligible breadcrumb markup. Google controls actual titles, site names, snippets, indexing and ranking. No first-position guarantee.

Official guidance:
- https://developers.google.com/search/docs/appearance/site-names
- https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
- https://developers.google.com/search/docs/essentials
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
