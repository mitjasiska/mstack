# Linear start transition

The task orchestrator owns this step immediately before first implementation,
after workspace, base, active model, readiness and required setup checks.
For a pending mstack start verify the [read-only readiness assignment](orchestration.md#one-operation-per-turn)
first. A caller-owned main-thread execution checks the active main model.
Intake, workspace creation and review alone never start the issue.

## Determine whether tracking applies

- A task supplied by `start-linear-issue` tracks that selected issue. Direct
  instructions, documents, or conversation can also explicitly select an issue
  for tracking while supplying their own implementation specification.
- Without that selection or an established association in this task's continuation,
  skip the step without Linear access, issue lookup, or issue creation. Incidental
  issue mentions, dependency links, and branch/title text do not select a tracker.
- A request to start a selected issue includes this status transition. Honor an
  explicit user instruction to leave Linear unchanged and record the skip. This
  authority covers only the start status, not comments, assignment, or other edits.

## Check selected issue eligibility

For a selected issue, verify current identity, team, target, all labels, status
and archive state before workspace preparation and again at the destination
or on resume, even when status writes are excluded or a previous start was
verified. Without a selected tracker, skip this lookup. Use the first match
and preserve status during eligibility checks.

| First match | Result | Reason |
| --- | --- | --- |
| Identity mismatch | Stop | Resolve the task, team or target conflict. |
| Manual Testing | Stop | Human execution requires explicitly revised scope to convert to agent work. |
| Deleted | Stop | No active issue. |
| Archived | Stop | Require an explicit reopening decision. |
| Terminal | Stop | Completed, canceled or duplicate issues require an explicit reopening decision. |
| Complete active evidence | Eligible | Continue within the existing status constraints. |
| Default | Stop | Resolve missing evidence. |

Carry the selected issue identity and start outcome in execution context through
handoffs, corrections, and resumes. Record the verified UUID, team, observed status,
and observation time, distinguishing pending, verified, and user-skipped outcomes.
A verified start status write is not repeated on every correction or resume. If its outcome is
missing or uncertain, read the current issue before considering a write.

## Resolve, update, and verify

Use available Linear tools according to their current schemas. Fetch only the
identity/team/labels/current status and workflow metadata needed here; this is not a
specification refresh or a requirement for the reviewer to fetch Linear.

1. Verify the selected issue's UUID, canonical identifier, team, and target against
   this task. Resolve missing identity from the explicitly selected identifier/URL;
   report mismatches before mutation.
   If it carries `Manual Testing`, preserve its status and stop agent implementation.
   Follow the eligibility check above rather than treating a start outcome as
   permission to convert human work into agent work.
2. Completed, canceled, duplicate, or archived issues require an explicit reopening
   decision before implementation; a generic start request does not reopen them.
   Otherwise preserve an issue already in a Started status, including In Review
   or Ready to Merge, and record the verified outcome without a write.
3. For a pre-start issue (Backlog, Unstarted, or Triage), resolve the team's target
   status from an explicit user/repository mapping, otherwise its unique In Progress
   status in the Started category. Verify the
   target belongs to that team and category. Ambiguous or missing mappings block
   the transition; use real IDs, not a hard-coded global name or newly created state.
4. Refresh the issue's team, labels, and current status immediately before writing.
   If they changed, repeat the relevant checks above, including target resolution, rather
   than overwriting a later or terminal state. Update only the selected issue's
   status using the resolved state ID and current tool schema
   (`issueUpdate` with `stateId` in the GraphQL API).
5. Check the mutation result and reread the issue; only a verified Started status
   satisfies this step. Record the observed outcome; preserve and report concurrent
   changes instead of overwriting them or claiming an unobserved transition. After an error or lost
   reply, reread before any retry. Missing access, a failed write, or unverifiable
   success is a blocker before implementation unless the user directs otherwise.

Completion status is owned by Linear's GitHub automation on merge. This step never
marks an issue Done or configures that integration.

Primary references: [Linear issue updates](https://linear.app/developers/graphql#creating-editing-issues)
and [team workflow statuses](https://linear.app/docs/issue-property#issue-status).
