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
- [start-linear-issue](skills/development/start-linear-issue/SKILL.md): prepare a
  named task worktree or resume the issue's attached worktree in the current T3
  Code thread, then continue with the executor.
- [execute-linear-issue](skills/development/execute-linear-issue/SKILL.md): implement
  and validate a selected issue in its prepared worktree, leaving changes ready
  for review.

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

Replace the example identifier with the selected issue. The starter names the
thread with the canonical identifier, such as `DEV-123`, and creates a descriptive
branch, such as `dev-123-fix-login-timeout`, before handing off to the worktree.
An already attached worktree for that issue keeps its branch even if the issue
title has changed. The executor verifies the selected base and setup prerequisites
and reads fresh Linear context before implementation.

When continuation is scheduled, the executor resumes automatically in the same
thread. An interruption marker can appear at handoff and does not prove success
or failure. If no continuation starts, send the same `$start-linear-issue` request
in that thread; it checks and reuses the matching attachment. A worktree can exist
even when continuation scheduling failed.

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

Install both `start-linear-issue` and `execute-linear-issue` for the T3 handoff.
Review any existing same-named skills before replacing them. After installation,
restart the agent session in T3 Code and confirm the skills appear in its picker.
Linear and T3 tools must be available for the workflows that use them.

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
foreach ($skillName in @('create-linear-issue', 'start-linear-issue', 'execute-linear-issue')) {
    uv run --no-project --with pyyaml python -X utf8 $validator (Join-Path $sourceRoot $skillName)
    if ($LASTEXITCODE -ne 0) { throw "Invalid skill: $skillName" }
}
```

Also check local links and the decision cases in the workflow contract. Structural
validation and static review do not establish live Linear or T3 behavior.
