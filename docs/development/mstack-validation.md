# mstack validation

## Role models

Run `node --test tests/mstack-routing.mjs tests/mstack-models.mjs` from the
repository root. All 51 cases passed on Node 24.21.0. The nine
[model checks](../../tests/mstack-models.mjs) use the
[selection tables](../../skills/development/execute-task/references/models.md)
and [README example](../../README.md#choose-role-models). They also verify
that standalone reconciliation carries the same rules.

The simulation supplied Codex and Claude catalogs, file contents and saved
records. It counted zero planner lookups, one at task readiness, one for a
whole stack and one for standalone reconciliation. Recovery reused saved
roles after a file edit. A new task picked up the edit. Cases covered
role-specific settings, explicit changes, round expiry, option resets,
provider switches and invalid input.

Static [walkthroughs](linear-task-workflow.md#verification-cases) traced
the Linear and PR callers, stack recovery, dispatch eligibility and active
settings checks. These checks do not establish live file access, model
activation, delegation or cross-provider availability. The separate offline
engine suite passed 30 scenarios using simulated agent replies and stubs
for interactive services.

## Single-task startup

### Offline results

Run `node --test tests/mstack-routing.mjs` from the repository root. All 42
[offline cases](../../tests/mstack-routing.mjs) passed on Node 24.21.0. They
use the executor's [permission decisions](../../skills/development/execute-task/references/orchestration.md#preflight) and
[routing table and tool arguments](../../skills/development/execute-task/references/workspace.md).
Fixtures supply interpreted intent and host requirements. They also use
the [Linear metadata selection](../../skills/development/start-linear-issue/SKILL.md#choose-the-read)
and [short message](../../skills/development/execute-task/references/continuation.md#new-thread) templates.
They simulate
handoff and launch, lost replies, destination checks, one start in the bound
thread, repeats, recovery and blocked paths. They invoke no model, T3 or
Linear.

| Simulated request or condition | Expected outcome |
| --- | --- |
| “Implement TEST-7”, “Implement the selected task” or “Implement the DAO we discussed” with one target and both actions accepted | Use the current thread without a permission question. |
| Add “in a new thread” | Send a short message and return the link while full intake is suspended. A repeat keeps the owner. |
| Competing planners, missing acknowledgment or launch failure | Respect the earliest active intent, reconcile unknown effects and distinguish failure from acknowledgment. |
| Launch or handoff settles without creating anything | Retire just that attempt. A later request on either route faces fresh gates and yields to any new active intent or owner. Preserve partial effects. |
| Ineligible tracker or missing execution support | Block ineligible work before creation and on destination recheck. Check execution support before current-thread handoff or in the launched destination. |
| Host needs more for one or both actions, or acceptance is unclear | Ask once for only the missing grants and wait. Preserve the answer across continuation. |
| “Implement TEST-7. Run the mStack Workflow with implementation and review delegates.” | Same route without a question when the explicit requests satisfy both requirements. |
| Feasibility question, ambiguous target, quoted example, issue text alone or prohibited action | No startup. Clarify an ambiguous target before evaluating permission. |

### Request to link

One offline run of `Implement TEST-7 in a new thread` produced an 803-character
message. The simulated planner selected metadata, checked eligibility,
ownership, permission and binding, built the message, rechecked ownership,
launched and returned the link. Times below are elapsed milliseconds from
the simulated request, measured with Node's monotonic clock.

| Request | Launch call | Acknowledgment | Link returned | Destination reached Workflow start |
| --- | --- | --- | --- | --- |
| 0 | 0.64 | 22.82 | 23.06 | 124.27 |

The simulated host took 22.18 ms (20 ms injected delay). The rest of the
fixture took 0.88 ms through link return. Destination intake remained suspended
until 100 ms after the link. The test asserts ordering, independent of clock
speed. These measurements exclude real model, Linear, Git and T3 costs.

**The live target of under 10 seconds for a straightforward Linear launch
under normal T3 and Git conditions remains unverified.** No designated test
issue and isolated repository were available. For a live trial record the
original request, planner calls, message length, launch send, T3 acknowledgment,
first returned link and destination outcome. Report total request-to-link time,
time inside the launch call, other tool delays including Git, and remaining
planner time separately. Identify overlap, approval waits and unknowns.
Check concurrent starts across sessions and lost replies against actual
thread, worktree, Workflow and worker counts.

### Live comparison pending

**Confirmation-free startup remains unverified.** The reported T3 Code 0.1.18
observation predates this shorthand. “Implement DEV-228” selected the skills
and prompted for both grants. No isolated test repository or test issues were
designated for fresh trials of this change. Discovery, permission handling,
delegation and independent review with the updated skills remain untested
in fresh T3 threads.

For a live comparison, use the reviewed skills and Workflow in an isolated
project. Start equivalent fresh threads without prior grants, using distinct
user-designated issues so owner reuse cannot mask a start. Compare
`Implement <issue ID>` with `Implement <issue ID>. Run the mStack Workflow with implementation and review delegates.`
Keep the host and model fixed. Also exercise a selected task, an agreed direct
task and the new-thread option, then repeat each start.

Record T3 version, model, exact prompts, skill selection, questions and answers,
tool calls, planner and owner identities and titles, worktree, branch, creation
SHA, setup, visible diff, Workflow run and delegate IDs. Check for one run per
task, read-only readiness before a tracked start write, one persistent
implementer and a different independent reviewer each round. Report any host
limitation and which grants were requested. A start after confirmation leaves
the confirmation-free path unverified.

## Earlier Workflow validation

### Reproduce the workflow checks

The [scenarios](../../tests/mstack.mjs) use T3 Code v0.1.17's
[workflow grader](https://github.com/pingdotgg/t3code/blob/v0.1.17/evals/workflow-authoring/grade.ts)
with a temporary SQLite database per scenario. Use Node 24 and a prepared
checkout of that release with its workspace dependencies available. Pass the
path to the T3 source root.

```sh
node tests/mstack.mjs /path/to/t3code
```

The grader loads the [actual definition](../../skills/development/execute-task/workflows/mstack-implementation.ts)
and runs the engine, store and journal. Agent replies are simulated. No live
provider, issue, project or server is needed. The development run used Node
24.21.0 and Effect 4.2.0 with unrelated interactive services stubbed out.

### Checks on the original definition

- Both changed skills passed the skill-creator validator. Local Markdown links
  and anchors, JavaScript and TypeScript syntax and Git whitespace checks passed.
- The engine scenarios cover approval, independent budgets, correction, persistent
  writer identity, fresh reviewers, disputed findings, missing closures, stale
  approval, blocked review, cap changes, stop, pause, duplicate starts and signals,
  restart, interrupted review and a late result on a correction request.
- Static [walkthroughs](linear-task-workflow.md#verification-cases) traced direct
  and Linear input, local drafts, eligibility and status ownership, both thread
  routes, existing attachments, lost replies, base/setup mismatch, unsupported
  models, review and browser evidence, pause, resume and publication boundaries.
  Stack and PR callers retain an inline main-thread path without a Workflow
  dependency.

### Live correction cycle

On T3 Code v0.1.17 an isolated test coordinator used this task checkout with
one disposable, untracked two-line file. The first implementation deliberately
left line two unfinished. A repeated start key returned the same run. A steering
message reduced the total from three reviews to two and requested a pause.
The checkpoint recorded the accepted fixture snapshot, zero attempts used and
review as the next phase. Signalling that hold advanced directly to review.

The first independent reviewer found the incorrect second line. A new task ID
continued the same implementer thread. The correction preserved the original
random first line and wrote its reverse on line two. A different reviewer
approved the corrected snapshot on attempt two. The coordinator used T3 tools
and the workflow CLI. The test exercised existing-thread continuation with a
shared test delegate as coordinator. It did not launch another top-level task.

An independent reviewer inspected the live run and store. The temporary file,
definition and store entry were removed and Workflows was restored to off.
The completed run remains in T3 history.

The live run preceded refinements to stale content, contradictory approval
and simultaneous control and blocker handling, including the release and
finish receipts. The engine suite exercises these changes with simulated agents.

### Live direct start and recovery

With the revised definition temporarily loaded on T3 Code v0.1.17, a planning
conversation outlined a contributor guide. A direct request named the
development copy of `execute-task` and asked for the Workflow in a new thread
with delegates. The planner opened an ordinary task thread with a worktree
from `origin/main`. Both conversations appeared in the browser sidebar. The
planner retained its title, checkout and outline. Repeating the start returned
the same task link while implementation was running.

A steering message reduced this task's review limit from three to two. The
workflow paused after implementation with zero reviews used. A fresh session
in the task thread recovered the saved limit and verified the unchanged guide.
Explicit resume advanced the existing run directly to independent review.

One Astra implementer produced a 43-line `ONBOARDING.md`. A separate Sol
reviewer approved the same file on round one with no findings. All eight
local links, including four heading anchors, resolved. The guide remained
the only change in the task worktree, unstaged and uncommitted.
The workflow recorded approval with one of two rounds used. Each step ran
once. The test definition and store entry were removed, the browser session
was revoked and Workflows was restored to off.

The test used T3 tools for messages and a read-only browser session to check
the sidebar and conversation. The current task's Linear start was verified
separately under the installed skills. Discovery through installation, a live
start through the updated Linear adapter and its tracked worker readiness
turn remain unverified.

### Earlier experiments

On the same T3 release, separate disposable probes continued an ordinary
user-visible thread across turns, retained its checkout and a unique value,
resumed an interrupted step and relayed steering to a live writer. A reviewer
read an uncommitted fixture. After a fresh context, T3 rejected a late output
and then accepted the same result on a correction request. Those probes
established the choice of a pre-launched thread. They did not run this definition.
