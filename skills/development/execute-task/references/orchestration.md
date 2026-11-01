# Orchestration contract

Read before resolving options or coordinating a task's worktree.
The parent is the orchestrator. It dispatches one implementer, receives its handoff,
dispatches a reviewer, and routes required corrections back to the implementer.
Children return results; the parent owns dispatch, limits, and recovery.

## Settings and defaults

Accept natural-language settings alongside either skill invocation. Resolve them
before dispatch and carry them through the workspace continuation:

| Setting | Default | Override |
| --- | --- | --- |
| Maximum review rounds | 5 | A positive integer supplied by the user. |
| Implementer | One persistent agent for this task | Replace only when the user requests it. |
| Reviewer | A fresh agent each round | Reuse or another reviewer policy when explicitly requested and supported by the host. |
| Implementer provider/model/options | Codex Astra (`gpt-6-astra`), extra-high reasoning | User's role-specific selection. |
| Reviewer provider/model/options | Codex Sol (`gpt-6.1-sol`), extra-high reasoning | User's role-specific selection or ordered per-round selections. |

Interpret "passes", "loops", and "rounds" as this same limit when the user is
describing the implementation/review cycle. For example, "start the task, maximum
3 passes" sets the cap to 3, and "maximum 8 passes" sets it to 8. Both override the
default, including values outside the usual four-to-six range. Recover the task
brief from context; a generic "start the task" does not define an unknown task.

One round is an implementer pass followed by one review. The initial review counts
as round 1. Stop early on approval. At the limit, return the latest reviewed diff
and unresolved findings; do not perform an extra unreviewed correction pass. Failed
or interrupted review attempts count once dispatched, so retries cannot create an
unbounded loop. Resolve invalid or ambiguous counts before workspace changes.

Resolve defaults once and record effective choices. These role defaults are the
user's preferences, independent of the orchestrator's active model. Resolve the
specified models and extra-high reasoning through current capabilities; the current
Codex option is `target.options: {reasoningEffort: xhigh}`. Preserve unrelated
inherited options when compatible; use provider defaults for unspecified options
when switching providers. If a user selects another model/provider, apply its
explicit options and resolve unsupported extra-high reasoning before dispatch.
A reviewer model is chosen independently of the implementer model. A partial
per-round model list falls back to the resolved reviewer default for later rounds.
Preserve explicit choices on restart. An unavailable or ambiguous provider/model/option requires
resolution; never silently switch provider, model, or delegation mechanism.

