# Maintainer runbook

## Intake and review

Use [Issues](https://github.com/AryanJha05/DSA05/issues) for ordinary reports. Remove private data where possible and move security reports to [private disclosure](../SECURITY.md). Confirm the exact revision, smallest input and expected result. Label by area and priority. Reserve “good first issue” for reproducible, bounded work with clear acceptance evidence. Link duplicates to the original report. Do not promise dates.

Before merging, compare the entire diff to current main, including the lockfile, generated content and automation. Reproduce one case independently, review provenance and read the logs for the exact proposed head. Reject unrelated UI changes, unjustified baseline updates or bypassed gates. An amended head needs new checks. Review dependency PRs in isolation and check upstream advisories and licenses before merging. Preserve the public record of why a change was accepted or declined.

## Release checklist

A main deployment is not automatically a tagged release. The baseline npm package is private. Do not infer an earlier v1.0.0 release from its manifest.

1. Establish the candidate from current main plus a reviewed PR. Review [the changelog](../CHANGELOG.md). Identify learner-visible changes, migrations, breaking URLs or storage changes, license and security impact, fixes, known limits and the last working Vercel deployment.
2. Run the [clean checks](TESTING.md). Confirm CI is green on the exact PR head and required review conditions are satisfied. Inspect the built notices, server-free output and proof file. Obtain maintainer approval for production because a main merge can deploy automatically.
3. Merge without force, record the resulting SHA, check the main workflow and follow [deployment verification](DEPLOYMENT.md). Keep the currently verified production build until the candidate is healthy. Do not add a second host.
4. For a separately approved tagged release, choose an unused `vMAJOR.MINOR.PATCH` for the compatibility contract. Major changes break public links, stored backups or supported interfaces. Minor changes add compatible capabilities. Patches correct behavior. Choose an initial version explicitly. Use GitHub Releases to target the verified SHA, date the changelog at publication, describe migration and rollback, link QA evidence and credit real contributors. Never move an existing tag. Retain license texts with any distributed build. No npm publication is involved.
5. Check production after release and watch real reports. For data loss, runner isolation failure or widespread route breakage, use [rollback](DEPLOYMENT.md#rollback), preserve the affected build ID privately and create a corrective PR. Never reset learner storage as a deployment remedy.

## Repository controls

These are recommended owner actions. Verify actual state in Settings before applying.

- **General** — keep Issues enabled. Prefer squash or merge commits with meaningful attribution. Allow auto-delete of merged topic branches if the owner wants cleanup. Keep Discussions off until recurring questions and a moderator justify a second channel.
- **Repository home → About → gear** — use “Learn data structures and algorithms with Java-first lessons, step-by-step visualizations, local practice and a browser playground.” Set https://dsa05.vercel.app/ and relevant topics such as algorithms, data-structures, algorithm-visualizer, dsa, java, education, accessibility, react and typescript.
- **Rules → Rulesets → New branch ruleset** — target default branch main. Restrict deletion and block force pushes. Require a pull request with zero mandatory independent approvals for a solo maintainer. Require the successful checks job from GitHub Actions only after it has appeared on a PR. Avoid requiring code-owner approval from the sole author. Verify that documentation changes also trigger the job before enforcement.
- **Settings → Security → Advanced Security** — enable private vulnerability reporting, dependency graph, Dependabot alerts and security updates, secret scanning and push protection where available at no charge. Verify from the Security tab. Evaluate default CodeQL setup for JavaScript/TypeScript after checking for competing analysis. Never add paid seats or change organization-wide policies.
- **Actions → General** — use read-only default token permissions, require approval for external fork workflows and keep write tokens and secrets away from fork tests. Review apps connected to Vercel separately.
- **[Issues → Labels](https://github.com/AryanJha05/DSA05/labels) → New label** — preserve existing labels. Create missing labels for algorithm, visualization, accessibility, performance, security and dependencies. Keep bug, enhancement, documentation, good first issue and help wanted for triage. Reserve good first issue for a reproducible small change with steps and test expectations. Never use a public security label to request exploit details.

Review OpenSSF Scorecard findings if available. A new repository may lack coverage. The Best Practices badge requires a truthful maintainer self-assessment and ongoing evidence. Neither is an automatic certification or a reason to add unnecessary workflows.
