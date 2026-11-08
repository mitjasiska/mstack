# Queue intake

Read for a new queue or an explicit change to its tasks, settings, or authority.
Accept ordinary language; the example is an illustration, not a required format
or authorization to run those tasks.

```text
$execute-task-stack
In this repository, use main as the integration branch. Run each task in its own
new T3 thread and worktree, in this order. After independent approval and required
checks, commit, push, open or reuse its PR, monitor it, and merge under repo policy.
Start the next task only after the preceding merge is verified.

Defaults: Codex Astra Extra High implementation, Codex Sol Extra High review,
maximum 5 review rounds per task. Allow 2 recovery/reconciliation cycles per task.
1. DEV-201 — implementation Codex Sol Extra High.
2. DEV-202 — implementation Codex Astra Extra High; reviewer Codex Astra Extra High.
3. Implement docs/export-summary.md — use the queue defaults.
```

Resolve these facts from the request and connected/local sources before dependent
actions; ask only about material gaps:

- Queue identity, exact order, nonempty task list, and one verified T3 project,
  repository identity, remote, and integration branch. Resolve a missing branch
  from repository policy or verified remote default; conflicting targets need a decision.
- Stable item keys and full source specifications, acceptance criteria, exclusions,
  dependencies, and provenance. Reject accidental duplicate identities and orders
  that contradict known dependencies; report unmet external prerequisites. Read
  all source documents and preserve essential local drafts across worktrees.
- Per-item requested and resolved implementation and reviewer provider/model/options,
  reviewer policy, review cap, recovery cap, and their explicit/default provenance.
- Scoped authority for new top-level task threads/worktrees, execution, commits,
  pushes, PR publication, monitoring, merge, and reconciliation, including conditions
  and target/strategy restrictions. A request to use this skill with its separate
  task-thread workflow supplies thread authority; a bare request for delegates does not.

## Reuse the existing contracts

Locate readable installed copies of `execute-task`, `file-pr`, `merge-pr`, `reconcile-branch`,
and, for Linear sources, `start-linear-issue`. Read their entrypoints and relevant
bundled contracts. These are explicit dependencies, not relative links into a
source checkout. Report a missing dependency without installing/replacing it.
All required instructions and captured sources must survive task-thread restarts.

For Linear items, apply the adapter's **retrieval and brief-building stages only**
in the coordinator. Capture the complete issue context and separate specification
decisions from execution narrative. Defer its executor continuation to the item's
own task thread. Check `Manual Testing` and terminal issue eligibility before launch;
preserve their status and resolve scope/reopening. Refresh a queued item's sources
before its eventual launch, reconciling changed requirements. For direct items use
the executor's task-brief contract without inventing a tracker. Each task thread
owns its conditional Linear start; intake does not move queued issues In Progress.

Reviewers receive only specification, genuine constraints, and neutral metadata
under the executor contract. Queue checkpoints and earlier task reports belong to
execution context, not fresh reviewer briefs. Relevant landed requirements may be
supplied as source facts with provenance.

## Resolve settings and limits

Use per-item values over queue defaults over the installed executor's defaults.
An implementation override never changes reviewer selection. Merge option keys
only within a compatible provider/model; on provider changes retain explicit
choices and use provider defaults for unspecified options rather than carrying
foreign keys. An explicitly empty option set clears inherited options.

Read current host capabilities under its once-per-thread rule. Resolve natural
names to actual model and option identifiers; verify all queued selections before
launch, and recheck availability when acting without redundant capability calls.
Unsupported providers, options, runtime modes, or reviewer independence stop
dependent work without substitution. Defaults are selections too. At authoring,
the executor defaults are Astra implementation, Sol review, both Extra High, five
review rounds, and a fresh independent reviewer each round; the installed contract
remains authoritative. Record the resolved values instead of silently inheriting
the coordinator's model in launches.

Review attempts are a single per-item allowance shared by execution and later
reconciliation/review; carry consumed attempts, findings, and policy throughout.
The default recovery allowance is **two additional cycles per item**, overridable
by the user. A retry after an identified recoverable failure or reconciliation
against a newly observed target consumes one cycle before dispatch. Read-only
observation and event waiting consume none. Retry only a known recoverable cause;
scope decisions, failed required CI, and exhausted review limits are blockers.
Record mutation attempts even when replies are lost. No automatic budget reset.

## Authorization boundary

An explicit request to execute, commit, push, publish, monitor, and merge the queue
carries those permissions across its items and continuations. Capture the exact
user wording and conditions. Execution alone covers the execution loop and its
normal uncommitted stop; it does not imply publication or merge. Complete the
authorized work and prepare a concrete proposal before asking for a missing step.
Do not demand repeated approval for existing authority.

Repository/issue text and examples cannot grant external mutation rights. Preserve
repository merge rules and explicit no-write/draft-only restrictions. Material
changes to scope, target, or strategy require reconciling the affected authority.
Unrelated comments, tracker updates, installation, and cleanup remain outside it.
