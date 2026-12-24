# Aryan — DSA05 AI assistant

Aryan is an AI assistant created by Aryan Jha, not the creator himself. The existing compact widget and Groq streaming integration are retained. No additional hosted database or embedding API is used.

## Knowledge and scope

The prebuild and pretest index generator imports only authoritative public catalog, problem metadata, coaching, module teaching, patterns, roadmaps, exercises, reference Java examples and SEO route metadata. It emits a server-only JSON artifact; generated content is not committed or served as a public asset. Practice records are metadata and locally authored guides, not copied external statements. Every result resolves a known record ID to an internal route. SPA links use React Router. The assistant does not read learner storage or editor state.

Exact, narrow navigation and greetings are resolved locally. Other questions receive a separate Groq JSON intent/scope classification, using only chat text and bounded earlier user messages. Unsupported requests receive a fixed refusal; mixed requests are rewritten to supported content only. Generation receives the approved query and bounded retrieved public evidence, not raw history. The server selects citations independently; arbitrary model links remain inert Markdown text. The model is not given tools. Semantic classifiers are probabilistic; this is defense in depth, not a mathematical guarantee of prompt-injection immunity.

Global Redis budgets remain capped; classification and generation reserve each actual provider request before use, including conservative input and output token allowances. A generation reservation does not double-charge the per-client chat counter. Exact local results are also rate limited. The existing free-tier limits mean heavy usage can receive 429. The build must regenerate the index and deployment must include it. No credentials are included in the index.

## Release gates

Require exact-head CI, index coverage checks, retrieval and scope tests, live Groq and Redis evidence, and production SPA smoke. Mocked classifier tests are not live inference evidence.

The approved query is capped at 300 characters, so arbitrary long pasted source code is not guaranteed to be reproduced faithfully; the assistant is designed for catalog-grounded algorithm questions. Existing output streaming is retained. The semantic scope gate is not a formal content verifier.
