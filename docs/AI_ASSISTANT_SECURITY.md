# DSA05 AI — configuration and security

Required server-only Vercel variables: `GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `AI_ENABLED=true` only after validation. Set secrets as sensitive variables; never commit them or prefix with VITE_. AI_ENABLED=false remains the emergency off switch. Environment changes require a fresh deployment.

The old AI_FREE_PLAN_VERIFIED, AI_QUOTA_VERIFIED and AI_IP_SALT switches are no longer required. The quota IP HMAC key is purpose-derived from the existing Redis credential. The following optional overrides may only lower, never raise, the conservative default ceilings:

| Setting | Default |
| --- | ---: |
| AI_MAX_RPM | 4 |
| AI_MAX_RPD | 40 |
| AI_MAX_TPM | 7000 |
| AI_MAX_TPD | 80000 |
| AI_MAX_CONCURRENT | 2 |

The application limits each trusted client to 3 requests/minute. Shared Redis EVAL atomically checks all counters, reserves UTF-8-byte-based conservative input plus output and acquires a 45-second lease; failure denies inference. Release is attempted after completion/cancellation. Provider 429 is handled without automatic retry. The 768 completion-token budget includes reasoning. Requests are bounded to 3000 message characters, six recent turns and 2000 history characters, 24 KiB body, 16000 response characters, 30-second upstream timeout. Oversized token reservations return a clear validation error. No tools or code execution. No page context accepted; unknown fields rejected. Only browser same-origin POST is allowed; this is not authentication. Rate limits depend on trusted Vercel direct-ingress client IP. Anonymous public usage can exhaust available quota; provider account limits are organization-wide.

The free-plan documentation lists GPT-OSS 20B at 10 RPM, 100 RPD, 8K TPM and 200K TPD; exact account-specific limits may differ. Upstash's $0 plan lists 500K commands/month. Keep accounts on free plans; no payment upgrades, no paid integration. This is a ₹0 target, not a guarantee on paid accounts or unrelated traffic. Verify actual provider connectivity, quotas and billing status. Credentials previously shared in chat should be rotated.

References: [Groq rate limits](https://console.groq.com/docs/rate-limits), [Groq GPT-OSS 20B](https://console.groq.com/docs/model/openai/gpt-oss-20b), [Upstash pricing](https://upstash.com/pricing/redis).
