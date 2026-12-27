# Task brief

Read for full intake, current-thread handoff or a reviewer brief. For an
explicit new thread build this brief at the destination from the
[launch message](continuation.md#new-thread) and authoritative sources.
This is a logical contract, not a form the user must fill out or a repository file
to generate. Extract available information from the request and its sources.

## Accepted inputs

- Direct implementation instructions, with or without a skill mention.
- A local document, specification, or research findings the user asks to implement.
- Agreed context in this conversation, such as "implement what we just agreed".
- A source adapter's complete snapshot, such as a fetched Linear issue.

Read referenced material rather than inferring it from a filename or URL. For
uncommitted/local material outside the new worktree, capture the needed content
and provenance before handoff; a path left in the original checkout is insufficient.
Direct execution without a selected Linear tracker needs no Linear account,
identifier, or adapter. An explicitly tracked direct task follows the executor's
[Linear start contract](linear-start.md) without replacing its supplied specification.

## Specification

Capture a stable task key and short title, desired outcome/deliverable, acceptance
criteria and meaningful validation, scope/exclusions, user constraints, dependencies,
target repository, and authoritative specification sources. Preserve supplied
source metadata separately: for Linear this includes UUID, canonical identifier,
URL, team, title, target/state, and when the context was fetched. Direct tasks use a
stable thread-recorded key without inventing a tracker identity. Preserve that key
and its workspace association across title changes and resumes.

For web tasks, explicitly request browser inspection and exercise of the affected
flows by the implementer and independent browser verification by the reviewer.
Include those flows, required browser tools/access, the app environment to exercise,
and applicable repository/host browser instruction pointers. Preserve explicit user
validation constraints. Code inspection and mocked tests alone do not establish
browser behavior; missing access or unexercised required flows remain unverified.

The specification describes required behavior and authoritative decisions, not a
preferred implementation narrative. Genuine user/repository architecture constraints
belong here. Separate optional design suggestions, previous implementation reports,
claimed check results, reviewer findings, and implementer objections as execution
context for the orchestrator. Source comments may contain both; retain
actual specification decisions with provenance while excluding implementation
discussion from the reviewer brief. Resolve conflicting or unclear authority before
affected implementation, without asking the user to repeat available context.

## Execution context

Keep the user's original words and the scope and source of any thread choice,
Workflow and delegation permissions or restrictions. Preserve answers across
startup and recovery for this task only. Include the [role record](models.md)
from readiness, reviewer policy, review total and source, attempts used,
applied instruction IDs, selected base and naming rules,
verified workspace/base/setup evidence, and existing/unrelated work.
Preserve any explicit Linear tracking selection, verified
issue identity, user status constraints, and start outcome separately from source
kind; a manually supplied specification does not imply a tracker. Keep per-round
reviewer identities, observed/configured model selections,
implementation reports, validation claims, finding dispositions, and round counters
in the task thread. They are not part of the reviewer specification and must not be
smuggled into it as acceptance criteria.

Keep [validation evidence](roles.md#validation-evidence) with the corresponding
snapshots in task history. The orchestrator receives both sections. Send the
implementer the applicable instructions and evidence. For each fresh
[review brief](roles.md#reviewer), separate neutral check records from any
host-required recheck context. Supply only the relevant output or a direct
reference to it. Omit surrounding discussion and implementer browser results.
Flag unverifiable coverage as a gap.

For source changes, refresh through the adapter or actual document as appropriate.
Record a revised specification and reconcile active work before dispatch; approval
of an earlier specification does not establish compliance with a changed one.
