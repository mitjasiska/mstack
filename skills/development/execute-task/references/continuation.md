# Launch, handoff and recovery

## New thread

For a Linear specification use the [Linear message](launch.md#linear-message).
For a direct specification, including one with a tracker, use the following
short first message. Substitute actual values and serialize as data.
Omit inapplicable fields. Use the same project, key, branch and base as the
recorded launch. `observedSha` is the full pre-launch observation for the
exact remote/tracking ref or the pinned local commit.

```json
{
  "continue": "Use installed execute-task as the visible mStack orchestrator here. Follow the launch continuation in this prepared worktree.",
  "origin": "<origin>", "starting": "<starting>", "request": "<request>", "source": "<source>", "task": "<task>",
  "projectId": "<projectId>", "repository": "<repository>", "branch": "<branch>",
  "baseRef": "<baseRef>", "startFromOrigin": "<startFromOrigin>", "observedSha": "<observedSha>",
  "tracker": "<tracker>", "shortTitle": "<shortTitle>", "permissions": "<permissions>", "context": "<context>"
}
```

- Identify the originating planner and user turn, preserve the exact request
  and set the source to `direct`.
  For a selected tracker include UUID, identifier, team, target, observed
  status/time and start outcome, even with a direct specification.
  Without a tracker carry the unprefixed `shortTitle` for the
  [orchestrator title](workspace.md#orchestrator-title).
- Carry task-scoped permission evidence and answers with provenance. Include
  any additional restrictions, validation requirements, delivery conditions
  and explicit settings including review instructions. Carry the original
  `starting` selection unchanged on retry. Leave role and review defaults
  to the destination. The message grants no authority.
- Include pointers to recoverable direct sources. For agreements, local
  drafts or changes outside the selected commit, capture only essential
  unavailable content and provenance before launch. A source-checkout path
  alone is insufficient. Resolve gaps that would lose work or make launch
  unsafe. Omit copied issue bodies, skill text, chat history and secrets.
  Use the installed skill path when needed for unambiguous recovery.

## Current thread

Leave a complete [brief](task-brief.md) with separate specification and
execution context in this thread before the final handoff call, even without
a prompt argument. Include the following.

- Stable key and source provenance, short task title and expected
  [orchestrator title](workspace.md#orchestrator-title), target project/repository,
  branch, requested base ref, remote policy and observed tracking ref/SHA or
  pinned local SHA. Include essential source content, including local drafts.
- Installed `execute-task/SKILL.md` location, repository instructions, setup
  state, validation requirements and browser access/environment for web work.
- Original user wording, chosen route, task-scoped permissions and any answers,
  explicit user constraints and delivery conditions, [role record](models.md)
  including lookup outcome, host compatibility, review policy, total cap and used attempts.
  Carry tracker identity, user status constraint and pending/verified/skipped
  start outcome only when tracked.
- Assignment to be the **visible orchestrator of this already requested task**
  in this thread. [Reuse or restore the instructions](../SKILL.md#orchestrator-instructions),
  [verify the destination](workspace.md#verify-at-the-destination)
  and continue through [start once](orchestration.md#start-once).
  The workflow owns sequencing here.
  Once attached, skip both creation tools. Only the orchestrator performs
  the conditional Linear start after readiness, just before first implementation.

## At the destination

For a fresh Linear launch use [destination startup](startup.md) instead of
reconstructing this handoff. Come back here for interrupted or uncertain work.

Continue the existing request here. Skip both creation tools, even if the
original words request a new thread. In a Linear launch message use
`tracker.uuid` as the task key. Verify any legacy `task` agrees. Preserve
explicit direct keys. Check pending work, ownership and any existing run
before new effects. Match any [launch intent](launch.md#one-owner-check)
to the originating turn, dispatch and binding. Recover competing or uncertain
attempts before starting. [Verify the destination](workspace.md#verify-at-the-destination)
including the original base and setup. Recover the full brief, roles and review counts
on handoff. For a short message, verify the launched selection against
`starting` using launch and active run evidence. Stop on mismatch or missing
proof. Verify the installed skills and references are accessible here and
to the reviewer after restart. Read the repository instructions and do
[full intake](../SKILL.md#full-intake) here. Use
`start-linear-issue` in destination mode for the complete current Linear
specification or read the direct sources and integrate carried local content.
Revalidate the selected tracker, target, repository rules and scope.
For existing direct work [verify or record the association](workspace.md#associate-existing-direct-work)
before continuing with the original task key.

Verify permissions from the original user evidence and current host rules,
including when `permissions` is `request`.
Use the origin to check disputed or missing evidence. Stop on conflicts.
Check any additional setup prerequisites discovered during intake.
Resolve [execution readiness](orchestration.md#execution-readiness), record
the complete brief and settings in task-thread history and use that message
ID for [start once](orchestration.md#start-once). A short message alone cannot
serve as the Workflow brief. Report blockers here and stop before dependent
actions. Keep the [Linear transition](linear-start.md) after read-only worker
readiness and immediately before first implementation.

## Recovery

Keep request and receipt, including known thread/run IDs and returned link,
in T3 history.
A lost reply or interruption banner leaves the outcome unknown.
Inspect the destination, setup, branches, worktrees, activity and pending messages.
On either route [resolve prior intents](workspace.md#resolve-prior-intents).
Record a verified settlement without effects against its original attempt.
For any authorized retry, publish a fresh intent and recheck ownership and
priority. The old intent cannot preempt a later owner or pending start.
Leave pending preparation, setup and scheduled continuations alone. For a lost
launch check `t3_thread_list` by `clientRequestId` in the original request
namespace and [project ownership](workspace.md#find-its-owner-first).
Another session cannot rely on that ID. Match native intent entries to the
planner's T3 activity, including pending calls before a branch or Workflow
exists. A lookup miss alone cannot rule out in-flight work. Return the matching owner's
link or report pending, failed, partial or unknown effects accurately. Only
after proving no effect and rechecking the original launch gates may the
original caller in the same namespace retry with the same request ID and
identical payload. Apply the [intent check](launch.md#one-owner-check)
to tracked retries. Never retry by changing the caller, route or branch.

Retry a handoff only when T3 activity and Git confirm it settled without
creating a branch, worktree, attachment or pending continuation. Only the
original thread, still unattached at the same project root, can take this
exception to the expected destination check. Recheck task identity, base
selection, collisions, eligibility, [permissions](../SKILL.md#preflight)
and [execution readiness](orchestration.md#execution-readiness).
Use the recorded arguments and brief unchanged, with handoff last. Reconcile
unknown outcomes. Stop on partial effects, conflicts or failed checks.

If attached but continuation did not start, a local resume or the
[one recovery message](workspace.md#find-its-owner-first) from elsewhere
continues [at the destination](#at-the-destination). Recheck for pending work and a run first.
Repeat the starter for a source refresh. Recover verified values and
the original instructions from history. Preserve unknowns and verify actual
state before any retry. For an existing run, use [step recovery](orchestration.md#recover)
including the latest decisions, settings, dispatch IDs and outstanding results.
