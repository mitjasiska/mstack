# Orchestration contract

Read before resolving options or preparing a task's worktree. The main task agent
owns intake, workspace preparation, implementation, validation, review dispatch,
finding assessment, and all corrections. Only review is delegated.

## Settings and defaults

Accept natural-language settings alongside either invocation. Resolve them before
workspace changes and carry them through continuation:

| Setting | Default | Override |
| --- | --- | --- |
| Maximum review rounds | 5 | A positive integer supplied by the user, such as 3 or 8. |
| Reviewer policy | One reviewer per task, initially fresh, reused for subsequent rounds | "Use a fresh reviewer each round", or another explicitly requested, host-supported policy. |
| Main-thread implementation provider/model/options | Codex Astra (`gpt-6-astra`), extra-high reasoning | User's implementation selection. |
| Reviewer provider/model/options | Codex Sol (`gpt-6.1-sol`), extra-high reasoning | User's review selection or ordered per-round selections. |

Interpret "passes", "loops", and "rounds" as this same limit when describing the
implementation/review cycle. Recover the task brief from context; a generic "start
the task" does not define an unknown task. A round comprises implementation or
correction followed by review; the initial review counts as round 1. Failed or
interrupted reviews consume an attempt once dispatched. Stop early on approval.
At the cap, return the latest reviewed diff and unresolved findings without an
extra unreviewed correction pass. Resolve invalid/ambiguous limits before proceeding.

Resolve defaults once, recording whether each choice was explicit or defaulted.
Honor explicit selections on resume. Resolve models/options against current host
capabilities; never silently substitute a provider, model, reviewer, or mechanism.
Preserve compatible unrelated options; use provider defaults for unspecified options
when switching providers. Resolve unsupported extra-high reasoning before dependent
work. Reviewer selection is independent of implementation selection; a partial
per-round list falls back to the resolved reviewer default for later rounds.

