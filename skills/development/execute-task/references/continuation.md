# Launch, handoff and recovery

For either [workspace route](workspace.md), send a complete [brief](task-brief.md)
with separate specification and execution context. Include the following.

- Stable key and source provenance, expected title, target project/repository,
  branch, requested base ref, remote policy and observed tracking ref/SHA or
  pinned local SHA. Include essential source content, including local drafts.
- Installed `execute-task/SKILL.md` location, repository instructions, setup
  state, validation requirements and browser access/environment for web work.
- Original user wording, chosen route, task-scoped permissions and any answers,
  explicit user constraints and delivery conditions, resolved role selections
  and provenance, host compatibility, review policy, total cap and used attempts.
  Carry tracker identity, user status constraint and pending/verified/skipped
  start outcome only when tracked.
- Assignment to be the **visible orchestrator of this already requested task**
  in this thread. Read the executor, [verify the destination](workspace.md#verify-at-the-destination)
  and continue through [start once](orchestration.md#start-once).
  The workflow owns sequencing here.
  Once attached, skip both creation tools. Only the orchestrator performs
  the conditional Linear start after readiness, just before first implementation.

For automatic handoff, leave the complete continuation in the current thread
before the final call so the next turn can recover it even without a prompt
argument. For launch include it in the first message. Keep request and receipt,
including known thread/run IDs and returned link, in T3 history.
A lost reply or interruption banner leaves the outcome unknown.
Inspect the destination, setup, branches, worktrees, activity and pending messages.
Leave pending preparation, setup and scheduled continuations alone. Recover a
lost launch with the same request ID and identical payload only when needed.

Retry a handoff only when T3 activity and Git confirm it settled without
creating a branch, worktree, attachment or pending continuation. Only the
original thread, still unattached at the same project root, can take this
exception to the expected destination check. Recheck task identity, base
selection, collisions, eligibility, permission and [preflight](orchestration.md#preflight).
Use the recorded arguments and brief unchanged, with handoff last. Reconcile
unknown outcomes. Stop on partial effects, conflicts or failed checks.

If attached but continuation did not start, a local resume or the
[one recovery message](workspace.md#find-its-owner-first) from elsewhere
continues at destination verification. Recheck for pending work and a run first.
Repeat the starter for a source refresh. Recover verified values and
the original instructions from history. Preserve unknowns and verify actual
state before any retry. For an existing run, use [step recovery](orchestration.md#recover)
including the latest decisions, settings, dispatch IDs and outstanding results.
