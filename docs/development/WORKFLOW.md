# The mStack development workflow

You import two runs of `1.125` and `1.875` seconds into a desktop timer.
Both show up as `1`. You'll develop the fix on Linux, try it on Windows
and merge pull request (PR) **#82** when the checks pass.

[Install the skills](../../README.md#installation) for the steps you need.
Start with [the task](#define-the-change) if you already know the fix, or
[pick up an existing PR](#pick-up-the-pr-on-windows) on another machine.
These examples grant no permissions. Use your own task, issue ID and PR
number and ask only for the actions you want.

## Research the problem (optional)

> Research ways to keep the timer from dropping milliseconds during CSV
> import. Compare approaches that keep our existing file format.

The [research skill](../../skills/general/research/SKILL.md) checks sources
in the background and offers a numbered comparison. You can steer it with
“Go deeper into the second approach.” Once you've chosen, close the topic.

> That's enough for today. Save our decision to fix the importer and keep
> the file format, along with the two sample values.

The agent saves one note per topic under `~/.mstack/research/` on that
machine. “That's enough” ends updates. “Continue our research on CSV
precision” reopens the note. Bring the essential facts into the task so
another machine can use them. Quick lookups and brainstorming stay in chat.

## Define the change

Give the agent an observable result, a way to check it and a limit on scope.
For our timer, use this brief with **either** route below.

> Importing the project's `durations.csv` sample should preserve `1.125` and
> `1.875` seconds and display all three decimal places. Keep existing
> whole-second imports working and leave exports alone. Add regression
> tests and update the import instructions. Before merge, the agent must
> verify the imported values on Windows and I must confirm the display there.

**Without Linear**, paste the brief in the target project's T3 Code thread.
You can also point to a document or use an agreement from that conversation.
A direct task needs no Linear access. If you later select a tracker for
this work, [the original brief and worktree stay with it](linear-task-workflow.md#single-task-routing).

**With Linear**, [check the project's mapping](../../README.md#check-the-linear-mapping)
or name the team and project. Use [create-linear-issue](../../skills/development/create-linear-issue/SKILL.md)
with the same brief.

> Draft a Linear issue for this import fix. Show me the acceptance checks
> and who owns them. Don't save it yet.

Since you require personal inspection, the agent explains what must wait
for you and asks [how to divide the work](../../skills/development/create-linear-issue/references/issue-format.md#execution-ownership)
before saving. It recommends a separate `Manual Testing` issue for your
check, outside agent implementation. In this example you choose one issue.

> Create one combined issue. I'll inspect the Windows build from the draft
> PR. Both Windows results are required before merge. Don't start work yet.

The agent verifies the saved issue and returns its ID, title and link.
We'll use **TIME-7**. Missing Linear access or an unclear target can leave
you with a draft. Creating the issue never starts implementation.

## Start in an isolated worktree

Complete [T3 setup](../../README.md#mstack-setup) in the target environment.
Choose one request in a project thread that isn't attached to another task.

| Source | What to ask |
| --- | --- |
| Your brief | “Implement the CSV import fix we agreed on. Run the mStack Workflow with implementation and review delegates.” |
| Linear | “Implement TIME-7. Run the mStack Workflow with implementation and review delegates.” |

[execute-task](../../skills/development/execute-task/SKILL.md) accepts
`Implement <task>` as shorthand for one clear task. “Can we implement this?”
stays a discussion. If the target is unclear, the agent asks which task.
If the host needs more permission for the Workflow or delegates, the agent
asks once for what's missing. A prohibition, unavailable role or failed
setup stops work.

By default, the current thread moves to its own branch and Git worktree,
an isolated checkout for this change. Follow progress and make decisions
in that task thread.

For **TIME-7**, [start-linear-issue](../../skills/development/start-linear-issue/SKILL.md)
retrieves the issue specification. Look for `mStack · TIME-7` in the sidebar.
After setup, the implementer gets the full brief and checks its settings,
checkout and prerequisites before editing. When mStack sees the implementer's
reply or command result on that run, it moves a pending issue to In Progress
unless you excluded status changes. A queued, rejected or undelivered
assignment leaves Linear unchanged. If T3 requires the orchestrator to
yield, confirmation can wait until completion.

### Run independent tasks in parallel

To keep your planning thread free, add **“in a new thread”** when you first
request the import fix. The returned link means T3 accepted the launch.
Follow it for setup, blockers and confirmation that work started. From the
planner, make a separate request for an unrelated task.

For a new Linear task, the destination runs one bundled read-only Node.js
check against the launch, worktree, role settings and Workflow ownership.
If it finds prior work, mStack reconciles that work before continuing.
You can pause or stop in the task thread at any point. mStack preserves
existing Started states and concurrent tracker changes. If the worker fails
after starting, mStack reports the blocker, keeps partial work and never
moves the issue back automatically.

> In a new thread, implement the agreed keyboard shortcut for starting a
> timer. Run the mStack Workflow with implementation and review delegates.

Each task gets its own worktree, implementer and review count. Repeating
TIME-7 keeps the original task and base. If ownership is unclear, mStack
stops to resolve it. For a dependent task, wait until the required change
lands on the intended branch or explicitly choose a local or stacked base.
mStack [checks the actual base](../../skills/development/execute-task/references/workspace.md#required-changes)
before starting.

## Check the work and steer review

> Show me the diff, the checks that ran, the review count and anything
> still blocking this import fix.

One `Implementer` makes and tests the change. While the writer is idle,
`Reviewer 1` starts with the brief and [check results](validation-handoffs.md),
without the implementation discussion. The reviewer checks the whole diff
in the same worktree, verifies the evidence and runs any required reviewer
checks or tests needed to fill gaps. For web work, both roles exercise the
required browser flows independently.

- **Changes required.** With attempts left, the implementer corrects and
  retests the change, then a fresh reviewer checks it. Each dispatched
  review counts, even if interrupted. The [default limit](../../README.md#set-review-rounds)
  is one. At `1/1` with required fixes, edits and reviews pause. “Allow 2 more”
  gives you three attempts with one already used (`1/3`). A stalled dispute
  needs a decision or new evidence.
- **Paused or interrupted.** Say “Pause after this operation” or “Stop now”
  in the task thread. Check what actually finished. “Resume this task”
  recovers progress after a pause or interruption and preserves blockers and
  the review count.
- **Approved with required checks passing.** Review ends early. By default
  the changes stay uncommitted for you to inspect.
- **Blocked.** The agent reports the missing evidence. Here the Linux tests
  pass and the reviewer finishes everything possible, but the Windows import
  and your inspection remain open. The verdict stays **blocked** at `1/1`.

## Publish the change

Commit, push and PR creation each need your permission. You can give all
three in one request, even at startup. Asking for PR text alone leaves Git
and the PR untouched. Choose the publication conditions that fit your task.

- **Ready PR** when all checks can finish first. “After approval and passing
  checks, commit the change, push the task branch and open a ready PR.”
- **Draft PR** for the timer while the Windows checks are pending. Ask in
  the task thread using the request below.

> If only the Windows import check and my inspection remain, commit the
> reviewed change, push the task branch and open a draft PR against `main`.
> List both checks and how to finish them.

This [blocked review exception](../../skills/development/execute-task/references/orchestration.md#draft-after-a-blocked-review)
covers only unavailable Windows checks or requested personal inspection on
otherwise fully reviewed, unchanged work. A defect, failed check or unmet
publication condition still stops delivery. A requirement for approval
before publication would prevent this draft.

[file-pr](../../skills/development/file-pr/SKILL.md) creates or reuses the
matching PR, verifies it and reports continuous integration (CI) status.
It stops there. Request monitoring or merging separately. Take the link
to draft **#82** to Windows.

## Pick up the PR on Windows

Open the same project with Git, repository access and
[the PR skills](../../README.md#skills) available on Windows. Start a fresh
conversation using the PR link. You don't need the Linux thread or local logs.

> Assess PR #82 in this repository. What did the reviewer cover, what was tested
> and what still needs to happen? Read only.

You can also use the repository and number or an issue key with one verified
match. TIME-7 leads to #82 through its tracking link. If the match is
uncertain, the agent asks for the PR URL.

Look in **Validation**, **Unresolved review items** and later updates. In this
example, `H` stands for the PR's head commit and `A` for the tested tip of
`main`. A real [PR record](validation-handoffs.md#worked-handoffs) uses the
actual revisions, dated review and supporting output.

| Evidence on #82 | How to use it |
| --- | --- |
| Independent review of H against A, blocked at 1/1 | Read the findings and scope. The two Windows results are missing. |
| Reused from Linux at H, `node --test test/duration.test.js`, four passed | Check that the output covers fractional and whole seconds on the same content. A claim alone leaves a gap. |
| Additional checks during PR preparation, none here | If the target moved, look for the tested combination or why the change was unrelated. Check current CI separately. |
| Two unchecked **Required before merge** items | The agent verifies the import. You confirm what the app displays. |

### Try the build

> Run PR #82 for me on Windows. Show me how to inspect the two imported rows.

[resolve-pr](../../skills/development/resolve-pr/SKILL.md) builds the verified
PR head in a clean, isolated checkout using the project's instructions. It
leaves the app running with the commit ID, access and stop instructions and
what to try. Missing setup or an unsafe launch stops here. Launch alone
leaves every check open and changes nothing on the PR.

Import the sample. Report the build ID and what you actually saw. Only
confirm acceptance if both values display correctly.

> On Windows at H, I imported `durations.csv`. The two rows show `1.125`
> and `1.875` seconds. I accept the display on this build.

### Finish outstanding checks

> Resolve PR #82. Run the missing Windows import check and record the
> result and my inspection on this PR. Keep it a draft for now.

Resolution checks the current head and target, runs missing required checks
and records the revision, environment, sample and results. Without permission
to update the PR, you get a proposed update. Required evidence must appear
on that same PR before merge. A missing sample leaves the check open.

Once your acceptance and the agent's passing import check are on #82 for
H, both items can close. The original verdict stays blocked. Closing a
check costs no review attempt, and changing machines never resets the count.
If approval is a separate requirement at `1/1`, ask “Allow one more review.
Resolve #82 with a fresh independent reviewer and record the verdict there.”

If a check exposes a defect, resolution can correct it and recheck affected
behavior. At the limit, extend the review allowance before edits. Publishing
a reviewed fix needs commit and push permission for the existing PR branch.

### Reconcile only if needed

Suppose `main` gained a new duration formatter. Git might merge cleanly
while the app still rounds both rows. Resolution uses [reconcile-branch](../../skills/development/reconcile-branch/SKILL.md)
for conflicts, required target updates or missing evidence about the combined
result. You can also request it directly.

> Reconcile #82 with its actual base. Preserve both the new formatting rules
> and millisecond precision. Test them together and show me any proposed
> history update before applying it.

A fresh reconciler tests both requirements against a specific target commit.
Meaningful changes need independent review. At `1/1`, allow another review
before edits. Authorize any needed history update, commit and push
explicitly. After an update, resolve #82 again and repeat affected checks,
including inspection if the display changed. Unrelated target changes can
leave earlier results valid.

## Mark ready and request the merge

Once both results are on #82 and the change still applies to `main`, ask
to take it out of draft.

> Resolve PR #82 and mark it ready when all required items are satisfied.
> Stop before merging.

When you're ready to merge, make a separate request.

> Merge PR #82 into its existing base once the required checks and reviews pass.

You can combine the requests with “Resolve and merge #82” and include permission
to update the PR and mark it ready if needed. Resolution alone stops with the
PR handoff. [merge-pr](../../skills/development/merge-pr/SKILL.md) reuses
applicable tests, checks CI for the current head or merge group and proceeds
without another prompt when all gates pass.

A queue entry is pending. The agent follows supported events or reports what
remains to check. To verify the merge, it checks that GitHub shows #82
merged into `main` and that the fetched branch contains the landed change.
For tracked work, Linear's GitHub automation owns the move to Done.

### What happens to the local branch

After verifying your requested merge, including on return from the queue,
the agent automatically cleans up the completed task on this machine when
safe. Say “Merge #82 and keep my worktree and branch” to retain them.
Assessment, a pending queue entry or an unverified merge leaves them alone.

Suppose GitHub squashes #82 into commit `S` and deletes the remote branch.
The agent verifies `S` on `main`, then looks for the original PR head `H`
locally. It can remove a clean, idle worktree dedicated to #82, its unused
branch still at `H` and the matching local tracking ref once it confirms
the remote branch is gone. It never deletes a branch on GitHub.

If you're still running the Windows build, a T3 thread has the checkout,
or the branch has a new commit, the agent preserves your work. You'll see
the verified merge and a separate account of what was removed or kept and
why. Repeating the request checks what remains without merging again.

### If you ask to merge while a check is open

Suppose your display check is already on #82 but the agent's Windows import
check is missing. In the same conversation you get an offer like this.

> PR #82 is still a draft. The Linux tests and your display check still apply.
> Should I run the Windows CSV import check, record the result on #82 and
> mark it ready if all requirements pass? I'll then recheck the merge gates
> and complete the merge you requested.

- **“Yes.”** The agent checks the head and base again, finishes the agreed
  steps through `resolve-pr` and resumes your merge if the gates pass.
  A failed check blocks the merge and grants no permission to fix the code.
- **“Run the check only.”** You get the result in chat. The PR stays untouched.
- **“No”, “Pause” or no answer.** The agent takes no action on the offer.

The agent asks only for what's missing, such as permission to use your
active desktop. If your inspection is still open, it needs what you actually
saw on the relevant build. A “yes” to the offer can't replace that result.

## Maintaining the guide

When a change affects how people use mStack, update the relevant section
of this guide in the same change.

See the [technical workflow and verification cases](linear-task-workflow.md),
[validation record and live limits](mstack-validation.md) and
[skill authoring guide](../skill-authoring.md). Installed skills carry their
own procedures and work without this source checkout.
