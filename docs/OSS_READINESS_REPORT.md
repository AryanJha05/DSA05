# DSA05 · repository readiness review

21 December 2026 IST. [DSA05](https://github.com/AryanJha05/DSA05) is a Java-first, browser-only teaching project maintained by [Aryan Jha](https://github.com/AryanJha05). Its [public site](https://dsa05.vercel.app/) pairs worked examples with reversible animations, practice links and local learning profiles. The GitHub account owns the repository and has administrative access. See [baseline evidence](OSS_BASELINE_AUDIT.md), the [candidate checks](PHASE_22_PROGRESS.md) and the [public workflow history](https://github.com/AryanJha05/DSA05/actions/workflows/ci.yml).

## Review method

Compared clean trees at f4ecc6b and 8e61a9a, including generated pages and dependency records. Rechecked the implementation against independent expected outputs, actual browser behavior and the repository's public record. The remaining operations guides and this review are documentation changes. This is an internal review of the implementation, without external certification. Scores express judgment using the same ten-point scale at both checkpoints. The last points require stronger evidence of sustained operation or independent validation.

|Category, each out of 10|Baseline|Candidate|Evidence, deduction and next action|
|---|---:|---:|---|
|Licensing and intellectual property|0|8|An owner-authorized [MIT license](../LICENSE) replaces the missing grant. The build ships notices. GSAP, fonts, embedded assets and external exercise metadata have separate terms. Check rights before redistributing or expanding the corpus.|
|Active maintenance|4|5|36 baseline commits, one maintainer, repeated CI and deployment evidence, and a reproduced and corrected trace defect. Short history and no sustained issue, review or tagged-release record. Preserve actual decisions over time.|
|Documentation and developer experience|5|9|Clean npm installation, build, [tested commands](TESTING.md), source-specific extension guides and onboarding. Confirm an unaffiliated contributor can follow them on another OS.|
|Contributor infrastructure|1|8|Seven [issue forms](../.github/ISSUE_TEMPLATE), [PR checklist](../.github/PULL_REQUEST_TEMPLATE.md), owner review, conduct and support paths. No history of moderated participation. Confirm private reporting and labels in Settings.|
|CI/CD and automated verification|6|9|Pinned actions, lockfile install, content and browser gates, build and evidence retention. Only Chromium runs in required CI. Monitor scheduled external samples and artifact retention.|
|Security and supply chain|5|7|Audited lockfile, local runner boundaries, SBOM, redacted history scan and read-only CI. Owner-only protection evidence is incomplete. Enable private reporting, review alerts and protect main.|
|Application quality and correctness|8|9|Independent tests caught incorrect caller variables despite the correct search result. The fix has both unit and replay coverage. Expand independent oracles for more graph and DP inputs.|
|Accessibility, performance and reliability|8|8|Keyboard, motion, axe, reflow, Lighthouse and cross-engine checks. No field performance, physical device or complete screen-reader assessment. Validate input and focus with real learners.|
|Educational and ecosystem value|8|8|22 modules, 87 published guides and core labs, five additional exercises, 1,671 linked practice records and 10 paths. Some topics remain outlines. Validate learning outcomes before drawing broader conclusions.|
|Adoption and external participation|0|0|No independently verified usage, external maintenance or classroom adoption. Track voluntary evidence under the [community plan](COMMUNITY_GROWTH_PLAN.md).|

**Totals** — technical repository readiness (licensing, documentation, CI, security, application and accessibility) **32 → 50 / 60**. Maintenance maturity (activity and infrastructure) **5 → 13 / 20**. Community and adoption (educational value plus participation) **8 → 8 / 20**, including **0 / 10** for observed adoption. Overall **45 → 71 / 100**. Each category is counted once. No external evaluator supplied these weights or scores.

## Public program criteria and evidence

Reviewed the [OpenAI form](https://openai.com/form/codex-for-oss/) and [developer guidance](https://developers.openai.com/community/codex-for-oss) before implementation and again on 21 December IST. The rows separate the published signals from the supporting evidence. These are qualitative categories, with no inferred minimum repository metrics.

|Signal|Assessment|Evidence and limits|
|---|---|---|
|Public project and primary maintainer|Strong evidence|Public profile, public repository and owner-level access verified. The [maintainer role](../MAINTAINERS.md) includes code review, privacy, releases and security. Write access alone gives no assurance of selection for security tools.|
|Active open-source development|Moderate evidence|Recent changes and tested fixes, with original work under MIT in the candidate. The license is new and third-party terms remain. Continued maintenance is still to be shown.|
|Repository use and meaningful usage|Not demonstrated|The baseline returned zero stars, forks and subscribers. Traffic endpoints required additional access. There is no authorized learner analytics dataset.|
|Broad adoption|Not demonstrated|No verified downstream projects, course adoptions, unique student counts or independent contributions. A public URL proves availability only.|
|Ecosystem importance|Limited evidence|Free Java-first exercises, deterministic traces and a browser-local runner address a concrete teaching need. Independent reliance and downstream impact remain unknown.|
|Review of pull requests|Limited evidence|[Contribution process](../CONTRIBUTING.md) and automated checks exist. A maintainer's delivery PR does not demonstrate independent contributor review.|
|Issue triage|Not demonstrated|Intake paths exist. Baseline public issue history is empty. No issue has been created to simulate demand.|
|Release management|Moderate evidence|Recorded production verification, [changelog](../CHANGELOG.md) and [rollback procedure](DEPLOYMENT.md#rollback). No historical tags or GitHub Releases were found.|
|Maintaining quality and security|Moderate evidence|Testing, defect reproduction, dependency and license checks and [disclosure guidance](../SECURITY.md). Private reporting was disabled at baseline and several controls require owner verification.|
|Practical assisted maintenance|Moderate evidence|The [workflows](AI_MAINTAINER_WORKFLOWS.md) tie a reproducible bug, untrusted input, dependency reviews and release checks to human decisions. No hosted model automation or API usage is claimed.|

**Conclusion** — technical controls are in place for a project of this size. The largest gaps are independent use, demonstrated ecosystem reliance and sustained review activity. Track real reports, documented review and opt-in classroom feedback. Program decisions remain with OpenAI. This assessment gives no acceptance probability and implies no affiliation.