Read `orchestrator_capabilities` once before the first `delegate_task` in this
thread, and again only after an error or a user-named provider change, following
the host's rules. Resolve model IDs and options from the current catalog; pass
settings in `target`, with options in `target.options`. No model belongs in skill
frontmatter. See [official skill guidance](https://developers.openai.com/plugins/build/skills).

## Dispatch and persistent identity

Use the host's required agent mechanism. Native agents are suitable only when
they support the selected provider/model/settings and retaining the implementer
for follow-ups in this workflow. Use T3 `delegate_task` when required for provider
selection, explicit settings, or background work. Verify that the chosen mechanism
can resume the same implementer before launching it. Report unsupported lifecycle
requirements rather than replacing an agent or making a top-level thread.
Reviewer independence also requires a fresh context containing only its brief:
for Codex native agents use `fork_turns: none`, not inherited parent history. T3
`delegate_task` receives only its task. Verify the host can preserve this boundary;
if it requires implementation history in reviewer input, report the incompatibility
before dispatch instead of claiming an independent review.

For T3 children use `isolation: shared`: the orchestrator already has the task's
worktree, and reviewers must see its uncommitted edits. `isolation: worktree` starts
from a commit and omits those edits. Keep implementation and review sequential;
there is one writer and no implementation while a reviewer inspects its snapshot.
Do not create shell worktrees or launch another top-level thread for either role.

For T3, each new review uses a new `delegate_task` with `role: review` and the
specification-only reviewer brief below, subject to the host compatibility check.
Resume the same T3 implementer using `t3_thread_send` on its recorded
`childThreadId` after reading
the thread; retain the new returned task ID. Native agents use their host's
follow-up mechanism. Reusing a reviewer requires both explicit user direction and
host support; T3 requires a new delegate for each review. Report that conflict
instead of sending another review into an old T3 reviewer thread.

Record child IDs, task/run IDs, returned links, role, round, and effective model
selection in the orchestrator's thread. Follow tool `next` instructions: when
completion wakes the parent, end the turn and resume on that event. Do not poll
running tasks, sleep, or start watchers. Fetch results after completion; a question,
approval request, or turn ending with outstanding child work is not completion.
Cancel an obsolete or replaced delegate using `task_cancel` on its task ID.

## Child briefs and review boundary

Read [the role contracts](roles.md) before composing either role's brief. Supply
the verified installed executor path and explicit role. Each child verifies actual
Git/workspace facts against the neutral metadata supplied; it need not have an
independent T3 worktree attachment.

The **implementer** receives the task specification, source provenance, verified
workspace/base/setup evidence, user constraints, existing/unrelated work boundary,
and relevant execution context. Corrections include every finding and the retained
dispositions/objections. The implementation report returns only to the orchestrator.

The **reviewer** receives only the reviewable task specification (including genuine
user/repository constraints and required validation), pointers to repository rules,
and neutral metadata: task identity, repository/worktree/branch, verified base SHA,
review scope, and snapshot identity. No implementation summary, proposed approach,
rationale, claimed test results, previous findings/verdicts, objections, round
history, or inherited conversation. The reviewer discovers the implementation by
reading code/diffs and running checks independently. Keep execution ledgers and
reports out of reviewer context, including indirect links to them. Reusing a
reviewer requires explicitly relaxing this independence policy as well as host
support; ordinary model changes do not relax it.

Review covers the full task change since the verified starting commit, including
staged, unstaged, and relevant untracked files. Record HEAD and content evidence
for the diff/untracked files before review and confirm it is unchanged afterwards.
Concurrent substantive edits invalidate the verdict and require a fresh review
within the remaining limit. Specification changes also invalidate prior approval.

## Assess findings and corrections

The orchestrator assigns stable finding IDs, matching repeats by the underlying
problem rather than a reviewer's local labels or moving line numbers. Record the
required/optional classification, concrete location, failure scenario where applicable, impact,
specification or repository rule involved, and evidence. Give every finding an
evidence-backed disposition: `accepted` (correction outstanding), `fixed` (verified
against the current snapshot), `declined` (unsupported, optional, or out of scope,
with reason), or `disputed` (material disagreement still unresolved). Retain prior
dispositions and update them when evidence changes; an implementer's fix claim
alone does not establish `fixed`.

On `changes required`, assess findings before routing them. When another round
remains, send required corrections and every finding's disposition to the same
implementer. It makes the smallest sufficient correction or returns an objection
supported by evidence. Keep that discussion with the parent/implementer; the next
reviewer evaluates the current snapshot independently without being told what
earlier agents found. Optional suggestions alone neither require changes nor
justify another review round. A valid approval can include optional suggestions;
declining them does not invalidate an unchanged approved snapshot.

The orchestrator reconciles independent results with the retained finding history;
confirmed unresolved defects or unmet acceptance criteria cannot be discarded just
because the latest reviewer did not rediscover them. On `blocked`, missing results,
or disputed scope/architecture, preserve work and report the blocker rather than
claiming approval. The parent also checks required validation and acceptance
coverage before reporting success; an approving reviewer does not erase unmet
repository requirements.

When a material finding remains disputed after the implementer and orchestrator
have examined the evidence and responded, stop if the same disagreement recurs
without new evidence or a justified corrective action. Present both positions and
their evidence for the user's decision, retaining the finding as `disputed`.
Do not use successive reviewers to search for an approving opinion. Early dispute
escalation preserves the remaining budget; it neither resets nor extends the cap.

## Resume and stop

Retain an in-thread ledger: task/specification/workspace/base identity, settings,
persistent implementer ID, current phase, review attempts used, task IDs, last snapshot,
findings and their dispositions. Recover it from handoff and child results before
dispatch. Reuse matching live work and wait for its completion event; avoid
duplicating a dispatch after a lost reply. If a dispatch outcome cannot be
established, report the uncertainty before creating a replacement.

Approved, limit-exhausted, or dispute-stalled loops remain stopped on a generic
resume. A stalled dispute needs a user decision or new evidence addressing it
before execution resumes within the retained budget. Extending the cap requires
a user request. "Maximum 8 passes" means
8 total, including attempts already used; "8 more passes" explicitly extends the
remaining budget. A crashed or inaccessible implementer is a blocker to the
persistent-agent policy until the user chooses
recovery/replacement. Explicit policy changes apply prospectively; report the
effective limit and remaining budget. When told to stop or use fewer agents,
cancel unnecessary live delegates and start no replacements.

All roles preserve the uncommitted review boundary. Commit, push, PR publication,
Linear writes, and monitoring retain their separate authorization requirements.
