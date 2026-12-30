# Recover a Workflow step

Apply the [per-turn checks](orchestration.md#one-operation-per-turn). Read `show`, the exact
store entry, task-thread messages and activity, Git and pending output
requests. Recover the original user request, latest decisions, any
launch/send receipts and worker state. Check completed results via child history
or `task_status` after completion. A dispatch key alone cannot prove absence
across sessions. Reconcile worker, actual diff, spec, user controls and budget
before any new effect. Recover [check evidence](roles.md#validation-evidence)
from history and reassess it against current content and context. Recovering a
completed operation does not prove its checks still apply. Carry affected
rechecks into the next authorized work and report unresolved gaps on hold.
If ownership is uncertain, preserve work and escalate.
For tracked direct work [verify the association](workspace.md#associate-existing-direct-work)
against the original task before resuming.

- **Older readiness assignment** — recover an existing `/readiness` request
  under its exact key and original gates. It cannot start Linear or authorize
  edits. On v3 settle verified readiness as `ready` with an empty snapshot
  and evidence in `decision`. Use `blocked` or `incomplete` on failure.
  Implementation remains due on the same child under the next step's key.
  On v1/v2 recover readiness within the original step and use its unsuffixed
  key for implementation. Honor holds and any prior status outcome. Never
  create another readiness assignment, even if an old prompt suggests it.
- **Implementation start** — recover the full request, its IDs, controls,
  [actual start evidence and tracker outcome](linear-start.md) independently
  of settlement. Honor `next` even after restart. For active work keep the
  wake. On confirmed failure before start leave Linear unchanged. After
  start preserve partial edits, the worker and current status. Report the
  blocker and never roll back. For an uncertain start or unresolved write
  keep the original wait or owed output, controls and result. Quiesce or
  cancel as requested. Reconcile before advancing, then submit that same
  result with the applicable control. A tracker repair alone never requires
  another worker, assignment, edit or review.
- **V3 dispatch or named assignment wait** — reconcile once on completion,
  interruption, restart or explicit recovery. A quiet thread alone needs no
  action. Compare the journal and `gate` before signalling. At `assign-<step>`,
  recover the reply for the exact `clientRequestId` from activity and child
  history, including after a crash before acknowledgment. Never attach the
  current key to IDs from a previous send. The journal excludes every settled
  task and run ID, including runs first seen at settlement. Send only the
  missing [handoff](orchestration.md#v3-handoff) signals. This also covers a completion before the
  waits opened. If the original turn provably ended without dispatch, settle
  with empty IDs and current controls. Use `blocked` for rejection and
  `incomplete` for interruption. If a send might still have taken effect,
  preserve the wait and explain what evidence is missing. Never infer absence
  from a missing reply or resend the assignment to recover IDs.
- **V3 `settle-<step>`** — match `pending`. For active work keep the existing
  wait and wake. For a missed wake or interrupted submission, reuse the verified
  result. After confirmed termination with no usable result, report the gap,
  preserve partial changes and settle `incomplete` or `blocked` with current
  controls. A concurrent recovery uses the same signal ID. After an uncertain
  signal, inspect acceptance and retry the identical value and ID at most once.
  If still unresolved, report the blocker once and wait for new evidence.
- **Waiting for agent output (finish or legacy)** — reuse completed results
  even after a clear. Defer legacy receipts while work remains active. If
  idle with a missing result, request the owed output once. On `invalid_request`
  inspect acceptance. Answer only a current correction request with the
  reconciled result. Never repeat edits, dispatch or publication.
- **Engine paused** — after reconciliation use `t3 workflow resume "$run"`
  once for the interrupted step. If work exists, recover its IDs and reuse
  the assignment on the reissued turn. If the pause persists, report why.
- **Waiting at a named hold** — read both the user `control` and technical
  `hold`, pending phase, used count and exact `resume-N` from the checkpoint.
  Require explicit continuation after pause/stop **and** resolution of every
  applicable blocker. Reconcile stale content, obtain a decision or new evidence
  on a dispute and require explicit extension above usage for further edits
  or review at the cap. Send
  `t3 workflow signal "$release" --run "$run" --wait "$gate" --id "$instruction"`
  once, with JSON like `{"decision":"instruction reference and reason","limit":3}`
  using the actual total. Add `"resume":true` only for explicit continuation
  after `pause` or `stop`. A technical resolution alone leaves that control in
  force. Verify acceptance and yield. Never signal an agent wait.
- **Ended** — report recorded outcome. Inspect inconsistent receipts, cancelled
  runs and missing evidence before any recovery decision. No automatic new key,
  worker, extra correction or budget reset.
