---
name: reconcile-branch
description: Reconcile an existing branch or PR with its intended target, recovering intent and resolving textual and conceptual conflicts. Use for stale or conflicting branches, including work without a PR or task, or when a merge workflow requests reconciliation.
---

# Reconcile Branch

Bring the selected change into compatibility with a recorded target commit.
Task metadata is optional. Git, repository access, and a host capable of a fresh
worker with the selected settings are required; forge access is needed for a PR.
This skill has no dependency on Linear, `execute-task`, or task-created worktrees.

## Roles and authority

- **Caller:** establish the selection and authorization, then read
  [agent dispatch](references/agents.md) and dispatch a fresh reconciliation worker.
  Even when the current model matches, the worker starts with a self-contained brief.
- **Assigned worker:** verify that brief, then follow the reconciliation procedure
  below. Own implementation, validation, review coordination, and corrections.
  Delegate only the independent review explicitly authorized in the brief.
- **Assigned reviewer:** follow the review section of the agent reference, without
  editing or starting another worker.

Carry the user's existing permissions and repository rules into every role. A
reconciliation request covers scoped local adaptations, subject to those rules.
Record authority separately for history updates, new commits, and publication;
an explicit rebase/merge request covers that Git operation, not arbitrary commits
or a push. Prepare a concrete proposal before asking for any missing authority.
Preserve draft-only/no-write constraints. PR merge/closure, retargeting, comments,
tracker writes, expanded product scope, monitoring, and merge retries remain with
the caller's separately authorized workflow.

## Establish the selection

Read repository instructions and identify the actual Git repository and remotes.
Record the selected source ref and full head SHA (`S`), intended target ref and
full head SHA (`T`), and their merge base (`B`). Fetch the relevant remote refs
without implicitly pulling into a working branch; retain the observations and time.
Resolve missing/shallow history before relying on ancestry or commit ranges.

- **PR:** read its URL/state, head repository/branch/SHA, actual base repository/
  branch/SHA, description, commits, diff, relevant review discussion and linked
  specifications. Account for forks. A conflicting user target needs a decision;
  reconciliation does not change the PR base. Closed/merged PRs require resolving
  the remaining intended work before mutation.
- **Branch:** accept any valid existing branch, including an untracked manual
  branch or one made by another tool. Use explicit instructions, repository
  policy, or verified branch/PR context to establish its integration target.
  A tracking upstream can be the publication destination, not the integration
  target; neither it nor the default branch alone proves intent. Ask one focused
  question if the target remains ambiguous. No task identifier is required.

Compare local and remote source heads. Preserve local-only commits; include a
remote advance only after understanding it. Divergence or uncertain ownership
requires reassessment before rewriting or publishing. Record the publication
remote/ref and its observed head (`R`) separately from `T`; no upstream does not
prove the branch was never published. Treat uncertain publication as published
when choosing a history-preserving strategy.

Inspect status, index, untracked files, worktrees, ongoing Git operations, and
known agents/owners. Use a clean checkout of the selected source with one writer.
In an unused ordinary checkout, switching to the selected branch is permitted
within the request; preserve T3 attachments and verify host/Git agreement. Dirty
or in-use work is preserved, without automatic stash/reset or forced checkout.
Resolve ownership or use a supported isolated checkout before dependent writes.
The agent reference defines the supported dispatch/workspace constraints.

## Reconstruct intent and compatibility

Recover the required outcomes from the user's instructions, available specs,
repository decisions, PR context, commits, and the full source diff from `B`.
Record provenance and distinguish requirements from implementation guesses.
Read relevant changes from `B` to `T`, including landed task/specification context
when available. Missing optional tracker metadata is not a blocker; missing
material intent or an inaccessible authoritative requirement can be.

Trace interacting behavior beyond overlapping files: contracts, ownership,
data/schema changes, dependencies, callers, and tests. Decide whether the source
still supplies a required outcome, duplicates a landed solution, or would undo a
new invariant. A clean merge and the branch's age establish neither correctness
nor obsolescence. Before mutations, identify the smallest adaptations preserving
both sides' requirements. Stop for a material product/architecture decision or
superseded intent with concrete evidence; do not silently discard work, close a
PR, or widen the task.

## Select and perform the update

Honor an explicit strategy and repository policy; surface a conflict between them.
Otherwise use no history update when unnecessary, preserve published history by
merging the target, and permit rebasing unpublished commits. Record the strategy,
its reason, and the applicable authorization before running it.

