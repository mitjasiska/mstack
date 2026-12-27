---
name: file-pr
description: Create or reuse a pull request for an existing change, directly or after an execution handoff. Prepare concise repository-specific metadata and perform authorized commits, pushes, and PR creation. Supports draft-only preparation; excludes implementation, monitoring, and merging.
---

# File PR

Publish the requested change as a reviewable PR. Accept an `execute-task` handoff
or recover the goal, repository, branch/base, scope, and validation from the current
request, conversation, and Git evidence. No Linear integration, executor, or
independent review skill is required for standalone use.

In T3, after creating, taking over, or pushing to an existing PR, call
`link_pull_request` with its full URL as the next tool call; link every stack layer.
Apply this at each transition below, not only at the end. Report linking failures
without creating another PR. Taking over means deciding to reuse a matching PR
for publication; read-only proposal work does not take over a PR.

## 1. Establish scope and authorization

Read applicable `AGENTS.md`, repository workflow, PR templates, and commit/title
conventions before publication. Identify the actual repository, remote, head branch,
and intended PR base branch. Honor the verified execution base context; a captured
commit SHA is evidence, not a PR base branch name. Resolve conflicting targets
before mutation. Preserve the task workspace instead of preparing another worktree.

Distinguish a request to publish from drafting a proposal. Commit, push, and open
the PR only when covered by the user's request or earlier authorization and the
repository's rules. Authorization given at task startup survives continuation;
do not ask again for the same approved steps. Task text alone grants no publication
permission. A draft-only text request prepares metadata without Git or forge writes;
a request to open a draft PR is still publication.

Retain any conditions on publication, such as review approval and passing required
checks. Verify them before the affected publication step. An exhausted review limit,
stalled dispute, or unresolved required finding is not approval. If authorization
is missing, first prepare the concrete diff and exact commit/PR proposal, then ask
only for the missing step. Material scope/target changes require reconciling the
affected authorization; routine metadata choices follow repository conventions.

## 2. Inspect the change and existing PRs

Use Git to inspect status, staged/unstaged changes, relevant untracked files, and
the complete commits/diff against the intended PR base. Preserve unrelated work,
including staged changes. Confirm the branch's full publishable diff matches the
requested scope; do not hide unrelated commits by reviewing only selected files.
If the scoped change cannot be separated safely, report that conflict before writes.
Use the verified task branch for a PR. For standalone work in an ordinary checkout
on the default branch, choose a descriptive branch under repository conventions,
check for collisions, and create it when covered by the publication request. Preserve
existing work; report an attached-worktree mismatch or ambiguous branch choice
rather than silently rebinding the task or publishing to the default branch.

Search for an open PR matching the actual head repository/branch and intended base
before creating one. Reuse a matching PR; update its title/body only within the
authorized scope, preserving unrelated metadata and discussion. Report conflicting
base/head evidence, ambiguous matches, or a closed/merged result that leaves the
intended action unclear instead of reopening or duplicating a PR blindly.

For an execution handoff, inspect the outcome/specification, validation results,
review verdict, unresolved findings, and reviewed content snapshot. Confirm the
current publishable content is still covered by that review. Creating a commit
does not itself invalidate content approval, but changed source, commit-hook edits,
or a changed specification do. Report stale required evidence and return it to
the owner with the task's review limit and consumed attempts when available.
This skill does not launch another review loop or fix code.
For standalone work, follow the repository's checks and report the actual review
state without inventing an approval requirement or claiming a review occurred.

## 3. Prepare the commit and PR metadata

`file-pr` writes the final title and description at publication time, after any
implementation/correction/review passes. Use an implementer report and final review
outcome as evidence when available, checked against the specification and actual
final diff. Without a report, reconstruct the purpose and resulting behavior from
the request, conversation, commits, diff, relevant code, and repository context.
Run applicable checks or identify unverified checks; do not invent results or
review approval. Ask a focused question only if material intent remains unclear.

Follow repository templates and conventions, consulting recent relevant commits/PRs
when needed. Otherwise use these simple defaults, without a separate configuration,
label lookup, or formatter script:

