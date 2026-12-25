# Route and verify a single task

## Find its owner first

Read [preflight](orchestration.md#preflight). Verify the intended T3 project,
repository identity, project root, current thread and Git checkout using
`t3_project_read`, `t3_worktree_status`, Git and the applicable thread records.
Confirm the installed executor, references and workflow remain readable after
restart and from the task worktree. Preserve existing settings and work.

Use the project ID plus Linear UUID or a stable direct task key recorded with
the source request. Before minting a direct key, recover any prior receipt for
that request. Consult thread history, the [native checkpoint](orchestration.md#start-once),
project threads and worktrees, including interrupted launches. Read a candidate
thread before using it. A title, slug or substring cannot establish identity.
A complete identifier in the branch's issue position can corroborate an issue
association under repository conventions. Conflicting evidence requires resolution.

- **Existing task** — inspect the owner's run, current work and branch. Use the
  same thread for status, steering, source refresh or recovery. From elsewhere,
  relay new instructions once with a stable request ID via `t3_thread_send`
  and return its link. A repeated start alone needs no new message. Preserve the
  owner even if the source title changed or this request says “in this thread”.
- **New task** — choose a new ordinary visible task thread unless the user
  specifically requests this one. Conversation length, checkout mode and prior
  routing choices never decide. Keep the planner's title, attachment, model and
  availability intact. A different attachment blocks an in-place start only.

## Prepare a new binding

1. Honor user/repository naming rules. For Linear use the canonical identifier
   as task title and lowercase identifier plus compact source slug for the branch.
   For direct input use a short title and branch slug. Treat titles as data,
   normalize punctuation and whitespace and validate with `git check-ref-format --branch`.
2. Require a commit. Use the requested base, repository rule, then verified
   default branch. For independent work with a remote, verify remote HEAD,
   record the exact remote/tracking ref and observed SHA, use e.g. `origin/main`
   and `startFromOrigin: true`. For requested local, unpublished dependent work
   or a repository without a remote, capture the full local base SHA and use
   `false`. Check the T3 default and specify the selected policy. Resolve missing
   required remotes or ambiguous bases before launch.
3. Check exact and prefix collisions in local and relevant remote refs, Git
   worktrees and `t3_worktree_list`. Preserve conflicts and stop on incomplete
   checks. Capture setup actions and required prerequisites. A worktree gets
   the selected commit. Uncommitted planning material travels in the brief.
4. Compose the [continuation](continuation.md) with the actual values.
   - **New thread** — record the exact launch payload and stable
     `clientRequestId` in T3 history before dispatch. Call `t3_thread_launch`
     with the project, title, `generateTitle: false`, message and
     `workspaceStrategy: {type: "worktree", branch, baseRef, startFromOrigin}`.
     Inherit the orchestrator settings unless explicitly selected. Omit
     `workflowRun` so this remains an ordinary conversation. Read the returned
     thread, verify project/title/attachment, retain IDs and return its link
     verbatim. No wait for implementation in the planner.
   - **In this thread, unattached** — verify the ordinary project checkout.
     Rename through `t3_thread_update`, verify the exact title, give a recovery
     request and explain the automatic continuation. Call `t3_worktree_handoff`
     with branch, baseRef, startFromOrigin and nonempty continuationPrompt.
     Retain setup defaults. Handoff is the final tool call.
   - **Already bound to this task** — skip creation and handoff. Verify below.

## Verify at the destination

Match the launch/handoff record and stable identity against actual T3 project,
thread, worktree path, Git top-level, shared repository and branch. Verify the
[creation commit](base-verification.md), ancestry on resume and task-required
setup completion. Set or verify the task title here. Retain the actual branch,
original base and unrelated changes. Record the observed results and unresolved
prerequisites. Preserve mismatches and stop dependent work without renaming a
branch, resetting, or creating a checkout in the shell.
