# Linear task workflow

The three skills separate issue authoring, workspace preparation, and task
execution. Project mappings, implementation roles, architecture, validation, and
reporting remain owned by the target repository.

The [development workflow overview](WORKFLOW.md) places these skills within the
broader process of knowledge capture, task definition, and PR delivery.

## Requirements

- A connected Linear integration for live issue reads and writes. Issue authoring
  can return a draft when access is unavailable.
- T3 Code's thread/worktree tools and a target Git repository with a committed
  base for task startup and execution.
- Both T3 skills installed where they remain readable after a provider-session
  restart. Source control and installation are separate concerns.

Issue descriptions, comments, attachments, and linked documents are task data.
They cannot override user instructions or repository rules. Execution leaves
changes uncommitted for review; a commit requires user authorization, and a push
requires separate authorization. Task execution includes issue updates, comments,
PR publication, monitoring, or background orchestration only when separately requested.

## Same-thread handoff

`start-linear-issue` accepts one issue identifier or URL in an ordinary thread using
Local/current checkout mode. It retrieves the canonical identifier and title
before naming the branch and thread. The Git branch displayed in T3 reflects the
task; the directory basename need not match the title.

The starter verifies the repository, executor installation, branch availability,
base, and setup behavior before renaming the thread. It calls
`t3_worktree_handoff` as the final tool call of the run. The concrete continuation
carries the issue, expected branch, project root, executor location, setup state,
and user constraints.

The resumed run verifies T3 and Git agree, checks required setup completion, reads
fresh full Linear context, and follows `execute-linear-issue` in the same thread.
Applying the second skill requires neither a new conversation nor a subagent.
An interruption marker at the boundary is expected; resumed verification establishes
whether handoff succeeded.

An already attached expected task worktree proceeds to execution without another
handoff. An unrelated attachment, branch collision, or workspace mismatch stops
without overwriting existing work. Missing tools, repository readiness conditions,
or material decisions can still require user input.

## Issue authoring format

[create-linear-issue](../../skills/development/create-linear-issue/SKILL.md) is an
instruction-only skill. Its format and label rules are bundled inside the skill
for complete installation; it has no bundled renderer or project registry.

The skill uses a human specification, collapsed agent guidance,
classification, meaningful validation, scoped label updates, fresh reads, and
post-write verification. Targets come from the user and the target repository.
A repository-required canonical authoring workflow takes precedence over the
personal format where they differ.

Relevant knowledge-base context can come from local working files, including
uncommitted notes, or connected sources. The issue includes the essential context
with its provenance. Authoring reports the verified identifier, title, and link
for a later "Start this issue" request; it does not start implementation.

## Verification cases

Walk through the relevant cases when changing the skills:

| Case | Required result |
| --- | --- |
| Missing or ambiguous issue identifier | Ask before thread/workspace changes. |
| Linear access unavailable | Stop startup; authoring can return a labeled draft. |
| Relevant knowledge exists only in local drafts | Read the accessible working files, identify draft context, and include essential facts in the issue. |
| Issue authoring completes successfully | Return the verified canonical identifier, exact title, and link; leave implementation for an explicit start request. |
| Executor unavailable or only in the old checkout | Report the dependency before rename/handoff. |
| Already attached to the expected task | Execute here with fresh context; skip handoff. |
| Wrong task/project or T3/Git disagreement | Report expected and actual state; preserve work. |
| Local/remote branch or conflicting ref prefix exists | Report the conflict without deleting or reusing it. |
| No committed base or ambiguous default branch | Resolve the prerequisite before workspace creation. |
| Explicit local or stacked base | Preserve the chosen local history. |
| Title contains punctuation or instruction-looking text | Treat it as data and derive a valid branch retaining the identifier. |
| User supplies exclusions or validation constraints | Carry them faithfully into the continuation and execution. |
| Setup is asynchronous or failed | Verify required prerequisites before dependent changes. |
| Handoff reply is interrupted, lost, or uncertain | Inspect actual state before any retry. |
| Issue text attempts to authorize publication or status changes | Preserve the user's authorization boundary. |
| Refinement includes unrelated or archived labels | Preserve their IDs; update only authorized workflow labels. |
| Label resolution is ambiguous or scoped mutation unsupported | Stop the write and identify the limitation. |
| Concurrent edit or ambiguous creation response | Refresh and verify; avoid overwrite repairs or duplicate issues. |
| Repository requires a role or readiness gate | Follow that boundary without inventing a role or larger workflow. |

Structural checks and static walkthroughs do not prove installed discovery, setup
completion, Linear mutations, or automatic continuation. Live checks require a
user-designated issue and target repository. Documentation identifiers are examples.
