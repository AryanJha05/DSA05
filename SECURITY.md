# Security policy

Security fixes target the current `main` branch and the production build at https://dsa05.vercel.app/. Historical commits and independent forks do not have separate support lines.

## Report privately

1. Open [Security → Advisories](https://github.com/AryanJha05/DSA05/security/advisories). If **Report a vulnerability** is available, use it to open a private report. The option depends on repository settings.
2. If unavailable, consult [the maintainer's profile](https://github.com/AryanJha05) for a private contact method. If none is listed, request a private channel with a neutral message only. Wait for confirmation before sharing details. A public issue, PR, commit, public gist or profile page cannot provide confidential disclosure.
3. In private, describe the affected route and revision, browser, observed impact and a minimal safe reproduction using synthetic data. Never attach real learner archives, access tokens, personal details or live secrets. Avoid probing production, third-party platforms or other users.

The maintainer assesses impact, reproduces in an isolated checkout, coordinates a fix and regression test, verifies CI and discusses disclosure timing with the reporter. For a credible exposure, restrict access to evidence and rotate affected credentials before publication. Publish a sanitized advisory or changelog when appropriate. No guaranteed response deadline is offered.

## Sensitive boundaries

Review execution and message limits in [EXECUTION](docs/EXECUTION.md), backup validation in `src/store.ts`, URL validation, the runner CSP, dependency integrity and CI permissions. Build scripts and example tests execute code with host privileges. Review untrusted contributions before running them and use disposable environments without credentials.
