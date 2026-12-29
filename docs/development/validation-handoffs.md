# Validation handoffs

Earlier reviewer briefs excluded claimed checks along with implementation
reports. Without the underlying results, a reviewer could repeat an entire
suite. mStack now passes verifiable output separately so each role can decide
which checks still apply. Test results never grant review approval.

## What travels with a check

Use the existing [task brief](../../skills/development/execute-task/references/task-brief.md#execution-context),
snapshots and task history. For each check, identify the tested specification,
base and content at run time, including staged and unstaged changes and relevant
untracked files. Give the command or scope, relevant environment and inputs,
actual outcome and supporting output or accessible run reference. Mark new
runs and reused results separately. Retain failures, pending and unrun checks
with reasons.

Inspect the underlying result and compare it with the current task before
reuse. Recheck affected behavior when evidence is missing, incomplete or
unreliable, or when changes to the specification, code, tests, dependencies,
configuration, environment or base could affect it. Keep unaffected results.
Moving to another phase or committing the same content alone requires no rerun.

## Who decides

| Owner | Responsibility |
| --- | --- |
| [Implementer](../../skills/development/execute-task/references/roles.md#implementer) | Run required checks and the smallest meaningful additional tests. Exercise each correction and its interactions. Explain broader runs by requirement, failure or risk. |
| [Orchestrator](../../skills/development/execute-task/references/orchestration.md#recover) | Keep results with their snapshots, reassess on resume and pass neutral evidence separately. Preserve open items and review limits. |
| [Fresh reviewer](../../skills/development/execute-task/references/roles.md#reviewer) | Inspect the entire diff and acceptance coverage independently. Verify results and test gaps or doubts. Exclude implementation rationale, unsupported claims and prior verdicts. Treat host-required recheck findings and objections separately. |
| [Reconciler](../../skills/development/reconcile-branch/SKILL.md#validate-and-review) | Establish combined behavior against the recorded target and obtain independent review for meaningful adaptations. |
| [PR preparation](../../skills/development/file-pr/SKILL.md#check-which-results-still-apply) | Compare evidence and approval separately with publishable content, including hook edits. Run checks due here and report outstanding CI. |
| [PR resolution](../../skills/development/resolve-pr/SKILL.md#complete-the-remaining-review) and [merge](../../skills/development/merge-pr/references/evidence.md) | Resolution completes missing required checks. Merge verifies current gates and returns gaps to their owners. |

User and target repository requirements control commands, roles and timing.
Run a mandatory full suite at each specified stage and honor hooks. For web
work the implementer and each reviewer exercise required browser flows
separately. CI reports its own results for the required head or merge group.
Local passes cannot replace them.

## Worked handoffs

**Same content through PR preparation.** A change accepts fractional seconds.
On base A the task snapshot records a staged parser edit, an unstaged rounding
fix and a new untracked test. On Linux with Node 24 the implementer runs the
required `node --check src/duration.js` (exit 0) and
`node --test test/duration.test.js` (4 passed, 0 failed or skipped, exit 0).
The reviewer checks the recorded output against that snapshot and traces the
rounding cases in the full diff. With no gaps or additional reviewer checks,
the reviewer issues an independent verdict without repeating either command.
The commit includes exactly those changes. PR preparation verifies equivalence,
reports both results as reused and lists the new head's queued CI as pending.

**Changed input on resume.** The new base changes the shared converter used by
the parser. The earlier syntax check still covers the unchanged parser under
the same runtime. The reconciler reruns the duration tests against the combined
tree. One rounding case fails. With review budget available, the reconciler
fixes the interaction, rechecks syntax on the edited parser and repeats the
affected tests. The handoff retains the failure and the new passing output.
A fresh reviewer inspects the full adaptation against both sets of requirements.

**Another machine.** Here is an abbreviated example of the
[PR evidence](../../skills/development/file-pr/SKILL.md#evidence-for-another-machine)
for a different target change. Letters stand for recorded Git identities.

> Import now accepts fractional seconds. Head H was tested on base A.
>
> - **Review 1/1** · 2026-12-10 14:30 UTC · H against A. Independent review
>   excerpt — “Checked the parser diff and rounding tests. No code findings.
>   Blocked on Windows import and owner inspection.”
> - **Reused** · H, Linux, Node 24 · `node --test test/duration.test.js`
>   returned `pass 4, fail 0`.
> - **PR preparation** · base A advanced to B with a new converter. Combined
>   tree C of H and B, same environment and command, `pass 4, fail 0`.
> - [ ] **Required before merge** · Windows agent imports the sample CSV
>   and records whether both fractional values survive.
> - [ ] **Required before merge** · Owner inspects both rows and confirms
>   the displayed precision on the tested build.

With the same inputs, a fresh agent can reuse the four passing tests and run
only the missing Windows check. Starting the app leaves both boxes open.
Record each actual result on that PR within authority. Preserve the review
verdict and budget even after both pass. If approval is independently required,
another review needs an explicit extension at 1/1.

## Verification limits

These are static examples. Structural checks and walkthroughs cannot establish
live agent choices, CI behavior or time saved. There is no measured timing
baseline. See [mStack validation](mstack-validation.md) for tests of the workflow
itself.
