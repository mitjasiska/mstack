# Launch, handoff and recovery

For either [workspace route](workspace.md), send a complete [brief](task-brief.md)
with separate specification and execution context. Include the following.

- Stable key and source provenance, expected title, target project/repository,
  branch, requested base ref, remote policy and observed tracking ref/SHA or
  pinned local SHA. Include essential source content, including local drafts.
- Installed `execute-task/SKILL.md` location, repository instructions, setup
  state, validation requirements and browser access/environment for web work.
- Explicit user constraints and delivery conditions, resolved role selections
  and provenance, host compatibility, review policy, total cap and used attempts.
  Carry tracker identity, user status constraint and pending/verified/skipped
  start outcome only when tracked.
- Assignment to be the **visible orchestrator of this already requested task**
  in this thread. Read the executor, verify the destination and continue through
  [start once](orchestration.md#start-once). The workflow owns sequencing here.
  Never launch another task or repeat handoff. Only the orchestrator performs
  the conditional Linear start after readiness, just before first implementation.

Keep the launch request and receipt, including thread/run IDs and returned link,
in T3 history. A lost reply or interruption banner leaves the outcome unknown.
Inspect the destination, setup, branches, worktrees, activity and pending messages.
Recover a lost launch with the same request ID and identical payload only when
needed. Preserve orphaned/conflicting state. A scheduled continuation can precede
setup completion. Failed/skipped scheduling can still leave a valid attachment.

If continuation did not start, use `$execute-task Resume this task` in the matching
thread or repeat the starter for a source refresh. Recover verified values and
the original instructions from history. Preserve unknowns and verify actual
state before any retry. For an existing run, use [step recovery](orchestration.md#recover)
including the latest decisions, settings, dispatch IDs and outstanding results.
