# <img src="favicon.svg" width="28" height="28" alt=""> mStack

Personal agent skills for development and recurring work.

## Installation

To install across projects, run this yourself in a terminal on each machine
with [Node.js 22.20+, Git and repository access](#prerequisites).

```sh
npx skills@latest add mitjasiska/mstack --global
```

1. Select [skills](#skills) and, if prompted, agents. Use the arrow keys,
   **Space** to select and **Enter** to continue. For task implementation,
   choose `execute-task`. Add `start-linear-issue` for tasks specified in Linear.
2. Review the agents and any overwrites before confirming. Restart your
   agent session and check that the skills appear.
3. Before [implementing a task](#start-a-single-task-with-mstack), complete
   the separate [T3 Workflow setup](#mstack-setup).

**No config file is required.** Roles inherit your starting model and each
task gets one independent review by default. To override either, see the
[role model](#choose-role-models) and [review limit](#set-review-rounds)
examples for `~/.mstack/config.json`.

[Optional global preferences](examples/GLOBAL.md) help your agent recognize
discussion before it chooses a skill.

[Preview skills](#preview-and-local-installation) · [Updates](#updates) ·
[Troubleshooting](#troubleshooting)

## Skills

### General

[research](skills/general/research/SKILL.md) keeps one Markdown note per topic
across projects, even outside a repository. A fresh background agent checks
sources while you keep talking. Only the main agent updates the note.
You can use it independently of Linear and the development workflow.

After discussing ways to search your notes offline, say “Let's research this.”
You'll get a short comparison of approaches, examples and trade-offs. Choose
one with “Go deeper into the second approach.” A focused request like
“Research how SQLite FTS5 handles prefix searches” goes straight to the
evidence. Brainstorming and quick lookups leave files untouched.

The first clear request automatically creates `~/.mstack/research/` in the
agent user's home on that machine. No storage configuration is needed. The
agent searches subfolders for existing topics and saves cited findings,
decisions, rejected options and next steps locally. Changing the subject pauses
updates. “That's enough for today” saves your conclusions and stops updates.
In a new conversation, say “Continue our research on offline search” to pick
up from the last save.

Before [installing](#installation), check for another skill named `research`.
If you find one, skip `research` in the installer until you've compared the
two and decided which to keep.

### Development

Development skills are grouped under `skills/development/`.
The [development workflow](docs/development/WORKFLOW.md) describes how knowledge,
tasks, skills, and pull requests fit together.

- [create-linear-issue](skills/development/create-linear-issue/SKILL.md): create or
  refine an agent-ready Linear issue with a human specification and separate agent
  guidance.
- [start-linear-issue](skills/development/start-linear-issue/SKILL.md): identify
  the selected Linear task and retrieve its specification in the thread that prepares it.
- [execute-task](skills/development/execute-task/SKILL.md): run or resume a single
  mstack task in a visible T3 thread with an isolated worktree, one implementer
  and independent review.
- [file-pr](skills/development/file-pr/SKILL.md): publish an authorized change as a
  concise PR, using execution evidence or standalone context, and reuse a matching
  PR instead of creating a duplicate.
- [resolve-pr](skills/development/resolve-pr/SKILL.md): run a PR for inspection
  or complete missing checks and fix confirmed defects on its existing branch.
- [merge-pr](skills/development/merge-pr/SKILL.md): assess and merge an existing PR,
  reusing applicable validation evidence and current CI; verify the landed result
  in the intended target and report pending gates or precise owner gaps.
- [reconcile-branch](skills/development/reconcile-branch/SKILL.md): reconcile an
  existing branch or PR with its intended target, including conceptual conflicts,
  using a fresh worker and independent review of meaningful adaptations.

See [the workflow contract](docs/development/linear-task-workflow.md) for
dependencies and verification cases.

## Development usage

### Check the Linear mapping

You can check the documented default without Linear access. Try this request
in the target repository.

> Read only this repository's `AGENTS.md` and the local guidance it links to.
> Which Linear team and project would a new issue use? Cite the source and
> flag any missing or ambiguous mapping. Don't edit files, create an issue or
> start implementation.

If the mapping is missing, name the existing team and project in your issue
request. If several targets fit or sources disagree, clarify which pair to
use before creating an issue. A folder name alone cannot identify a project.

To document a default, preserve existing guidance and put the mapping in the
target repository's `AGENTS.md` or a local workflow document it links to.

```markdown
## Linear task target
- Team: Product Engineering
- Project: Customer Portal
```

Replace these example names with your existing Linear team and project.
mStack has no central project registry.

### Create a Linear issue

The active repository supplies code context. Describe the idea and name the
target repository if it differs from the active one.

```text
$create-linear-issue Create an issue to explain how to retry a failed sign-in.
```

`create-linear-issue` verifies the exact target through Linear. If the target
is missing, ambiguous or conflicts with your selection, it asks for clarification
or returns a clearly labeled draft before writing to Linear.

Draft-only requests are supported. Creating an issue does not start implementation.

### Start a single task with mstack

After [setup](#mstack-setup), say **`Implement <task>`** in the target T3 Code
project. In these skills that command requests one mStack Workflow with one
persistent implementer and a fresh independent reviewer each round. The current
thread becomes the orchestrator by default. It captures essential local drafts
and moves to an isolated T3 worktree before implementation.

| What you say | What the skill does |
| --- | --- |
| “Implement TEST-7” (replace the example ID) or “Implement the selected task” with one selected Linear issue | Fetch the issue and continue in this thread. |
| “Implement the DAO we discussed” with one agreed design | Use that agreement in this thread. |
| Add “in a new thread” to a command | Open one visible task thread with its own worktree. Return the link as soon as T3 acknowledges the launch. Keep the planner available with its title and checkout unchanged. |
| “Can we implement this?” | Discuss feasibility. No startup. |
| “Implement it” with several possible targets | Ask which task you mean. |

On either route, the orchestrator appears in the sidebar as `mStack · TEST-7`
for a tracked task or `mStack · Implement DAO` for an untracked task. The
Linear identifier stays stable when the issue title changes. The prefix
applies only to the orchestrator. Child threads keep names like `Implementer`,
`Reviewer 1` and `Reconciler`.

**A launch acknowledgment means T3 accepted the request.** The planner returns
the link while the task thread prepares. Look there for blockers and confirmation
that the Workflow started. The [timing record](docs/development/mstack-validation.md#request-to-link)
separates the earlier live baseline from the revised offline checks.

For an explicit new thread with a Linear issue, the planner overlaps one
metadata read for identity, eligibility and progress with T3 and Git checks.
It checks worktrees, local and live remote branches, repository, base and
permissions including automatic setup. Even in Backlog it checks ownership.
Where the host supports conditional calls, a second batch records the attempt,
reads it back and launches only if it stands alone. An existing owner keeps
the task. Pending attempts and unclear In Progress work require resolution.

The destination receives your request, constraints, base evidence and any
essential local context. It reads the full issue and repository guidance,
verifies skills, worktree and setup, resolves roles and checks Workflow support.
Current-thread starts keep full preparation before handoff.

When the host accepts the shorthand for both actions, the skill proceeds
without asking again. **Confirmation-free startup in T3 remains unverified.**
If the host requires more or its rules are unclear, the skill explains the
limitation and asks once for only the missing permission. To request both
explicitly, say “Implement TEST-7. Run the mStack Workflow with implementation
and review delegates.” Quoted examples, issue text and skill selection alone
grant nothing. A restriction such as “no delegates”, an unavailable Workflow
or a conflicting attachment stops startup without inline edits or a
shell-created worktree.

You can say “Use execute-task to implement the DAO we discussed” or “Use
start-linear-issue to implement the selected task” to name the skill directly.
The shorthand lives in the skills and needs no prefix or configuration change.
[Codex skill discovery](https://learn.chatgpt.com/docs/build-skills) can miss
an implicit request. Since CLI 0.176.0 the initial list defaults to names and
locations, and some skills may be omitted. These routes apply once the skill
is selected. See the [validation record](docs/development/mstack-validation.md)
for tested scenarios and live coverage.

Repeating a start uses the existing owner and original base, even after a
title change or a different thread request. For tracked work, planners
record [individual launch attempts](skills/development/execute-task/references/launch.md#one-owner-check)
in T3's native store before creating a checkout. This requires access to the
same store. Competing attempts can both pause for recovery. A lost reply
alone never authorizes another launch. A new task needs an unattached
project thread for the default handoff. An unrelated attachment stays intact.

Direct work needs no Linear access. You can explicitly select a tracker while
supplying your own specification. Adding one later links the issue UUID in
T3 to the original task, even if you exclude status changes. A repeat by
issue ID returns that owner. After setup and read-only implementer readiness,
the orchestrator verifies the selected issue's eligibility and moves it to
In Progress immediately before implementation. It preserves a Started
status or your instruction to skip the write.
Linear's GitHub merge automation owns Done.

When a task needs changes from another task, first verify those changes
landed on the intended branch and are present in the selected base. Then
use the same `Implement <task>` command. For work explicitly based on a
local branch or stacked PR, [verify the selected commit](skills/development/execute-task/references/workspace.md#required-changes).

### Choose role models

The implementer, reviewer and reconciler each inherit the provider, model
and options of the thread where you started. A new task thread carries that
selection with it. Reviewers still start fresh each round. Role choices leave
the orchestrator's own model unchanged.

To use personal overrides across projects, you can supply one optional
`~/.mstack/config.json` in the **agent user's home**. On Windows the path is
`%USERPROFILE%\.mstack\config.json`. On Linux and macOS it is
`$HOME/.mstack/config.json`. No setup is needed if the file is absent.

For example, this selects a Codex reviewer while keeping the starting
selection for implementation and reconciliation.

```json
{
  "models": {
    "reviewer": {
      "provider": "codex",
      "model": "gpt-6.2-sol",
      "options": { "reasoningEffort": "high" }
    }
  }
}
```

Use names or instance IDs, model IDs and option values supported by your T3
environment. You can also set `implementer` and `reconciler` in `models`.
Each field is optional. Give the target model when switching providers.
That switch resets inherited options. Otherwise compatible options carry
over by key. Use `"options": {}` to clear them.

**A round choice takes priority** over explicit task settings, followed by
the personal file and the starting selection. For example,
“Use Codex Astra for the first review” affects one attempt. The next fresh reviewer
uses the task's reviewer settings.

mStack checks the file at most once per new task or standalone
reconciliation. File edits affect new starts. Handoffs, retries and resumes
keep saved choices unless you explicitly change them. An unreadable or
malformed file, ambiguous provider, unsupported choice or unverifiable
active selection stops dependent work and identifies the problem.

### Set review rounds

mStack shows the effective limit at startup. **Each new task gets one
independent review by default**, including when the file only sets models.
To allow up to 20 attempts per task, put this in `~/.mstack/config.json`.

```json
{"maxReviewRounds": 20}
```

You can also put `maxReviewRounds` alongside `models` in the same JSON object.
Use a positive integer. mStack reports invalid settings such as zero, negative
numbers, fractions or quoted numbers before work starts.

With a personal limit of 5, “Implement TEST-7. Use 10 rounds” sets the total
to 10 for this task alone. “Use 2 rounds” lowers it to 2. The next task
still gets 5. During a task, “Use 10 rounds” sets the total and “Allow 2 more”
then raises it to 12. If two reviews have already run, ten remain.
Handoffs, retries and resumes keep the task's total and count, even if the
file changes.

### Steer and resume

While a delegate works, mStack waits for its completion notification.
You can still ask questions or give instructions in the task thread.
If a notification goes missing, “Resume this task” reconciles the current
assignment with T3 history and reuses a finished result. An active assignment
keeps its wait. When the evidence is inconclusive, mStack explains the gap.

Use the task thread for progress and decisions. For example, say “Show the
current step, review count and blockers”, “Pause after this operation”, “Stop
now”, “Keep the API unchanged”, “Maximum 3 reviews total” or “Allow 2 more”.
The orchestrator distinguishes queued instructions from confirmed effects. A
running operation can finish before a message arrives. Pausing preserves its
result. Stopping cancels unnecessary workers and preserves partial work.

After a correction and a second review, the task has three child threads
named `Implementer`, `Reviewer 1` and `Reviewer 2`. Each task starts its own
sequence. The orchestrator evaluates findings and sends corrections back to
the same implementer for changes and validation, handling small fixes itself
where T3 requires. A fresh reviewer checks each snapshot in the shared
worktree. For web work both roles exercise the required browser flows.

Each dispatched review counts once, even if interrupted. Approval with
all required checks ends the loop early. If the last review requests changes,
mStack reports the findings and pauses before any further edits or reviews.
Explicitly extend the limit to continue, for example “Allow 2 more”.

Say “Resume this task” in the task thread after interruption or pause.
A generic resume preserves the limit and completed or stopped outcomes.
Resolve blockers before continuing. A repeated material dispute without
progress needs a decision or new evidence. Repeat the Linear starter for
a source refresh.

See the [workflow contract](docs/development/linear-task-workflow.md#single-task-routing)
for checkpoints and recovery and the [validation record](docs/development/mstack-validation.md)
for test coverage and limitations.

### Delivery

To publish completed work, invoke the standalone delivery skill:

```text
$file-pr Commit these reviewed changes, push the task branch, and open a ready PR.
```

You can also authorize delivery at task startup:

```text
$start-linear-issue DEV-123
Run the mstack Workflow in a new task thread with delegates. Maximum 3 passes.
After review approval and successful required checks,
commit the changes, push the task branch, and use file-pr to open a ready PR.
```

The publication request is carried as an existing user constraint; no change to
the starter or executor is needed. Without that request, execution still leaves
changes uncommitted. `file-pr` honors repository templates and draft/ready choices,
uses verified validation/review evidence, and stops after opening/verifying the PR.
Monitoring and merging remain separately requested operations. A draft-only text
request prepares a proposal without publishing anything.

`file-pr` derives metadata from the current diff and available task/review evidence;
an implementer report is optional. It follows repository conventions, with a typed
title and `Summary`, optional `Tracking`, and `Validation` as fallbacks. Existing
commits are preserved, and unknown checks/review remain unverified.

### Pick up a PR on another machine

Open the target repository and identify the PR by link, repository and number
or a unique issue key. You can start on Windows with a PR prepared on Linux.
The [PR record](skills/development/file-pr/SKILL.md#evidence-for-another-machine)
shows the reviewed change, review date and verdict, reused checks, extra tests
against the relevant base and any remaining steps.

| What you say | What happens |
| --- | --- |
| “Run this PR for me” | `resolve-pr` launches the verified head in isolation using the repository's instructions and tells you what to inspect. Your decision stays open. |
| “Resolve PR #123” | `resolve-pr` completes missing checks, handles confirmed defects and reports what still blocks merge. |
| “Resolve and merge DEV-123” | Resolve the uniquely associated PR, record results there within authorization, then use `merge-pr` for the merge. The PR can have a different number. |
| “Merge PR #123” | `merge-pr` checks readiness, reports blockers or proceeds with the authorized merge. |

If review finished except for Windows checks or your requested inspection,
you can authorize a draft with those items listed. They still block merge.
Any approval or testing conditions you set for publication still apply.
Give the result of your inspection for the build you tried. Launching it
alone doesn't count as acceptance.

Install `resolve-pr` with `merge-pr` for PR selection and evidence assessment.
Add `reconcile-branch` for interacting target changes and `execute-task` for
corrective implementation and independent review.

To merge an existing PR independently of task execution or Linear:

```text
$merge-pr Merge PR #123 into its existing base after required gates pass.
Reuse the recorded implementation/reviewer validation evidence and current CI.
```

Replace the example with the selected PR number or URL. `merge-pr` checks actual
head/base, evidence applicability, repository rules, and authorization, then handles
the guarded merge, supported monitoring, and forge/Git integration proof. It does
not start duplicate local suites or another review loop just because merging was
requested. Changed content/context or missing required evidence returns a precise
gap to implementation/reconciliation while preserving valid results. Required CI,
review, and manual acceptance remain gates where policy requires them; no extra
human approval is invented. Auto-merge/queue acceptance stays pending until the
landed result is verified. Missing event support is reported explicitly.

To reconcile existing work after its target changes:

```text
$reconcile-branch Reconcile branch upload-retries with release/next.
Use Astra Extra High for reconciliation; keep the existing reviewer settings.
```

You can select a PR instead; its actual base determines the target. Manual branches
and branches created by other tools need no linked task, Linear access, or executor
history. The skill recovers intent, examines landed behavior, and selects no update,
rebase, or merge according to your instructions and repository policy. By default,
it preserves published history and permits rebasing unpublished work. A clean Git
operation alone does not establish compatibility.

The first reconciliation worker is `Reconciler`. It starts fresh with the
[reconciler selection](#choose-role-models). Existing reviewer settings,
policy, numbering and remaining budget carry through. After two task reviews,
the next permitted review during reconciliation is `Reviewer 3`.
A new standalone reconciliation uses the same [review limit](#set-review-rounds)
and fresh reviewers.
The skill preserves user changes and active
workspace ownership, and reports the exact source/target commits, adaptations,
checks, review, and remaining decisions. Commit and publication authority are
carried without expansion; merging/closing PRs, retargeting, tracker updates,
comments, and monitoring are separate operations.

## Using mStack in a new repository

Each target repository owns its project mapping, architecture, tooling, roles
and validation policy.

### Prerequisites

The [installer](https://github.com/vercel-labs/skills) needs Node.js 22.20
or later with `npx`, Git and authenticated access to the private
`mitjasiska/mstack` repository. It installs the selected skill folders.
For this guide and the preferences example without a checkout, open
[mStack on GitHub](https://github.com/mitjasiska/mstack#installation) while signed in.

`--global` makes skills available across projects for your user on that machine.
For a project install, omit it and choose project scope. If offered a choice,
use symlinks to share one copy or copy files to each agent.

- **[Implement a task](#start-a-single-task-with-mstack)** with `execute-task`
  and [T3 setup](#mstack-setup). Direct work needs no Linear access unless
  you select a tracker. For a Linear specification, add `start-linear-issue`
  and Linear access.
- **[Create a Linear issue](#create-a-linear-issue)** with `create-linear-issue`
  and Linear access. [Check the repository's mapping](#check-the-linear-mapping)
  or name the team and project in your request.
- **[Publish or merge a PR](#delivery)** with `file-pr` or `merge-pr`
  respectively. Each works independently with Git and authenticated forge
  access. Monitoring also needs host events. Repairs may require
  `reconcile-branch` or a separate publication through `file-pr`.
- **Reconcile a branch** with `reconcile-branch`, Git and a host that can
  start fresh agents with the selected settings. PR input needs forge access.
  The skill bundles its own agent contract.

### mStack setup

Single-task execution needs the T3 CLI and server in the same environment
and permission to delegate in the task worktree. Find the
[Workflow definition](skills/development/execute-task/workflows/mstack-implementation.ts)
at `workflows/mstack-implementation.ts` inside the installed `execute-task` folder.
An authorized operator must also register it on the server.

1. Inspect existing runs, enabled state, definition names and versions. Preserve
   existing definitions and unfinished runs. Enable **Settings → Labs → Workflows**
   only when authorized.
2. Load the reviewed file through the
   [Workflows editor](https://github.com/pingdotgg/t3code/blob/main/docs/user/workflows.md)
   or place it in the server's workflows directory (normally
   `~/.t3/workflows`, subject to `T3CODE_HOME` and `T3CODE_WORKFLOWS`). Verify
   registration without errors and confirm `t3 workflow list --json` succeeds.
   Keep the installed skill and active definition in sync. For an upgrade,
   update the existing mStack file in place so each version registers once.
   Preserve unrelated definitions. New runs use version 3 and named waits
   for delegates. Versions 1 and 2 replay their original agent waits, task
   key and budget, including the five-review fallback for version 1.
3. Start through a skill. It verifies the destination before starting the run.
   The workflow continues that existing thread. Tracked starts need the shared
   store before workspace creation. On T3 0.1.18, disabling Workflows also
   disables the store, so the planner stops before launch. With store access,
   a missing or incompatible definition blocks current-thread handoff or stops
   preparation in the requested new thread. Standalone PR skills keep their
   own entry points.

### Preview and local installation

Preview the available skills without installing. `--list` exits after discovery.

```sh
npx skills@latest add mitjasiska/mstack --list
```

To include uncommitted changes, run the installer in your local mStack checkout.

```sh
npx skills@latest add . --global
```

`mitjasiska/mstack` reads pushed content from GitHub and `.` reads the current
folder. Keep the source checkout separate from task worktrees.

### Updates

For the [global GitHub install](#installation), check for changes first.

```sh
npx skills@latest check --global --source mitjasiska/mstack
```

When ready, update just the global skills from mStack.

```sh
npx skills@latest update --global --source mitjasiska/mstack
```

Repeat `add` to select new skills. If the bundled Workflow changed, repeat
[T3 setup](#mstack-setup) to update the server definition in place.

### Troubleshooting

- **Repository unavailable?** Check that Git, the GitHub CLI or SSH has
  access to the private repository on this machine.
- **Missing skill?** Check `npx skills@latest list --global` and restart
  your agent session. To target a specific agent, see the
  [CLI options](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-add).
  An older `execute-linear-issue` installation does not migrate automatically.
- **Workflow unavailable?** On the intended server, open **Workflows → Definitions**
  and compare `mstack-implementation` with the [bundled file](#mstack-setup).
  `t3 workflow list --json` lists runs, so an empty result is normal before
  the first run.

## Validation

Follow the [authoring guide](docs/skill-authoring.md) to create or revise a
skill. From the repository root, check all skills with Node.js 22 or later.
No packages, Codex installation or helper skills are required.

```sh
node tests/validate-skills.mjs
```

The [validator](tests/validate-skills.mjs) checks each skill directory for
`SKILL.md` and mStack's frontmatter format. It reports failing paths and reasons
and exits with a nonzero status on failure. Append one or more skill directory
paths to check only those skills. Run `node --test tests/validate-skills.test.mjs`
to exercise the validator against temporary examples.

Check local links and walk through representative requests, including relevant
[workflow cases](docs/development/linear-task-workflow.md#verification-cases).
Report these walkthroughs separately from automated checks. Neither establishes
live skill selection, Linear access or T3 execution.
