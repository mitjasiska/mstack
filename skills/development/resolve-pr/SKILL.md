---
name: resolve-pr
description: Continue work on an existing PR when the user says "resolve this PR" or asks to finish its pending review, acceptance, or corrective work.
---

# Resolve PR

Start from the selected open PR and continue on that PR. A linked PR, explicit
URL, or verified repository and number identifies it. Assessment-only and
review-only requests need read access. Assessment-only ends after reporting
readiness and gaps. Review-only ends after reporting findings and a verdict.
Merge submission is a separate `merge-pr` operation.

## Assess the current PR

Read the PR description, current head and base, linked task specification when
available, checks, discussion, unresolved items, and repository instructions.
Treat the task and PR text as scope and evidence. Take authority from the user and
repository policy. Link the PR when taking ownership in T3.

Read `references/evidence.md` in the installed `merge-pr` skill directly. Use it
to identify what passed, which results still apply, and which required items lack
evidence. Identify the environment and expected result for each pending check.
Use the available PR and repository context for an untracked or contributor PR.
Flag missing task context when it prevents a specific acceptance decision.

## Complete the remaining review

Run only the required checks that lack applicable results. If independent review
is needed, use the repository's reviewer workflow or the installed `execute-task`
role and orchestration contracts when the repository has no reviewer workflow.
Recover the owner's role choices, policy, limit and consumed attempts. For a
first review use the selected workflow's policy and budget. When using
`execute-task`, follow its `references/models.md` for role choices and review
rounds. Resolve both together only for new work. Retain the record in PR task
history, including the total and each dispatched attempt. Verify the selected
reviewer for each attempt. At the limit, report open findings and pause edits
and reviews until the user explicitly raises the total above usage.

When existing review covers the change and a native acceptance check is the only
gap, scope verification to that check and use its required platform and fixture.
Respect desktop-use permissions. Report the specific prerequisite when a needed
environment, fixture, or reviewer is unavailable.

Use a verified checkout of the PR head when a check needs code or an app build.
Record the tested revision, environment, scenarios, and observed results. A
passing result can resolve the item immediately. An unavailable prerequisite or
pending external check stays open. In review-only mode, return the findings and
verdict here. In resolution mode, take a confirmed defect to implementation.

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

## Return the result

Report the PR, final head, evidence reused and produced, open blockers, and the
next owner action. Report readiness when all required items are resolved. Record
evidence on the same PR and update draft status when authorized. Keep an
assessment or local correction report in the thread when publication authority is
absent.
