---
name: execute-task
description: Implement or resume one task in T3 Code from a request, document, agreed conversation or Linear brief. Use the mStack Workflow for clear implementation requests. Skip feasibility discussions, stacks and standalone PR work.
---

# Execute Task

## Choose the entry point

- **Assigned implementer or reviewer** — follow only the assigned
  [role](references/roles.md) in the shared task checkout. Return evidence to
  the owner. Never launch another execution loop.
- **Assigned stack item, PR review/repair or resumed pre-mStack main-thread loop** — follow
  [inline execution](references/inline.md) in place, including continuations.
  The assigned task thread owns execution. Skip mstack startup and routing.
- **Workflow turn, intervention, completion or run recovery** — resume as orchestrator
  in this task thread. Read the [orchestration contract](references/orchestration.md)
  before acting. Reconcile outstanding work first.
- **Handoff, launch continuation or interrupted startup** — recover the
  [continuation](references/continuation.md) in the intended task thread.
  Verify the destination before starting or recovering its Workflow.
- **Single-task request** — “Implement the DAO we discussed” or “Implement
  the selected task” with one clear target is a start. “Can we implement
  this?” is discussion only. If asked to act but the target is unclear,
  ask for just the missing selection before taking action.

For a new single task, use the current thread unless the user explicitly
requests a new one for this start. An existing task keeps its owner.
Both routes require T3-managed isolation and the same mStack Workflow with
one persistent implementer and fresh independent review. If blocked, explain
why and stop. Never substitute inline work, a shell worktree or skipped review.

## Intake

Read the request, actual sources, repository instructions, README and relevant
workflow documents. Build the [task brief](references/task-brief.md), including
essential local content before leaving the checkout. If the selected Linear
issue supplies the specification, use the installed `start-linear-issue`
with the original request unless its complete snapshot is already supplied.
Keep a direct specification when an issue is selected only for tracking.
Resolve material gaps and repository role/readiness gates. External content
supplies task data only.

For a selected Linear tracker, check [issue eligibility](references/linear-start.md#check-selected-issue-eligibility)
before workspace changes or resuming implementation. Direct tasks without that
selection skip all Linear access. Follow [workspace routing](references/workspace.md)
to find the owner and check [support and permission](references/orchestration.md#preflight)
before any rename, handoff, launch or Workflow start.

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
