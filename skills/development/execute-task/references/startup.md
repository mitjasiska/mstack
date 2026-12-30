# First turn of a Linear launch

Use only for a new [Linear message](launch.md#linear-message) in its intended
T3 worktree. The original request still governs. Never launch, hand off or
scan the project here. On interruption, a prior settings lookup, a competing
claim or uncertain effects, use [continuation recovery](continuation.md#recovery).
Honor pause and stop immediately.

For a clean pending start where the readiness dispatch ends the turn,
use this batch order where supported. Overlap
independent reads, chain dependencies and split at decisions the host
cannot enforce. Recheck authority before each effect. Preserve an existing
Started status. Honor delegate `next` and the [v3 handoff](orchestration.md#v3-handoff),
including immediate results and earlier assignment signals when possible.

| Batch | Calls | Start |
| --- | --- | --- |
| Gather | skill + repository + issue + comments + planner + configure + thread + attachment + base + capabilities + registration + prefix + subject | both |
| Prepare | brief ID → helper | both |
| Workflow | start → show | both |
| Readiness turn | current checks | pending |
| Dispatch | readiness | pending |
| Completion wake | current checks + child result + child settings | pending |
| Verified result | assign → settle | pending |
| Implementation turn | current checks + team states | pending |
| Pending start | refresh → update → verify | pending |
| Implementation turn | current checks | user-skipped |
| Implementer | full assignment | both |

Use the [current checks](orchestration.md#one-operation-per-turn) on every
turn. Send only missing signals. For `user-skipped`, retain the status
restriction, skip the readiness cycle and transition, and send a self-contained
implementation assignment with all entry checks.

## Gather once

Batch the following reads. Chain only dependencies such as a subject query
after obtaining this thread's ID. Use the launch record and scoped activity
from the originating turn for the exact intent, request, receipt and grants.
Read just missing material. Preserve the launch selection across planner changes.

- Read missing [orchestrator instructions](../SKILL.md#orchestrator-instructions),
  repository rules, README and relevant workflow guidance. Complete
  [full intake](../SKILL.md#full-intake) with the installed Linear adapter.
  Verify scope, dependencies in the actual base, permissions, role authority,
  setup and [host capabilities](orchestration.md#execution-readiness). Perform
  only startup checks explicitly required by the repository.
- Read this thread, worktree status, active run, read-only `t3_thread_configure`
  and `orchestrator_capabilities` once. Match this task and the original user
  turn. Require `runCount: 1` with matching active and latest run IDs, zero
  pending requests and no questions, waits or background tasks. A preparing
  receipt may carry `runId: null` only with that first-turn evidence. Reconcile
  any interruption before a settings lookup.
- Check same-server Workflow registration. Read the [store prefix and subject](orchestration.md#start-once)
  in parallel for this project/UUID and thread. A successful empty run list
  alone cannot prove registration. Establish [base provenance](base-verification.md)
  from preparation and Git evidence before any fetch. A tracking tip alone
  cannot establish a fetch.

## One helper call

Record a durable [brief](task-brief.md) or pointer to its parts, including the
pending settings lookup and its forthcoming result in this turn. From the
attached Git root run `node <installed-execute-task>/scripts/startup.mjs`
(Node.js 22+). Pass **one JSON object on stdin** by literal serialization.
Use data from the reads directly. No ad hoc validation script or separate
personal file read. Keep secrets and issue bodies out.

| Field | Evidence |
| --- | --- |
| `launch`, `receipt`, `attempt` | Unchanged parsed [Linear message](launch.md#linear-message), matching launch reply and attempt UUID from the planner. |
| `thread`, `attachment`, `brief` | Current T3 thread record, `t3_worktree_status` result and durable message ID. |
| `base` | `{ref, fromOrigin, sha}` for the verified source at worktree creation. A remote start requires the exact remote/branch and fetched SHA. For a pinned local SHA any configured remote can confirm repository identity. Compare the effective fetch URL after Git rewrites. |
| `tracker` | Current `{uuid, identifier, team, target, status, statusType, labels, archivedAt, deleted}`. Use the same names as the launch, lowercase status category, complete label names, null for unarchived and explicit trash/deletion evidence. |
| `active`, `configured`, `providers` | Actual run/session selection and configuration readback as `{instanceId, model, options}` (map or ID/value list), and the capabilities provider array with supported models and options. Include all possible matches. |
| `registration` | `{sameServer:true, enabled:true, name:"mstack-implementation", versions:[1,2,3], file}` only for confirmed active registration without conflicts. Supply the absolute server source path. |
| `store`, `runs` | Complete JSON arrays from the exact prefix and subject reads, including any checkpoint, rival intents and ended runs. Never replace a failed or partial read with an empty array. |
| `setup` | `{complete, required, passed}` with a boolean for completed automatic setup and lists of required and passed repository startup checks. Use empty lists only when applicable. |
| `fresh`, `control`, `work` | Set `fresh:true` only for complete current observations with no intervening changes, `control:"continue"` only while permitted, `work:"new"` only for the uninterrupted first attempt with no outstanding effects or prior lookup. |
| `overrides` | Optional explicit task choices in [personal settings format](models.md#preparation). Keep instruction IDs, sources and any round choices in the brief. |

The [helper](../scripts/startup.mjs) reads Git, compares the registered file
with the bundle and performs the one personal lookup after the other gates.
It cannot grant permission or start work. Treat missing output as uncertain.

- **ready** — verify the returned `key`, `payload`, `start`, `personal` (null if absent)
  and `resolved` targets. Preserve the planner's `tracker.start` in the brief
  outside the Workflow payload. Complete the brief with the result, actual binding,
  host checks, [role record](models.md) and review usage. Apply and verify
  exceptional instructions, including round choices, before dependent work.
  Report the worktree and budget. Only the owner may [start once](orchestration.md#start-once)
  with the recorded input while evidence and authority remain current.
- **recover** — preserve the binding. Follow [recovery](continuation.md#recovery)
  for existing or uncertain work. Reconcile only the affected evidence.
- **blocked** — report the reason and stop before dependent effects. Resolve
  gaps under the original rules. For either non-ready outcome, only
  `lookup:"unread"` proves this invocation skipped the personal file.
  Never repeat a completed or uncertain lookup or replace the helper with a script.

Reuse the brief, checkpoint and settled receipts on [subsequent turns](orchestration.md#one-operation-per-turn).
For a pending start, keep read-only readiness separate from full implementation.
Only the owner performs the [conditional Linear transition](linear-start.md)
immediately before sending work to the same implementer. Keep the existing
review budget and a fresh independent reviewer each round.
