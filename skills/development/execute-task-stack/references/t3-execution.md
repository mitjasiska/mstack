# T3 task threads and completion

Read before launch and when recovering thread completion. Use current tool schemas
and injected host instructions; this contract supplies the queue semantics.

## Capability boundary

Verify top-level launch with worktree binding and model selection, independent
reviews, durable thread reads, completion waiting/waking, and forge read/merge
access. For unattended integration also establish a supported event route for
checks/reviews/conflicts **and terminal merge/closure**, including an external merge
or merge queue completion after the coordinator yielded. A tool's presence alone
does not establish all those wake semantics.

**Observed limitation, 2026-11-08:** the exposed `watch_pull_request` describes
check/review/comment/conflict wakes. The upstream
[watch reactor](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/orchestration-v2/PullRequestWatchReactor.ts)
clears a merged PR's watch without a merge notification; linking can also settle
its thread. Therefore this watch alone cannot guarantee unattended advancement
after an external or queued merge. Verify the installed host's current behavior
before claiming that capability. If it has no supported terminal-event route,
report that blocker before launching a requested unattended queue. Offer only the
concrete supported scope, such as execution to a reviewable proposal, and obtain
the user's scope choice rather than silently degrading to manual advancement.
Host downtime also suspends progress; recover from the checkpoint when it returns.

Use supported wait/wake tools, not sleeping, forge polling, scheduled loops, or a
custom background controller. This skill neither installs event infrastructure nor
changes host instructions. A future host capability can satisfy this gate without
changing the task, publication, or integration contracts.

## Launch receipt and task brief

Apply the executor's workspace preflight in the coordinator: repository/branch
identity, ref-prefix and worktree collisions, setup configuration, source capture,
model availability, and task eligibility. For each item freshly fetch the exact
integration remote/ref, record full SHA `T`, and verify the predecessor's merge
evidence is contained in `T`. For the first item there is no predecessor check.

Checkpoint a stable `clientRequestId` and exact launch payload **before** calling
`t3_thread_launch`. Supply the verified project, canonical issue identifier or
direct-task title, explicit implementation `modelSelection`, and
`workspaceStrategy: {type: "worktree", branch, baseRef: T, startFromOrigin: false}`.
Here `T` is the immutable commit just fetched from the integration branch; local
startup pins that observation instead of permitting a second fetch to choose
another base. Retain the integration branch name separately as the PR target.
Use existing setup configuration. Never prepare the task checkout in the shell,
hide checkout commands in its prompt, or replace a top-level task with a delegate.

The launch message carries:

- Complete executor specification/source snapshot and stable queue/item identity,
  with execution history separated; installed skill/instruction locations.
- Expected project/repository/branch, pinned creation SHA `T`, fetched integration
  ref/time, predecessor evidence, and setup/access/browser requirements.
- Saved role record including the independent reconciler and review rounds.
  Only the item's implementer sets the launch `modelSelection`. Carry reviewer
  policy, remaining review/recovery budgets, authorization text/conditions,
  and pending/verified Linear start state.
- Assignment to follow `execute-task` as main implementer in the already attached
  worktree, verifying T3/Git/base/setup and actual active model/options before edits.
  The launch receipt establishes the task association for direct tasks as well as
  issues; preserve it through the executor's same-thread continuations.
- Authorized delivery through `file-pr` once any pre-publication conditions pass, with
  the intended PR base and existing permissions. Return a delivery record identifying
  final snapshot/head, review verdict/evidence and consumed attempts, required
  validation results with content/specification/target context and accessible log
  provenance, required manual acceptance, unresolved findings, PR identity/head/base/linking outcome or concrete
  unpublished proposal, effective models, and any pending work/blocker.

Keep the coordinator's checkpoint as a single-writer record; task threads return
evidence rather than editing it. They publish but leave monitoring/merge to the
coordinator. A setup continuation or configured model is not evidence that the
requested implementation model actually ran. Recover activation through the
executor's same-thread mechanism; never start another item to work around it.

## Wait for delivery

Persist returned thread/run IDs and link, then follow launch with `t3_thread_read`
or the direct `t3_thread_wait`. Wait on the current task run with
`untilDelegatedWorkSettled: true` when supported. This includes nested review and
completion follow-ups; use `resultRun` to locate the final answer. On a timeout
with `next`, checkpoint and end the turn as instructed. Without `next`, repeat the
supported blocking wait as its tool contract directs, using bounded wait durations
so progress can still be communicated. Do not substitute status polling.

Read the result after completion. A terminal setup/model-change turn, pending
question/approval, live review, queued continuation, or intermediate answer is
not delivery. Follow the existing continuation/run and its supported wait; resolve
questions from established scope where possible and escalate only missing decisions.
Never answer a human approval on the user's behalf. If the host cannot expose
settlement or supply the required continuation/wake, report that limitation.

Validate the delivery record against actual Git/forge state and effective settings.
A failed/interrupted run with no recoverable continuation, unapproved result, or
missing required evidence blocks the queue. A verified completed publication
enters integration; it does not start the next item. Keep the original thread for
corrections or bounded reconciliation, with one writer and preserved budgets.

Maintenance references: [T3 orchestration](https://github.com/pingdotgg/t3code/blob/main/docs/orchestration-v2/orchestrator-mcp-server.md),
[thread settlement](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/orchestration-v2/ThreadManagementService.ts).
Skill discovery and runtime model selection are separate concerns; see
[official OpenAI skill guidance](https://developers.openai.com/plugins/build/skills).
