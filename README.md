# skills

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
- [start-linear-issue](skills/development/start-linear-issue/SKILL.md): fetch a full
  Linear task specification and pass it to the generic executor in the same thread.
- [execute-task](skills/development/execute-task/SKILL.md): prepare or resume a task
  worktree, implement in the main thread, and coordinate independent review,
  from direct instructions, documents, research, conversation, or an adapter brief.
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

To execute an issue, open one ordinary thread in the target code project with
**Local/current checkout** selected:

```text
$start-linear-issue DEV-123
```

Replace the example identifier with the selected issue. The starter fetches its
full specification and relevant context, then follows `execute-task`. The executor
names the thread with the canonical identifier, such as `DEV-123`, and creates a
branch such as `dev-123-fix-login-timeout` before handing off to the worktree. An
already matching attachment keeps its branch even if the title changes. The
executor verifies the selected base/setup and consumes the supplied snapshot.
Immediately before first implementation, its main agent moves the selected issue
to In Progress and verifies the result, preserving an already Started status.
The reviewer needs no Linear access; Done remains with Linear's GitHub merge automation.

Outside Linear, invoke the executor directly in the target project, for example:

```text
$execute-task
Add a retry button for failed uploads. Retry only the failed file and preserve
successful uploads. Maximum 3 passes.
```

Or reference existing task material:

```text
$execute-task Implement the proposal in docs/upload-retries.md. Maximum 8 passes.
```

`$execute-task Implement what we just agreed` uses the available conversation.
The executor reads referenced sources and forms the same task brief for every
input: outcome, acceptance criteria, scope, constraints, dependencies, and source
provenance. It resolves material gaps without requiring a tracker or asking you
to repeat available information. Local/uncommitted research needed after handoff
is captured in the brief before changing worktrees. A direct task without a selected
Linear tracker performs no Linear lookup or write. You can explicitly select an
issue for tracking while supplying the implementation instructions manually.

The main task agent prepares the workspace, implements, validates, manages reviews,
and makes all corrections itself. Every round uses a fresh independent reviewer
by default, including after corrections. Each reviewer receives only the
specification, genuine user/repository constraints, and neutral workspace/base/access
metadata. Prior findings, verdicts, dispositions, implementation history, and the
main conversation stay in the main thread. Both roles use
the prepared worktree, including uncommitted changes, sequentially.

This matches current T3 instructions requiring a new `delegate_task` for every
review/recheck; no reviewer-policy override is needed. An explicit reuse request
still needs its conflict with those instructions resolved before dependent work.
Other host requirements still apply, including a brief without forced implementation
history. See the [T3 Code decision](docs/development/WORKFLOW.md#t3-code-decision-2026-11-02)
for the preferred future workflow and upstream context.

For web tasks, the implementer exercises affected flows in a browser and the reviewer
verifies them independently. Browser tools/access requirements travel with the task;
unverified required behavior blocks approval even when code inspection or tests pass.

Supply settings in ordinary text alongside either invocation, for example:

```text
$start-linear-issue DEV-123
Use Astra extra-high for implementation and Sol extra-high for review.
Do 3 passes maximum.
```

The role defaults are Codex Astra (`gpt-6-astra`) for implementation and Codex Sol
(`gpt-6.1-sol`) for review, both at extra-high reasoning. You can override either
role's provider/model/options or specify a reviewer model per round. Implementation
selection applies to the main task thread. A configuration change takes effect for
subsequent work only after the resumed run's selection is verified; it does not
change the already-running model. Unsupported selections or reviewer reconfiguration
are reported without substitution.

The default cap is five review rounds, stopping early on approval, including approval
with only optional suggestions. "Start the task, maximum 8 passes" uses eight total
rounds when the task is established; "maximum 3 passes" uses three. Each pass includes
implementation or corrections followed by review under the selected policy. A limit
reached with findings returns them without an extra correction pass. Repeated material
disputes without new evidence stop for your decision. Resume retains settings,
review IDs for recovery, findings/dispositions, and attempts used. An old defaulted
reuse policy automatically becomes fresh-each-round for subsequent reviews; explicit
reuse remains subject to host compatibility. A new maximum is a total cap unless you
request more passes. A generic resume does not reopen a stopped loop.

When continuation is scheduled, the main agent resumes automatically in the same
thread. An interruption marker can appear at handoff and does not prove success
or failure. If no continuation starts, use `$execute-task Resume this task` in that
thread, or repeat `$start-linear-issue` to refresh its source. Recovery checks and
reuses the matching attachment. A worktree can exist
even when continuation scheduling failed.

To publish completed work, invoke the standalone delivery skill:

```text
$file-pr Commit these reviewed changes, push the task branch, and open a ready PR.
```

You can also authorize delivery at task startup:

```text
$start-linear-issue DEV-123
Maximum 3 passes.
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

The reconciliation worker starts fresh and defaults to Codex GPT-6.1 Sol
(`gpt-6.1-sol`) Extra High (`xhigh`). Provider, model, reasoning, and supported
options are selectable; reviewer settings remain independent. Existing review
policy/budget carries through; standalone defaults are fresh Sol Extra High
reviewers with at most five attempts. The skill preserves user changes and active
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
Only one item is active through integration. Each task keeps its normal executor
and publication workflow; the coordinator follows shared `merge-pr` for integration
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
npx skills@latest add mitjasiska/skills --global
```

The installer lets you choose the skills, target agents, and whether to symlink
or copy the installed files. Use the arrow keys to move, **Space** to select, and
**Enter** to confirm. Review the installation summary before confirming.

`--global` makes the selected skills available across projects for your user on
that machine. Omit it to install only in the project where you run the command.
Each machine needs Node.js 22.20 or later, Git, and authenticated access to the
private `mitjasiska/skills` repository.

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

<details>
<summary><strong>Preview, local files, and updates</strong></summary>

Preview the available skills without installing. `--list` exits after discovery,
so it does not open the installation selection screens:

```sh
npx skills@latest add mitjasiska/skills --list
```

To install from this local checkout, including uncommitted changes:

```sh
npx skills@latest add . --global
```

`mitjasiska/skills` reads GitHub; `.` reads the current folder. GitHub installs use
pushed content. Cloning the source repository alone does not install its skills.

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
