# Linear start transition

Only the task orchestrator performs this transition. In mStack, tie it to
the first confirmed start of a full implementation assignment. Intake,
worktree preparation, Workflow start, legacy readiness and review never
qualify. For [inline execution](inline.md) skip delegate confirmation.
Verify the active main model, checkout and prerequisites and use the start
of the authorized first pass as confirmation, immediately before edits.

## Determine whether tracking applies

- A task supplied by `start-linear-issue` tracks that selected issue. Direct
  instructions, documents, or conversation can also explicitly select an issue
  for tracking while supplying their own implementation specification.
- Without that selection or an established association in this task's continuation,
  skip the step without Linear access, issue lookup, or issue creation. Incidental
  issue mentions, dependency links, and branch/title text do not select a tracker.
- A request to start a selected issue includes this status transition. Honor an
  explicit user instruction to leave Linear unchanged and record the skip. This
  authority covers only the start status, not comments, assignment, or other edits.

## Check selected issue eligibility

For a selected issue, verify current identity, team, target, all labels, status
and archive state before workspace preparation and again at the destination
or on resume, even when status writes are excluded or a previous start was
verified. Without a selected tracker, skip this lookup. Use the first match
and preserve status during eligibility checks.

| First match | Result | Reason |
| --- | --- | --- |
| Identity mismatch | Stop | Resolve the task, team or target conflict. |
| Manual Testing | Stop | Human execution requires explicitly revised scope to convert to agent work. |
| Deleted | Stop | No active issue. |
| Archived | Stop | Require an explicit reopening decision. |
| Terminal | Stop | Completed, canceled or duplicate issues require an explicit reopening decision. |
| Complete active evidence | Eligible | Continue within the existing status constraints. |
| Default | Stop | Resolve missing evidence. |

## Prepare before dispatch

Keep the UUID, identifier, team, target, labels, state ID/category and
observation time with the brief. Preserve a `user-skipped` or `verified`
outcome across runs. An existing Started state, including In Review or Ready
to Merge, satisfies tracking without a write. Never rearm it on a later
status change. Reconcile changes since selection before proceeding.

For an eligible pending issue in Triage, Backlog or Unstarted, use an
explicit user/repository mapping or the team's unique In Progress state.
Require a valid state ID in that team's Started category. Missing access,
missing evidence or ambiguous mappings block dependent work. Leave the
issue unchanged.

## Confirm the implementation run

Honor `next` first. When an immediate end is required, defer even the check
until a permitted wake or recovery. Otherwise check once with the dispatch
evidence. Never wait or poll for a start. On v3 follow the
[handoff](orchestration.md#v3-handoff).

Match the saved full request and dispatch key to the returned task ID,
child thread and dispatch run ID. For a follow-up require the new task ID
and `runId` for that message. Recover a missing reply or null `childRunId`
from the same request's activity and task evidence, using `task_status`
only after completion. Exclude prior or unrelated runs, including readiness.
Never substitute the latest run, a result run or the thread's overall status.

Use `t3_thread_read` with `view: "activity"` on the matched child. If it
delivers the terminal result, handle it now like a wake. Require affirmative
worker activity on the exact dispatch `runId`. In T3 0.1.18 the agent view
omits `visibility` for local items, `sourceThreadId` for the same thread
and `status` for completed items. Accept explicit equivalents. Reject
synthetic, inherited, forwarded, other-thread and host-generated items.

- **Assistant output** — a local `assistant_message` with `createdBy: "agent"`
  and nonblank text. Exclude input messages even when sent by an agent.
- **Command result** — a local completed `command_execution` with nonblank
  command input and output attributable to the worker. A request alone,
  an approval or a host notice cannot qualify.

Run metadata alone never proves execution. T3 can set `running` and
`startedAt` before provider startup and populate `executedModel` from thread
settings even for a dropped prompt. Require positive evidence for failure
before delivery, such as a confirmed queue cancellation or proof that the
only attempt was dropped. Missing activity alone leaves the start unknown.

| First match | Result | Action |
| --- | --- | --- |
| Conflicting evidence | Reconcile | Preserve the wait. Resolve the mismatch before effects. |
| Confirmed no dispatch | No start | Record rejection or interruption with empty IDs. |
| Exact dispatch + Pre-start | Yield | Preparing, queued or starting work keeps its wake. |
| Exact dispatch + Proven never started | No start | Preserve status on confirmed failure or cancellation before provider execution. |
| Exact dispatch + Exact run + Assistant output | Confirm | Record the start even if that run later failed or was interrupted. |
| Exact dispatch + Exact run + Command result | Confirm | Record the start even if no final reply arrived. |
| Default | Reconcile | Missing IDs or ambiguous failure leave start unknown. |

Record dispatch time, observed run start and evidence, and confirmation
time separately. If the exact provider start time is unavailable, label the
first observed activity as a bound. Keep pending work quiet until an allowed
event. Report unresolved evidence on recovery. Never redispatch to learn
whether a run started. A confirmed start triggers the following check even
when the worker has already stopped.

## Resolve, update, and verify

Check the latest instructions and recorded outcome before each effect.
For a confirmed pending start, refresh Linear identity, eligibility and
status immediately before mutation. Compare with the saved observation,
including the team mapping. On lost eligibility stop dependent work and
quiesce any live worker regardless of status permissions. For the write,
use the first match.

| First match | Result | Action |
| --- | --- | --- |
| Untracked | Skip | No Linear access. |
| Writes excluded | Skip | Keep the user restriction. |
| Verified | Preserve | Never repeat a verified start on resume or correction. |
| Unresolved write | Reconcile | Recover the original attempt and reread the issue. |
| Control hold | Hold | Honor pause or stop. No new mutation. |
| Ineligible | Hold | Preserve the status and report the eligibility blocker. |
| Started | Preserve | Record verified Started without claiming who changed it. |
| Changed | Hold | Preserve concurrent changes, including a different pre-start status. |
| Confirmed start + Unchanged pre-start + Mapped | Update | Change only the selected UUID's status to the resolved state ID. |
| Default | Hold | Keep status unchanged until the evidence is complete. |

Record the intended issue, state ID and dispatch in task history before
sending. Use a conditional update if supported. Otherwise minimize the gap
after the refresh. Check the mutation response and independently reread by
UUID. Verify identity, team and eligibility. Record the observed status and
time. Only a verified Started state satisfies tracking. A different Started
state can satisfy it without proof of our write. Preserve and report any
race. Never overwrite a concurrent decision to make the check pass.

## Recover a write

After an error, lost reply, crash or failed verification, reconcile history
and reread by UUID before further action. Treat an intent with no receipt
as uncertain. Apply the first match.

| First match | Result | Action |
| --- | --- | --- |
| Missing evidence | Hold | Report incomplete identity, eligibility or readback. |
| Ineligible | Hold | Preserve the current issue and report the blocker. |
| Started | Verify | Record verified tracking without attributing the change. Never resend. |
| Changed | Hold | Preserve the concurrent decision. |
| Proven no effect + No outstanding request + Unchanged pre-start | Recheck | Once the blocker clears, recheck the original start, authority and every write condition before retry. |
| Default | Hold | An unchanged issue alone cannot prove a write failed. |

On hold, report the gap and [retain the assignment and result](recovery.md)
until reconciliation or explicit waiver of the status change. Never reset
status on failure or send the task again to repair tracking.

Completion status is owned by Linear's GitHub automation on merge. This step never
marks an issue Done or configures that integration.

Primary references: [Linear issue updates](https://linear.app/developers/graphql#creating-editing-issues)
and [team workflow statuses](https://linear.app/docs/issue-property#issue-status).
