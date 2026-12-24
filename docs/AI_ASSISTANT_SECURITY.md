# DSA05 AI Tutor — security and privacy

## Fail-closed activation

The Vercel endpoint is disabled unless all of the following server-only environment variables are set and valid. Defaults are disabled. Set values in the Vercel dashboard, not in browser source, VITE-prefixed variables, Git history, logs or chat messages.

| Variable | Purpose |
| --- | --- |
| AI_ENABLED | true only after acceptance; otherwise false |
| AI_FREE_PLAN_VERIFIED | true only after owner confirms Groq account/free-plan configuration |
| GROQ_API_KEY | server-side sensitive Groq credential |
| GROQ_MODEL | verified active and benchmark-selected model |
| AI_QUOTA_VERIFIED | true only after persistent quota service and caps are verified |
| UPSTASH_REDIS_REST_URL | HTTPS URL of owner's free-tier Redis database |
| UPSTASH_REDIS_REST_TOKEN | server-side sensitive write token |
| AI_IP_SALT | random server-only HMAC salt, minimum 32 characters |
| AI_MAX_RPM | owner-confirmed conservative request/minute budget |
| AI_MAX_RPD | owner-confirmed conservative request/day budget |
| AI_MAX_TPM | owner-confirmed conservative reserved token/minute budget |
| AI_MAX_TPD | owner-confirmed conservative reserved token/day budget |
| AI_MAX_CONCURRENT | maximum simultaneous inference leases (1–3) |

Require preview-specific validation before production activation. Do not upgrade a free account, install a paid integration or reuse unrelated project credentials without approval. Verify the model's current limit page; reserve headroom below provider limits, including other applications sharing the account. Fixed UTC application windows can differ from provider windows; provider 429 is handled without automatic retries. The conservative UTF-8 byte estimate plus framing and max output is a reservation estimate, not an exact tokenizer. Large requests can be rejected by a low quota budget. A production-grade public rollout still requires review of ingress-abuse controls and actual shared account consumption.

## Controls

- Strict Zod schema, 3,000-character user question, 8,000-character context, max six selected prior turns (6,000 aggregate chars), 24 KiB streamed body cap, 768 completion-token cap, 16,000 display-character cap.
- Only same-origin JSON POST; no CORS allowlist or credential forwarding. Origin checks restrict browsers, not malicious non-browser clients, and are not authentication.
- Vercel direct-ingress overwritten client IP is HMAC-hashed before quota storage; no raw IP stored by this app in Redis. Missing/malformed address fails closed. Reverse proxy deployment would require new trust-boundary review.
- Upstash REST URL restricted to HTTPS upstash.io hosts, no redirects, no embedded credentials. Atomic Lua checks global requests/minute/day, reserved tokens/minute/day, 3 requests/minute/client and global concurrency lease. Reservation before provider call; no refund; explicit release with expiry fallback. All deployments sharing an account must use the same quota database and limits, not separate counters.
- 30-second provider timeout, cancellation propagation, 45-second function max duration, 45-second lease expiry. No unbounded retries.
- No model tools, browser execution, code overwrite or access to learner private stores from the server. System prompt treats user data and context as untrusted; prompt injection is mitigated, not solved. Prompt contains no secrets.
- React safe text rendering; no HTML interpretation, active links or image loads from generated content.
- Text attachments: allowlisted extensions and MIME, 20 KB file maximum, strict UTF-8 decode, 5,000-character maximum, control-character rejection, bounded combined context. Images unsupported and no image picker. No file execution or permanent cloud file storage.
- Conversations are local, separated by profile; this is not authentication or encryption, and users of the same browser can switch learner profiles. Explicit profile deletion removes that AI history when storage allows. Clear AI history does not touch learner progress. Only checked page context, explicitly attached snapshots and optionally selected recent messages are sent to Groq with consent. No complete profile backups, notes or drafts are automatically transmitted.
- Status reports configuration or last successful response, not an invented online state. Provider errors are sanitized; no raw upstream response, secret or prompt is returned. Cache-Control no-store and X-Robots-Tag noindex on API.
- Keep Vercel protection unchanged. Production usage is not enabled by the code alone.

## ₹0 target and residual abuse risk

The official [Upstash Redis pricing](https://upstash.com/pricing/redis) lists a $0 tier with one database, 500K monthly commands, 250 MB and 10 GB monthly bandwidth as of the review date. Redis REST calls include reservation and release (at least two on accepted calls); rejected attempts and Lua/replication accounting consume capacity too. For illustration only, 40 accepted requests/day × 30 days × 2 REST operations = 2,400 REST operations/month, excluding rejections and internal command accounting. This is not a guarantee of billable command count or capacity under attack. Stay on free plans without payment upgrades, monitor Vercel invocation/compute limits and Groq usage, and keep the service disabled if hard free-tier limits or persistent protection cannot be verified. An anonymous public API can be intentionally exhausted even with quotas; availability is not guaranteed. No paid service was provisioned.

References: [Groq models](https://console.groq.com/docs/models), [Groq rate limits](https://console.groq.com/docs/rate-limits), [Upstash REST](https://upstash.com/docs/redis/features/restapi), [Vercel Node runtime](https://vercel.com/docs/functions/runtimes/node-js), [Vercel request headers](https://vercel.com/docs/headers/request-headers).
