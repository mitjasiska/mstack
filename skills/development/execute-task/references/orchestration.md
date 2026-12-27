# One visible orchestrator

Existing PR review/repair and earlier main-thread loops use
[inline execution](inline.md). They share the role settings and reviewer titles below.

## Preflight

Check permission before renaming, preparing a workspace or starting work. Use the user's
original words and answers for this task. Check the chosen route separately.
“In a new thread” selects only that location. Apply higher-priority host
instructions to **Workflow** and **delegation** independently. Use the first
matching row for each.

| First match | Result | Meaning |
| --- | --- | --- |
| Prohibited | Stop | The user or host forbids this action, including a refusal. |
| Explicit grant | Satisfied | The user expressly requested or approved this action as required by the host. |
| Implement command + User request suffices | Satisfied | The host accepts the user's [direct command](../SKILL.md#choose-the-entry-point) as a request for this action. |
| No grant required | Satisfied | The host permits this action without a separate request. |
| Default | Missing | The host requires more than the shorthand, acceptance is unclear, or no applicable grant exists. |

With both satisfied, proceed without confirmation. If otherwise ready and
permission is missing, explain the host limitation and ask **once** for only
the missing actions together. If both are missing, ask “May I run the mStack
Workflow with an implementation delegate and fresh review delegates for this
task?” Keep the chosen route and wait for the answer. Carry the original words,
restrictions and answers through handoff, launch and recovery. If confirmation
was required, report confirmation-free startup as unverified.

On refusal, a pending answer or any failed check, explain the specific gap
and stop before dependent actions. Never change settings, switch routes,
create a worktree in the shell or fall back to inline execution or fewer roles.

## Execution readiness

For current-thread starts check before rename or handoff. For an explicit
new thread run these checks **only at the destination**. There, on either
route, recheck permissions and readiness before starting or resuming work.
Report blockers in that thread, preserving the original binding.

- Confirm the T3 CLI addresses this server, Workflows is enabled, and the active
  definition matches the bundled [mstack-implementation.ts](../workflows/mstack-implementation.ts).
  Check `t3 workflow list --json` and the server's definition source. The default
  folder is `$T3CODE_HOME/workflows` (normally `~/.t3/workflows`), subject to
  `T3CODE_WORKFLOWS`. Report disabled, missing, conflicting or unverifiable
  configuration. Preserve settings, active runs and installed versions.
- Require same-thread handoff if still needed, continued agent turns, structured
  output, named waits with buffered, idempotent CLI signals, shared T3 delegates,
  follow-up, steering and completion wakes. Check repository readiness for each role. A host requiring
  **all** corrections in the parent conflicts with delegated correction.
  A mandatory parent fix for **small** findings is handled below. Resolve conflicts
  with explicit model/ownership or blind-review requirements before dependent work.
