# <img src="favicon.svg" width="28" height="28" alt=""> mStack

Personal agent skills for development and recurring work.

[Installation](#installation) · [Quick start](#quick-start) ·
[Development workflow](docs/development/WORKFLOW.md) · [Updates](#updates) ·
[Troubleshooting](#troubleshooting)

## Installation

To install across projects, run this yourself in a terminal on each machine
with [Node.js 22.20+, Git and repository access](#prerequisites).

```sh
npx skills@latest add mitjasiska/mstack --global
```

1. Select the [skills](#skills) you need and, if prompted, agents. Use
   the arrow keys, **Space** to select and **Enter** to continue.
2. Review any overwrites before confirming. If you already have a skill
   named `research`, skip it until you've compared the two. Restart your
   agent session and check that the skills appear.
3. For task implementation, complete [T3 Workflow setup](#mstack-setup).
   You can [customize role models and review limits](#optional-configuration).

[Preview skills or install from a checkout](#preview-and-local-installation).
[Optional global preferences](examples/GLOBAL.md) help your agent recognize
discussion before it chooses a skill.

## Quick start

Open the target project in T3 Code. Give `execute-task` one clear task,
for example a fix for a desktop timer.

> Implement millisecond precision for CSV imports. Keep whole seconds
> working and add regression tests. Run the mStack Workflow with
> implementation and review delegates.

For a Linear specification, install `start-linear-issue` too and say
“Implement TIME-7” with your own issue ID.
The shorthand depends on [host permissions](docs/development/WORKFLOW.md#start-in-an-isolated-worktree).
By default, the thread moves to an isolated worktree. The agent implements
and tests the change, gets independent review and leaves the work uncommitted.

**[Follow the development workflow](docs/development/WORKFLOW.md)** for the
full example, from research and task preparation to a merged PR. You can
also jump to [parallel tasks](docs/development/WORKFLOW.md#run-independent-tasks-in-parallel)
or [picking up a PR on another machine](docs/development/WORKFLOW.md#pick-up-the-pr-on-windows).

## Skills

Choose the skills for your part of the workflow. PR work needs Git and
authenticated access to the repository host. Each target repository owns
its project mapping, architecture, tooling, roles and validation policy.

| To do this | Install | Also needed |
| --- | --- | --- |
| Research a topic and keep a local note | [research](skills/general/research/SKILL.md) | Background agents |
| Create or refine a Linear issue | [create-linear-issue](skills/development/create-linear-issue/SKILL.md) | Linear access and a [target](#check-the-linear-mapping) for live changes |
| Implement a direct task | [execute-task](skills/development/execute-task/SKILL.md) | [T3 setup](#mstack-setup). Linear access only if you select a tracker |
| Implement a Linear issue | [start-linear-issue](skills/development/start-linear-issue/SKILL.md) and `execute-task` | Linear access and T3 setup |
| Publish a PR | [file-pr](skills/development/file-pr/SKILL.md) | Permission for each requested commit, push and PR |
| Run a PR or finish its checks | [resolve-pr](skills/development/resolve-pr/SKILL.md) and `merge-pr` | Project run instructions for launch. Add `execute-task` for repairs and `reconcile-branch` for interacting changes |
| Reconcile a branch or PR | [reconcile-branch](skills/development/reconcile-branch/SKILL.md) | Git and a host that can start fresh agents |
| Assess or merge a PR | [merge-pr](skills/development/merge-pr/SKILL.md) | Merge access to submit. Host events to monitor |

### Ask for a clearer answer

Each of these four skills works on its own and answers in chat without
changing your work. Ask by name or use `/` if your agent supports it.

| What you ask | Skill | What you get |
| --- | --- | --- |
| “You lost me.” | [`/bro`](skills/general/bro/SKILL.md) | The last reply in plain language, with missing context filled in and caveats intact |
| “Where are we with my tasks?” | [`/ketchup`](skills/general/ketchup/SKILL.md) | What changed here since your last check-in, what's running or blocked and what needs your input. Name other tasks or threads to include them |
| “What do you think I’m asking for?” | [`/in-your-own-words`](skills/general/in-your-own-words/SKILL.md) | Your goal, the problem, constraints and assumptions. The agent stops there |
| “Why did importing 1.125 seconds give me 1?” | [`/teach`](skills/general/teach/SKILL.md) | A sentence or two using your example, even in a new chat. Ask to go deeper |

Suppose the timer shows `1` after you import `1.125` seconds. The agent says,
“I suspect truncation on import but haven't ruled out display formatting.”

- **`/bro`** rephrases the report. “The app might have dropped the extra
  125 milliseconds when it read the file. It might also have kept them and
  just shown whole seconds.”
- **`/teach` How does truncation work?** explains the rule. “Truncation
  drops everything after the decimal point. Both `1.125` and `1.875` become
  `1`, even though rounding `1.875` to the nearest whole second gives `2`.”

To compare ways to preserve milliseconds, check sources and keep the findings
in a local note, use [research](skills/general/research/SKILL.md).

## Setup

### Prerequisites

The [installer](https://github.com/vercel-labs/skills) needs Node.js 22.20
or later with `npx`, Git and authenticated access to the private
`mitjasiska/mstack` repository. It installs the selected skill folders.
For this guide and the preferences example without a checkout, open
[mStack on GitHub](https://github.com/mitjasiska/mstack#installation) while signed in.

`--global` makes skills available across projects for your user on that machine.
For a project install, omit it and choose project scope. If offered a choice,
use symlinks to share one copy or copy files to each agent.

### mStack setup

Single-task execution needs the T3 CLI and server in the same environment
and permission to delegate in the task worktree. Find the
[Workflow definition](skills/development/execute-task/workflows/mstack-implementation.ts)
at `workflows/mstack-implementation.ts` inside the installed `execute-task` folder.
An authorized operator must also register it on the server.
Keep Node.js 22 or later available in the destination for the bundled
[Linear startup check](skills/development/execute-task/references/startup.md).
It needs no packages or separate installation.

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

## Optional configuration

No config file is required. To set personal defaults across projects, use
`~/.mstack/config.json` in the agent user's home. On Windows the path is
`%USERPROFILE%\.mstack\config.json`. On Linux and macOS it is
`$HOME/.mstack/config.json`.

### Choose role models

The implementer, reviewer and reconciler each inherit the provider, model
and options of the thread where you started. A new task thread carries that
selection with it. Reviewers still start fresh each round. Role choices leave
the orchestrator's own model unchanged.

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

## Installation options and support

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
- **Skill installed but skipped?** Name it explicitly, for example “Use
  execute-task to implement the CSV import fix we discussed.” See the
  [startup validation record](docs/development/mstack-validation.md#live-comparison-pending)
  for limits on discovery and confirmation-free startup.
- **Workflow unavailable?** On the intended server, open **Workflows → Definitions**
  and compare `mstack-implementation` with the [bundled file](#mstack-setup).
  `t3 workflow list --json` lists runs, so an empty result is normal before
  the first run.

## Validation

See the [authoring guide](docs/skill-authoring.md) and
[workflow guide maintenance rule](docs/development/WORKFLOW.md#maintaining-the-guide).
From the repository root, check all skills with Node.js 22 or later. No
packages, Codex installation or helper skills are required.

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

## Credits

- **[Lauren Tan (@poteto)](https://github.com/poteto)** — For [pstack](https://github.com/cursor/plugins/tree/main/pstack) and her approach to working with agents.
- **[Matt Pocock](https://github.com/mattpocock)** — For his [skills](https://github.com/mattpocock/skills) and practical approach to AI-assisted development.
- **[Theo Browne](https://github.com/t3dotgg)** — For [tstack](https://github.com/t3dotgg/tstack) and the ideas behind its development workflows.
- **[T3 Code](https://github.com/pingdotgg/t3code)** — The platform that powers mStack's development workflows.

## License

mStack is licensed under the [MIT License](LICENSE).
