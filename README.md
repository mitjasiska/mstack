# <img src="favicon.svg" width="28" height="28" alt=""> mstack

Personal skills for development and recurring work. Each skill contains its own
instructions, references, and tool requirements.

## Skills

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
- [execute-task-stack](skills/development/execute-task-stack/SKILL.md): coordinate
  an ordered queue in separate task threads, with per-task models and requested
  publication/merging; verify each landed result before starting the next task.
- [file-pr](skills/development/file-pr/SKILL.md): publish an authorized change as a
  concise PR, using execution evidence or standalone context, and reuse a matching
  PR instead of creating a duplicate.
- [resolve-pr](skills/development/resolve-pr/SKILL.md): continue a PR by completing
  missing required checks and fixing confirmed defects on its existing branch.
- [merge-pr](skills/development/merge-pr/SKILL.md): assess and merge an existing PR,
  reusing applicable validation evidence and current CI; verify the landed result
  in the intended target and report pending gates or precise owner gaps.
- [reconcile-branch](skills/development/reconcile-branch/SKILL.md): reconcile an
  existing branch or PR with its intended target, including conceptual conflicts,
  using a fresh worker and independent review of meaningful adaptations.

See [the workflow contract](docs/development/linear-task-workflow.md) for
dependencies and verification cases.

## Development usage

To author an issue, provide the idea and name the target repository if it differs
from the active repository:

```text
$create-linear-issue Create an issue to explain how to retry a failed sign-in.
```

For a new issue, either name the existing Linear team and project in your request
or use the target repository's documented mapping. To enable repository-based
selection, add a mapping to that repository's `AGENTS.md`, or to a repository-local
workflow document linked from it:

```markdown
## Linear task target
- Team: Product Engineering
- Project: Customer Portal
```

Replace these example names with your existing Linear team and project. Keep the
mapping in each target repository; this skills collection has no central project
registry. The active repository supplies code context, but its folder name alone
does not identify a Linear project. The skill verifies the exact target through
Linear. If the target is missing, ambiguous, or conflicts with your selection, it
asks for clarification or returns a clearly labeled draft before writing to Linear.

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

