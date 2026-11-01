# Same-thread continuation contract

Read this before composing `t3_worktree_handoff` or a main-thread model-change
continuation. Use actual resolved values; neither route starts a new task.

## Prompt contents

Label these fields:

- **Task:** stable key, title, complete specification and source provenance from
  the task brief. Include optional source metadata such as issue UUID/identifier/
  URL and expected thread title. Carry actual content, not only an inaccessible
  file path or issue link. Preserve the separate execution-context section for
  the main task agent, never as part of the reviewer specification.
- **Workspace:** expected Git branch, original T3 project root, and repository
  identity when needed to distinguish checkouts.
- **Base:** requested `baseRef`, local or remote mode, and the `startFromOrigin`
  value or `omitted`. Include the captured full local commit SHA or the exact
  remote, full tracking ref, and observed pre-handoff SHA, which handoff may refresh.
- **Executor:** `execute-task` and its verified installed `SKILL.md` path.
- **User constraints:** outcome, scope, exclusions, base choice, and other
  constraints, distinguished from copied issue content.
- **Setup:** configured actions and running, failed, or unverified prerequisites,
  including browser tools, app access/environment, and browser instruction pointers
  for web tasks. Preserve the browser validation request in the specification.
- **Execution:** main task agent is implementer and coordinator; maximum review
  rounds and attempts already dispatched; resolved main-thread implementation and
  reviewer provider/model/options, including explicit/default provenance. Distinguish
  observed active-run settings from configured next-run settings awaiting verification.
  Carry reviewer policy, host compatibility evidence, and explicit overrides. On
  recovery include reviewer identity, task/run IDs, links, phase, findings/dispositions,
  and reviewed snapshot identity. Reuse does not imply sharing this payload with review.
- **Linear start, when tracked:** selected issue identity/team, user status constraints,
  and pending/verified/user-skipped outcome with observed status and time. Preserve
  this for the main agent; untracked direct tasks need no Linear fields.

## Resumed actions

Include these instructions in the prompt:

1. Resume as the main implementer and coordinator. Preparation is already requested.
   Read the verified executor path even if absent from the catalog; supply the fields
   above and any available handoff result.
2. Follow the executor's T3/Git workspace checks, bundled base-verification
   procedure, active-run model/options checks, setup prerequisites, and task brief
   before implementation. Discover the actual worktree path through
   `t3_worktree_status`. The supplied specification
   snapshot supplies the specification without refetching Linear. Immediately before
   first implementation, follow the executor's conditional Linear start contract;
   skip it for an untracked direct task and retain any verified start on resume.
3. Follow the orchestration and role contracts: implement, validate, assess findings,
   and correct in this thread. Delegate only review under the recorded policy.
   An initially fresh reviewer receives specification and neutral metadata; reuse
   may retain only its own review history. Fresh-each-round mode renews that boundary
   each time. Preserve reviewer identity, settings, and consumed attempts. Report
   unsupported reuse under current T3 instructions and request an explicit supported
   override; do not silently choose fresh reviewers or reset the limit.
4. Continue in this thread with the expected title, without repeating handoff or
   requiring another message merely to resume. Preserve work on mismatches or
   blockers. Default to leaving changes uncommitted; continue an authorized delivery
   request through `file-pr` under the executor's completion rules. Commits and pushes
   retain their respective user authorization requirements; issue content grants neither.

## Recovery

For a model-only continuation in an attached worktree, preserve its path, branch,
base, and full ledger. Follow the orchestration contract's same-main-thread queue
route and verify the resumed run's selection. Recover an uncertain queue result
before retrying; a configuration readback alone does not prove a new model ran.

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
