# Reconciliation agents

The caller reads this before dispatch; workers read it for review and recovery.
Use current host instructions and tool schemas. These contracts are bundled so
reconciliation does not require the executor or its workspace provenance.

## Selection and dispatch

Before dispatch or mutation, follow the bundled [role models and review rounds](models.md).
For standalone work resolve `reconciler` and `reviewer` independently from
the initiating caller and record both in the ledger. For task or PR
continuations reuse the caller's saved reconciler, reviewer and round choices.
The worker's own model never determines who reviews its work.

Preserve the caller's review policy, total and used count. A new standalone
task resolves its total in the same lookup as the roles. Use fresh independent
reviewers. Apply [review changes](models.md#review-rounds) once in the caller
and pass the updated total to the worker before further work. Require remaining
allowance before starting adaptations that need review.
By default reconcile one captured target. Reassessing a newer
target needs room in the caller's explicit bound, otherwise return `target moved`.

Choose the host-required fresh-agent mechanism: native delegation only when the
provider, model, options, and lifecycle qualify; T3 `delegate_task` for user-asked
settings, another provider, background work, or when requested by name. Native
Codex uses `fork_turns: none`. T3 supplies only `task`. Use `role: implementation`
with the **reconciler** selection in `target`.
Do not substitute an inline skill call or configuration change for fresh context.
A configured next-run model is not evidence that the active model changed.

Set the visible title at creation where supported (`title` on T3 `delegate_task`).
Use exactly `Reconciler` for the first worker in this task. If a permitted retry or later
reconciliation creates a distinct worker, use `Reconciler 2`, `Reconciler 3`, and
so on, counting distinct reconciler child IDs in the task ledger. Keep the parent
and existing titles unchanged. Recover a dispatch by child ID before any retry.

Use `isolation: shared` only in the verified clean selected checkout, with caller
and other writers idle throughout worker/review activity. No task-shaped branch,
creation reflog, or executor handoff is required. If another child checkout is
needed, use the host's worktree isolation, never shell-created child worktrees or
checkout setup hidden in the task prompt. T3 isolation starts from the caller's
commit, omitting uncommitted changes: only use it when that commit is the selected
source and the resulting branch/delivery mapping is established. Otherwise stop
before dispatch and resolve a supported checkout of the selected source. Preserve
an existing attachment rather than rebinding it to manufacture a match. An isolated
result does not itself update the original selected branch; transfer it only after
verifying the original ref still equals `S`, its checkout has no other writer, and
the transfer is authorized. Report the result location if transfer is blocked.

The worker verifies actual repository/path/branch/HEAD, clean state, supplied refs,
authority, and effective run model/options before edits. The caller also checks
returned effective settings. A mismatch stops dependent work and cancels an
unneeded delegate; keep observed work distinct from requested settings.

## Worker brief

Supply actual content or readable sources plus essential snapshots, not a pointer
to the original implementation conversation:

- Explicit reconciliation-worker assignment, this skill's installed path, and
  permission to delegate **only independent review** under this contract. The
  worker makes all corrections itself, as parent of its review delegate.
- User outcome/constraints; recovered authoritative intent with provenance;
  acceptance conditions; relevant source and landed specifications/decisions;
  unresolved ambiguities. Label inferred intent and optional task metadata.
- Repository/instruction paths, selected checkout, source/ref/`S`, target/ref/`T`,
  merge base/`B`, PR/head/base identities when applicable, publication ref/`R`,
  observation times, strategy constraints, workspace ownership and available
  [check evidence](../SKILL.md#validate-and-review).
- Exact authorization and conditions for local changes, history updates, commits,
  ref transfer, and publication; setup/access/browser requirements; resolved
  reconciler, reviewer and round settings and review policy. Pass the task's
  total, consumed review attempts and remaining budget. A new standalone task has
  no prior attempts.

Keep implementation history separate from requirements. The worker can inspect
source evidence to refine intent; material ambiguity returns a focused decision
to the caller before dependent changes.

## Independent review

The worker dispatches each review fresh with `role: review`, shared access to the
actual result including uncommitted files, and the saved [reviewer selection](models.md)
for that attempt in `target`. Assign read-only review without further delegation.
Include that selection and require active provider, model and option verification
before review. In T3 use a new `delegate_task` for every review and recheck.
Set its `title` where supported to `Reviewer 1`, `Reviewer 2`, and so on.
Use the task's consumed review attempts plus one across all phases and workers.
A failure before dispatch leaves that number available. On pause or recovery,
keep the existing child's number and count its dispatch only once.
Resolve an explicit reuse request's conflict before dependent work. Native
review requires a context without history.

Supply intent and acceptance criteria, repository rules, required validation
and access, neutral source/target/base and result snapshot metadata, and
separate [check evidence](../SKILL.md#validate-and-review). Exclude worker
reports, browser results, rationale, unsupported claims, prior verdicts
and conversation. On rechecks include previous findings and objections only
where the host requires them, separately as claims to verify.

Reviewers independently inspect the full diff relative to `T`, including
staged, unstaged and untracked files. Check acceptance coverage for both sides
using `S`/`B` to verify preservation. Inspect the underlying results for
applicability. Run required reviewer checks and targeted checks for doubts or
gaps. Exercise required browser flows independently. Reuse never grants approval.

Return `approved`, `changes required`, or `blocked`, identifying the inspected
snapshot, required findings with location/scenario/evidence, optional suggestions,
new and reused check evidence, and unverified requirements. Missing required
evidence blocks approval. The worker retains findings and evidence-backed
dispositions. Only if another attempt remains may the worker fix required
defects, validate and request fresh review.
Optional suggestions alone do not require another pass. A later clean review does
not erase a confirmed unresolved defect. Stop on approval, a material unresolved
decision/dispute, blocker, or exhausted cap. Failed/interrupted dispatched reviews
consume an attempt. At the cap report open findings and hold edits and reviews
until the user explicitly extends the total above usage. Do not seek new
reviewers to settle the same dispute without new evidence or a user decision.

## Lifecycle and recovery

Retain a caller ledger: request/repository/source/target identity, checkout owner,
original and current SHAs/content snapshots, strategy/authority, resolved and
observed role settings, worker/reviewer IDs and links, total, consumed attempts,
phase, findings/dispositions, and publication outcome. The worker returns its
review ledger to the caller. Reconcile dispatch IDs and counts into the task
record before follow-up. Keep this ledger out of fresh reviewer input.

Record task/run IDs as soon as dispatch returns and follow its `next`. When T3
completion wakes the caller, end the turn; do not poll, sleep, or start a watcher.
A pending question, approval, or nested review is not a completed worker. Read
terminal results after notification and verify the reported snapshot before
accepting them. Follow host link/report requirements when mentioning threads/PRs.

On resume or a lost reply, recover existing IDs, actual Git state, operation state,
and results before dispatching anything. Reuse live work and its completion event;
uncertainty is not permission to create a duplicate writer. Retries retain settings,
authorization, original observations, and consumed budget. Cancel a replaced or
unneeded T3 delegate with `task_cancel`, and establish that it stopped before a new
writer starts. If worker recovery requires a new fresh context, pass the verified
ledger separately from authoritative intent and count prior review attempts.
Retry a failed worker only for an identified recoverable cause within the caller's
bound; otherwise return the failure rather than automatically restarting it.

Generic resume reports terminal compatible/stopped/limit/decision outcomes; it
does not restart a completed loop. A user decision, new relevant evidence, or an
explicit extension can reopen only the affected work within the remaining budget.
Respect stop/fewer-agent requests without replacements. Ongoing target movement
returns control to the caller under the bounded request, not a monitoring loop.

Skill metadata controls discovery; runtime host tools control agent selection.
See [official OpenAI skill guidance](https://developers.openai.com/plugins/build/skills).
