# DSA05 AI — simple floating chat

Supersedes the optional-context AI Tutor UI released in PR #11. The original learner vault, skeleton architecture, educational catalog, code drafts and canonical routes are unchanged.

- A lightweight post-hydration launcher lazy-loads the existing panel and safe Markdown renderer. Desktop panel is 380 × 500 CSS pixels, capped to fit the viewport; mobile uses a native modal sheet with visual viewport sizing. Open/close animations respect reduced motion.
- The single chat contains a greeting, messages, new chat, close, text input, Send and Stop. No modes, checkboxes, attachments, route/learner context, history manager or code access.
- Conversation and unsent draft live only in the current mounted session. Closing preserves them; New chat, refresh and profile switching reset them. Previous saved AI conversations are not automatically read or transmitted; existing local records remain untouched.
- Only the current message and bounded recent turns from the current chat are transmitted. The disclosure explains Groq processing before the user sends. No learner store or editor snapshot is read.
- POST /api/ai/chat validates a strict question/history schema, checks same origin, reserves persistent Redis quota and streams NDJSON from Groq. The server-only prompt prefers Java for DSA. Output is rendered as React text and allowlisted Markdown/code, never executable HTML.
- GPT-OSS 20B (`openai/gpt-oss-20b`) is listed in the [Groq free-plan limits](https://console.groq.com/docs/rate-limits) on 2026-12-24. Low reasoning effort; visible response only. Actual account-level checks and response verification are recorded in the release QA report, not inferred from documentation.

See [security and configuration](AI_ASSISTANT_SECURITY.md) and [QA](AI_ASSISTANT_QA_REPORT.md).
