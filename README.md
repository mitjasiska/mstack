# skills

Personal skills for development and recurring work. Each skill contains its own
instructions, references, and tool requirements.

## Skills

- [create-linear-task](create-linear-task/SKILL.md): create or refine an agent-ready
  Linear issue with a human specification and separate agent guidance.
- [start-linear-task](start-linear-task/SKILL.md): prepare a named task worktree in
  the current T3 Code thread and continue automatically with the executor.
- [execute-linear-task](execute-linear-task/SKILL.md): implement and validate a
  selected issue in its prepared worktree, leaving changes ready for review.

See [the workflow contract](docs/linear-task-workflow.md) for dependencies and
verification cases. The original
[ChatGPT Project reference](create-linear-task-skill.md) is retained as supporting
material; its installable adaptation is `create-linear-task/SKILL.md`.

## Usage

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

Cloning this repository does not install its root-level skills into other projects.
Codex discovers user-level skills under `$HOME/.agents/skills` and supports complete
directory copies or symlinked skill folders. See
[official skill discovery documentation](https://learn.chatgpt.com/docs/build-skills).

For Windows, copy selected directories with PowerShell from this repository root.
The following installs all three skills and checks every destination before copying:

```powershell
$sourceRoot = (Resolve-Path -LiteralPath '.').Path
$installRoot = Join-Path $env:USERPROFILE '.agents\skills'
$skillNames = @('create-linear-task', 'start-linear-task', 'execute-linear-task')

foreach ($skillName in $skillNames) {
    $sourceManifest = Join-Path $sourceRoot "$skillName\SKILL.md"
    $destination = Join-Path $installRoot $skillName
    if (-not (Test-Path -LiteralPath $sourceManifest -PathType Leaf)) {
        throw "Missing source skill: $sourceManifest"
    }
    if (Test-Path -LiteralPath $destination) {
        throw "Review the existing installation before replacing: $destination"
    }
}

New-Item -ItemType Directory -Path $installRoot -Force | Out-Null
foreach ($skillName in $skillNames) {
    Copy-Item -LiteralPath (Join-Path $sourceRoot $skillName) `
        -Destination (Join-Path $installRoot $skillName) -Recurse
}
```

Adjust `$skillNames` to install a subset. Both T3 skills must be installed together
and remain readable after the provider session restarts. If a destination exists,
compare its instructions and resources before choosing a replacement. Copy the
entire skill directory so its references remain available.

Confirm the selected skills appear in the agent's catalog and their files can be
read. Codex detects changes automatically; restart the agent if needed. Refresh
copied installations deliberately after reviewing source changes. Keep the source
checkout separate from task worktrees.

## Validation

Use the structural validator bundled with `skill-creator`. This PowerShell example
uses `uv` to provide its PyYAML dependency without changing project dependencies:

```powershell
$validator = Join-Path $env:USERPROFILE '.codex\skills\.system\skill-creator\scripts\quick_validate.py'
foreach ($skillName in @('create-linear-task', 'start-linear-task', 'execute-linear-task')) {
    uv run --no-project --with pyyaml python -X utf8 $validator (Join-Path (Get-Location).Path $skillName)
    if ($LASTEXITCODE -ne 0) { throw "Invalid skill: $skillName" }
}
```

Also check local links and the decision cases in the workflow contract. Structural
validation and static review do not establish live Linear or T3 behavior.