**A launch acknowledgment means T3 accepted the request.** The planner returns
the link while the task thread prepares. Look there for blockers and confirmation
that the Workflow started. The [under-10-second goal](docs/development/mstack-validation.md#request-to-link)
for a fresh Linear launch still needs a live measurement.

For an explicit new thread with a Linear issue, the planner reads metadata
once for identity, eligibility and progress. It checks for an owner even in
Backlog, looks for related worktrees and local or remote branches, and
verifies the repository, base and permissions including automatic setup.
It returns an existing owner's link or reports a pending launch. In Progress
or later work with unclear ownership stays on hold.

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
record [individual launch attempts](skills/development/execute-task/references/workspace.md#one-owner-check)
in T3's native store before creating a checkout. This requires access to the
same store. Competing attempts can both pause for recovery. A lost reply
alone never authorizes another launch. A new task needs an unattached
project thread for the default handoff. An unrelated attachment stays intact.

Direct work needs no Linear access. You can explicitly select a tracker while
supplying your own specification. Adding one later links the issue UUID in
T3 to the original task, even if you exclude status changes. A repeat by
issue ID returns that owner. For tracked work the task thread takes the
canonical identifier as its title. After setup and read-only implementer readiness,
immediately before implementation, its orchestrator verifies eligibility and moves it to
In Progress, preserving a Started status or your instruction to skip the write.
Linear's GitHub merge automation owns Done.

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

**A round choice takes priority** over the task or stack item, followed by
stack-wide settings, the personal file and the starting selection. For example,
“Use Codex Astra for the first review” affects one attempt. The next fresh reviewer
uses the task's reviewer settings.

mStack checks the file at most once per new task, whole stack or standalone
reconciliation. File edits affect new starts. Handoffs, retries and resumes
keep saved choices unless you explicitly change them. An unreadable or
malformed file, ambiguous provider, unsupported choice or unverifiable
active selection stops dependent work and identifies the problem.

### Steer and resume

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

The default limit is five reviews per task. A dispatched attempt counts even if interrupted.
Approval with all required checks ends the loop. A repeated material dispute
without progress, blocker or exhausted budget holds the task with open findings
and no extra correction. Say “Resume this task” in the task thread
after interruption or pause. Repeat the Linear starter for a source refresh.
A dispute needs a decision or new evidence and an exhausted budget needs an
explicit extension. A generic resume preserves completed and stopped outcomes.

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

To continue work on an existing PR, say `Resolve this PR` in its linked thread
or use `$resolve-pr Resolve PR #123`. Install `merge-pr` alongside it for evidence
assessment and `execute-task` for corrective implementation and review.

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
the next review during reconciliation is `Reviewer 3`.
Standalone review uses fresh reviewers with at most five attempts.
The skill preserves user changes and active
workspace ownership, and reports the exact source/target commits, adaptations,
checks, review, and remaining decisions. Commit and publication authority are
carried without expansion; merging/closing PRs, retargeting, tracker updates,
comments, and monitoring are separate operations. `execute-task-stack` invokes
this capability for bounded integration repairs while `file-pr` stays focused on
publication.

For related tasks that must land in order, use a coordinator thread in the target
project:

```text
$execute-task-stack
Run DEV-201, DEV-202, and the task in docs/export-summary.md in that order,
each in a new thread/worktree, targeting main. Use Astra Extra High implementation
and Sol Extra High review by default; use Sol Extra High to implement DEV-201.
After approval and required checks, commit, push, publish, monitor, and merge each PR.
```

Replace the example tasks with your selections. The skill accepts any positive
queue length, Linear or direct briefs, queue defaults, and per-task role overrides;
see its [full input example](skills/development/execute-task-stack/references/intake.md).
Only one item is active through integration. Stack items retain their existing
main-thread implementation and publication route outside mstack. The coordinator
follows shared `merge-pr` for integration
and retains ordering, checkpoints, budgets, and bounded owner repairs. It advances
only after a fresh forge read and fetched integration ref prove the merge. The next worktree starts from that
freshly observed target. Execution-only requests stop at the first reviewed proposal
until publication/merge authority is supplied. Existing scoped authority carries
through continuation, including pause/resume and bounded reconciliation.

Unattended operation requires supported task-completion and terminal PR events.
The current T3 watcher has a known merge-wake limitation; the skill reports it
before launching an unattended queue rather than promising automatic advancement.
See [runtime requirements](skills/development/execute-task-stack/references/t3-execution.md).
Queue checkpoints live outside tracked task content and preserve progress across
interruptions; no downstream task starts while the current item waits or is blocked.

## Installation

Use the same interactive `skills` installer as
[Matt Pocock's repository](https://github.com/mattpocock/skills#installation-30-second-setup).
Run this yourself in a terminal on each machine:

```sh
npx skills@latest add mitjasiska/mstack --global
```

The installer lets you choose the skills, target agents, and whether to symlink
or copy the installed files. Use the arrow keys to move, **Space** to select, and
**Enter** to confirm. Review the installation summary before confirming.

`--global` makes the selected skills available across projects for your user on
that machine. Omit it to install only in the project where you run the command.
Each machine needs Node.js 22.20 or later, Git, and authenticated access to the
private `mitjasiska/mstack` repository.

Install `execute-task` for direct execution and add `start-linear-issue` for Linear
input. The source executor was renamed from `execute-linear-issue`; an existing
installed copy is not migrated or replaced by editing this checkout.
Install `file-pr` separately for PR delivery. It needs Git and an authenticated
forge tool or CLI; Linear and the execution skills are optional for standalone use.
Install `reconcile-branch` independently for existing branches/PRs. It needs Git
and a host supporting fresh agents with the selected settings, plus forge access
for PR input. Its agent contract is bundled; it does not require `execute-task`.
Install `merge-pr` independently for existing PRs. It needs Git and authenticated
forge access, plus supported host events for pending monitoring. It requires no
Linear or executor installation; owner repairs may need separately installed
`reconcile-branch` or publication through `file-pr`.
Install `execute-task-stack` with `execute-task`, `file-pr`, `merge-pr`, and `reconcile-branch`,
plus `start-linear-issue` for Linear items. Its own references are bundled; the
coordinator verifies these installed dependencies and the host's asynchronous
completion/merge capabilities before execution.
Review any existing same-named skills before replacing them. After installation,
restart the agent session in T3 Code and confirm the skills appear in its picker.
T3 and delegation tools are required for execution; Linear is needed for the
adapter/authoring workflows and a selected issue's pending start transition.
Untracked direct tasks and reviewers need no Linear access.

### mstack setup

Single-task execution needs the T3 CLI and server on the same environment,
Workflows support, and permission to delegate in the task worktree. The skill
installer only supplies the source definition. An authorized operator must also
make the [workflow](skills/development/execute-task/workflows/mstack-implementation.ts)
available to the server.

1. Inspect existing runs, enabled state, definition names and versions. Preserve
   existing definitions and unfinished runs. Enable **Settings → Labs → Workflows**
   only when authorized.
2. Load the bundled `mstack-implementation.ts` through the Workflows editor or
   place the reviewed file in the server's workflows directory (normally
   `~/.t3/workflows`, subject to `T3CODE_HOME` and `T3CODE_WORKFLOWS`). Verify
   registration without errors and confirm `t3 workflow list --json` succeeds.
   Keep the installed skill and active definition in sync. Preserve registered
   versions needed by existing runs.
3. Start through a skill. It verifies the destination before starting the run.
   The workflow continues that existing thread. Tracked starts need the shared
   store before workspace creation. On T3 0.1.18, disabling Workflows also
   disables the store, so the planner stops before launch. With store access,
   a missing or incompatible definition blocks current-thread handoff or stops
   preparation in the requested new thread. Stack coordination and standalone
   PR skills keep their own entry points.

<details>
<summary><strong>Preview, local files, and updates</strong></summary>

Preview the available skills without installing. `--list` exits after discovery,
so it does not open the installation selection screens:

```sh
npx skills@latest add mitjasiska/mstack --list
```

To install from this local checkout, including uncommitted changes:

```sh
npx skills@latest add . --global
```

`mitjasiska/mstack` reads GitHub and `.` reads the current folder. GitHub installs
use pushed content. Cloning the source repository alone does not install its skills.

Check for updates, then update installed global skills:

```sh
npx skills@latest check
npx skills@latest update --global
```

Repeat `add` to include newly added skills. See the
[CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)
for agent selection and other options. Keep the source checkout separate from
task worktrees.

</details>

## Validation

Use the structural validator bundled with `skill-creator`. This PowerShell example
uses `uv` to provide its PyYAML dependency without changing project dependencies:

```powershell
$validator = Join-Path $env:USERPROFILE '.codex\skills\.system\skill-creator\scripts\quick_validate.py'
$sourceRoot = Join-Path (Get-Location).Path 'skills\development'
foreach ($skillName in @('create-linear-issue', 'start-linear-issue', 'execute-task', 'execute-task-stack', 'file-pr', 'resolve-pr', 'merge-pr', 'reconcile-branch')) {
    uv run --no-project --with pyyaml python -X utf8 $validator (Join-Path $sourceRoot $skillName)
    if ($LASTEXITCODE -ne 0) { throw "Invalid skill: $skillName" }
}
```

Also check local links and the decision cases in the workflow contract. Structural
validation and static review do not establish live Linear or T3 behavior.
