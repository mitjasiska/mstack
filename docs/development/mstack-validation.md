# mstack validation

Offline checks covered routing, role selection and review rounds. The
[Workflow grader](#workflow-validation) ran the bundled definition with
simulated replies. All seven skills passed `quick_validate.py`. Local links,
anchors and `git diff --check` passed. Live results below predate configurable
review limits.

## Role models

Run `node --test tests/mstack-routing.mjs tests/mstack-models.mjs` from the
repository root. All 94 cases passed on Node 24.21.0. The 13
[settings checks](../../tests/mstack-models.mjs) use the
[selection tables](../../skills/development/execute-task/references/models.md)
and README examples for [models](../../README.md#choose-role-models) and
[rounds](../../README.md#set-review-rounds). They also verify
that standalone reconciliation carries the same rules.

The simulation supplied Codex and Claude catalogs, file contents and saved
records. It counted zero planner lookups, one at task readiness and one
for a standalone reconciliation. A task overrode the personal reviewer's
effort, then selected a different provider for the first review only.
Nested reconciliation reused the saved reconciler and the task's reviewer
for attempt two without another lookup. Recovery ignored a file edit that
a new task picked up. Other cases covered option resets and invalid input.

The settings fixtures covered one review with no file or only models,
20 with or without models, invalid totals, higher and lower task overrides,
and changing the total from 5 to 10 to 12 with two attempts already used.
The [engine scenarios](../../tests/mstack.mjs) checked the one-review fallback,
approval before the cap, exhaustion before edits, an explicit extension,
interrupted dispatch, reducing a limit below usage and changing the total
during the final handoff.

Static [walkthroughs](linear-task-workflow.md#verification-cases) traced
the Linear and PR callers, dispatch eligibility, settings checks, publication,
reconciliation and forge merge verification. They covered role titles across
corrections, interrupted reviews, retries, reconciliation and a second task.
These checks do not establish live file access, startup reporting, model
activation, delegation or cross-provider availability.

## Single-task startup

### Offline results

Run `node --test tests/mstack-routing.mjs` from the repository root. The
[routing cases](../../tests/mstack-routing.mjs)
use the executor's [permission decisions](../../skills/development/execute-task/SKILL.md#preflight) and
[routing table and tool arguments](../../skills/development/execute-task/references/workspace.md).
Fixtures supply interpreted intent and host requirements. They also use
the [Linear metadata selection](../../skills/development/start-linear-issue/SKILL.md#choose-the-read),
[launch batches, guard and Linear message](../../skills/development/execute-task/references/launch.md)
and [direct message](../../skills/development/execute-task/references/continuation.md#new-thread).
They simulate handoff and launch, lost replies, destination checks, one start in the bound
thread, repeats, recovery and blocked paths. They invoke no model, T3 or
Linear. The [workflow walkthroughs](linear-task-workflow.md#verification-cases)
also traced verification of landed changes, explicit local and stacked bases,
remote advancement and fallback, incomplete setup, worker entry checks,
confirmed starts, PR review and repair, and recovery of earlier
main-thread tasks. These were static checks.

| Simulated request or condition | Expected outcome |
| --- | --- |
| “Implement TEST-7”, “Implement the selected task” or “Implement the DAO we discussed” with one target and both actions accepted | Use the current thread without a permission question. |
| Add “in a new thread” | Send a short message and return the link while full intake is suspended. A repeat keeps the owner. |
| Current-thread rename or separate launch, followed by recovery | Display `mStack · TEST-7` or `mStack · Implement DAO` exactly once. Reuse the binding after a manual rename or issue title edit and preserve a separate planner. |
| Started or later active issue | Reuse a verified owner. Reconcile missing ownership without creating a checkout. |
| Existing issue worktree, local or remote head, exact or slash-prefix collision in either direction | Resolve the association first. Hold on incomplete evidence. |
| Add a tracker to existing direct work | A repeat by UUID finds the direct owner, including a Backlog issue with status writes excluded. Pending attempts and lost replies require recovery. |
| Competing planners, missing acknowledgment or launch failure | Yield to a pending attempt, reconcile unknown effects and distinguish failure from acknowledgment. |
| Launch or handoff settles without creating anything | Retire just that attempt. A later request on either route faces fresh gates and yields to any new active intent or owner. Preserve partial effects. |
| Ineligible tracker | Block before creation and on destination recheck. |
| Known dependency marked unverified | Stop before handoff, launch or Workflow start. Fixtures supply the verification result without contacting a forge or fetching Git refs. |
| Store write or read unavailable | Stop before tracked launch. Preserve any written intent for recovery. |
| Store accessible but definition or roles unavailable | Stop before current-thread handoff or in the launched destination. |
| Host needs more for one or both actions, or acceptance is unclear | Ask once for only the missing grants and wait. Preserve the answer across continuation. |
| “Implement TEST-7. Run the mStack Workflow with implementation and review delegates.” | Same route without a question when the explicit requests satisfy both requirements. |
| Feasibility question, ambiguous target, quoted example, issue text alone or prohibited action | No startup. Clarify an ambiguous target before evaluating permission. |

### Native ownership and recovery

Read-only inspection of the installed T3 **0.1.18** CLI, bundled server and
tool schemas showed these boundaries.

- Launch and request-ID lookup derive an ID from the caller's request
  namespace and `clientRequestId`. Another planner can get a different thread
  for the same client ID. An active-thread search can miss earlier work.
- `checkWorktreeBase` checks Git availability, the base and local branch
  names including slash-prefix collisions. Preparation can continue after
  thread creation. These checks cover neither remote issue branches nor
  simultaneous attempts before any branch exists.
- Disabled Workflows prevent both store operations. With Workflows enabled,
  store `set` replaces a key unconditionally and `list` reads a prefix.
  The [launch procedure](../../skills/development/execute-task/references/launch.md#one-owner-check)
  writes a distinct entry per attempt before one read on the same server.
  The Workflow's idempotency key and [atomic checkpoint](../../skills/development/execute-task/workflows/mstack-implementation.ts)
  protect run ownership only once the destination starts it.

The simulation exercised all six orderings of two planners' writes and
reads against one store before a checkout existed. At most one dispatched.
If both read both entries, both yielded. A simulated lost reply retained
the initial branch, base, run and implementer through recovery.

The same six orderings paired a direct task's tracker selection with a
Linear launch. At most one proceeded. If the launch read first, the
later association held for recovery. T3 cannot retroactively prevent
a launch authorized before the association became visible. Conflicting
owners require resolution. Live tracker association remains unverified.

T3 exposes no atomic project-and-issue reservation with thread launch here.
Safety relies on cooperating planners and complete shared-store visibility.
Older attempts without entries can require recovery from Git and T3 history.
If an older direct task lacks both a UUID entry and a recognizable issue
branch or worktree, the ordinary lookup can miss it until direct reuse
or resume records the association.
An invisible, unrecorded attempt on another client cannot be excluded by
this lookup. Hold on evidence of mixed protocols or uncertain ownership.
Live store access, contention, lost replies and actual duplicate counts
remain unverified.

### Request to link

**Historical live baseline.** The DEV-235 launch after DEV-232 took **36.865 s**
on T3 0.1.18 at `9a5d694` with Codex Astra at xhigh. The planner requested
four instruction files totaling 44.7 KB and sent 1,310 characters. The earlier
DEV-231 observation was 50.6 s to the link, 45.6 s to creation and 18 planner
calls, including six thread listings.

| DEV-235 event, 2026-12-27 UTC | Time | Since previous event |
| --- | --- | --- |
| User request | 01:42:53.251 | — |
| Round 1, initial checks complete | 01:43:05.770 | 12.519 s |
| Round 2, ownership complete | 01:43:15.612 | 9.842 s |
| Round 3, T3 acknowledged launch | 01:43:25.881 | 10.269 s |
| First response containing the correct link | 01:43:30.116 | 4.235 s |

These intervals include time between calls. Launch itself took 187 ms.
About 31.8 s fell outside recorded calls, including 10.3 s before the first
observed check. The trace cannot separate generation, provider latency and
other overhead or recover every individual wait.

**Revised offline path.** The [routing fixture](../../tests/mstack-routing.mjs)
counts 18,803 UTF-8 bytes for the two skill entries and launch guide.
The planner skips full intake, general workspace routing, continuation and
orchestration documents on an ordinary start. The common permission decision
lives in the executor entry. The synthetic message is 873 characters with
the original selection, a remote base and request-based grants. It uses
the tracker UUID once and leaves out empty context. Actual IDs, user wording,
permission evidence and local content vary. The fixture uses synthetic IDs
and content throughout.

Count one round per batch returning control to the model, including any
separate instruction load. The simulation assumes a host that can chain calls
and conditionally dispatch in the same batch.

| Round | Calls and waits on a fresh eligible issue |
| --- | --- |
| 1. Inputs | Overlap missing planner reads, one Linear `RetrieveEntities`, Git worktrees and local heads, live `ls-remote --symref` for HEAD and branches, and needed T3 thread, selection and project reads. Chain lookups that need an ID or remote. Wait for all evidence including target, setup, permissions and base before any intent. |
| 2. Dispatch | Validate the derived branch with `git check-ref-format`. Await `t3 workflow store set`, then `list` on the same server. Only a complete, exact single-entry readback permits `t3_thread_launch` in this batch. Return its matching link immediately, with Workflow start unconfirmed. |

This removes the model turn between ownership and launch. The write must
precede the read for contenders to see each other. Dispatch must wait for
the read to exclude another owner, pending attempt or direct association.
The offline cases rejected absent, altered and extra entries and returned
the matching link while destination intake was suspended. Branch checks,
network waits and generating the reply still cost time. Cold skill discovery,
missing conditional tooling, approvals, dependencies or ambiguous results
can require extra rounds. Keep the initiating model and effort. No separate
planner override was authorized. The trace gives no reason to introduce
a custom launcher or change T3.

**Timing deferred to normal mStack use.** DEV-237 has no live acceptance
trial or fixed time limit. No live speedup has been established. For a
comparable observation use a fresh user-designated eligible issue in an
isolated project. Record versions, Git conditions, provider, model and options,
exact request, instruction and message sizes, calls grouped by round with
start/end times, launch dispatch, acknowledgment and destination outcome.
Measure from request to first response with the correct link, excluding
progress messages as endpoints. Count overlapping waits once, separate
approvals and gaps, and compare with 36.865 s, explaining differences and
uncertainty. On repeats, contention or lost replies check owner, base,
worktree, Workflow and worker identities and counts.

### Creation to full implementation

**Automated, offline.** Run
`node --test --test-name-pattern='Startup' tests/mstack-routing.mjs`
on Node.js 22+. The helper cases copy only `execute-task` outside the checkout
and run its [CLI](../../skills/development/execute-task/scripts/startup.mjs)
with a temporary home and real Git worktree. T3 and Linear observations
are fixtures. They cover deterministic inputs, role overrides, invalid
and duplicate settings, fractional limits that round to integers, setup,
changed evidence, interruptions and ownership.

The helper receives the planner's intent and launch message from the
guide's JSON templates without changing either record. A
`user-skipped` launch retains the restriction through full assignment with
no readiness dispatch or Linear update. A preparing receipt without a run ID
requires evidence of the original running turn. Replacement runs, pending
requests, questions or background work require recovery before the settings
lookup. A pinned local SHA works with only an `upstream` remote. That remote
cannot establish a requested `origin/main` base. A local branch named
`refs/remotes/origin/main` at the right SHA also fails when the required
remote-tracking ref is missing. Git URL rewrites to HTTPS or SSH with or
without a username pass for the same repository. Redirects to a different
repository or a similarly named local path block startup. In
`mirror:git@github.com:fixture/website.git`, Git connects to `mirror`.
The helper rejects that host before reading personal settings.

**Inferred trace.** The trace case compares DEV-246 at `38bcb24` with
the new route. Each batch returning control to the orchestrator counts as
one inferred round. Calls count separate tool invocations within batches,
including one for the helper. Both paths use one comments read, a clean
pending issue, no extra setup and a host able to chain dependent calls.
The comparison ends at dispatch of the first **full** assignment.

| Simulated stage | DEV-246 rounds / calls | Direct assignment rounds / calls |
| --- | --- | --- |
| Destination reads, brief and settings | 1–2 / 15 | 1–2 / 15 |
| Workflow start and show | 3 / 2 | 3 / 2 |
| Readiness turn and dispatch | 4–5 / 7 | Removed |
| Readiness wake, checks and signals | 6–7 / 10 | Removed |
| Implementation turn including team states | 8 / 7 | 4 / 7 |
| Refresh, status update and verification | 9 / 3 | After confirmed start |
| Full assignment | 10 / 1 | 5 / 1 |
| Total through full assignment | 10 / 45 | 5 / 25 |

The four readiness batches and worker exchange disappear. The status
change moves past the measurement boundary. Destination decisions, Workflow
scheduling, current checks and dispatch still take time. Host batching
limits, model generation, network delays, approvals and recovery can add
waits. Queue time separates dispatch from actual execution. An immediate
yield can delay confirmation until completion. The trace excludes worker
calls, internal Git subprocesses and post-dispatch work. It measures
neither elapsed time nor provider request counts.

**Start evidence and recovery.** Offline fixtures exercise the
[decision tables](../../skills/development/execute-task/references/linear-start.md)
with exact and mismatched dispatches, late IDs, queueing, failure before
execution, interrupted runs, excluded writes, concurrent changes and uncertain
mutations. Read-only inspection of T3 0.1.18's bundled server showed that
`ProviderTurnStartService` can set `running` and `startedAt` before invoking
the provider. In the Codex adapter `reportedTurnModel` can fall back to
thread settings. Even a turn with `promptDropped: true` can appear in
`threadRun` with an `executedModel` and no proof of delivery.

The regression cases leave that interrupted run unresolved with metadata
alone and preserve status when separate evidence confirms the only attempt
was dropped. An agent-authored reply before interruption confirms execution
on the matched run. The fixtures cover T3's compact `agentReadItem` shape,
which omits local visibility, same-thread source and completed status.
They also accept local command results and reject inputs, host notices,
empty content, synthetic or inherited items and other runs or threads.

**Live observations.** DEV-247 reports 24–37 seconds for readiness alone
across four earlier launches. No comparable live trial was designated for
this revision. **The under-20-second goal is unmeasured and unverified.**
For a live comparison use only user-designated issues in an appropriate
repository. Keep T3 version, provider, model, effort, options and setup
comparable. Record UTC timestamps for task thread creation, Workflow
start, dispatch of the first full assignment, actual provider start,
confirmation and verified status. Record any baseline readiness dispatch
and completion, approval waits and recovery delays separately. Label
observed bounds when exact timestamps are missing. Distinguish tool calls
and inferred rounds from measured provider requests.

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
task, one full assignment before a tracked start write, actual execution
of that assignment, one persistent implementer and a different independent
reviewer each round. Report any host limitation and which grants were
requested. A start after confirmation leaves
the confirmation-free path unverified.

## PR handoff

Eight more [routing cases](../../tests/mstack-routing.mjs) exercise the
skills' decisions for blocked drafts, review evidence, launch versus resolution
and merge, and gaps in required checks. They cover scoped replies to a merge
offer, revision changes and routes that skip the offer.
The [Workflow grader](#workflow-validation)
also checks that a blocked receipt after simulated draft delivery retains the
Windows and personal inspection items, with one review used out of one and
no finish step. The earlier 56-scenario suite passed on v0.1.18 with simulated replies.
See [static cases](linear-task-workflow.md#resolve-pr-walkthroughs) for the
cross-machine procedure. These checks do not run a Windows app or publish,
modify or merge a real PR.

## Workflow validation

### Reproduce the workflow checks

The [scenarios](../../tests/mstack.mjs) use T3 Code v0.1.18's
[workflow grader](https://github.com/pingdotgg/t3code/blob/v0.1.18/evals/workflow-authoring/grade.ts)
with a temporary SQLite database per scenario. Use Node 24 and a prepared
checkout of that release with its workspace dependencies available. Pass the
path to the T3 source root.

```sh
node tests/mstack.mjs /path/to/t3code
```

The grader loads the [actual definition](../../skills/development/execute-task/workflows/mstack-implementation.ts)
and runs the engine, store and journal. Agent replies are simulated. No live
provider, issue, project or server is needed. The development run used Node
24.21.0 and Effect 4.2.2 with unrelated interactive services stubbed out.

### Quiet delegate waits

The v0.1.18 [thread adapter](https://github.com/pingdotgg/t3code/blob/v0.1.18/apps/server/src/workflows/WorkflowAgentThreads.ts#L270-L301)
checks for owed output on the orchestrator thread. Its [agent step](https://github.com/pingdotgg/t3code/blob/v0.1.18/apps/server/src/workflows/workflowAgent.ts#L390-L425)
accepts a turn without a return schema even if the delegate is still busy.
The [named wait](https://github.com/pingdotgg/t3code/blob/v0.1.18/apps/server/src/workflows/workflow.ts#L571-L600)
can consume an early signal. A [follow-up assignment](https://github.com/pingdotgg/t3code/blob/v0.1.18/apps/server/src/orchestration-v2/Orchestrator.ts#L12269-L12307)
to a settled child gets its own task and completion wake.

The [offline delegate cases](../../tests/mstack.mjs) keep simulated dispatches,
edits, results and task-ID wakes outside the Workflow database. Effect's clock
advanced four three-minute intervals each during legacy readiness, implementation,
review and correction. Each interval retained one named wait. The checkpoint,
turns, delegate activity, accepted receipts and review count stayed unchanged.

- A completion raced explicit recovery. After review the writer edited again.
  The engine restarted before acknowledgment. At `assign-implement-3` it
  rejected the first task and run IDs under the new dispatch key, including
  a run first learned at settlement. The current assignment still succeeded.
  Recovery reused its result after a lost wake. Two review results arrived
  early, one stale and one current. T3 [keeps the first buffered value per ID](https://github.com/pingdotgg/t3code/blob/v0.1.18/apps/server/src/workflows/WorkflowStore.ts#L1749-L1768).
  Distinct assignment identities kept the valid result available. Four
  dispatches, two edits and five wakes produced four accepted receipts, two
  charged reviews and one finish turn.
- A legacy readiness result preceded a new assignment with a pending run ID.
  Stale buffered IDs and a reused run at settlement failed to release it.
  The writer was interrupted after a partial edit. One recovery preserved
  the edit and held the run with two accepted receipts and zero reviews.
- The earlier rejection cases covered an undelivered readiness request.
  The revised cases exercise both unsuffixed implementation and outstanding
  legacy dispatches. Three empty IDs allow only `blocked` or `incomplete`
  for implementation. After release the full assignment leads to review.
  A separate queued case retains the original assignment and completed
  result across restart while tracker verification is outstanding.

For DEV-247 the local T3 0.1.18 runtime lacked the source grader. A temporary
in-memory host exercised the definition with the six queued and rejection
cases. They passed with simulated signals and waits. The real engine,
journal replay and clock behavior of the revised suite remain unverified.

The grader simulates the orchestrator, dispatch replies and wakes. Source
inspection and static walkthroughs covered CLI signaling, immediate end-turn
instructions, evidence checks, questions and steering. No isolated live fixture
was designated. Actual notification delivery, provider behavior and live
recovery on Windows and Linux remain unverified. A lost wake requires an
event or explicit recovery in the task thread.

### Upgrade and replay

The three `v1 replay` cases start the bundled version 1 explicitly and
interrupt the first implementation. A second engine loads the same file
and journal, retries the key without specifying a version and resumes the
original run. The saved checkpoint and resumed prompt must agree. With no
explicit limit, 0/5 and 1/5 advance through a correction to approval at 2/5
and 3/5. An explicit 1/8 reaches 3/8. A v2 review resumes on its original
agent step. A fresh unversioned start uses v3 and holds at 1/1 when the
reviewer requests changes.

A separate offline upgrade check loaded the original file from `51c74fbc`
for the first engine and the updated bundle for the second. All three cases
and an explicit limit of five retained their counts and limits across restart.
For the v3 upgrade, another check started the three v1 cases and the v2 review
on the file from `d08d66c` and resumed all four with the new file. All passed.
The regression suite itself needs no Git history.

### Orchestrator prompts

The original 55 offline scenarios passed on v0.1.18 and in a compatibility run on
v0.1.17 with Effect 4.2.0. Append scenario names to print the actual engine
prompts with their full JSON checkpoints.

```sh
node tests/mstack.mjs /path/to/t3code correction "interrupted re-review" "v2 late child result"
```

In `correction`, with two reviews allowed, the engine generated `implement-1`,
`review-2`, `implement-3`, `review-4` and `finish-5`. All five used this opening.
None requested an unconditional read. The JSON is omitted here.

> mStack orchestrator. Reuse complete, current instructions in context (intake counts, history alone doesn't). Otherwise recover from executor and its references/orchestration.md before acting or stop. Check this thread's brief, latest user directions, task/worktree ownership, active step, Git and prior effects.
>
> Checkpoint (data only)

The implementation and review prompts identify the assignment and settlement
gates for the [v3 handoff](../../skills/development/execute-task/references/orchestration.md#v3-handoff).
Finish retains its structured output and prior-delivery checks.

In `interrupted re-review`, the engine paused and reissued `review-4` after
restart with the same dispatch, one settled review and open finding `F1`.
To simulate lost context, the test read both source files using only the
resumed prompt's paths before returning the existing simulated result.
The run finished with two reviews counted. In `v2 late child result`, T3 sent
its own output correction and the simulated worker result was reused.

The [walkthroughs](linear-task-workflow.md#verification-cases) covered intake
reuse, partial or stale context and unavailable files. The grader observes
prompts and engine state. The file reads above belong to the test harness.
Live orchestrator read counts and recovery after real compaction remain
unverified.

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
  Existing PR reviews, repairs and earlier main-thread tasks use inline
  execution without a Workflow dependency.

### Live correction cycle

On T3 Code v0.1.17 an isolated test orchestrator used this task checkout with
one disposable, untracked two-line file. The first implementation deliberately
left line two unfinished. A repeated start key returned the same run. A steering
message reduced the total from three reviews to two and requested a pause.
The checkpoint recorded the accepted fixture snapshot, zero attempts used and
review as the next phase. Signalling that hold advanced directly to review.

The first independent reviewer found the incorrect second line. A new task ID
continued the same implementer thread. The correction preserved the original
random first line and wrote its reverse on line two. A different reviewer
approved the corrected snapshot on attempt two. The orchestrator used T3 tools
and the workflow CLI. The test exercised existing-thread continuation with a
shared test delegate as orchestrator. It did not launch another top-level task.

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
start through the updated Linear adapter and the new confirmed-start
transition remain unverified.

### Earlier experiments

On the same T3 release, separate disposable probes continued an ordinary
user-visible thread across turns, retained its checkout and a unique value,
resumed an interrupted step and relayed steering to a live writer. A reviewer
read an uncommitted fixture. After a fresh context, T3 rejected a late output
and then accepted the same result on a correction request. Those probes
established the choice of a pre-launched thread. They did not run this definition.
