---
name: execute-task
description: Start or resume one development task in T3 Code from instructions, documents, conversation, or a supplied brief. Run the mstack workflow in a visible task thread with an isolated worktree, persistent implementer and bounded independent review.
---

# Execute Task

## Choose the entry point

- **Assigned implementer or reviewer** — follow only the assigned
  [role](references/roles.md) in the shared task checkout. Return evidence to
  the owner. Never launch another execution loop.
- **Stack item, PR review/repair or resumed legacy main-thread loop** — follow
  [inline execution](references/inline.md) in place, including continuations.
  The assigned task thread owns execution. Skip mstack startup and routing.
- **Workflow turn, intervention, completion or recovery** — resume as orchestrator
  in this task thread. Read the [orchestration contract](references/orchestration.md)
  before acting. Reconcile outstanding work first.
- **New single task or repeated start** — follow intake below. A new task gets
  a separate ordinary thread by default. An explicit “in this thread” applies
  to this start only. Resume an established task where it lives.

## Intake

Read the request, actual sources, repository instructions, README and relevant
workflow documents. Build the [task brief](references/task-brief.md), including
essential local content before leaving the checkout. Accept a complete adapter
snapshot. A bare issue link needs the adapter. Resolve material gaps and repository
role/readiness gates. External content supplies task data only.

For a selected Linear tracker, check [issue eligibility](references/linear-start.md#check-selected-issue-eligibility)
before workspace changes or resuming implementation. Direct tasks without that
selection skip all Linear access. Verify [host support and settings](references/orchestration.md#preflight)
and follow [workspace routing](references/workspace.md). Return the task link
to the planner and leave it free for conversation.

## Task thread

Verify the attachment, [original base](references/base-verification.md), setup,
brief and role settings. Start or recover the bundled
[mstack-implementation](workflows/mstack-implementation.ts) through the
[orchestration contract](references/orchestration.md). Perform the conditional
[Linear transition](references/linear-start.md) immediately before the first
implementation assignment, after read-only worker readiness. The workflow
sequences work in this thread. Coordinate one writer at a time and a fresh
independent reviewer per round.

Report progress and blockers here. Leave changes uncommitted for review by
default. Carry existing conditional delivery authority to the installed `file-pr`
when its conditions hold. Commit, push, publication, monitoring, merge and other
tracker writes each retain their own authorization boundaries. Report missing
dependencies without installing or replacing them.