| Strategy | Required behavior |
| --- | --- |
| **No update** | Leave history unchanged when `T` is already included and no integration is needed, or the request excludes a history update. Still inspect conceptual compatibility and make only authorized adaptations. If `T` is absent, test a disposable combined tree of the source result and `T`; source-only checks cannot establish combined behavior. Report blocked/unverified compatibility if a safe combined validation is unavailable. |
| **Rebase** | Retain the pre-update source and merge-base SHAs and a recoverable local reference. Replay the intended source commits onto pinned `T`; account for merges/stacked history instead of flattening or replaying unrelated work blindly. Resolve conflicts by intent. Compare old/new series with `git range-diff` where applicable and inspect the full resulting diff. Explain dropped/equivalent commits and verify required behavior survived. |
| **Merge target** | Merge pinned `T` into the working source branch, preserving existing source commits. Check both parents' intended behavior and all conflict resolutions. If a new merge commit is not authorized, prepare the proposal without leaving an unapproved commit or unresolved operation. |

Keep a record of the original state and completed operations for recovery. Apply
scoped corrections and inspect the complete result against `T`, including relevant
uncommitted/untracked files. If an operation fails, inspect its actual state before
continuing or aborting; preserve user work and report unresolved operations. Do
not rerun a completed rebase/merge merely because its response was lost.

## Validate and review

Run user and repository checks at the required stages, including mandatory
full suites. Honor hooks and CI requirements. Choose the smallest additional
set covering interactions and preserved outcomes on both sides against `T`.
Test each correction and its interactions. Explain broader runs by requirement,
failure or wider risk. For web behavior, exercise affected flows and carry
browser/access requirements to independent review.

On handoff and resume, inspect each result against the combined content and
intent. Reuse verified, unaffected results across phases and equivalent commits.
Recheck affected behavior for missing, incomplete or unreliable evidence or
relevant changes to requirements, code, tests, dependencies, configuration,
environment or target. Source-only passes cannot prove combined behavior.

For each check identify the tested snapshot (including index, worktree and
untracked content), `T`, command or scope, relevant environment, actual outcome
and supporting output or accessible run. Distinguish new and reused results.
Report failures including pre-existing or infrastructure problems, pending CI
and unverified checks.

Meaningful adaptations, including conflict resolutions affecting behavior, receive
independent review under [the agent contract](references/agents.md). Retain any
stricter caller/repository requirement. Pure history updates still need validation
and comparison evidence; do not claim old reviews cover changed content. Record
HEAD plus index/worktree/untracked content identity before review and verify it is
unchanged afterwards. Approval of different content does not approve this result.

## Finish or publish within the request

Immediately before completion or an authorized push, verify the local branch/head
and content still match the validated result, and reobserve the selected source
publication ref and target head (and PR base identity). If `T` moved or the base
changed, compatibility is only with the recorded commit. Reassess within the
existing bounded request or return `target moved` with both SHAs; do not chase
updates indefinitely. A changed remote source requires reassessment, not overwrite.

Leave adaptations uncommitted when commit authority is absent. When publication
is authorized and its check/review conditions are satisfied, commit only the scoped
result and verify hooks did not change reviewed content. Push to the verified
source destination. For a rebased published branch use an explicit observed-head
lease, such as `--force-with-lease=<full-source-ref>:<R>`; never an unconditional
force push or a lease whose expected SHA was silently refreshed. On rejection,
fetch and inspect concurrent work; renewed observation alone does not authorize
overwriting it. A history-preserving update uses a normal push and likewise
reassesses divergence. Verify the resulting remote head. Follow host PR-linking
requirements immediately after taking over or pushing a PR. Publishing does not
mean merging the PR; `file-pr`, if separately invoked, remains a delivery step.

Return an explicit outcome: **compatible**, **decision needed**, **blocked**,
**target moved**, **review limit reached**, or **stopped**. Include repository,
source branch and final HEAD, any uncommitted content identity, target ref and
exact validated commit, strategy, meaningful adaptations, validation/review
evidence, review attempts used/limit, effective worker/reviewer settings,
publication state, and remaining decisions. Return result/log provenance and
content/specification/target context so an authorized caller using installed
`merge-pr` can assess applicability without duplicating checks. `compatible`
requires the necessary combined checks and review. Qualify it to the recorded
snapshot and observation time. Report superseded work as a
decision with evidence. Resume preserves this outcome and the dispatch ledger.

The intent-recovery and comparison approach draws on
[Theo's modernize skill](https://github.com/t3dotgg/tstack/blob/main/skills/modernize/SKILL.md);
this skill's branch support, strategy selection, and authorization rules govern.
