# Integrate the current item

Read after task delivery and on each PR event. Keep all downstream items queued
until this item's merge has been verified. Event payloads are prompts to reobserve
state, not permission to merge or evidence that a gate passed.

## Verify readiness

Read the PR freshly through a connected forge tool, or an authenticated forge CLI
when the connector lacks the needed capability. Verify repository and PR identity,
open/closed/merged state, actual head repository/ref/SHA, intended base repository/
branch and current target SHA, draft state, mergeability, and repository merge rules.
Cross-check the task's delivered head and publication evidence. The task's `file-pr`
must create/reuse and immediately link the PR under T3 rules. When the coordinator
takes over it for integration, its next tool call is `link_pull_request` with the
full URL; report failed linking and recover without creating another PR.

Check current required CI and forge reviews, unresolved required review findings,
and independent execution/reconciliation approval for the actual content and
specification. Account for commit-hook changes and concurrent pushes. Validation
must cover the combined source/target required by repository policy. Repository
checks, required approvers, merge queues, and permitted methods remain authoritative;
never use an administrative bypass. Unknown required gates are unverified.

- Pending checks/reviews or a valid queued merge: record `waiting`, handle existing
  comments, call `watch_pull_request`, and end the turn. A watch survives wakes;
  on a wake reobserve and act, without re-registering it. Register again only if
  it ended and a newly authorized wait is needed. The terminal-event capability
  gate in [T3 execution](t3-execution.md) still applies.
- Failed required CI, requested changes, an unresolved material decision, inaccessible
  required evidence, or closed-unmerged PR: record `blocked` and the concrete next
  action; preserve work and stop downstream execution. Do not rerun CI or reopen a
  PR as an automatic retry. Resume only after resolution or an authorized repair.
- Already merged, including by someone else: skip mutation and verify integration
  below. An external merge alone does not erase an unresolved acceptance/review
  failure; report that discrepancy before releasing dependents.

## Handle changed content or target

Retain the target SHA covered by validation. If source content changes, return to
the owning task thread for validation and required fresh review with its remaining
budget. If the integration target advances or compatibility changes, request
`reconcile-branch` from that same task thread, which already owns the selected
checkout. The coordinator must not dispatch a shared worker from its own unrelated
checkout. Establish exclusive ownership and a clean selected branch as required
by reconciliation; preserve dirty/unrelated work.

Consume a recovery cycle before the bounded request and pass the pinned new target,
source/publication heads, task intent, existing authority, remaining review attempts,
reviewer policy, and role selections. Explicitly select the item's implementation
provider/model/options for the fresh reconciliation worker and retain its independent
reviewer settings; do not silently apply the reconciliation skill's standalone
worker default. Its contract owns adaptations, validation, reviews, and corrections.
Ordinary task implementation remains in the task's main thread.

Wait for its actual result under the task completion contract. Require compatible
source/target/content evidence, renewed review for meaningful changes, authorized
publication, immediate T3 linking, and fresh remote heads/gates. Update cumulative
budgets. A new target invalidates an unqualified current-compatibility claim; if
it moves again, spend another available cycle or return `blocked: target moved`.
No stale approval, fresh allowance, or indefinite chase of a moving target.

## Merge and prove integration

When ready and authorized, freshly recheck head/base, review evidence, required
gates, mergeability, and queue state. Checkpoint the exact PR, expected head, target,
chosen allowed method, and mutation intent. Use the forge's expected-head guard
where available and its protected merge/queue operation. If the available operation
cannot enforce required guards/gates, report the limitation before mutation.
Do not silently retarget, select another method, or broaden merge authority.

A successful merge request, auto-merge enablement, or queue acceptance is only an
attempt. Re-read the forge. If still open/queued, keep waiting through supported
events. If the response is lost, recover state before considering another attempt;
an already merged PR is never merged twice.

To mark `merged`, record all of:

1. A fresh forge observation identifies this PR as merged into the intended base
   repository/branch, with merged-at and the forge-reported landed commit or range.
2. A fresh fetch of that exact integration ref resolves full tip `Tnew`, and Git
   history proves the landed result is included in `Tnew`. For a merge commit use
   its ancestry. For squash use the squash commit; for rebase use the forge's
   recorded resulting commit/range and verify its inclusion. Original task-head
   ancestry is not required for squash/rebase. A matching title, closed state,
   or patch resemblance alone is insufficient. If the forge cannot supply a
   trustworthy mapping, report unverifiable integration rather than guessing.
3. Actual landed content is consistent with the authorized, validated result and
   no unresolved required failure remains. Resolve a retargeted merge, rewritten
   integration history, or altered result before advancement.

Checkpoint that evidence and unwatch the item. Before the next launch fetch the
target again and verify it still contains the predecessor result. Pin the next
worktree to that observation under the launch contract. Queue completion is the
same rule applied to the final item; no special first/second-task logic is needed.
