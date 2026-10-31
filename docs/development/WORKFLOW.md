# Personal development workflow

This document describes how knowledge, Linear tasks, skills, and code changes fit
together. It is shared context for the user and agent. Individual skills own the
detailed procedures for their steps.

Exploration and knowledge capture can happen alongside implementation. Start at
the stage appropriate to the request; every request does not need the full cycle.

## Where information belongs

| Place | Responsibility |
| --- | --- |
| Knowledge base | Durable understanding of the framework, concepts, decisions, and verified findings. |
| Linear | Bounded work with an outcome, acceptance conditions, relevant context, and exclusions. |
| Target repository | Implementation, tests, architecture, project documentation, and repository-specific rules. |
| Skills repository | Reusable skills across domains, including the development workflow. |
| GitHub pull request | The proposed change, review discussion, validation evidence, and merge decision. |

Framework knowledge belongs in the knowledge base; reusable execution procedures
belong in skills. Keep project-specific authority in its target repository and
link to the relevant context rather than maintaining competing copies.

## Workflow

### 1. Understand the problem and capture knowledge

Explore the framework or tooling enough to distinguish established behavior,
open questions, and decisions that need to be made. Record useful, durable
understanding in the knowledge base when requested. Keep observations and evidence
distinct from assumptions and proposed changes.

### 2. Define a Linear task

Turn an actionable outcome into one cohesive issue, or refine an existing issue,
using [create-linear-issue](../../skills/development/create-linear-issue/SKILL.md). The
human specification states the outcome and acceptance conditions; separate agent
guidance carries execution context and constraints. Resolve material scope or
architecture decisions before dependent implementation.

### 3. Prepare an isolated workspace

Use [start-linear-issue](../../skills/development/start-linear-issue/SKILL.md) from an
ordinary T3 Code thread in the target project. It retrieves the issue before choosing
the task branch, names the thread with the canonical issue identifier, then prepares
the worktree and queues continuation in the same thread. The continuation preserves
the issue identity, selected base, and user constraints. A resume retains the actual
attached branch for that issue even when its title has changed; failed continuation
scheduling is recovered in the same thread after inspecting workspace state.

For work that does not use Linear startup, choose the task branch/worktree
explicitly before implementation. Keep this skills source checkout separate from
task worktrees.

### 4. Implement and validate

Use [execute-linear-issue](../../skills/development/execute-linear-issue/SKILL.md) for a
selected Linear issue in its prepared worktree. Follow the target repository's
instructions and current task context. Implement within the acceptance boundary,
update relevant documentation, and report meaningful validation and outstanding
checks.

Leave the resulting diff ready for review. The
[Linear/T3 workflow contract](linear-task-workflow.md) contains the detailed
handoff requirements and verification cases.

### 5. Review, publish, and merge

Develop code and skill refinements on task branches and use pull requests for
review. Review the diff before committing; commits and pushes require their
respective user authorizations. Publish the requested PR with a description of
the resulting behavior and validation.

Use T3 Code to review the PR and carry out an explicitly requested merge, following
the repository's checks and review requirements. Completing implementation alone
does not authorize PR publication or merging. The existing executor stops at the
uncommitted review boundary; it does not automate this delivery stage.

### 6. Keep useful knowledge and procedures current

When the work establishes something worth retaining, record verified framework
knowledge in the knowledge base or improve the relevant skill. Make each update
in its owning place, with the applicable review process. Keep durable documentation
focused on behavior and decisions rather than chat history or personal schedules.

## Using this context with an agent

Read this overview when planning development work, selecting a development skill, or
changing the responsibilities of a workflow step. Read the selected skill for its
procedure; the overview does not replace repository instructions or grant
permission for external actions.

This repository's `AGENTS.md` points here for development workflow planning. In another
project, explicitly ask the agent to read an accessible copy of this file, or add
a short conditional pointer to that project's instructions. A private repository
URL alone does not ensure the file is available in an agent session.

Keep installed skills self-contained. They do not need a dependency on this source
checkout merely to perform their own steps. Installation and discovery are covered
in the [README](../../README.md).

Codex distinguishes repository guidance from reusable skills; see the
[official customization guidance](https://learn.chatgpt.com/docs/customization/overview).
