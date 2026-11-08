---
name: execute-task-stack
description: Coordinate an ordered queue of development tasks in separate T3 threads, with per-task models, requested PR publication, and verified merges before advancing. Use for sequential task stacks in one repository and integration branch, including pause and resume.
---

# Execute Task Stack

Keep this thread as the coordinator. Run one item at a time through implementation,
review, requested publication, and integration. Start the next item only after a
fresh forge read and fetched integration ref prove the preceding PR has merged
into the intended target. An agent's final answer, green checks, or tracker Done
status does not satisfy that boundary.

Support any positive queue length in one repository and integration branch.
Dependency discovery, DAG scheduling, parallel tasks, and cross-repository queues
are outside this skill. Repository rules own validation, merge policy, and roles.

## Establish or recover the queue

For a new queue, read [intake](references/intake.md) to resolve the ordered task
briefs, role settings, limits, authority, and installed dependencies. Read
[T3 execution](references/t3-execution.md) before launching anything: top-level
task completion and PR events must support the requested unattended lifecycle.
Report missing support explicitly; a skill cannot supply a background runtime.

Before the first mutation, establish the durable
[checkpoint](references/checkpoint.md). On resume, read it first and reobserve
the active item's actual thread, Git, PR, and watch state before acting. Recover
existing work and consumed budgets; neither a new turn nor a changed task title
creates another queue or item.

## Process the current item

1. Verify the queue is running, all predecessors are `merged`, and no task writer,
   review, publication, or integration operation remains live. Refresh this item's
   specification/eligibility through its intake contract; resolve material changes.
2. Fetch the integration branch and record its full SHA and predecessor merge
   evidence. Launch this item in one new top-level T3 thread and isolated worktree
   under [T3 execution](references/t3-execution.md). Bind the worktree through the
   launch tool, and pass the complete task brief, resolved settings, authority,
   and base receipt. Implementation and corrections stay in that task's main thread.
3. Wait for actual task delivery, including its independent reviews and
   continuations. Let `execute-task` own the loop and `file-pr` own requested
   commit/push/PR creation or reuse. The coordinator verifies their evidence;
   it does not implement, conduct a competing review loop, or publish the task itself.
4. For a delivered PR, follow [integration](references/integration.md): verify
   current head/base, review and validation evidence, required forge gates, and
   mergeability. When gates are pending, checkpoint, watch, and yield according
   to the host. Failed gates or material decisions block downstream work.
5. Merge only within the recorded authority and repository policy. Reobserve
   the forge and fetched target, including after an uncertain mutation reply.
   Record `merged` only with verified integration evidence. Then remove obsolete
   watches, checkpoint the next position, and process that item automatically.

For execution-only requests, the first item can reach a reviewed uncommitted
proposal. Prepare its concrete publication/merge proposal before asking for
missing authority, and keep downstream items queued. Publication without merge
authority similarly stops at the concrete PR. Preserve existing scoped authority
through every continuation; no repeated permission request is needed.

## Pause, stop, and finish

Use the checkpoint's pause/stop procedure to prevent subsequent launches and
mutations, quiesce active work, and remove obsolete watches while preserving task
worktrees. Waiting on a supported event differs from a blocker or user pause.
Resume retains order, identities, requested/effective models, authority, findings,
and budgets. A blocker needs its cause resolved; an exhausted limit needs an
explicit extension. Generic resume does not restart a completed queue.

Report each item's state with its task thread link, PR link when present, verified
merge/base evidence, and remaining action. Include effective role selections,
consumed review/recovery budgets, blockers, and actual validation limits. Completion
means every item is verified merged. Unwatch any PR still owned by the coordinator
before final handback; keep watches only for an ongoing event-driven wait.
