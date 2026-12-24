# Aryan — DSA05 AI assistant

Aryan is an AI assistant created by Aryan Jha, not the creator himself. The existing compact widget and Groq streaming integration are retained. No additional hosted database or embedding API is used.

## Knowledge and scope

The prebuild and pretest index generator imports only authoritative public catalog, problem metadata, coaching, module teaching, patterns, roadmaps, exercises, reference Java examples and SEO route metadata. It emits a server-only JSON artifact; generated content is not committed or served as a public asset. Practice records are metadata and locally authored guides, not copied external statements. Every result resolves a known record ID to an internal route. SPA links use React Router. The assistant does not read learner storage or editor state.

Exact, narrow navigation and greetings are resolved locally. Other questions receive a separate Groq JSON intent/scope classification, using only chat text and bounded earlier user messages. Unsupported requests receive a fixed refusal; mixed requests are rewritten to supported content only. Generation receives the approved query and bounded retrieved public evidence, not raw history. The server selects citations independently; arbitrary model links remain inert Markdown text. The model is not given tools. Semantic classifiers are probabilistic; this is defense in depth, not a mathematical guarantee of prompt-injection immunity.

Global Redis budgets remain capped; classification and generation reserve each actual provider request before use, including conservative input and output token allowances. A generation reservation does not double-charge the per-client chat counter. Exact local results bypass the shared inference counters and require no external service call; the existing request validation, activation switch and hosting limits still apply. Exact lesson titles and narrow definition queries return the stored educational content and verified links without a model. The existing free-tier limits mean heavy usage can receive 429. The build must regenerate the index and deployment must include it. No credentials are included in the index.

## Release gates

Require exact-head CI, index coverage checks, retrieval and scope tests, live Groq and Redis evidence, and production SPA smoke. Mocked classifier tests are not live inference evidence.

The approved query is capped at 300 characters, so arbitrary long pasted source code is not guaranteed to be reproduced faithfully; the assistant is designed for catalog-grounded algorithm questions. Existing output streaming is retained. The semantic scope gate is not a formal content verifier.

## Optional private provider evaluation

Groq remains the public provider. The server-only Gemini Interactions adapter is disabled by default and is hard-disabled outside Vercel preview. Use only on a protected, eligible adult developer evaluation preview with `GEMINI_ENABLED=true`, `GEMINI_EVALUATION_APPROVED=true`, `GEMINI_MODEL=gemini-4-hydrogen` and a newly rotated sensitive `GEMINI_API_KEY` scoped to that preview. Confirm model/account free quota and provider terms before testing. Do not use public learner traffic or confidential data for evaluation. Never put credentials in VITE_ variables, source, logs or public UI. No key is bundled. Gemini requests are stateless (`store: false`); this does not override Google's free-tier data terms. Review https://ai.google.dev/gemini-api/terms before any public enablement. The current public site remains Groq-only. Each fallback call reserves an additional shared quota allocation, never bypassing the application's ceilings. A rejected scope verdict is not retried, no fallback occurs after streaming begins, and completed fallback text is delivered using the existing response protocol without fabricated token streaming. No live Gemini inference or free-tier eligibility is established by mocked tests.
