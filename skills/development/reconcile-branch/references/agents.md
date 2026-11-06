# Reconciliation agents

The caller reads this before dispatch; workers read it for review and recovery.
Use current host instructions and tool schemas. These contracts are bundled so
reconciliation does not require the executor or its workspace provenance.

## Selection and dispatch

Resolve worker and reviewer settings independently before dispatch or mutation.
The reconciliation worker defaults to Codex `gpt-6.1-sol`, Extra High (`xhigh`).
Honor caller overrides for provider, model, reasoning, and supported options;
record explicit/default provenance. Preserve the caller's existing review policy,
model, options, and remaining budget. Without one, use fresh independent Codex Sol
(`gpt-6.1-sol`) Extra High reviewers and at most five review attempts. Worker
overrides never implicitly change reviewer settings or executor defaults.
Resolve an invalid or exhausted review budget before starting adaptations that
require review. By default reconcile one captured target; reassessing a newer
target needs room in the caller's explicit bound, otherwise return `target moved`.

In T3, read `orchestrator_capabilities` once per thread before its first
`delegate_task`, again only after an error or user-named provider change. Verify
the requested providers are runnable and every requested model/option supported.
Defaults are selections too: report unavailable settings without substitution or
a fallback mechanism. Resolve incompatibilities before starting dependent work.

Choose the host-required fresh-agent mechanism: native delegation only when the
provider, model, options, and lifecycle qualify; T3 `delegate_task` for user-asked
settings, another provider, background work, or when requested by name. Native
Codex uses `fork_turns: none`. T3 supplies only `task`; use `role: implementation`,
the resolved provider/model in `target`, and options in `target.options` (Codex's
current Extra High option is `reasoningEffort: "xhigh"`, subject to capabilities).
Do not substitute an inline skill call or configuration change for fresh context.
A configured next-run model is not evidence that the active model changed.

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
  observation times, strategy constraints, and workspace ownership.
- Exact authorization and conditions for local changes, history updates, commits,
  ref transfer, and publication; setup/access/browser requirements; independently
  resolved role settings and bounded review policy. Pass the caller's remaining
  budget rather than creating an extra allowance inside a larger workflow.

Keep implementation history separate from requirements. The worker can inspect
source evidence to refine intent; material ambiguity returns a focused decision
to the caller before dependent changes.

## Independent review

The worker dispatches each review fresh with `role: review`, shared access to the
actual result including uncommitted files, and the independently resolved reviewer
selection. Explicitly assign read-only review with no further delegation. In T3,
every review/recheck uses a new `delegate_task`; resolve an explicit reuse request's
conflict before dependent work. Native review requires a context without history.

Give the reviewer only the authoritative intent/acceptance criteria, repository
rules, required validation/access, and neutral source/target/base and result snapshot
metadata. Exclude worker reports, claimed checks, rationales, previous findings or
verdicts, and implementation conversation. Reviewers independently inspect the
whole result relative to `T` and the required outcomes from both sides; use `S`/`B`
to check preservation. Inspect staged/unstaged/untracked files and independently
validate affected behavior, including requested browser flows.

Return `approved`, `changes required`, or `blocked`, identifying the inspected
snapshot, required findings with location/scenario/evidence, optional suggestions,
checks performed, and unverified requirements. Missing required evidence is not
approval. The worker retains findings and evidence-backed dispositions; fixes
required defects itself, validates, and requests a fresh review within the budget.
Optional suggestions alone do not require another pass. A later clean review does
not erase a confirmed unresolved defect. Stop on approval, a material unresolved
decision/dispute, blocker, or exhausted cap. Failed/interrupted dispatched reviews
consume an attempt. At the cap leave the latest reviewed state and open findings,
without an extra unreviewed correction. Do not seek new reviewers to settle the
same dispute without new evidence or a user decision.

## Lifecycle and recovery

Retain a caller ledger: request/repository/source/target identity, checkout owner,
original and current SHAs/content snapshots, strategy/authority, resolved and
observed role settings, worker/reviewer IDs and links, consumed attempts, phase,
findings/dispositions, and publication outcome. The worker returns its review
ledger to the caller; neither includes it in fresh reviewer input.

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
