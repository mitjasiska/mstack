# mstack validation

## Single-task startup

Run `node --test tests/mstack-routing.mjs` from the repository root.
The [offline cases](../../tests/mstack-routing.mjs) use a synthetic project,
direct brief and issue. They read the executor's ordered [routing table and
tool arguments](../../skills/development/execute-task/references/workspace.md).
The fixtures supply the interpreted intent and host observations. They simulate
handoff and launch, lost replies, a proven ineffective handoff, idle owner
recovery, destination checks, a single start in the bound thread, repeats
and blocked paths. All 16 cases passed on Node 22 and 24.
They do not invoke a model, T3 or Linear. The Workflow engine suite below needs
a prepared T3 source checkout and was not rerun for this routing change.

The following expectations assume the skill was selected, the target is
clear and other prerequisites pass. The last column assumes the host requires
both Workflow and delegation to be explicit. When it requires only one, ask
only for that missing permission. With sufficient authority the same routes
need no confirmation.

| Request | New task destination | Expected permission prompt |
| --- | --- | --- |
| “Implement the selected task” or “Implement the DAO we discussed” | Current thread | Ask once for Workflow and delegates together. |
| Add “in a new thread” to either | New visible thread | Same permission question. Location is settled. |
| Add “Run the mStack Workflow” | Keep the chosen destination | Ask only for delegates. |
| Add “Run the mStack Workflow with implementation and review delegates” | Keep the chosen destination | None. |
| “Can we implement this?” | Discussion only | None. |

These are simulated decisions and static walkthroughs. The live runs below
predate the current-thread default. They do not establish implicit skill
selection, a confirmation-free phrase or live routing under the new instructions.
For a Windows T3 check, use a user-designated test issue and isolated project
with the reviewed skills and Workflow available. Try each route on distinct
tasks, then repeat each. Record the original wording, selected skill, prompts,
actual calls, planner and owner titles, branch, visible diff, creation SHA,
setup and run IDs. Verify read-only readiness precedes any In Progress write,
one implementer persists and each reviewer is fresh. Check interrupted handoff,
missing grants and disabled Workflows in authorized fixtures. No additional
live issue or project was designated for this change.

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
