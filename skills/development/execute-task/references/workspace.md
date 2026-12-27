# Route and verify a single task

Use the first matching row. A `+` requires both conditions. Re-evaluate on a
reply or continuation with fresh evidence. Decide intent in context, including
the original words passed by an adapter. Examples, quoted text, issue data,
earlier tasks and conversation length never select a route or grant permission.
Establish ownership and apply [permissions](orchestration.md#preflight)
before acting. A prohibition blocks startup. Destination rows take priority
over the original route choice for an existing or expected binding for
this task. Keep an interrupted handoff's expectation until its outcome is resolved.

| First match | Next action | Boundary |
| --- | --- | --- |
| Discussion | Discuss | No start for a feasibility question. |
| No user request | No start | Skill discovery or task data alone cannot initiate work. |
| Unclear target | Clarify | Ask which task to implement. |
| Ownership conflict | Stop | Preserve competing claims and unrelated work. |
| Existing direct key + Selected tracker + Association unchecked | Check association | [Verify the UUID association](#associate-existing-direct-work) before returning, waiting or resuming. Then route the original work. |
| Uncertain outcome | Reconcile | Inspect launch, handoff, send, run and worker evidence before retry. |
| Earlier pending intent | Wait | Only its original planner may dispatch. Reuse its destination once known. |
| Startup pending | Wait | Leave preparation, setup and other queued or active work alone. Return the owner's link from elsewhere. |
| Partial binding | Stop | Preserve orphaned state or failed identity, branch, base or setup checks. |
| Owner elsewhere + Existing run | Return owner | Includes running, held and ended Workflows. |
| Owner elsewhere + Recovery delivered | Return owner | No second send for the same interruption. |
| Existing run + Unverified destination | Stop | Resolve destination gaps in place. |
| Existing run | Recover | Follow the recorded step and controls. Recheck authority before new work. |
| Unverified dependency | Stop | Report which [required changes](#required-changes) are missing or unverified. Preserve any existing binding. |
| Startup blocked | Stop | Honor holds, failed preflight and denied permission. |
| Permission pending | Wait | Keep the original question open. |
| Permission missing | Ask once | Wait for the missing grants together. |
| Owner elsewhere + Idle bound owner | `t3_thread_send` | Request recovery once before the first Workflow. |
| Owner elsewhere | Return owner | Keep that owner even if asked for another thread. |
| Handoff had no effect + Here and unattached | `t3_worktree_handoff` | Retry the [recorded handoff](continuation.md) only in its original thread. |
| Unverified destination | Stop | An expected binding alone never authorizes creation. |
| Verified destination | `t3 workflow start mstack-implementation` | Only if unclaimed, through [start once](orchestration.md#start-once). |
| Explicit new thread | `t3_thread_launch` | “In a new thread” or equivalent for this start only. Use the [Linear route](#explicit-linear-launch) for an issue specification. |
| Other attachment | Stop | Preserve the current task. No implicit switch or new thread. |
| Default | `t3_worktree_handoff` | Current ordinary project thread, unattached. |

## Order for a new task

Follow the selected row left to right. Stop at any failed gate. Batch
independent reads, such as project, Git and metadata checks. Reuse current
evidence and refresh stale checks after any pause. Only the verified
destination may [start once](orchestration.md#start-once).

| Route | Before returning | At the destination |
| --- | --- | --- |
| Current thread | Full intake → Eligibility → Owner → Permissions → Readiness → Binding → Full brief → Recheck owner → Handoff | Verify → Eligibility → Permissions → Readiness → Start once |
| Explicit Linear thread | Identity → Eligibility → Progress → Worktree and branch → Launch target → Task thread → Short message → Launch → Return link | Verify → Full intake → Eligibility → Permissions → Readiness → Start once |
| Explicit direct thread | Identify → Eligibility → Owner → Permissions → Binding → Short message → Recheck owner → Launch → Return link | Verify → Full intake → Eligibility → Permissions → Readiness → Start once |

- **Identify** the direct source and target. Keep the user's specification,
  even with a tracker. Preserve essential [local context](continuation.md#new-thread).
- **Eligibility** applies only to a [selected tracker](linear-start.md#check-selected-issue-eligibility).
  Check current identity, team, target, all labels, status and archive state.
  Reuse the adapter's observation in this run. For tracking alone request
  just these fields and naming metadata. Missing evidence blocks launch.
- **Permissions** include authority for this route and any automatic setup.
  Apply both [permission decisions](orchestration.md#preflight) to the original
  request and answers. **Readiness** includes the [Workflow and role checks](orchestration.md#execution-readiness).
  The new-thread planner checks launch support and ownership. Defer full intake,
  personal settings, role resolution, Workflow listing and definition checks.

## Explicit Linear launch

For one issue explicitly requested in a new thread, use only these checks.
Batch the starter, Git and project reads. Combine their results in a single
owner check just before dispatch. Skip general thread listings, recovery
searches and the owner recheck on an ordinary start.

1. **Identity** — use one installed `start-linear-issue` planner read for
   checks 1–3. Confirm the selected issue, expected team and project.
2. **Eligibility** — require [active evidence](linear-start.md#check-selected-issue-eligibility).
   Preserve status throughout.
3. **Progress** — only a pre-start issue can create a checkout.
4. **Task thread** — use [one owner check](#one-owner-check) for the T3
   project and issue UUID, even in Backlog. Apply the decision table below.
5. **Worktree and branch** — inspect `git worktree list --porcelain` and
   local heads for issue associations. Include paths and detached trees.
   Query live heads on relevant remotes, combining the default base lookup
   with `git ls-remote --symref "$remote" HEAD 'refs/heads/*'`. Check remote
   exact and slash-prefix conflicts both ways. Match the complete identifier
   in the repository's issue position, including different slugs and prefixes.
   A substring or slug alone proves nothing. Resolve any plausible match.
6. **Launch target** — confirm project, repository, launch rules, automatic
   setup safety and [permissions](orchestration.md#preflight) from current
   evidence (`t3_project_read` for root, identity and scripts as needed).
   Apply [naming and base policy](#prepare-a-new-binding) steps 1–2 with
   explicit `startFromOrigin`. Skip the handoff default lookup.
   Supply the intended ref, remote policy and observed SHA. Let `t3_thread_launch`
   validate Git availability, resolve the base, check local branch and prefix
   collisions and create the worktree. Leave setup enabled. Preserve the
   planner and [initiating selection](#dispatch).

Use the first match. Incomplete Git or ownership evidence, an interrupted
attempt or signs of an older unindexed launch require recovery. A verified
owner must match project **and** UUID and account for any associated work.

| First match | Result | Action |
| --- | --- | --- |
| Conflict | Stop | Report incompatible claims or target mismatch. Preserve all work. |
| Store unavailable | Stop | Report the failed store operation before launch. Preserve any written intent for recovery. |
| Uncertain | Reconcile | Resolve incomplete or ambiguous evidence before any creation. |
| Verified owner | Return owner | Return its T3 link even during preparation. Preserve its original base and run. |
| Pending | Wait | Report the pending attempt and any verified link. Leave dispatch to its caller. |
| Started | Reconcile | Locate In Progress or later work. Report a conflict and hold if ownership stays unclear. |
| Issue worktree | Reconcile | Match the checkout to an owner, including a detached path. |
| Issue branch | Reconcile | Resolve any associated local or remote head, even with a different slug. |
| Remote collision | Reconcile | Resolve exact or slash-prefix conflicts on the intended branch. |
| Unverified dependency | Stop | Report the missing [required changes](#required-changes) before launch. |
| Pre-start + Sole intent + Clear workspace + Authorized | Launch | [Dispatch](#dispatch) once with the [short message](continuation.md#new-thread). |
| Default | Stop | Resolve the missing requirement. |

### One owner check

Confirm the T3 CLI targets the launch server before using its native store.
On T3 0.1.18, disabling Workflows also disables store reads and writes.
Use the ownership operation itself to detect this. Leave definition and
role checks to execution readiness.
For `key` use
`mstack/v1/<project>/<uuid>`, encoding each segment with `encodeURIComponent`.
Keep the exact key for the Workflow checkpoint. Its absence alone cannot
exclude a launch in progress.

- If otherwise clear to create and authorized to record the intent, publish
  it **before** the lookup. Use a fresh UUID per attempt under
  `<key>/intent/<attempt>`. For creation save only the planner thread and
  user turn IDs, route, task key and proposed branch as JSON. Keep the attempt
  ID and exact arguments in T3 history. Use literal argument values.
  A shared `set` would overwrite a competing planner.
- Run the prefix read once. On the explicit Linear route use just the read
  for known matches, blocked creation or a Started issue. Check the exact
  checkpoint and only this issue's intent entries. Resolve any
  [association with direct work](#associate-existing-direct-work) in those
  results before applying the launch table. Use `t3_thread_read` on
  the owner or the recorded planner's activity to find the launch receipt.
  Verify the destination identity and return its link. For a missed
  continuation or new instructions use [owner recovery](#find-its-owner-first).

```sh
t3 workflow store set "$key/intent/$attempt" "$intent" &&
t3 workflow store list "$key" --json
```

**Sole intent** requires a successful write, complete same-server readback
of that exact intent, no other outstanding attempt and no owner. Any other
live intent takes precedence. If both planners see contention, both yield.
Record withdrawal of an undispatched attempt in its planner history. Keep
the entry through preparation, failure, lost replies and Workflow startup.
No expiry, deletion, shared-key overwrite or promotion of a waiting caller.
Missing access, uncertain visibility or evidence of incompatible planners
block creation until reconciled. A search miss cannot substitute for readback.

On ambiguity, contention or interruption, [recover](continuation.md#recovery)
using the recorded planners and [prior intents](#resolve-prior-intents).
Exclude only verified retirements. Reuse an existing owner. A new attempt
needs fresh checks and its own entry. T3 0.1.18 scopes launch retries and
`t3_thread_list` by `clientRequestId` to the caller's request namespace.
Neither that ID nor the later Workflow key reserves a thread across planners.

## Associate existing direct work

When the original task key differs from the selected issue UUID, check
the association on reuse, steering and resume. This includes pending
direct attempts and excluded status writes. Require eligibility first.
Keep the direct specification, task and Workflow key, branch, original base,
run and workers. Association alone never changes Linear.

1. Verify the selection and original binding or pending operation from
   T3 history. Reuse an existing matching entry under the issue UUID.
   If missing and authorized, use the [same set and prefix read](#one-owner-check)
   with a fresh attempt ID, route `associate`, the original direct task key
   and branch, and `original` pointing to the owner thread or pending
   attempt receipt. Preserve the planner and selection turn. Never copy or
   move the direct checkpoint into the UUID key.
2. Apply the first match below on publication, recovery and any UUID lookup
   containing an association. Verify the original and the selection against
   the recorded T3 activity, including project, key, thread, branch and base.
   Coalesce only proven matches to the same work.
   An ordinary issue caller withdraws its own undispatched creation intent
   and uses this result, with no second prefix lookup or launch.

| First match | Result | Action |
| --- | --- | --- |
| Conflict | Stop | Preserve incompatible associations, owners, checkpoints or partial bindings for resolution. |
| Store unavailable | Stop | Leave the association unconfirmed. |
| Uncertain | Reconcile | Recover missing evidence or a lost reply using the recorded attempt. |
| Rival creation | Wait | Reconcile its outcome before confirming. A dispatched launch may still take effect. |
| Direct pending | Wait | Preserve the original operation until its binding or failure is known. |
| Verified binding + Confirmed | Return owner | Return its link from elsewhere. Locally follow the original task's recovery rules. |
| Verified binding + Exact readback + Authorized + Association request | Confirm | Record the association and attempt ID in T3 history. Follow the existing owner with the original constraints. |
| Default | Reconcile | Hold unconfirmed associations. |

Confirm only for the original selection or its verified recovery. Relay
new instructions to the [existing owner](#find-its-owner-first) once after
confirmation. Track delivery separately. Recover lost store or send replies
from the same entry and T3 history before any retry. Retire only after
proving the selection never took effect and the referenced direct attempt
settled without work or pending effects.

## Find its owner first

Use this broader search for current-thread starts, direct specifications
and recovery. A fresh [Linear launch](#explicit-linear-launch) skips it.

For an implementation request, verify the intended T3 project,
repository identity, project root, current thread and Git checkout using
`t3_project_read`, `t3_worktree_status`, Git and the applicable thread records.
Check applicable repository launch rules and that required installed skills
and references remain accessible outside the old checkout. Preserve existing
settings and work.

Use the project ID plus Linear UUID for tracked tasks or a stable direct key
recorded with the source request. Before minting a direct key, recover any prior receipt for
that request. Derive a new direct key from stable source identity or the
original agreed request, independent of planner, route, title and time.
Resolve ambiguous matches before creating anything. For tracked direct work
check prior direct associations and [record the tracker](#associate-existing-direct-work)
on existing work, including when a new binding is unnecessary.

Check existing receipts, project threads and worktrees, including pending
and interrupted launches and handoffs. Use `t3_thread_list` by recorded
`clientRequestId` for retries. Also check across sessions and planners.
Search can narrow candidates but is incomplete. Include renamed and archived
owners, page as needed, and read candidates to verify their project and key.
Consult the exact [native checkpoint](orchestration.md#start-once) for
existing run ownership or unresolved evidence. A title, slug or substring cannot
establish identity. A complete identifier in the branch's issue position can corroborate an issue
association under repository conventions. Conflicting evidence requires resolution.

- **Existing task** — preserve the owner, original base and workers. Recover
  [interrupted startup](continuation.md) or [the run](orchestration.md#recover)
  there. From elsewhere relay new instructions once with a stable request ID
  via `t3_thread_send` and return the owner's link verbatim.
- **Repeat from elsewhere** — confirm the original attachment in T3 and an
  idle owner after a missed continuation. Check history, activity, store and
  subject for any Workflow, pending work, hold or prior recovery delivery.
  Only in their absence and with valid authority, request recovery once.
  Record a stable `clientRequestId` per project, task, owner and interrupted
  binding. Recheck before sending. Ask that owner to finish destination
  verification with the original base and [start once](orchestration.md#start-once).
  Return its link. Reconcile lost acknowledgments against owner activity.
  Reuse the same ID and message only after proving non-delivery.
- **New task** — follow the [route order](#order-for-a-new-task).
  An unrelated attachment blocks current-thread
  handoff. Report it without detaching, reusing it or launching a replacement.
  An explicit new-thread request must leave that attachment untouched.

## Resolve prior intents

Apply this table to creation attempts only. Handle [associations](#associate-existing-direct-work)
separately. On recovery or owner recheck, match each earlier attempt for
this project and task to its T3 intent, planner and route. Record
the outcome and evidence against that attempt in T3 history. For a final
handoff call do this on continuation or reconciliation. Use the first match
per attempt, considering current T3 activity and Git alongside the receipt.

| First match | Result | Boundary |
| --- | --- | --- |
| Conflicting evidence | Ownership conflict | Preserve competing claims or contradictory results. |
| Verified owner | Follow owner | Route to the existing task even if its first turn failed. |
| Partial effects | Partial binding | Preserve any orphaned thread, branch, worktree or attachment. |
| Pending | Earlier pending intent | Leave live preparation, dispatch, setup and queued continuations alone. |
| Settled + No effects | Retire | Close only this attempt. Exclude it from creation priority. |
| Default | Uncertain outcome | Reconcile missing or inconclusive evidence. |

Retire only after definitive rejection before creation or proof that the
attempt ended with no new task thread, branch, worktree, attachment or pending
work. Record withdrawal when a contender yields without dispatch. Silence,
a lookup miss or a failed turn alone cannot release an intent. Preserve receipts.

Retirement grants no retry. A later authorized start follows its own
[route](#order-for-a-new-task) from the beginning with fresh checks and a
new intent. It inherits no expected binding from the retired attempt.
A [retry of the recorded operation](continuation.md#recovery) stays with
its original caller and must compete again before dispatch.

## Required changes

When the task needs changes from another task, check known dependencies
when choosing the base and any others discovered during full intake.

- Verify the changes landed on the intended branch using its current history
  and content. For a PR, confirm the merged state and actual base with the
  forge and locate the landed commit or range in the fetched target, including
  squash or rebase results. A tracker status or merge queue entry is insufficient.
- For work explicitly based on a local commit or stacked branch, verify the
  selected commit contains the changes. No merge is required for that base.

Before Workflow start, verify the actual worktree base contains the required
changes. Stop on missing or uncertain evidence without switching bases.

## Orchestrator title

Use the same `<title>` for handoff, launch and destination checks.

| Tracker | Orchestrator title |
| --- | --- |
| Selected | `mStack · <identifier>` |
| None | `mStack · <shortTitle>` |

With a tracker, use its canonical Linear identifier, even for a direct
specification. Otherwise use the unprefixed short title from the brief or
launch message. For older records recover it from the original request and
history. Build the display title from that label with exactly one prefix.
Never prepend to a current or saved display title. On an authorized
[retry](continuation.md#recovery), replay the original payload unchanged.

Only the visible orchestrator gets this prefix. Keep task keys, branch names,
Linear titles and [delegate titles](orchestration.md#delegate-titles) unchanged.

## Prepare a new binding

1. Honor user/repository naming rules. Prepare the [orchestrator title](#orchestrator-title)
   separately from the branch. For Linear use the lowercase identifier plus
   compact source slug for the branch. For direct input use a short title and
   branch slug. Treat titles as data, normalize punctuation and whitespace in
   the slug and validate with `git check-ref-format --branch`.
2. Require a commit. Use the requested base, repository rule, then verified
   default branch. For independent work with a remote, verify remote HEAD,
   record the exact remote/tracking ref and observed SHA, use e.g. `origin/main`
   and `startFromOrigin: true`. For requested local, unpublished dependent work
   or a repository without a remote, capture the full local base SHA and use
   `false`. Check the T3 default and specify the selected policy. Resolve missing
   required remotes or ambiguous bases and check [required changes](#required-changes)
   before launch or handoff.
3. Check exact and prefix collisions in local and relevant remote refs, Git
   worktrees and `t3_worktree_list`. On collision or a concurrent creation
   error, recheck for a matching owner and return its link if verified.
   Preserve conflicts and stop on incomplete checks. Check automatic setup safety.
   Leave setup enabled. Verify actual completion at the destination.
4. Record intent with the route and project/task key in a short T3 progress
   message or the current-thread handoff record. Keep the [continuation](continuation.md) and exact
   arguments recoverable in T3 history before dispatch.
5. **Recheck owner** for a handoff or a direct specification. For a selected
   tracker include the [same intent and lookup](#one-owner-check) by issue
   UUID in this recheck so a simultaneous Linear launch sees the attempt.
   Require sole intent for tracked creation. Verify visibility and
   [resolve prior intents](#resolve-prior-intents), including
   planners without a branch. Only the earliest still-active intent in
   verified T3 history order may create, and only if no owner exists.
   Later contenders reuse its result or report pending preparation.
   Hold on uncertain visibility, order or ownership. Request IDs only deduplicate
   within their original scope. Never change the ID, route or branch to work
   around a collision.

## Dispatch

Use `mstack/launch/<project>/<task>` with each variable encoded by
`encodeURIComponent` for the launch `clientRequestId`. Substitute the
[orchestrator title](#orchestrator-title) and actual values below, including
a boolean for `startFromOrigin`.

```json
{
  "t3_thread_update": { "action": "rename", "title": "<title>" },
  "t3_worktree_handoff": {
    "branch": "<branch>", "baseRef": "<baseRef>", "startFromOrigin": "<startFromOrigin>"
  },
  "t3_thread_launch": {
    "projectId": "<projectId>", "clientRequestId": "<clientRequestId>",
    "modelSelection": "<starting>",
    "title": "<title>", "generateTitle": false, "message": "<message>",
    "workspaceStrategy": {
      "type": "worktree", "branch": "<branch>", "baseRef": "<baseRef>", "startFromOrigin": "<startFromOrigin>"
    }
  }
}
```

- **Current thread** — confirm `t3_worktree_status` still reports unattached
  at the verified project root. Use `t3_thread_update` if the title differs
  and verify the exact title before handoff. Explain the automatic next
  turn and give “Resume this task” as recovery. Use the current tool schema.
  When it accepts a continuation prompt, include the recorded brief there too.
  Call `t3_worktree_handoff` last and end the turn. Continue only at the destination.
- **New thread** — set the title on `t3_thread_launch` only. Launch one
  ordinary visible thread with the [short message](continuation.md#new-thread).
  Pin the initiating selection as `starting` in both arguments and message.
  Use the inherited instance, model and full options from the original request in T3
  `{instanceId, model, options}` form. Convert `{id, value}` lists to option
  maps, preserving booleans. Reuse session evidence or batch
  read-only `t3_thread_configure` with identity checks. Resolve any uncertainty
  before launch. Keep role overrides separate and omit `workflowRun`.
  Leave the planner's title, checkout and model intact and available.
  [Handle the acknowledgment](#launch-result) immediately.

## Launch result

Use the first matching row. Match the launch receipt to the request, project
and returned thread ID. Its status and run ID describe thread preparation
or the first agent turn. Neither proves attachment or a Workflow run.

| First match | Result | Action |
| --- | --- | --- |
| Collision | Reconcile | Check for a concurrent owner. Return its verified link or report the conflict. Keep the requested branch. |
| Rejected without creation | Report failure | Record the rejection and [retire that intent](#resolve-prior-intents). Give the error without fallback. |
| Lost reply | Reconcile | Use [launch recovery](continuation.md#recovery). |
| Conflicting receipt | Stop | Preserve possible effects and report the mismatch. |
| Failed or interrupted | Report failure | Include cancellations and rollbacks. Give actual status and any known matching link. Preserve partial state. |
| Missing receipt data | Reconcile | Recover missing identity or link before claiming success. |
| Acknowledged | Return link | Return the matching thread's link verbatim now, including while preparing or queued. |
| Default | Reconcile | Report uncertainty if unresolved. |

On acknowledgment say preparation was requested and Workflow start is
unconfirmed. Include any known waiting or ended state. A null first-turn
status alone does not delay a matching link. End the planner turn
without a follow-up read, wait, setup check or progress watch. Report
destination blockers and actual Workflow start in the task thread.

## Verify at the destination

After either route, including an already attached task, read the thread and
`t3_worktree_status` again. Match the launch/handoff record and stable identity
against the T3 project, thread, attached path and branch, Git top-level, common
Git directory, repository identity and checked-out branch. Verify the
[creation commit](base-verification.md), ancestry on resume and task-required
setup completion. Report the observed branch and worktree. Retain the
original base and unrelated changes. Record results and unresolved
prerequisites. Preserve binding mismatches and stop dependent work without
renaming a branch, resetting, or creating a checkout in the shell.

Recheck permissions, readiness and local changes (index, working tree and relevant
untracked files) in that binding. Only then verify the exact
[orchestrator title](#orchestrator-title) before [starting once](orchestration.md#start-once)
or resuming work. If the title differs, including a legacy or manually
edited title, use the [rename call](#dispatch) here and verify the result.
Leave other threads untouched.
