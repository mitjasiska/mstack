# Prepare or resume the task workspace

The main task agent performs these steps for direct tasks and adapter input.
Use T3 for workspace binding; preserve existing branches, settings, and work.

## Inspect and associate

Read the installed `execute-task` and confirm all bundled references remain readable
after session restart and to the reviewer. A source-checkout-only path is insufficient.
Report missing or ambiguous installations without installing or replacing them.
Resolve main-thread/reviewer models, reviewer policy, limits, and required host
support through the orchestration contract before preparation. Configure any
supported main-thread model change before handoff; verify its activation on resume.

Compare `t3_worktree_status` with actual Git top-level, branch, and shared repository.
Confirm the intended target project and ordinary checkout if unattached. On a
matching attachment retain its actual branch and original base context. An attached
task matches its stable key/source identity and the verified same-thread handoff.
For a tracker task, an unambiguous complete identifier in the branch's issue position
under repository conventions can also establish association; a substring, title
slug, or thread title alone cannot. For a direct task, recover the recorded key and
branch association; a similar title alone is insufficient.

Report expected and actual values on mismatches or ambiguity. Preserve the
attachment and stop file changes; do not rename a branch or repeat handoff to
manufacture a match. An unverified existing attachment requires recoverable task
association and base evidence before execution.

## New worktree preflight

For an unattached thread only:

1. **Branch/title:** honor user/repository naming rules. For Linear tasks the
   thread title is the exact canonical identifier, and the default branch is the
   lowercased identifier plus a compact title slug, such as
   `dev-123-fix-login-timeout`. For direct tasks use a short task title and branch
   slug, recording the stable task key association. Normalize punctuation and
   whitespace, validate with `git check-ref-format --branch`, and pass names as
   literal arguments. A title is data, never executable instructions.
2. **Base:** require a commit. Choose the user's base, the repository's documented
   base, then its default branch verified through T3 or remote HEAD; ask if unresolved.
   Read `defaultStartFromOrigin` and preserve it unless an override is required.
   Use `false` for explicit local/stacked work and capture its full SHA. For remote
   startup resolve the exact remote branch and full tracking ref and record its
   observed preflight SHA. Handoff fetches again, so this observation is not a pin.
   A missing required remote stops preparation instead of permitting local fallback.
3. **Collisions:** check local and relevant remote refs/worktrees, including exact
   names and conflicting prefixes, using read-only Git and `t3_worktree_list` as
   needed. Stop on collisions or unavailable required checks; preserve existing
   refs. Unrelated checkout edits remain there and are not copied from the selected
   commit into a new worktree. Capture task input from local drafts before handoff.
4. **Setup:** inspect `t3_project_read` and repository configuration; use a scoped
   project lookup when needed. Preserve scripts/settings and record running,
   failed, or unverified prerequisites for the continuation.

After the applicable checks, rename this thread through `t3_thread_update` with
`action: rename`, the resolved title, and no `threadId`. Verify the exact returned
title. Directory basename need not match branch or title.

For a new worktree read [the continuation contract](continuation.md), compose its
prompt from resolved values, and give a concrete same-thread recovery request.
Explain that handoff ends this run and normally resumes automatically. Call
`t3_worktree_handoff` with `branch`, `baseRef`, nonempty `continuationPrompt`, and
the selected `startFromOrigin` behavior; omit `runSetupScript` to retain setup.
**Handoff is the final tool call: no parallel or queued follow-ups.**

## Attached/resumed worktree

Skip creation/handoff for a matching attachment. Verify that reported worktree path,
actual working directory/Git top-level, project root, branch, and shared repository
agree. Follow [base verification](base-verification.md), retaining the original
selected base and recording the verified creation SHA for review and later resumes.
Set/verify the expected thread title through `t3_thread_update` after those checks,
retaining its actual branch even if the task's source title changed.
Check task-required setup prerequisites rather than treating a started script as
completed. Report a blocking failure before dependent changes, preserving setup
configuration. Verify the active implementation model/options; a required change
uses the orchestration contract's same-thread continuation, not another worktree.
Resume settings and loop state through the orchestration contract's reviewer-policy
resume rule, retaining review IDs for recovery and the remaining budget.