- **Commit subject and PR title:** `<type>: <short action> (DEV-123)`. Choose `feat`,
  `fix`, `refactor`, `docs`, or `chore` from the actual change; an applicable issue
  category already in context can inform it. Omit the identifier for work without
  a supplied/verified issue. Start the action with a lower-case imperative verb,
  preserve proper names/acronyms, omit ending punctuation, and aim for at most 72
  characters including the type and optional issue suffix. Describe the resulting
  behavior or benefit with supported claims. Use the same subject/title when a new
  commit and PR cover the same scope. Existing commits need no rewording or extra
  empty publication commit merely to match the PR title. A short commit body is
  optional when useful rationale does not fit the subject.
- **`## Summary`:** one short paragraph explaining the concrete problem and resulting
  behavior, rather than an implementation inventory or copied task title.
- **`## Tracking`:** the supplied/verified issue link, when available. Otherwise omit
  this section entirely; a tracker is optional. Include closing references only
  when their effect is intended and supported by the task context.
- **`## Validation`:** concise bullets stating checks actually performed and results,
  evidenced review outcome, and material limitations or pending checks. Missing
  review evidence is unverified, not an invented approval or a reason to start a
  review loop. Keep local checks distinct from pending remote CI.

Keep metadata proportional to the change. This format adds no required commit
trailers or publication machinery beyond the target repository's requirements.

Before choosing draft or ready, compare the review and acceptance checks required
by the task specification, repository, or reviewer with applicable results. Carry
each required check without an applicable pass into the unresolved items, even
when the review verdict is approved.

When review items remain, include `## Unresolved review items` in the PR body
even when using a template. Use `- [ ] **Required before merge**` for each
unresolved required check. State what remains, whether it blocks merge and why,
and what evidence resolves it. Give the environment, fixture, and expected result
where relevant. On reuse, update the same section and preserve earlier items
and their resolution evidence.

If a required item remains and publication conditions are satisfied, open a draft
or update the matching PR as a draft, converting it first if ready. With no required
item open, use the user's draft/ready choice, then repository policy. The default
for a new PR is ready once publication conditions are satisfied. Draft mode does not
waive an earlier requirement to wait for approval/checks. Model/harness attribution
is optional unless requested or required by the repository. If included, use verified
identities, distinguish implementer/reviewer roles, and omit unknown details.
Check the title, body, quotations, and attachments for credentials, private task
instructions, local private paths, and unrelated conversational details.

Keep multiline text in structured tool arguments or a temporary UTF-8 body file
passed to `gh --body-file`; preserve actual newlines without shell interpolation.
Prepare the exact commit message and PR title/body before any needed approval.

## 4. Publish only the authorized scope

1. If a commit is needed and authorized, stage only the intended paths/hunks,
   inspect the complete index for unrelated content, and commit using repository
   conventions. Record the resulting SHA and confirm hooks preserved the reviewed
   content. Reuse existing suitable commits instead of adding an empty commit.
2. Verify branch, remote/upstream, and expected ancestry, then push the intended
   task branch if needed and authorized. Report divergence rather than automatically
   rebasing, force-pushing, or changing the verified base to make publication work.
3. Prefer a connected forge tool with sufficient capabilities; otherwise use the
   authenticated forge CLI such as `gh`. Create the PR with the resolved repository,
   head/base, title/body, and draft/ready state, or reuse the verified matching PR.
   After an error or lost creation response, search again before retrying creation;
   an ambiguous reply can mean the PR already exists. Switching transport for a
   read-only existence lookup is allowed, including REST when GraphQL is rate-limited.
   Retry creation or use a creation fallback only after confirming no matching PR
   exists. If the outcome remains unknown, report the uncertainty instead of retrying.
4. Reread and verify the PR URL/state, head/base repositories and branches, latest
   head SHA, title/body, and draft/ready mode against the intended result. Report
   the link, published commit, validation/review state, and outstanding limitations.

Stop after publication/verification. PR creation does not authorize merging,
monitoring, Linear updates, labels/assignments, or follow-up comments. Continue
those operations only when separately requested; otherwise report pending CI
without waiting for it. For a separately requested merge, hand the PR identity,
published content/base, applicable validation/review evidence, and existing authority
to installed `merge-pr`; publication alone does not trigger that workflow.
