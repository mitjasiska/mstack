# Validation evidence at the merge boundary

Read before assessing readiness. This is evidence inspection and applicability
analysis; implementation/reconciliation retain testing and independent review.
Repository policy and explicit user conditions define the required coverage.

## Inspect the record

Use accessible logs, CI run/check results, review records, manual acceptance
records, and owner handoffs. Cross-check summary claims against their underlying
results when available; an inaccessible or ambiguous required result is unverified.
Do not assume an implementer or reviewer ran a suite because it normally would.
Review approval establishes only the review actually performed, not tests or manual
acceptance absent from its record. Require neither executor metadata nor a new
human sign-off for a standalone PR unless policy calls for it.

For each required result, establish enough provenance to assess applicability:

| Evidence | What to establish |
| --- | --- |
| Local implementation/reviewer checks | Command or checked behavior, outcome, relevant source/content and specification, environment/setup, and target or combined result where needed. |
| Independent review | Required scope, inspected content/specification, verdict, and disposition of blocking findings; distinguish review from test execution. |
| Manual acceptance | Required scenario and actual acceptance result, who/when where policy requires, and applicable content/environment. |
| Forge CI | Current required checks for the actual PR head or merge-group result, run identity/status and required target context; distinguish pending, failed, and successful. |

Use available Git/forge evidence to reconstruct missing associations where reliable;
do not demand a new report format or invent provenance. Report optional/unexecuted
checks honestly without turning them into new merge gates. Missing required
coverage blocks readiness; optional absent evidence alone does not.

## Compare content and context

Compare the evidenced snapshot with the actual PR content and specification.
Git tree/diff comparisons, commit ranges, and range-diff can establish equivalence
when appropriate; a matching title or an assertion that a rebase was mechanical
cannot. Include hook edits, concurrent pushes, dependency/configuration changes,
and relevant environment differences. A published commit or changed SHA alone
does not force a repeat when the evidenced content and relevant context are
equivalent. Forge rules requiring checks on the current SHA still apply; local
equivalence never waives required current CI.

Retain the target commit/context covered by validation. Read target changes since
that observation and assess interactions with the source and required combined
behavior. An unrelated target change can leave existing results applicable when
supported by that comparison and repository policy. Relevant movement, conflicts,
or a policy requiring a newer combined result creates a specific compatibility or
coverage gap. Source-only tests cannot establish an unevidenced combined outcome.
A new target observation does not itself call for blanket suite reruns.

Changed source/specification invalidates the affected coverage and approval;
preserve demonstrably unaffected results. Changed content is never treated as
reviewed merely because its predecessor was approved. An apparent flaky failure
is still a failed required check until the owning workflow resolves it under policy.
Do not rerun CI or solicit another review just to obtain green merge gates.

## Return a gap, not another testing pass

For each unmet requirement record:

- The requirement and affected behavior/content, plus actual head, specification,
  and target observations.
- Which result is missing, failed, stale, or inapplicable, and the concrete reason
  (for example hook-modified code, a new required scenario, or interacting target changes).
- Evidence that remains usable and the smallest justified correction or focused
  revalidation/review needed from the owning workflow. Identify an explicit user/
  repository requirement for additional validation rather than attributing it to merging.

Return implementation/specification gaps to the implementation owner and compatibility
gaps to reconciliation. If no owner exists, report the precise needed work and resolve
that scope before proceeding; do not create an executor task or review loop implicitly.
Carry original settings, authority, findings, and remaining budgets through the handoff.
After the owner supplies a result, reobserve PR/target state and reassess applicability;
reuse surviving results instead of asking for the same suites again.
