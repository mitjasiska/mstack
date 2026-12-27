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
- Require same-thread handoff if still needed, continued
  agent turns, structured output, shared T3 delegates, follow-up, steering and
  completion wakes. Check repository readiness for each role. A host requiring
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
  version 2. Keep the same `mstack/v1/` key prefix for both versions. Resume
  version 1 runs with their saved counts, including the original fallback
  of five when the initial payload omitted `limit`. Conflicting or missing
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

**Pending Linear start only** — first give the persistent implementer a read-only
readiness assignment using the settings below and `<dispatch>/readiness` as
request ID. Check Git, setup, role eligibility and actual active model/options.
Recover that child from history on interruption. When settled, verify the run
and unchanged configuration, perform the [conditional transition](linear-start.md)
and retain the observed outcome. Only then send the implementation assignment
to that same child with the original dispatch key. A failed gate preserves the
worker and blocks edits. Record its IDs if blocked. Skip this extra turn for
untracked, verified or user-skipped starts.

1. Report phase, active work, attempts used/limit, open findings and blockers.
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
   Follow-up sends can return without a delegation `next`. Use the host's
   completion wake or supported thread wait and honor any end-turn instruction.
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
5. Follow the delegate's `next` exactly, including ending the turn without
   submitting output for a pending worker. Use completion events. No polling,
   watchers or sleep loops. Check actual run settings and result on completion.
   A question, queued send or approval request leaves the work pending. Keep
   one active worker. Record task, child and run IDs, link, delivery and evidence
   in thread history. Only the orchestrator submits workflow receipts.

Use `t3_thread_configure` readback and actual run/session evidence for model
verification. Have workers confirm settings before editing or reviewing. Apply
changes prospectively. Reconfigure an idle implementer only where supported,
preserving modes and verifying its next run. Check any required parent selection
separately. Never count future configuration as active. Report unsupported or
unverifiable settings and preserve the original worker and budget.

## Assess and submit

Match findings by underlying problem with stable IDs. Retain classification,
location, failure, impact, applicable rule, evidence and disposition in history.
Accept required corrections, mark fixed only on verification, decline optional
or unsupported suggestions with reasons and retain unresolved material disputes.
Reconcile all previous defects and required checks independently of a new verdict.
Finish available verification and report missing evidence, environment and owner.
Do not start a review solely to wait for access.

After settlement, report the outcome and call `t3_submit_output` for the
**current** request. Return these fields for implementation and review.

| Field | Value |
| --- | --- |
| `dispatch` | Exact step key from the checkpoint. |
| `taskId`, `child` | Actual delegate task ID and persistent child thread ID. Both empty only before dispatch. For parent-only small corrections use the current run ID and task thread ID. |
| `result` | `ready` after implementation and validation. Review returns `approved` only on current independent approval with required evidence, `changes` for material findings or `stale` for changed content/spec, even if discovered before dispatch. Either role can return `blocked` for failure/missing prerequisites or `incomplete` for interrupted work. |
| `snapshot` | Evidence ID for the exact specification and Git content recorded in history. Echo on unchanged review. Record new identity on change. Empty only if unavailable on blocked/incomplete work. |
| `decision` | Compact outcome, reason and history pointer including latest applicable instruction, settings, start outcome and evidence. |
| `open`, `disputed`, `progress`, `resolved` | Arrays of stable required finding IDs. Include all open items, the materially disputed subset, those with new relevant evidence or justified corrective action, and verified closures respectively. At review account for every retained ID, including fixes verified in the preceding implementation. Empty arrays when none. Rewording is never progress. |
| `control`, `limit` | `continue`, `pause` or `stop` and the current positive integer total. Echo the checkpoint limit unless the user changed it for this task. |

A dispatched review consumes one attempt even on failure, interruption or stale
results. While a receipt is outstanding add its observed dispatch to recorded
usage exactly once. A resumed submission completes the original step. Repeated
material dispute after both positions were examined without progress stops for
a decision. Report both positions and evidence. Optional suggestions alone allow
approval. If changes are required at the cap, report the findings and submit
the receipt. Hold all edits and reviews, including small parent fixes, until
the user explicitly extends the total above usage.

**Finish** — recheck approval against current inputs and content. Report behavior,
validation performed and pending, observed role settings, fresh review identities,
attempts/limit, verdict and unresolved items. Preserve the uncommitted boundary
or follow authorized `file-pr` with scope, conditions, base, current evidence,
attempts used/limit and open checks. Submit `decision`, `control` and `result`
(`reported`, `stale` or `blocked`). If the user changed the total during this
step, record it in task history and include `limit` in version 2 receipts.
A completed approval stays closed on generic resume.

## Steering and pause

Accept progress queries and decisions in the task conversation at any phase.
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

- **Running or waiting for agent output** — reuse live work and its wake.
  Recover the completed result even after a clear. If idle, request the owed
  output in this task thread once. On `invalid_request` inspect acceptance.
  If T3 issues a correction request, submit the same reconciled result to that
  request. A quiet interval can expire while a delegate is working. Defer
  the receipt until settlement even on a correction turn. If the engine pauses,
  resume the step with the existing result. Never repeat edits, dispatch or
  publication to recreate a receipt.
- **Engine paused** — after reconciliation use `t3 workflow resume "$run"`
  for the interrupted step. It can ask again with the same dispatch identity.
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
