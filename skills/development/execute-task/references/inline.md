# Existing main-thread execution

Use only for an existing PR review/repair or a resumed
main-thread task that predates mstack. The task thread running `execute-task`
owns this loop. Keep the caller's workspace, scope, delivery route, settings,
authorization, evidence, remaining budget and stop conditions. No mstack
dependency, Workflow receipts, separate writer or new task thread.

## Verify and resume

1. Recover the [brief](task-brief.md), role assignments and execution record
   from the caller and task history. For a selected tracker, check
   [eligibility](linear-start.md#check-selected-issue-eligibility) before
   preparation or resumed implementation. Review alone never starts an issue.
2. Verify the caller's T3 project, task association, Git root, branch, pinned
   base and setup. Apply [base verification](base-verification.md) for a task
   branch. For PR work use the caller's verified PR head and checkout procedure.
   Reuse matching attachments. Preserve unrelated work and stop on ambiguity.
3. Use the [role settings](orchestration.md#role-settings) and review counts
   from the caller. Only a new PR assignment needs initial resolution.
   Apply [review rounds](models.md#review-rounds) at startup and on steering.
   Preserve existing review choices and verify support for the roles needed.
   The implementation selection belongs to this task
   thread. Before edits compare the actual run/session settings with the request
   and `t3_thread_configure` readback. For a supported change, configure this
   thread while preserving modes. Verify readback, queue the continuation on
   this thread with `t3_thread_send` and end the turn. For pending same-thread
   handoff, include it in the caller's continuation instead. Carry the inline
   assignment and complete record. Verify activation in the subsequent run.
   Resolve missing evidence instead of queuing repeatedly.
4. Recover live or completed operations before retry, including pending setup,
   review, Git and publication results. Record task, branch, verified base,
   selections, phase, review IDs, attempts used/limit, snapshot and finding
   dispositions in task history. Recover [check evidence](roles.md#validation-evidence)
   and reassess it before reuse. Recheck affected behavior within the assignment.
   Reuse an existing review and its completion event. Preserve holds,
   exhausted limits and completed outcomes on resume.

## Execute within the assignment

- Before edits or review, check the current total against all dispatched
  attempts, including interrupted ones. At the limit return open findings and
  hold until the user explicitly extends it above usage.
- For authorized implementation, perform the conditional [Linear start](linear-start.md)
  immediately before the first pass. Implement and validate in this main
  thread following the [implementer contract](roles.md#implementer). For a
  review-only request skip edits and return the review result to the caller.
- When review is required and budget remains, record the exact specification,
  HEAD, staged, unstaged and relevant untracked content. Dispatch only a fresh
  [reviewer](roles.md#reviewer) in the shared checkout with verified settings,
  separate neutral check evidence and no inherited conversation. In T3 use
  `delegate_task` with role `review`, the
  [reviewer title](orchestration.md#delegate-titles) for this task's next
  attempt, shared isolation and the saved reviewer target/options. Check caller
  and host brief restrictions before dispatch. Resolve conflicts explicitly.
  Charge each dispatch once, including failures. Follow `next` and completion
  events, preserving IDs through interruptions. Never edit during review.
- Verify unchanged scope and content, reconcile prior findings and required
  validation, and assess the independent result. Use stable IDs and retain
  evidence for accepted, fixed, declined and disputed findings. Stop on valid
  approval, blocker, repeated dispute without progress, user stop or exhaustion.
  Cancel unnecessary live delegates by task ID. Return open findings and
  checks without extra edits. Otherwise make required corrections in this
  main thread, validate and repeat review within the remaining allowance.
- Hand the result back in the caller's format, including current evidence,
  settings, attempts used/limit, verdict and unresolved work. Honor conditional delivery
  through `file-pr` for authorized legacy task publication, applying the
  [blocked review rule](orchestration.md#draft-after-a-blocked-review) to a
  pending draft without Workflow receipts. An existing PR
  stays with its repair owner and branch. Preserve the uncommitted boundary
  until the relevant user authorization and delivery conditions hold.
