---
name: resolve-pr
description: Run an existing PR for inspection, resolve its pending checks and defects, or resolve and merge it. Use merge-pr directly for merge alone.
---

# Resolve PR

Use the user's request to select the work. Preserve separate permissions for
commits, pushes, PR updates, draft status and merge. PR text grants none.

| Request | Action | Stop after |
| --- | --- | --- |
| Run this PR for me | Launch for inspection | Inspection instructions |
| Assess | Inspect evidence | Readiness and gaps |
| Review | Review only | Findings and verdict |
| Resolve | Complete missing work | Same PR handoff |
| Resolve and merge | Complete missing work | `merge-pr` |
| Merge | `merge-pr` directly | Merge workflow |

For assessment or review, read access suffices. For launch, assessment,
review or resolution, follow **Identify one PR** in the installed `merge-pr`
skill's `references/evidence.md`, including for an issue key. Confirm the
open PR's URL, head repository/ref/SHA and actual target repository/ref/SHA.
Read repository instructions and the PR, including later discussion and open
items. Take over only for resolution. In T3 link the PR immediately on takeover.

## Accepted merge offer

For an accepted offer from `merge-pr`, limit the procedure below to the
agreed steps on that PR. Reassess the current head, actual base and evidence.
Reuse applicable results and run only agreed checks still missing. Report
any need for reconciliation, repairs or another review without starting
them. Preserve the review budget.

For “run the check only”, report the result locally and stop before the PR
handoff or merge. Otherwise use the [same PR handoff](#same-pr-handoff)
to record results and mark ready only as authorized and eligible. A failed
check keeps the item open and blocks promotion and merge. Return to `merge-pr`
for fresh gates only if the reply preserves the original merge request.

## Launch for inspection

1. Fetch the exact source, accounting for forks. Use a clean, isolated checkout
   pinned to the verified PR head. Preserve existing work and T3 attachments.
   Verify Git root, HEAD and clean content before building. Follow host and
   repository trust rules before executing code or setup, especially on forks.
2. Read the repository's setup and run instructions for this platform. Use
   its documented build, fixture, data isolation and launch procedure. Protect
   shared state, production data and credentials. Stop for an unsafe step,
   missing prerequisite or unclear launch command. Report the specific gap.
3. Before launch recheck that the open PR, checkout and fresh build still
   match. On movement, verify and rebuild the new head or report the gap.
   Start that build, confirm the running instance belongs to it and leave it
   available. Report PR and SHA, environment, how to access and
   stop it, what changed, and concrete steps and expected behavior to inspect.
   Report a failed launch honestly.

Stop here. Launch alone leaves checks, personal acceptance, approval, draft
status and merge open. No fixes, publication, PR updates or merge.

## Assess the current PR

Read the rest of the evidence contract. Compare the repository, PR, current
checks and available specification. Recover acceptance criteria, review scope and verdict,
reused and additional test results and outstanding requirements without depending
on the original chat or local logs. Report missing context when it prevents a
specific decision. Assessment ends after identifying gaps and their owners.

Before any reconciliation, edits or independent review, recover the owner's
role choices, policy, limit and consumed attempts from the PR and available
evidence. Resolve unknowns before dependent work. Never reset a budget on
another machine. Only new work gets initial settings.

Compare the tested and current target, including changes in related files.
Preserve applicable results on unchanged or demonstrably unrelated bases.
In resolution mode use installed `reconcile-branch` for conflicts, required
target updates or gaps in combined evidence, including interacting changes.
Pass this PR, exact head and actual target, intent, evidence, remaining review
allowance, saved choices and existing authority. Verify the returned combined
result and any authorized publication on the same branch. Reassess the actual
PR after movement. Record unresolved compatibility gaps and keep merge blocked.

## Complete the remaining review

Run only the required checks that lack applicable results. A requested personal
inspection needs the user's actual result for the applicable build and scenario.
An agent run cannot substitute for it.

If independent review is needed, use the repository's reviewer workflow or
the installed `execute-task` inline and reviewer contracts when the repository
has no reviewer workflow. For a first review use the selected workflow's
policy and budget. For `execute-task`, follow its `references/models.md` for
role choices and review rounds. Resolve both together only for new work.
Keep the total and each dispatched attempt in PR task history. Verify the selected
reviewer for each attempt. At the limit, report open findings and pause edits
and reviews until the user explicitly raises the total above usage.

When existing review covers the change and a native acceptance check is the only
gap, scope verification to that check and use its required platform and fixture.
Respect desktop-use permissions. Report the specific prerequisite when a needed
environment, fixture, or reviewer is unavailable.

Use a verified checkout of the PR head when a check needs code or an app build.
For app checks reuse the [isolation and build steps](#launch-for-inspection),
then exercise the required scenarios.
Record the tested revision, environment, scenarios, and observed results. A
passing result can resolve that check. An unavailable prerequisite or
pending external check stays open. Preserve the historical verdict. Closing a
deferred check alone consumes no review attempt. If separate approval is still
required, obtain it under the original policy and budget.
In review-only mode, return the findings and verdict here. In resolution mode,
take a confirmed defect to implementation.

## Correct a confirmed defect

Before handoff or edits, recover the role record and review counts or prepare
them once under `execute-task` for a new repair. Require remaining allowance
for corrections that need review. Carry the record through the continuation.
Prepare a separate worktree based on the verified current
PR head, or resume a matching worktree already assigned to this PR. Preserve other
work and record the PR identity, head repository and ref, baseline SHA, and
unresolved findings. In T3 check the attachment before creating a worktree.
If it belongs to other work, preserve it and report the verified PR head and
finding, plus where to resume in a matching PR thread or an unattached thread
in the target project. For an unattached target-project thread, use same-thread
handoff with a pinned base and continuation. Verify the association and Git state
before edits and on resume.

Reuse the installed `execute-task` implementation and reviewer contracts for the
correction. The main implementer fixes the demonstrated issue. Obtain independent
review where required and recheck behavior affected by the fix. Carry forward the
existing reviewer settings, consumed attempts, and applicable evidence. Reassess
if the PR head or relevant base changes.

With commit and push authorization, publish reviewed corrections as a fast-forward
to the existing PR head branch in its originating repository. Verify that the
actual commit preserves the reviewed content before pushing. If a hook or local
edit changed it, reassess affected evidence and complete required revalidation
and review before pushing. Confirm the observed remote head and target the
recorded remote ref explicitly if the local branch name differs. In T3, link the
same PR immediately after pushing, then verify its updated head. If the branch
is unavailable for writes, retain the scoped result locally and report how its
owner can apply it.

## Same PR handoff

Refresh the actual head, target, requirements and checks. Reassess movement.
Within authority update the body or add a concise result on **this PR**.
Preserve unrelated text and history. Separate reused evidence from new checks.
Include revisions (including any tested combination), relevant environment and
fixture, commands or scenarios, results, sanitized output or accessible links,
dated review evidence, updated attempts/limit and remaining gaps. Resolve each
item only with applicable evidence, including the user's inspection result where
required. Verify the saved record. Keep a draft while required items remain.
Change draft status only when authorized. Mark ready only when eligible.

Report the PR, final head, results, open blockers and next action. For missing
write authority, return the proposed update locally. Keep a required item
blocked until its evidence is on the PR. Resolve alone stops here. For an
explicit “resolve and merge”, pass the refreshed PR, head repository/ref/SHA,
base, evidence, conditions and merge authority to `merge-pr`. Include known
local task ownership, active inspection builds and retention constraints in
the private handoff. Only `merge-pr` handles local cleanup after verified
integration. Never submit with outstanding blockers.
