# Checkpoint and recovery

Read before the first external mutation, every resume, and pause/stop. The
coordinator alone writes queue state. Resolve a stable storage location outside
tracked task content, for example `<absolute-git-common-dir>/task-stacks/<queue-id>.json`.
Record its absolute path and queue ID in this thread. Use a readable persistent
host-owned location instead if Git metadata is ephemeral. A checkpoint must remain
available across turns/restarts; an in-memory variable or old-checkout-only draft
is insufficient. Store no credentials and never add runtime records to the PR diff.

Write a new complete revision to a sibling temporary file, then atomically replace
the checkpoint. Keep the last readable revision until replacement succeeds. Read
back the revision before dependent mutations. Record a schema version and monotonic
revision; on conflicting writers or unknown versions stop and recover ownership.

## Required record

| Area | Retained evidence |
| --- | --- |
| Queue | Stable ID, coordinator environment/thread/link, repository/project/remote and integration ref, order, current index, run/paused/stopped/complete state, checkpoint revision/time. |
| Specification | Each stable item key, source kind and tracker UUID/identifier if selected, captured specification/provenance/revision, dependencies, scope/constraints, task title/branch, eligibility/start outcome. Separate execution narrative. |
| Settings | Starting selection and one personal lookup outcome for the queue. Per item, requested and resolved implementer, reviewer, reconciler and round selections with provenance, observed instance/model/options, review policy/cap/attempts, recovery cap/cycles used, findings and dispositions. |
| Authority | User request text/source, authorized actions and conditions, target/method constraints, later changes/revocations. |
| Work | Exact launch payload and stable request ID, intended and observed thread/run/worktree identities, returned links, creation SHA and fetched source/time, current phase and writer, delegate/review IDs and pending continuations. |
| Delivery/integration | PR URL and head/base repository/ref/SHA, reviewed content/specification identity, validation target and result/log provenance, applicability/equivalence comparisons, retained coverage and owner gaps, current required CI/review/manual acceptance state, merge-pr outcome, watch owner/state, merge method/attempt/result and landed commit/range, fetched target and containment evidence. |
| Operations | Intent/result journal for each launch, send, publication, link/watch, reconciliation, and merge; stable request IDs where supported, expected state, response or unknown outcome, consumed attempts, processed event/run IDs, blocker and next action. |

Before an external mutation, persist its intent, identity, expected state, and
budget charge. Afterwards persist the observed result. Task-owned operations are
recovered from their thread receipts and actual Git/forge state if the coordinator
missed their result. Unknown values remain unknown until evidence resolves them.
Respect host sequencing: immediate PR linking is the next call, and a watch/wait
that requires ending the turn has no intervening checkpoint call. Recover that
result from the durable tool receipt and journal it at the next permitted turn.

## State transitions

| Item state | Entry and permitted next action |
| --- | --- |
| `queued` | No task thread started. Eligible only when every predecessor is verified merged and queue is running. |
| `launching` | Durable launch intent exists; creation may be uncertain. Recover its receipt before any new launch. |
| `executing` | Verified task thread owns implementation/review/publication; follow its continuation or result. |
| `ready` | Complete reviewed delivery/proposal observed. Verify publication scope or integration gates. |
| `waiting` | Supported checks/reviews/merge events are pending, with concrete gate and wake ownership recorded. |
| `reconciling` | Existing task owns a bounded compatibility repair; no competing writer or next item. |
| `merging` | Merge intent/attempt recorded; reobserve forge result, then wait or verify integration. |
| `merged` | Fresh forge merge evidence plus fetched target containment verified; release the next item. |
| `blocked` | Failure, decision, missing capability/authority, or exhausted budget; record exact remedy. |

Queue-level `paused`/`stopped` retains the item's phase and prevents new launches
and merges. `complete` requires every item `merged`; a partially delivered queue
is reported with its actual state.

## Recover before retry

Read current queue intent, then the recorded task thread and actual Git/forge
state. Use event/run IDs to make duplicate completion delivery a read-only no-op
once its transition has been recorded. Reobserve current state even for familiar
events; never advance twice from the same notification.

- **Lost launch reply:** recover by stable `clientRequestId` using the identical
  `t3_thread_launch` payload as documented by the host. Cross-check thread/project,
  branch/worktree and creation SHA. Do not change the key or create a replacement
  because the reply is missing. Preserve an orphan/collision if receipt recovery
  cannot establish ownership.
- **Interrupted setup/model continuation or lost send:** inspect the existing
  thread/run and attachment. Reuse verified continuations; retry an idempotent
  send with its original request ID only after recovering outcome. Preserve active
  model evidence and budgets rather than handing off again.
- **Lost commit/push/PR reply:** the task thread inspects local/remote heads and
  searches the forge by exact head repository/branch and base. Reuse the matching
  PR through `file-pr`; reconcile ambiguous/closed/divergent results before writes.
  Commit-hook changes need current validation/review. Never publish a second PR
  to compensate for uncertainty.
- **Lost link/watch reply:** inspect host records and recover the subscription.
  These operations do not prove publication or merge. Keep only one coordinator
  watch owner; registration remains subject to the host's end-turn instruction.
- **Lost reconciliation/merge reply:** inspect operation state, source/target heads,
  worker completion, and forge state. Preserve completed Git operations; wait for
  live work, and verify an already merged result without repeating the mutation.

Retries use the intake recovery cap and require an identified recoverable cause.
An uncertain reply first requires observation; it is not proof the operation failed.
Unknown ownership/outcome blocks dependent writes. User extensions change a total
cap unless explicitly expressed as additional attempts; retain consumed counts.

## Pause and stop

Persist the pause/stop first so late events cannot release another task. Stop new
publication/merge requests, then quiesce the current top-level task through its
host interruption/continuation controls. Cancel known live delegates with
`task_cancel`, not a child-thread interrupt; verify no writer or queued continuation
will resume unexpectedly. Unwatch coordinator-owned PRs before handing back.
Preserve branches, worktrees, checkpoints, and uncommitted work.

An already submitted merge/queue operation may still finish. Report that in-flight
state and verify it on resume; request cancellation only when authorized and
supported, and never claim a pause rolled back a merge. Resume reobserves task,
forge, integration target, settings, and authority, restores needed supported waits,
and continues the same item. Stopped/complete queues, blockers, and exhausted caps
do not restart merely because a duplicate completion event arrives.
