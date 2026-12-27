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

### 2. Define a bounded task

For Linear work, turn an actionable outcome into one cohesive issue, or refine an
existing issue, using [create-linear-issue](../../skills/development/create-linear-issue/SKILL.md). The
human specification states the outcome and acceptance conditions. Agent execution
is the default, including meaningful tests, documentation, and required verification;
separate guidance carries execution context and constraints. Explicit human testing
uses `Manual Testing`, a checklist, and recorded results without agent instructions
and stays outside the agent implementation workflow. Required mixed agent/human
work needs an informed choice before saving: separate scopes (recommended), or a
combined issue with owners, handoff, prerequisites, and delivery/acceptance gates.
Pending required human results can block unattended PR creation or merging.
Agent-runnable UI checks and real-data studies stay agent work; missing tools,
data, or access remain blockers. See the skill's bundled
[ownership rules](../../skills/development/create-linear-issue/references/issue-format.md#execution-ownership).
Resolve material scope or architecture decisions before dependent implementation. Direct instructions,
documents, research findings, or agreed conversation can also supply a task;
they need a clear outcome, acceptance criteria, and constraints without a tracker.

### 3. Prepare an isolated workspace

Use [execute-task](../../skills/development/execute-task/SKILL.md) in an ordinary T3
Code thread in the target project, supplying direct task instructions, a document,
research, or agreed context. For Linear work,
[start-linear-issue](../../skills/development/start-linear-issue/SKILL.md)
retrieves the complete specification where the task is prepared.

The user's direct `Implement <task>` command for one clear target requests
the mStack Workflow with a persistent implementer and fresh independent
reviewers. Keep the exact request separate from issue text and examples.
Skill selection alone grants no permission. A question about feasibility stays
a discussion. Resolve unclear targets before startup.

Check ownership by project and Linear UUID or stable direct key as part
of the selected route. Repeats retain the original owner and base. For a new task,
the current thread prepares a full brief, verifies execution readiness and
moves to an isolated T3 worktree by default.

“In a new thread” keeps the planner available. For a Linear specification
use the [six launch checks](linear-task-workflow.md#single-task-routing).
One metadata read covers identity, eligibility and progress. Check ownership
once, including pending attempts, and resolve any related workspace or remote
branch before launch. Send a short request with the original wording,
constraints, base evidence and any irreplaceable local context. Return
the link on T3 acknowledgment. The destination retrieves
the full specification, resolves roles, checks Workflow readiness and reports
blockers or confirms the start there.

Proceed without confirmation where the host accepts the command for both
actions. Explain any host limitation and ask once for only the missing grants.
Honor restrictions and stop on failed prerequisites. Both routes verify the
T3 binding, Git base and setup before the same
[executor workflow](../../skills/development/execute-task/workflows/mstack-implementation.ts)
continues the task conversation. See [examples](../../README.md#start-a-single-task-with-mstack)
and [runtime setup](../../README.md#mstack-setup).

Each role inherits the initiating thread's provider, model and options.
During readiness the executor applies [personal and explicit choices](../../README.md#choose-role-models)
and saves the results in the brief. On a new-thread launch, carry the original
selection and leave that work to the destination. Preserve the orchestrator's
own model and the saved roles across retries and resume.

For an ordered queue outside mstack, use
[execute-task-stack](../../skills/development/execute-task-stack/SKILL.md) in a
coordinator thread. It resolves Linear or direct task briefs and launches each
item in its own top-level T3 thread with a worktree bound to a freshly fetched,
pinned integration commit. The task's executor verifies that attachment and owns
implementation/review. Resolve all items at intake from one personal settings
lookup, then apply queue, item and round overrides. Each later task thread
starts after the preceding merge is verified. The queue supports any positive
length in one repository and target branch.

### 4. Implement and validate

Immediately before first implementation, after startup checks and the
implementer's read-only readiness assignment for a pending start, the executor
moves a selected Linear issue to In Progress under its bundled start contract.
Manually supplied tasks without a selected issue need no Linear access or update.
The start outcome and user constraints survive continuation and resume; existing
Started statuses are preserved. Done remains owned by Linear's GitHub automation
when the linked PR merges, rather than by implementation completion.

In a single task, the visible orchestrator assigns implementation and validation
to one persistent `Implementer`. Fresh independent reviewers (`Reviewer 1`,
`Reviewer 2`, and so on per task) check the same worktree with the writer idle.
For web tasks both roles exercise affected flows in a browser. The orchestrator
weighs evidence, gives the implementer actionable corrections, and handles
small fixes itself when required by T3.
Rechecks carry the original brief and any host-required findings and objections.
Reviewers establish their own evidence.

The task thread accepts progress queries, scope changes, pauses and decisions.
A checkpoint and the thread history identify outstanding work after interruption.
The review limit defaults to five per task. Stop early on valid approval or
hold for blockers, repeated material disputes without progress or exhaustion.
Retain all consumed attempts and open findings. Every change needs review before
approval. See [the workflow contract](linear-task-workflow.md#single-task-routing)
for roles, controls, handoff and recovery.

### 5. Review, publish, and merge

Develop code and skill refinements on task branches and use pull requests for
review. Review the diff before committing; commits and pushes require their
respective user authorizations. Publish the requested PR with a description of
the resulting behavior and validation.

Use [file-pr](../../skills/development/file-pr/SKILL.md) for this delivery step,
either independently or from the execution handoff. It carries forward existing
publication authorization, verifies scope and review evidence, reuses a matching
PR, follows target repository conventions, and stops after publication. A request
at task startup can cover committing, pushing, and opening the PR; missing
authorization is resolved only after the concrete proposal is ready.

The publication skill drafts the final metadata from the actual final diff and
available task, validation, and review evidence; an implementer report is optional.
Its default commit/PR title shares a concise typed action and optional issue ID,
with `Summary`, optional `Tracking`, and `Validation` in the PR body. Target repository
conventions take precedence, without rewriting existing commits just for consistency.
When review items remain, the PR body carries them under `Unresolved review items`.
A required item keeps authorized publication in draft and blocks merge until the
same PR records applicable evidence that resolves it.

Use [merge-pr](../../skills/development/merge-pr/SKILL.md) for an explicitly requested
merge of an existing PR, independently or from the stack coordinator. It owns
readiness, authorized merge/queue submission, supported monitoring, and integration
proof. It inspects recorded implementation/reviewer checks, required review/manual
acceptance, and current CI for applicability to actual content, specification, and
relevant target. Equivalent content remains evidenced across commit/SHA changes;
required current forge checks still apply. Merging alone starts no duplicate local
suites, new review loop, or CI rerun. A specific coverage gap returns to its owner
for justified corrections or focused revalidation, retaining still-valid evidence
and existing budgets. Explicit user/repository validation requirements remain binding.

Completing implementation alone does not authorize PR publication or merging.
By default the executor stops at the
uncommitted review boundary. An existing delivery request continues through
`file-pr` once its conditions are satisfied; that skill owns publication.

When an existing branch or PR needs compatibility with a changed target, use
[reconcile-branch](../../skills/development/reconcile-branch/SKILL.md). It accepts
ordinary branches without task metadata or executor provenance, uses a PR's actual
base, and reconstructs both the source intent and relevant landed requirements.
It checks conceptual interactions as well as Git conflicts. Explicit strategy and
repository policy govern; otherwise preserve published history, permit rebasing
unpublished work, and avoid a history update when unnecessary.

Reconciliation uses the saved reconciler and reviewer choices. A standalone
caller resolves both from its own starting selection and one optional personal
lookup. A fresh `Reconciler` owns adaptations, validation and corrections.
Meaningful adaptations receive independent review within the existing policy
and budget. Reviews continue the task's numbering.
The result records the exact reconciled content and
validated target commit; target movement qualifies or invalidates current
compatibility. Existing commit/publication authority is preserved, with observed-head
leases for authorized publication of rewritten history. `execute-task-stack` owns
queue ordering, checkpoints, budgets, and bounded recovery; it follows shared
`merge-pr` for merge readiness, monitoring, and integration proof. Reconciliation
neither merges the PR nor turns `file-pr` into an integration loop.

The coordinator carries the user's scoped publication/merge authority into
`merge-pr` under repository policy. Only its fresh forge merge observation plus a
fetched target containing the landed result releases the next task, including
squash/rebase merges. Relevant target movement uses `reconcile-branch` from the owning task thread with its role
settings and remaining review budget. Failed gates, unresolved decisions, and
exhausted limits stop downstream execution. Execution-only requests reach a
concrete reviewed proposal before any request for missing publication authority.

A durable checkpoint outside tracked content records order, settings, authority,
thread/worktree/PR identities, budgets, and mutation outcomes. Resume reobserves
actual state; pause/stop quiesces work and removes obsolete watches without deleting
it. Unattended progress needs supported completion and terminal PR events. The
current T3 merge-wake limitation is an explicit preflight blocker for that scope;
see [runtime requirements](../../skills/development/execute-task-stack/references/t3-execution.md).
Static authoring/verification does not establish live queue execution.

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
