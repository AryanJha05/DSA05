# DSA05 AI Tutor — architecture

## Scope and status

Feature branch `feature/ai-learning-assistant`, draft [PR #11](https://github.com/AryanJha05/DSA05/pull/11), based on the released skeleton merge `6fbe1d06a89495547a9561d8732163f2a2e2a6c5`. No change to the learner schema, problem catalog, algorithms, backup formats or routes. No new runtime dependency. Public inference remains disabled until verified credentials, provider account limits and persistent quota configuration exist.

## Component structure

- `src/ai/AiLauncher.tsx`: lightweight browser-only launcher; mounts after hydration, lazy-loads Tutor once opened; independent error boundary and existing SkeletonGroup fallback. Not present in static educational HTML.
- `src/ai/Tutor.tsx`: nonmodal desktop dialog and native modal mobile sheet, responsive theme tokens, conversation history, opt-in attachments, accessible composer, stream state and cancellation. Minimize preserves the component; switching learner profiles remounts it and aborts the previous request.
- `src/ai/Markdown.tsx`: constrained React text renderer for headings, lists, emphasis, inline code, fenced code, simple tables. No raw HTML, active links, image requests or scripts. Lightweight keyword highlighting, not a full parser or mathematical typesetter.
- `src/ai/history.ts`: bounded local history under a separate key per active profile. No cloud chat storage, no mutation of the existing learner vault. Conversation titles derived locally from first question. AI history is not included in existing learner exports.
- `src/ai/bridge.ts`: local read-on-demand context registration from Lab and Editor. A learner must explicitly attach the current code or committed deterministic frame. No automatic code capture or visualization-state network transfer.
- `src/ai/context.ts`: route-specific prompts, algorithm metadata and Java example, seven lesson views, problem metadata without restricted statements, explicit aggregate progress summary and bounded text attachment validation.
- `src/ai/protocol.ts`: shared validation and bounded newline-delimited JSON stream reader.
- `api/ai/chat.ts` → `server/ai/handler.ts`: Vercel Node web-standard fetch handler, server-only prompt, Groq Chat Completions API, strict request validation, persistent quota reservation, output filtering, timeout and cancellation.
- `server/ai/quota.ts`: atomic Upstash Redis REST EVAL, global and hashed-client quotas plus concurrency leases. No process-local quota fallback.

## Request lifecycle

1. Open tutor. Check the server configuration endpoint (not a provider health probe).
2. Compose a question and choose educational mode. Page context, recent messages and attachments are optional and explicitly inspectable. Confirm Groq transmission.
3. The client posts a validated request; the server independently validates origin, payload and configuration.
4. Reserve quota atomically in the shared data store. If unavailable or exhausted, return a safe error without contacting Groq.
5. Stream visible completion text from Groq as NDJSON. Never forward provider reasoning fields or tool calls. No tools are enabled.
6. Append a completed or explicitly stopped partial response to local history. Failed submissions retain the draft. Stop cancels the fetch; no execution or mutation of learner code is possible.
7. Release the concurrency lease; reservation is not refunded. A terminated function's lease expires automatically.

## Model selection and benchmark gate

Official [Groq model catalog](https://console.groq.com/docs/models) and [rate limits](https://console.groq.com/docs/rate-limits) reviewed on 2026-12-24. The current production text model shortlist is `openai/gpt-oss-20b` and `openai/gpt-oss-120b`. Published free-plan table lists 10 RPM, 100 RPD, 8K TPM, 200K TPD for each; account limits may differ. These are shortlist candidates, not a verified selection. No default model ID is embedded; no unverified fallback or image model is enabled. Verify current organization limits and the active model list before benchmarking.

The benchmark protocol is to compare the two available candidates on: midpoint overflow, Target Sum base case, 0/1 knapsack loop direction, Dijkstra's nonnegative edge assumption, three-disk Hanoi seven-move count, and a hint-only question. Grade accuracy, Java syntax, complexity and spoiler avoidance; record actual latency and token usage, reject hallucinated execution. Limit the genuine evaluation to owner-approved synthetic prompts and budget. A failed/missing account does not justify fabricated results. No real provider benchmark was possible with the currently visible Vercel configuration.

## Release gates

Exact feature-head full Quality, local production-build browser evidence, authenticated protected-preview browser testing (or owner-approved alternative for this PR), real configured provider streaming/cancellation, actual persistent quota service verification, model benchmark, and independent visual/security acceptance. Merge requires separate owner approval. Do not carry the earlier skeleton preview waiver into this feature.
