# Local cleanup after a verified merge

Enter only from [the authorized merge](../SKILL.md#clean-up-the-completed-task).
Work on this machine in the selected clone. Honor keep requests and repository
and host restrictions. Missing evidence skips cleanup without delaying delivery.

## Identify the task

- Pin the PR URL, actual base and **source** repository, full source
  `refs/heads/…` and original merged head SHA **H**. Verify H against the
  authorized revision, including on queue recovery. The landed commit or
  range proved integration. Only H identifies the published source tip.
- Match the canonical Git common directory, exact local branch, effective
  remote URLs and any upstream mapping to that source, including the fork.
  Never assume `origin` or map by branch name across repositories. Use task
  creation or publication history to establish that these resources were
  disposable and dedicated to this PR. Check for reuse or other dependents
  (including open PRs and stacked work). A name, matching SHA or missing
  remote branch alone proves no ownership. Preserve default, base, protected,
  long-lived and unrelated branches. Skip conflicting or unknown mappings.
- Inspect `git worktree list --porcelain -z` from a surviving checkout.
  For an existing worktree match the recorded absolute path, Git directory,
  common directory and top level. Require a unique linked worktree with
  symbolic HEAD on the recorded direct branch and both full object IDs
  equal to H. Preserve the main and current checkouts. Skip aliased,
  detached, locked, prunable, missing-but-registered or shared trees.
  Treat a worktree as absent only when both registration and path are gone.
- Establish exclusive, idle use. Check host ownership, running or pending
  tasks, agents, terminals, apps and operations. In T3 check
  `t3_worktree_status` and inspect relevant thread bindings with
  `t3_thread_list` and `t3_thread_read`. Include subagents and archived
  threads and page through every project that can share the checkout.
  A branch list or finished run cannot establish release. Keep any thread's
  checkout, even when idle. Never move, archive or detach a thread to
  enable cleanup.

## Check for local work

For an existing worktree run these checks inside it.

```sh
git status --porcelain=v1 -z --untracked-files=all --ignored=matching --ignore-submodules=none
git ls-files -v
```

Require success, empty status and no hidden changes. Preserve staged,
unstaged, conflicted, untracked, ignored and worktree-private files.
Skip for in-progress Git operations, nested repositories, submodules, sparse checkout,
skip-worktree or assume-unchanged entries (`S` or lowercase markers).
Never clean, stash, reset, unlock or switch to make a candidate eligible.

Immediately before removal, inspect private refs **inside the candidate
worktree**. The main checkout can miss the only ref to an unpublished
commit, even with clean status and no reflog.

```sh
git for-each-ref --format='%(refname)' refs/worktree/ refs/bisect/ refs/rewritten/
```

Require a complete, successful read with no output or warnings. Preserve
the worktree and branch on any listed ref, failed or incomplete inspection,
or uncertainty about other worktree-specific state such as pseudorefs.

Even without a checkout, check task history and available branch and
worktree reflogs for recreation, later use or unpublished commits that
removal could lose. Skip if inspection is incomplete.

## Remove one resource at a time

Before removal record the identities and observed tips in the merge
conversation. Record each outcome as you go. On retry recover that record
and reverify integration. Inspect what actually remains, including after a
lost response. Treat a recreated resource as new work even at H. Never
rediscover a candidate by name alone.

Immediately before **each** deletion repeat the applicable identity,
protection, ownership, worktree and local state checks. Require continued
exclusive access. Use validated full refs and literal path arguments.
Take the first match, verify the result and reassess before continuing.

| First match | Action | Condition |
| --- | --- | --- |
| Unsafe or uncertain | Preserve | Stop on a failed check, inspection error, concurrent change or uncertain prior effect. |
| Worktree present | Remove worktree | Require the clean task checkout on the exact branch at H. |
| Branch present | Delete branch | Require the original direct branch at H with no remaining checkout or other use. |
| Tracking ref present | Check remote | Require the exact local tracking ref mapped to this source. |
| Default | Done | Report missing resources as already absent. |

1. **Worktree** — Use the owning host's supported safe removal for a
   managed checkout. Skip if unavailable or it could invalidate a binding.
   For an independently disposable Git checkout use
   `git worktree remove -- <absolute-path>` from a surviving checkout.
   Verify the path, registration and any host binding are gone. Never
   force removal, delete directories directly or prune other worktrees.
2. **Branch** — Recheck all worktrees and operations for use of the ref,
   including a detached rebase. Verify the exact nonsymbolic
   `refs/heads/…` still equals H. Delete with the expected old value
   using `git update-ref --no-deref -d <full-ref> <H>`. This guards against
   a moved tip even when squash or rebase left H outside the target history.
   It does not check worktree use. Never fall back to forced deletion.
   Leave branch settings intact and flag any that a reused name would inherit.
3. **Tracking ref** — Resolve the source remote's fetch refspec to one
   direct `refs/remotes/…` at H. Preserve aliases such as remote HEAD
   and their targets. Confirm absence with a fresh authenticated lookup
   of that exact source branch. For example, require
   `git ls-remote --exit-code --refs <remote> <source-ref>` to return 2
   with complete visibility. A live branch, failed lookup or ambiguous
   access leaves the tracking ref alone. Recheck its mapping and value
   and use the same guarded deletion on that local ref only.

Verify each deleted ref is absent by exact lookup. On failure or movement
stop, report actual partial results and preserve what remains. Never push,
delete a remote branch, run broad pruning or change Git settings.