In T3, read `orchestrator_capabilities` once before the first `delegate_task` in
this thread, and again only after an error or a user-named provider change. It also
supplies selections for `t3_thread_configure`. Use current schemas and catalog
values, not invented model IDs or option keys. Skill frontmatter describes discovery,
not runtime model selection; see [official skill guidance](https://developers.openai.com/plugins/build/skills).

## Host compatibility and reviewer identity

Check both host instructions and tool capabilities before workspace changes or
dispatch. Reuse requires a permitted way to continue the same reviewer with its
own history, without adding the main agent's conversation. A resume API alone does
not establish permission. Fresh contexts must receive only their review brief;
forced implementation history is incompatible with either policy. Also verify
selected models/options, shared-workspace access, and repository role/readiness gates.

**Current T3 instructions require a new `delegate_task` for every delegated review
or recheck. The reusable-reviewer default is therefore unsupported on that host.**
Report the conflict and request an explicit supported override, such as fresh
reviewers each round, before proceeding. Do not silently switch policies, relabel
a review as another role, or use `t3_thread_send` to resume a T3 reviewer. Main-thread
corrections already satisfy T3's requirement that the parent fix findings itself.
That alignment alone does not establish full host compatibility.

On a compatible host, create the initial reviewer fresh and record its identity.
For later rounds use that host's permitted continuation mechanism on the same
reviewer, verifying its identity and effective settings before sending more work.
Apply requested model/options changes only through a supported mechanism that
preserves that identity/history. If that cannot be done, or the reviewer is lost
or contaminated, report the limitation and request explicit recovery/replacement
or a supported policy change. Do not silently replace it or reset attempts.

In fresh-each-round mode, every review starts a new isolated context. Choose the
host-required mechanism: native agents only when the provider/model/settings and
lifecycle qualify; T3 delegation when required for explicit settings, another
provider, or background work. For native Codex use `fork_turns: none`. Current T3
`delegate_task` supplies only `task`, with no parent history. Use `role: review`,
`isolation: shared`, and the selected model in `target`, options in `target.options`.
A separate child worktree omits uncommitted edits. No reviewer launcher thread or
shell worktree is needed. Keep editing and review sequential in the prepared worktree.

Record reviewer, task/run IDs, returned links, round, and effective settings in this
thread. Follow tool `next` instructions; if completion wakes the parent, end the turn
and resume on that event. Do not poll running tasks, sleep, or start watchers.
Fetch results after completion; a pending question or approval is not completion.
Cancel an obsolete delegate with `task_cancel` on its task ID.

## Main-thread implementation selection

The implementation selection belongs to this main task thread, not a child.
Before implementation or corrections, compare the requested selection with actual
run/session evidence and the thread's configured selection. In T3, read
`t3_thread_configure` without `modelSelection` or `threadId` for this thread.
Reconcile drift; a configured future selection does not prove the active run uses it.

When a supported change is needed, apply `modelSelection` to this thread using the
current schema, preserve permission modes, and verify the configuration readback.
This does not retroactively change the already-running model. Continue dependent
implementation only in a subsequent run verified to use the resolved selection:

- For a new workspace, configure before `t3_worktree_handoff`; its continuation
  resumes this same thread in a new turn. Handoff remains the last tool call.
- For an already attached workspace, retain the attachment and ledger. Resolve the
  current thread ID from host context or `t3_thread_list`, read it, and use
  `t3_thread_send` with `mode: queue` on **this main thread** for the continuation,
  then end the turn. Do not use `auto`, which can steer the current run. This is
  main-thread continuation, not a reviewer recheck route.

The resumed run verifies its actual provider/model/options from available run/session
evidence, as well as configuration and workspace, before editing. If activation or
required evidence is unavailable, report the uncertainty and request the supported
host selection/resume action; do not claim the requested model ran, repeatedly queue
turns, launch a replacement thread, or delegate implementation. Record observed
selections for work already performed separately from future requested selections.

## Review briefs and snapshot boundary

Read [the role contracts](roles.md) before implementing or composing a review brief.
Supply the installed executor path and explicit reviewer assignment. Reviewers
verify actual Git/path/branch against the neutral metadata; they need no separate
T3 worktree attachment.

Every **fresh review** receives only the reviewable specification, acceptance criteria,
genuine user/repository constraints and required validation, repository instruction
pointers, and neutral task/workspace/base/snapshot metadata. Exclude implementation
summaries, proposed approaches, rationales, claimed checks, prior findings/verdicts,
objections, round history, and inherited main-thread conversation. Execution ledgers
and reports stay out of reviewer input, including indirect links to them.

A **reused reviewer** may retain its own prior review history and findings. Its new
brief still contains only the current specification and neutral metadata, with a
request to review the current full change and independently recheck its findings.
Reuse does not authorize importing the main agent's reports, dispositions, objections,
or conversation. Model changes do not relax this boundary. In fresh-each-round mode
apply the fresh boundary anew every time, including after corrections or disputes.

Carry browser flows, tools/access requirements, app environment, and applicable
repository/host browser instructions in the specification and neutral setup metadata.
The main agent exercises required flows; the reviewer verifies them independently.
Keep the implementer's browser observations/results out of every reviewer brief.

Review the full task change since the verified base, including staged, unstaged,
and relevant untracked files. Record HEAD and content evidence for that snapshot
before review and confirm it is unchanged afterwards. Substantive concurrent edits
or specification changes invalidate the verdict and require another review within
the remaining cap, under the selected reviewer policy. Approval covers only the
inspected implementation and specification.

## Assess findings and correct

The main agent assigns stable finding IDs, matching repeats by underlying problem
rather than local labels or moving lines. Record required/optional classification,
location, failure scenario where applicable, impact, applicable specification/rule,
and evidence. Give each an evidence-backed disposition: `accepted` (correction
outstanding), `fixed` (verified against the current snapshot), `declined` (unsupported,
optional, or out of scope, with reason), or `disputed` (material disagreement unresolved).
Retain and update dispositions; a fix claim alone does not establish `fixed`.

On `changes required`, assess the evidence. When another round remains, make the
required corrections yourself and validate them, then obtain review under the
selected policy. Use the smallest sufficient change; broader changes need a
correctness justification. Keep evidence-backed objections/dispositions in the main
thread. Optional suggestions alone neither require corrections nor another round;
a valid approval can include them without affecting an unchanged approved snapshot.

Reconcile each result with retained findings and required acceptance/validation.
A clean latest review does not erase confirmed unresolved defects or unmet checks.
On `blocked`, missing results, or unresolved scope/architecture, preserve work and
report the blocker rather than claiming approval.

If the same material dispute recurs after the reviewer and main agent have each
examined it, without new evidence or justified corrective action, stop for the user's
decision. Present both positions/evidence and retain `disputed`. Do not seek more
reviewers for a favorable verdict. Escalation preserves, rather than resets or
extends, the remaining budget.

## Resume and stop

Retain an in-thread ledger: task/specification/workspace/base identity, resolved
settings and observed main-run selection, reviewer policy/identity, current phase,
review attempts used, task/run IDs, snapshot, findings, and dispositions. Recover it
from continuation and results before further work. Reuse matching live review work
and its completion event. After a lost dispatch/continuation reply recover IDs and
outcome before retrying; uncertainty is not permission to create a duplicate.

Approved, cap-exhausted, and dispute-stalled loops stay stopped on a generic resume.
A stalled dispute needs a user decision or new evidence addressing it. Extending
the cap requires a user request: "maximum 8 passes" means 8 total including attempts
used; "8 more passes" extends the remaining budget. Policy/model changes apply
prospectively and preserve counts and findings; report the effective limit and
remaining budget. When told to stop or use fewer agents, cancel unnecessary live
delegates and start no replacements.

All roles preserve the uncommitted review boundary. The main agent's conditional
[Linear start transition](linear-start.md) is included when starting a selected issue.
Commit, push, PR publication, other Linear writes, and monitoring retain their
separate authorization requirements.
