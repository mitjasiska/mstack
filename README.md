# skills

Personal skills for development and recurring work. Each skill contains its own
instructions, references, and tool requirements.

## Skills

### Development

Development skills are grouped under `skills/development/`.
The [development workflow](docs/development/WORKFLOW.md) describes how knowledge,
tasks, skills, and pull requests fit together.

- [create-linear-task](skills/development/create-linear-task/SKILL.md): create or
  refine an agent-ready Linear issue with a human specification and separate agent
  guidance.
- [start-linear-task](skills/development/start-linear-task/SKILL.md): prepare a
  named task worktree in the current T3 Code thread and continue automatically
  with the executor.
- [execute-linear-task](skills/development/execute-linear-task/SKILL.md): implement
  and validate a selected issue in its prepared worktree, leaving changes ready
  for review.

See [the workflow contract](docs/development/linear-task-workflow.md) for
dependencies and verification cases.

## Development usage

To author an issue, provide the idea and its repository/Linear target:

```text
$create-linear-task Create an issue to explain how to retry a failed sign-in.
```

Draft-only requests are supported. Creating an issue does not start implementation.

To execute an issue, open one ordinary thread in the target code project with
**Local/current checkout** selected:

```text
$start-linear-task DEV-123
```

Replace the example identifier with the selected issue. The starter retrieves its
title, names the branch and thread, and hands off to the worktree. The executor
resumes automatically in the same thread with fresh Linear context. An interruption
marker can appear at the handoff; the resumed run verifies whether it succeeded.

## Installation

Use the `skills` CLI, following the npm-based installation method in
[Matt Pocock's skills repository](https://github.com/mattpocock/skills#installation-30-second-setup).
The skills stay in this Git repository; no npm package publication is required.

Each machine needs Node.js 22.20 or later, Git, and authenticated access to the
private `mitjasiska/skills` repository. The installer can use existing Git or
GitHub CLI authentication. See the [CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md).

List the available skills without installing:

```sh
npx skills@latest add mitjasiska/skills --list
```

Install at user level on each machine:

```sh
npx skills@latest add mitjasiska/skills --global
```

The CLI supports agent and skill selection. For example, install just the authoring
skill for Codex:

```sh
npx skills@latest add mitjasiska/skills --global --agent codex --skill create-linear-task
```

Review any existing same-named skill before running an install that could replace
it. Install both `start-linear-task` and `execute-linear-task` when using the T3
handoff. Confirm the selected skills are discoverable in the agent session.

From a local checkout, use `.` instead of `mitjasiska/skills` to select local files,
including uncommitted changes:

```sh
npx skills@latest add . --global --agent codex --skill create-linear-task
```

GitHub installs use pushed content. The `skills/development/` grouping is discovered
automatically; installed skills retain their individual names and references.
Cloning this repository alone does not install them.

Check for updates, then update the desired installed skill by name:

```sh
npx skills@latest check
npx skills@latest update --global create-linear-task
```

Repeat `add` to install additional skills. Installation and updates run separately
on each machine. Keep the source checkout separate from task worktrees.

## Validation

Use the structural validator bundled with `skill-creator`. This PowerShell example
uses `uv` to provide its PyYAML dependency without changing project dependencies:

```powershell
$validator = Join-Path $env:USERPROFILE '.codex\skills\.system\skill-creator\scripts\quick_validate.py'
$sourceRoot = Join-Path (Get-Location).Path 'skills\development'
foreach ($skillName in @('create-linear-task', 'start-linear-task', 'execute-linear-task')) {
    uv run --no-project --with pyyaml python -X utf8 $validator (Join-Path $sourceRoot $skillName)
    if ($LASTEXITCODE -ne 0) { throw "Invalid skill: $skillName" }
}
```

Also check local links and the decision cases in the workflow contract. Structural
validation and static review do not establish live Linear or T3 behavior.
