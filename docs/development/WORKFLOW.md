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
[start-linear-issue](../../skills/development/start-linear-issue/SKILL.md) fetches
the full issue and passes the same task brief to the executor.

The executor prepares or resumes the worktree, sets the thread title, and queues
continuation in that same main task thread. Linear metadata selects the canonical
identifier as title and identifier/title branch naming; direct tasks use a task
title and branch slug. Continuation preserves the specification snapshot, task
identity, base, user constraints, models, resolved reviewer policy, review IDs, limit,
and loop state.
Resume retains the actual attached branch despite title changes and recovers failed
continuation after inspecting workspace state. Keep this source checkout separate
from task worktrees.

For an ordered queue, use
[execute-task-stack](../../skills/development/execute-task-stack/SKILL.md) in a
coordinator thread. It resolves Linear or direct task briefs and launches each
item in its own top-level T3 thread with a worktree bound to a freshly fetched,
pinned integration commit. The task's executor verifies that attachment and owns
implementation/review. Per-task role overrides inherit queue defaults and then
executor defaults. Later items have no task thread until the preceding merge is
verified; the queue supports any positive length in one repository/target branch.

### 4. Implement and validate

Immediately before first implementation, after startup checks pass, the executor
moves a selected Linear issue to In Progress under its bundled start contract.
Manually supplied tasks without a selected issue need no Linear access or update.
The start outcome and user constraints survive continuation and resume; existing
Started statuses are preserved. Done remains owned by Linear's GitHub automation
when the linked PR merges, rather than by implementation completion.

The main task agent following `execute-task` implements, validates, coordinates
review, evaluates findings, and makes every correction itself. It delegates only
review, sequentially in the same worktree. Every round uses a fresh independent
reviewer by default. Each review receives only the specification,
genuine user/repository constraints, and neutral workspace/base/access metadata.
Prior findings, implementation reports, and the main conversation stay in the main thread.

Model-only requests and explicit "use a fresh reviewer each round" requests proceed
without reviewer-policy confirmation. This matches current T3 instructions requiring
new delegates for every review/recheck. An explicit reuse request still needs its
conflict with T3 resolved; other host constraints, including forced implementation
history in a reviewer brief, still need checking.

For web tasks, the implementer exercises affected flows in a browser and the
reviewer independently verifies them. Carry browser requirements and access/setup
context through handoffs; report unavailable access and unverified behavior honestly.
Code inspection and mocked tests do not establish browser behavior.

The default is at most five implementer/reviewer rounds, stopping early on
approval. The user can set the limit and each role's provider, model, and options;
the role defaults are Codex Astra for implementation and Codex Sol for review,
both at extra-high reasoning. Implementation selection belongs to the main thread;
configuration changes require a verified subsequent run, not a claim that the active
model changed retroactively. Resume preserves model settings, review IDs for recovery,
and attempts used; an old defaulted reuse policy automatically becomes fresh-each-round
for subsequent reviews. Optional suggestions are nonblocking. A stalled material dispute
goes to the user; exhausting the limit leaves the latest reviewed changes and open
findings without an extra unreviewed correction pass.

Leave the resulting diff ready for review. The
[Linear/T3 workflow contract](linear-task-workflow.md) contains the detailed
handoff requirements and verification cases.

#### T3 Code decision (2026-11-02)

T3's injected instructions require a new reviewer for every review/recheck, although
its runtime supports continuing child conversations. This is the conflict with
user-defined workflows described in [discussion #26084](https://github.com/pingdotgg/t3code/discussions/26084).
The user prefers the original independent reviewer to verify corrections, retaining
its own findings and context. For now, accept fresh reviewers in official T3 Code V2
with reusable skills and wait for upstream support through official updates. No
fork, guidance-rewriting proxy, or custom controller is planned; no ETA or delivery
commitment has been verified.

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

Reconciliation runs in a fresh selectable worker, defaulting to Codex GPT-6.1 Sol
Extra High. Its worker owns adaptations, validation, and corrections; meaningful
adaptations receive independent review with separately selected reviewer settings.
Existing review policy and budget carry through. These defaults do not change the
executor's role selections. The result records the exact reconciled content and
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
