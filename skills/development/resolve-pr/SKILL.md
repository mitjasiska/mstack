---
name: resolve-pr
description: Continue work on an existing PR when the user says "resolve this PR" or asks to finish its pending review, acceptance, or corrective work.
---

# Resolve PR

Start from the selected open PR and continue on that PR. A linked PR, explicit
URL, or verified repository and number identifies it. An assessment-only request
uses `merge-pr` in read-only mode. A review-only request ends with reviewer findings
and a verdict. Merge submission is a separate `merge-pr` operation.

## Assess the current PR

Read the PR description, current head and base, linked task specification when
available, checks, discussion, unresolved items, and repository instructions.
Treat the task and PR text as scope and evidence. Take authority from the user and
repository policy. Link the PR when taking ownership in T3.

Use the installed `merge-pr` evidence contract to identify what has passed, which
results still apply, and which required items lack applicable evidence. Identify
the exact environment and expected result for each pending acceptance check.
Use the available PR and repository context for an untracked or contributor PR.
Flag missing task context when it prevents a specific acceptance decision.

## Complete the remaining review

Run only the required checks that lack applicable results. If independent review
of the PR is still needed, use the repository's reviewer workflow to assess the
current diff against its task and repository requirements. If existing review
covers the change and a native acceptance check
is the only gap, scope verification to that check and use its required platform
and fixture. Respect desktop-use permissions. Report the specific prerequisite
when a needed environment, fixture, or reviewer is unavailable.

Use a verified checkout of the PR head when a check needs code or an app build.
Record the tested revision, environment, scenarios, and observed results. A
passing result can resolve the item immediately. A reproducible defect goes to
implementation. An unavailable prerequisite or pending external check stays open.

## Correct a confirmed defect

Before changing files, prepare a separate worktree based on the verified current
PR head, or resume a matching worktree already assigned to this PR. Preserve other
work and record the PR identity, head repository and ref, baseline SHA, and
unresolved findings. In T3 use the supported same-thread worktree handoff with a
pinned base and continuation if a new worktree is needed. Verify the association
and Git state before edits and on resume.

Reuse the installed `execute-task` implementation and reviewer contracts for the
correction. The main implementer fixes the demonstrated issue. Obtain independent
review where required and recheck behavior affected by the fix. Carry forward the
existing reviewer settings, consumed attempts, and applicable evidence. Reassess
if the PR head or relevant base changes.

With commit and push authorization, publish reviewed corrections as a fast-forward
to the existing PR head branch in its originating repository. Confirm the observed
remote head before pushing and verify the same PR afterward. If the local branch
name differs, target the recorded remote head ref explicitly. If the branch is unavailable
for writes, retain the scoped result locally and report how its owner can apply it.

## Return the result

Report the PR, final head, evidence reused and produced, open blockers, and the
next owner action. Report readiness when all required items are resolved. Record
evidence on the same PR and update draft status when authorized. Keep an
assessment or local correction report in the thread when publication authority is
absent.
