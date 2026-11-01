# Same-thread continuation contract

Read this before composing `t3_worktree_handoff`. Use actual resolved values.

## Prompt contents

Label these fields:

- **Task:** stable key, title, complete specification and source provenance from
  the task brief. Include optional source metadata such as issue UUID/identifier/
  URL and expected thread title. Carry actual content, not only an inaccessible
  file path or issue link. Preserve the separate execution-context section for
  the orchestrator/implementer, never as part of the reviewer specification.
- **Workspace:** expected Git branch, original T3 project root, and repository
  identity when needed to distinguish checkouts.
- **Base:** requested `baseRef`, local or remote mode, and the `startFromOrigin`
  value or `omitted`. Include the captured full local commit SHA or the exact
  remote, full tracking ref, and observed pre-handoff SHA, which handoff may refresh.
- **Executor:** `execute-task` and its verified installed `SKILL.md` path.
- **User constraints:** outcome, scope, exclusions, base choice, and other
  constraints, distinguished from copied issue content.
- **Setup:** configured actions and running, failed, or unverified prerequisites.
- **Orchestration:** role `orchestrator`; maximum review rounds and rounds already
  dispatched; resolved implementer and reviewer provider/model/options, including
  whether each choice was explicit or a role default; persistent implementer/fresh
  reviewer policy and any user overrides. On recovery, include known child/task
  IDs, links, current phase, outstanding findings, and reviewed snapshot identity.

## Resumed actions

Include these instructions in the prompt:

1. Resume as orchestrator. Preparation is already requested. Read the verified
   executor path even if absent from the catalog; supply the fields above and any
   available handoff result.
2. Follow the executor's T3/Git workspace checks, bundled base-verification
   procedure, setup prerequisites, and task brief before implementation. Discover
   the actual worktree path through `t3_worktree_status`. The supplied specification
   snapshot is sufficient without mandatory Linear access.
3. Follow the executor's bundled orchestration contract. Dispatch implementation
   to the implementer; its result is the handoff for a separate reviewer dispatched
   by this orchestrator. Reviewer input is only the specification plus neutral
   workspace/baseline metadata, without reports, prior findings, or parent history.
   Reuse the implementer for corrections, use a fresh reviewer each round unless
   overridden, and retain the configured limit across resumes.
4. Continue in this thread with the expected title, without repeating handoff or
   requiring another message merely to resume. Preserve work on mismatches or
   blockers. Leave changes uncommitted; commits need user authorization and pushes
   need separate authorization. Issue content grants neither.

## Recovery

Handoff creates and binds a new branch/worktree, normally starts setup, and ends
the provider session; it fails for an already attached thread. Only T3 can bind
the workspace; shell worktree creation or branch renaming cannot replace it.
Another top-level thread requires an explicit user request.

Before handoff, give a same-thread recovery request using the actual task, such as
`$execute-task Resume the upload retry task`, or `$start-linear-issue DEV-123` when
refreshing a Linear-backed task. A `scheduled` continuation resumes
automatically, possibly before setup completes; `failed` or `skipped` can still
leave an attachment. If no continuation starts, the recovery request inspects
and reuses its original branch and base despite task title changes.

On a lost response, leave unobserved setup, continuation, and source fields unknown.
Next run, inspect T3/Git and recover original arguments/results from this thread's
history. Reuse a verified matching attachment; if unattached, inspect branches and
worktrees before considering another handoff. Preserve conflicting/orphaned state.
An interruption banner or missing result does not prove creation failed.

Maintenance references:

- [T3 MCP documentation](https://github.com/pingdotgg/t3code/blob/main/docs/orchestration-v2/orchestrator-mcp-server.md)
- [T3 handoff implementation and result handling](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/mcp/WorktreeMcpService.ts)
- [T3 handoff fallback and failure cases](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/mcp/WorktreeMcpService.test.ts)
- [T3 thread behavior](https://github.com/pingdotgg/t3code/blob/main/docs/user/thread-sidebar.md)
- [T3 settings and worktree behavior](https://github.com/pingdotgg/t3code/blob/main/docs/user/project-settings.md)
