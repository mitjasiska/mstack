# Integrate the current item

Read after task delivery and on each PR event. Keep all downstream items queued
until this item's merge has been verified. Event payloads prompt fresh observations;
they neither authorize mutation nor establish passed gates.

## Follow the shared merge procedure

Read the installed `merge-pr` and its bundled evidence contract. It is an explicit
dependency resolved at intake, not a relative link into this source checkout.
Follow it here as the main merge owner; do not launch another merge agent.
It owns PR readiness, evidence applicability, guarded authorized submission,
supported monitoring, recovery of uncertain merge replies, and integration proof.
Keep that common procedure authoritative there.

Pass the task's actual PR/head/base, captured specification, review and validation
records/log provenance with content/target context, manual acceptance where required,
unresolved findings, and existing authority/conditions. Cross-check delivery and
publication evidence. Preserve role selections and consumed review/recovery budgets.
The shared skill inspects results rather than starting duplicate test suites or
a new review loop; missing agent testing is unverified, not presumed.

Before a merge mutation, journal its intent under the checkpoint contract, including
expected head/target and chosen permitted method. Persist shared outcomes and
observations at the next host-permitted point. Immediate PR linking remains the
next call on takeover, and watch/yield instructions leave no intervening checkpoint
call; recover those receipts on the next turn. Retain one coordinator watch owner.
The queue's terminal-event preflight in [T3 execution](t3-execution.md) still applies;
using a shared skill does not supply missing runtime support.

## Route owner gaps within the queue budget

When `merge-pr` returns a source/specification or required coverage gap, record its
precise reason, still-applicable results, affected scope, and owning next action.
A failed required gate or material decision blocks dependents; do not rerun CI
as an automatic retry. Needed corrections or focused validation belong in the
existing task thread with its remaining review allowance, not a merge-stage loop.
Resume a blocked item only after resolution or an authorized bounded repair;
the gap itself grants no new repair/publication authority.

For relevant target movement or compatibility gaps, request `reconcile-branch`
from that same task thread, which owns the selected checkout. Reobserve every
target advance; the evidence comparison may establish that unrelated movement
preserves coverage under repository policy. A compatibility gap requires bounded
reconciliation rather than discarding all prior results. Never dispatch a shared
worker from the coordinator's unrelated checkout. Establish exclusive ownership
and a clean selected branch as required by reconciliation; preserve dirty work.

Consume a recovery cycle before an authorized bounded repair request. Pass the pinned new
target, source/publication heads, task intent, coverage gap and retained evidence,
existing authority, consumed and remaining review attempts, prior reconciler
child IDs, reviewer policy, and role selections for this item.
Use the item's saved **reconciler** instance/model/options for the fresh worker.
Carry its separate reviewer and round choices from the checkpoint. Reconciliation owns adaptations,
validation, reviews, and corrections. Ordinary implementation stays in the task's
main thread.

Wait for its actual result under the task completion contract. Require compatible
source/target/content evidence, applicable validation and required review, authorized
publication, and immediate T3 linking. Record the item's worker and review IDs
and update cumulative budgets. Reassess through `merge-pr` against fresh remote
heads and gates. Another compatibility gap consumes another available recovery
cycle or blocks at the cap. Neither a new target nor a shared skill invocation
creates a fresh review allowance.

## Consume the integration result

Map the shared result into the checkpoint: pending checks/reviews or queued merge
is `waiting`; a failure, missing required evidence, or unresolved decision is
`blocked`; an uncertain submission remains `merging` until recovered. No such
state releases dependents. An external merge with unresolved required failure
also blocks advancement despite its observed forge state.

Record `merged` only from the shared skill's fresh intended-base forge merge
observation, landed commit/range, freshly fetched target containment, and consistency
with the authorized/evidenced result. Store the receipt and remove obsolete watches.
Before the next launch fetch the target again and verify it still contains the
predecessor result; pin the next worktree to that observation. Apply the same gate
to the final item before marking the queue complete.
