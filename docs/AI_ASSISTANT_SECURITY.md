# DSA05 AI — configuration and security

Set server-only Vercel variables: `AI_ENABLED=true` for the assistant, `GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` for public inference. Secrets must be sensitive and never in source or VITE_ variables. Missing provider configuration no longer blocks local answers. AI_ENABLED=false remains the emergency off switch.

## Limits

| Setting | Default |
| --- | ---: |
| AI_MAX_RPM | 4 |
| AI_MAX_RPD | 40 |
| AI_MAX_TPM | 7000 |
| AI_MAX_TPD | 80000 |
| AI_MAX_CONCURRENT | 2 |

Overrides may only lower these ceilings. Groq provider counters remain in their previous namespace across deployments. Optional private Gemini evaluation has separate counters (1 RPM, 5 RPD, 3000 TPM, 15000 TPD) and shares aggregate application limits (5 RPM, 45 RPD, 10000 TPM, 95000 TPD) and the existing concurrency and inference client protection. Public Gemini access is hard-disabled. No key rotation or account switching to evade provider quotas. Every actual provider attempt needs a successful atomic Redis reservation, with a 45-second lease. Failed calls are not refunded. Shared quota and Redis failures fail closed for inference. Provider-specific failure may allow only an eligible private secondary attempt within all budgets.

An independent local Redis guard enforces 20 requests/client/minute, 120 global/minute and 3000 global/day. A bounded per-instance guard permits only local answers during Redis failure; it cannot guarantee a global distributed limit. Inference never uses that fallback. Client address comes from trusted Vercel direct ingress; Redis keys use a purpose-derived HMAC. Same-origin POST validation is not authentication. Requests are bounded to 3000 message characters, six recent turns, 2000 history characters, 24 KiB body and 16000 response characters. Upstream deadline is 30 seconds; cancellation and lease expiry remain enforced. Only approved queries and bounded public evidence enter generation. No private page context, learner vault or editor draft is sent automatically. Do not paste private information.

Local scope decisions require a supported complete grammar or exact record, not a loose keyword hit. Unknown instructions are never executed. Source references are resolved by server-owned record IDs and validated for safe internal routes. Raw HTML, arbitrary generated links and provider reasoning remain inert or excluded. Diagnostic events and numeric usage are logged without raw prompts, secrets or IPs. Deterministic public data needs no model-answer cache.

Public provider settings remain below the published free-plan GPT-OSS 20B table (10 RPM, 100 RPD, 8K TPM, 200K TPD). Account-specific quotas and billing status must be verified separately; no paid upgrades. Gemini's previously exposed credential must be rotated before any eligible private evaluation. Google terms restrict public eligibility and unpaid-service data use; never send sensitive, confidential or personal data to a free evaluation. Stateless store=false does not override those terms.

References: [Groq rate limits](https://console.groq.com/docs/rate-limits), [Groq model](https://console.groq.com/docs/model/openai/gpt-oss-20b), [Upstash pricing](https://upstash.com/pricing/redis), [Gemini API terms](https://ai.google.dev/gemini-api/terms), [Interactions API](https://ai.google.dev/gemini-api/docs/interactions).