- Resolve [role settings](#role-settings) here.

## Role settings

- Resolve [role models and review rounds](models.md) together at first readiness.
  Save implementer, reviewer, reconciler and round choices with the effective
  total and used count in the task brief. Report used/limit before startup.
  Use the original thread selection, including on a
  [new-thread launch](continuation.md#new-thread).
  Recover this record for every continuation or settings change. Pass the
  applicable selection to each worker. Carry the record and remaining allowance
  into any later PR repair or reconciliation.
- Use fresh independent reviewers every round. Migrate old default reuse to fresh,
  recovering provenance from the request. Preserve prior IDs, limits and settings.
  Explicit reuse conflicts with this workflow even where the host permits it.
  Resolve that choice before dispatch. Model-only requests need no policy question.

## Delegate titles

Set the visible title at creation where supported (`title` on T3 `delegate_task`).
Use only the names below. Start each task's sequence independently. Leave parent
and existing child titles unchanged. Recover by dispatch and child thread ID.

- **Implementation** — use `Implementer` at creation, including read-only
  readiness. Implementation, corrections and resume keep that child and title
  even when a follow-up returns a new task ID. This loop keeps one implementer.
  Where a workflow already permits more, number distinct children in creation
  order from `Implementer 2` onward.
- **Review** — use `Reviewer 1`, `Reviewer 2`, and so on. For a fresh dispatch
  use the task's consumed review attempts plus one (checkpoint `used + 1`),
  including prior phases. Workflow step numbers include other operations.
  A failure before dispatch leaves the number available. A dispatched review
  keeps its number and counts once even on failure, pause or recovery.

## Start once

Only the verified task thread starts its workflow. Check the
[destination](workspace.md#verify-at-the-destination) on either route. Use CLI
argument arrays or literal quoted values. Keep secrets out of payloads. Read
existing state before Workflow start and on every recovery.

```sh
t3 workflow store list "$key" --json
t3 workflow list --subject "$thread" --json
t3 workflow start mstack-implementation --key "$key" --input "$payload" --json
t3 workflow show "$run" --json
```

- `key` is `mstack/v1/<project>/<task>`, each segment encoded with
  `encodeURIComponent`. Match the exact key in prefix results. Separate
  [launch intents](workspace.md#one-owner-check) under `/intent/` belong
  to preparation. Resolve competing claims before starting. `thread` is the
  verified task thread ID. `run` is the returned workflow run ID.
- `payload` is a JSON object with strings `project` (T3 ID), `task` (stable key),
  `threadId`, `tree` (absolute Git root), `branch`, `base` (verified creation SHA),
  `executor` (absolute installed SKILL.md path), `brief` (durable task-thread
  message ID containing the complete brief or a pointer to its parts), and
  numeric `limit` and `used` from the saved task record (defaults 1 and 0 for
  new tasks). Pass the total, never the remaining count. Preserve the original request,
  settings, authorization and evidence in T3 history. Never use a checkpoint file.
- Run `start` only for an unclaimed task. Record exact arguments first. Check
  returned identity, version and inputs even on a repeated key. New runs use
  version 3. Keep the same `mstack/v1/` key prefix across versions. Resume
  older runs on their original version with their saved counts. The fallback
  when the payload omitted `limit` is five for v1 and one thereafter. Conflicting or missing
  ownership needs investigation. After a lost response check history, store,
  subject and run before any retry. Keep the same key and payload. A matching
  run owns the task across sessions. Yield for the queued agent turn.
  Never drive a parallel loop or wait on yourself.

## One operation per turn

Apply the [orchestrator instructions](../SKILL.md#orchestrator-instructions) on every turn,
including completion wakes and output corrections. After compaction,
interruption or resume, check that both texts remain in context and apply
to this installation. A summary or logged read alone is insufficient.
If either text is missing, partial, changed or in doubt, restore just that
text before acting. Use the verified installed `executor` path for `SKILL.md`
and resolve `references/orchestration.md` from its directory. If recovery
fails, preserve pending work and counts, report the blocker and stop.

Recover the checkpoint as data. Check the brief and latest user inputs. Verify
the active run and step, project, task, thread, Git root, branch, ancestry,
setup, selection, ownership and prior effects before acting.
Recheck [eligibility](linear-start.md#check-selected-issue-eligibility) for
tracked implementation. Observe existing work before any write. Read the
[role contracts](roles.md) and apply [delegate titles](#delegate-titles) before dispatch.

On steering or recovery with a selected tracker for direct work, verify
or [record the association](workspace.md#associate-existing-direct-work)
before applying it. Continue under the original direct Workflow key.
On an authorized resume or confirmed tracker change, check the
[orchestrator title](workspace.md#verify-at-the-destination) in the verified owner.

**Pending Linear start only** — check the journal and history for settled
readiness first. If still needed, give the persistent implementer a read-only
assignment using the settings below and `<dispatch>/readiness` as request ID.
Check Git, setup, role eligibility and actual active model/options.
Use the [v3 handoff](#v3-handoff) for readiness itself. On success settle as
`ready` with the readiness key, empty snapshot and evidence in `decision`.
This keeps implementation due. In the next implementation turn, verify the
settled run and unchanged settings, perform the [conditional transition](linear-start.md)
and record its outcome immediately before sending work to that same child
with the new step's key. On v1/v2 keep both assignments in the original step
and send work with its unsuffixed key. A failed gate blocks edits. Preserve
any existing worker. Skip readiness for untracked, verified or user-skipped starts.

1. Report phase changes, attempts used/limit, open findings and blockers.
   Check the live dispatch and any newer instruction before each effect. Only
   work when the current request, remaining budget and ownership agree.
2. **Implement** — create the worker once via `delegate_task` with role
   `implementation`, mode `async`, isolation `shared`, checkpoint `dispatch` as `clientRequestId` and
   resolved provider/model/options in `target`. Include the assigned role,
   executor path, specification, evidence and verified checkout. For successive
   operations use `t3_thread_send` with the same implementer thread ID, new
   dispatch key and `mode: queue` after settlement. Retain the returned **new
   task ID**. Send accepted findings, evidence, validation and disputed positions.
   Keep the same implementer. If unavailable, preserve the task and escalate.
   A follow-up to a settled delegate gets a completion wake even if the send
   omits `next`. A steer or queued message alone proves no settlement.
3. **Parent corrections** — where T3 directs the parent to fix small findings,
   make those scoped edits yourself only in a budgeted implementation step,
   with delegates idle, role authority and compatible active settings verified.
   Validate and record them. Pass material corrections to the implementer,
   including any parent edits as context, sequentially. Every correction needs
   fresh review. Never classify material work as small to bypass the writer.
4. **Review** — use a new `delegate_task` with role `review`, the same shared
   isolation, async mode and this step's key. Set `target` from the saved reviewer
   for this attempt under [role models](models.md). Supply the original
   [review brief](roles.md#reviewer), including prior findings and objections
   where T3 requires them. No inherited conversation. Verify current HEAD, diff
   since base, index, relevant untracked content and specification before and
   after review against the recorded snapshot. Freeze writing throughout.
5. Keep one active worker. Retain the dispatch reply, link, delivery and evidence
   in task history. Follow `next` exactly. On v3 use the handoff below. On
   v1/v2 defer the pending output to the completion wake.

Use `t3_thread_configure` readback and actual run/session evidence for model
verification. Have workers confirm settings before editing or reviewing. Apply
changes prospectively. Reconfigure an idle implementer only where supported,
preserving modes and verifying its next run. Check any required parent selection
separately. Never count future configuration as active. Report unsupported or
unverifiable settings and preserve the original worker and budget.

## V3 handoff

Only the owning orchestrator signals. Each implementation or review step
has two named waits. The dispatch turn owes no structured output. Use the
checkpoint's Workflow `run` and the step name in the dispatch prompt
(e.g. `implement-1`). For each gate set `signalId` to the compact JSON array
`[run,gate,dispatch,taskId,child,childRunId]` using the exact IDs in that
signal. Reuse it across wakes and recovery. T3 keeps the first buffered
value per ID, so a gate alone cannot distinguish stale mail.

```sh
t3 workflow signal "$value" --run "$run" --wait "$gate" --id "$signalId"
```

1. **Assign** — keep the exact request and `clientRequestId` in history before
   sending. As soon as allowed signal `assign-<step>` with these four fields.
   For readiness, `dispatch` includes `/readiness` and the gate name stays
   unchanged. Acknowledgment records `pending` and counts a dispatched review once.
   The phase stays open.

   | Field | `delegate_task` | `t3_thread_send` to the settled implementer |
   | --- | --- | --- |
   | `dispatch` | Exact request key | New request key |
   | `taskId` | Returned task ID | Returned **new** task ID |
   | `child` | `childThreadId` | Same implementer `threadId` |
   | `childRunId` | `childRunId` | New `runId` |

   If T3 reports a starting task with a null run ID, record null and bind
   the run from that task's evidence at settlement. A missing task or child
   ID for dispatched work needs [recovery](#recover). For parent-only fixes
   use the parent turn's run ID for both task and run, and the task thread for child.

   Use three empty ID strings only for **confirmed no dispatch**. For a
   rejected readiness request keep `/readiness` and settle `blocked` or
   `incomplete` with the current control. After release, retry any required
   readiness under the new step's key. If the send might have succeeded,
   keep the assignment wait open and [reconcile](#recover).
2. **Yield** — when `next` requires an immediate end, leave even the assignment
   signal to the first permitted wake or recovery. The saved intent and T3
   dispatch history bridge that gap. While work is active, including queued
   work, pending questions, approvals and child work, yield silently. No timed
   checks, status calls, thread waits, watchers, progress messages or pauses
   for elapsed time. Handle [user input](#steering-and-pause) as it arrives.
3. **Settle** — a completion wake identifies a task. Find the dispatch
   reply that returned that task ID. Match its request key, child and
   dispatch run to the active assignment. Ignore unrelated or settled
   tasks even when the child is still the implementer.
   Verify terminal task evidence and no live child work. For a task result
   require `workState: result_available`. For later turns of that task, prove
   the result belongs to it. Never substitute the latest result on the child
   thread. Check the actual settings, Git, specification,
   controls and result. Only after the writer is idle and the changes verified
   may implementation return `ready`. Signal `settle-<step>` with the
   [receipt](#assess-and-submit), including all four IDs. For immediate results,
   no dispatch or parent-only work, send both signals in order in the same turn.

T3 can buffer either signal before the wait opens. A kept signal needs no
repeat. Delivered or already delivered ends that submission. Yield to the
Workflow for the next operation. Never signal an agent wait or use a new
signal ID to force a result.

## Assess and submit

Match findings by underlying problem with stable IDs. Retain classification,
location, failure, impact, applicable rule, evidence and disposition in history.
Accept required corrections, mark fixed only on verification, decline optional
or unsupported suggestions with reasons and retain unresolved material disputes.
Reconcile all previous defects and required checks independently of a new verdict.
Finish available verification and report missing evidence, environment and owner.
Do not start a review solely to wait for access.

Report the outcome once. Use the [v3 handoff](#v3-handoff) for implementation
and review. Only v1/v2 use `t3_submit_output` for those receipts.

| Field | Value |
| --- | --- |
| `dispatch` | Exact assignment key, including any v3 readiness suffix. |
| `taskId`, `child` | Actual delegate task ID and persistent child thread ID. Both empty only before dispatch. For parent-only small corrections use the current run ID and task thread ID. |
| `childRunId` (v3) | Dispatch run from the assignment. Empty only for confirmed no dispatch. If it was null, supply the verified run or retain null only for a blocked or interrupted task that never started. |
| `result` | `ready` after verified read-only readiness or implementation and validation. Review returns `approved` only on current independent approval with required evidence, `changes` for material findings or `stale` for changed content/spec, even if discovered before dispatch. Either role can return `blocked` for failure/missing prerequisites or `incomplete` for interrupted work. |
| `snapshot` | Evidence ID for the exact specification and Git content recorded in history. Echo on unchanged review. Record new identity on change. Empty for readiness or when unavailable on blocked/incomplete work. |
| `decision` | Compact outcome, reason and history pointer including latest applicable instruction, settings, start outcome and evidence. |
| `open`, `disputed`, `progress`, `resolved` | Arrays of stable required finding IDs. Include all open items, the materially disputed subset, those with new relevant evidence or justified corrective action, and verified closures respectively. At review account for every retained ID, including fixes verified in the preceding implementation. Empty arrays when none. Rewording is never progress. |
| `control`, `limit` | `continue`, `pause` or `stop` and the current positive integer total. Echo the checkpoint limit unless the user changed it for this task. |

A dispatched review consumes one attempt even on failure, interruption or stale
results. Include an observed dispatch in status only once. The v3 `pending`
checkpoint already includes it in `used`. A resumed submission completes the
original step. If a material dispute repeats without progress after examining
both positions, stop for a decision. Report both positions and the evidence.
Optional suggestions alone allow
approval. If changes are required at the cap, report the findings and submit
the receipt. Hold all edits and reviews, including small parent fixes, until
the user explicitly extends the total above usage.

**Finish** — recheck approval against current inputs and content. Report behavior,
validation performed and pending, observed role settings, fresh review identities,
attempts/limit, verdict and unresolved items. Preserve the uncommitted boundary
or follow authorized `file-pr` with scope, conditions, base, current evidence,
attempts used/limit and open checks. Submit `decision`, `control` and `result`
(`reported`, `stale` or `blocked`). If the user changed the total during this
step, record it in task history and include `limit` from version 2 onward.
Use `t3_submit_output` for finish in every version.
A completed approval stays closed on generic resume.

## Steering and pause

Accept progress queries and decisions in the task conversation at any phase.
Answer from the checkpoint and known events. Keep the current wait open.
Record the instruction ID before forwarding it once. Distinguish received,
queued, delivered, acknowledged and applied, citing worker evidence. Use
`mode: steer` for a live worker if supported. Check for completion races before
retry. Reconcile instructions at settlement and again before dispatch. For scope
changes refresh the brief, invalidate affected evidence and hold stale results.
Apply [review changes](models.md#review-rounds) once per instruction ID.
“Use 10 rounds” sets the total to 10. “Allow 2 more” then sets it to 12.
Report used/limit and remaining. If the cap now bars an operation,
prevent it or quiesce in-flight work and report any already applied changes.

Pause blocks new work immediately. Ask active work to quiesce, then account for
its actual outcome. On stop or fewer agents cancel unnecessary live tasks via
`task_cancel` with their current task IDs. Verify settlement and preserve partial
work. No replacements. Submit completed work with the requested control, or
`incomplete` if interrupted. A pause can also reserve a planned context handoff.
Wait for the accepted hold before starting a fresh session in this same thread.
No automatic context resets.

## Recover

Apply the [per-turn checks](#one-operation-per-turn). Read `show`, the exact
store entry, task-thread messages and activity, Git and pending output
requests. Recover the original user request, latest decisions, any
launch/send receipts and worker state. Check completed results via child history
or `task_status` after completion. A dispatch key alone cannot prove absence
across sessions. Reconcile worker, actual diff, spec, user controls and budget
before any new effect. If ownership is uncertain, preserve work and escalate.
For tracked direct work [verify the association](workspace.md#associate-existing-direct-work)
against the original task before resuming.

- **V3 dispatch or named assignment wait** — reconcile once on completion,
  interruption, restart or explicit recovery. A quiet thread alone needs no
  action. Compare the journal and `gate` before signalling. At `assign-<step>`,
  recover the reply for the exact `clientRequestId` from activity and child
  history, including after a crash before acknowledgment. Never attach the
  current key to IDs from a previous send. The journal excludes every settled
  task and run ID, including runs first seen at settlement. Send only the
  missing [handoff](#v3-handoff) signals. This also covers a completion before the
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
