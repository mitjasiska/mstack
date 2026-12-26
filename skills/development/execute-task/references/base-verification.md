# Verify the worktree base

Read this before implementation in a newly prepared worktree or an existing one
being resumed. Use read-only Git inspection and the original launch or handoff
context. Below, handoff includes worktree creation during thread launch.
Keep the selected base stable across retries even if the default branch moves.

## First verification

Recover the selected local/remote policy, requested base ref, and captured local
SHA or exact remote/tracking ref and pre-handoff observation. Inspect the handoff
result when available. Its `baseRef` echoes the request; `startedFromOrigin`
reports whether a remote base was used, but supplies no commit SHA. A known
`startedFromOrigin: false` conflicts with required remote startup. Stop on a known
policy mismatch, including `true` for a required local base.

Establish the new branch's creation commit. Before any commits, it is `HEAD`;
otherwise use the branch reflog's creation entry. Confirm the entry actually
records creation rather than treating the oldest surviving entry as proof. Setup
or earlier implementation may already have added commits. Capture existing Git
evidence before any fetch that could move the tracking ref or replace `FETCH_HEAD`.

- **Local or stacked base:** the creation commit must equal the full SHA captured
  before handoff. The named local branch may have moved since that capture.
- **Remote base:** compare the creation commit with the exact tracking ref fetched
  by handoff, resolving upstream aliases to the intended remote branch. The remote
  may advance between preflight and handoff, so the observed pre-handoff SHA is not
  the required creation SHA. If the tracking ref has since moved, recover its value
  at handoff from reflogs/history instead of comparing to its latest tip. T3's
  `branch.<branch>.t3-merge-base-ref` configuration can corroborate the remote ref;
  it is not proof of the creation commit or a successful fetch by itself.

When the result is missing, establish the selected base independently from Git
evidence and retained handoff context; leave unobserved result fields unknown. A
stale tracking ref alone cannot establish a fresh remote base. If the required
commit/source cannot be established, report that gap and resolve it before file
changes. Do not infer success from the branch name or reset the worktree to fit
an expectation.

Record the verified creation SHA, selected source/ref, task identity, and actual
branch/worktree in the thread for later resumes. This needs no repository file.

## Later resumes

Reuse an earlier verified base only when it belongs to this task, branch, and
worktree and no contradictory evidence exists. Verify that the recorded commit
remains in the branch's history, for example with
`git merge-base --is-ancestor <verified-sha> HEAD`. Preserve existing commits and
uncommitted changes. A moved base ref or changed task title does not require a
new branch or comparison with the base's current tip.

If no earlier verification exists, perform first verification using recoverable
creation and base evidence. Do not fabricate missing provenance or select a new
base merely to continue. Report a history mismatch without rebasing, resetting,
or recreating the workspace.

Maintenance sources:

- [T3 remote resolution and branch-base metadata](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/vcs/GitVcsDriverCore.ts)
- [T3 handoff base selection](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/mcp/WorktreeMcpService.ts)
