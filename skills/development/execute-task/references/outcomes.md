# Review and finish

## Findings

Match findings by underlying problem with stable IDs. Retain classification,
location, failure, impact, applicable rule, evidence and disposition in history.
Accept required corrections, mark fixed only on verification, decline optional
or unsupported suggestions with reasons and retain unresolved material disputes.
Reconcile all previous defects and required checks independently of a new verdict.
Finish available verification and report missing evidence, environment and owner.
Do not start a review solely to wait for access.

If a material dispute repeats without progress after examining
both positions, stop for a decision. Report both positions and the evidence.
Optional suggestions alone allow approval.

## Draft after a blocked review

A blocked receipt goes straight to a hold. After the reviewer settles and
**before submitting that receipt**, use the first matching row. Apply the
same checks to an explicit draft request during an existing blocked hold,
leaving the receipt and hold untouched in that case.

| First match | Delivery |
| --- | --- |
| Paused or stopped | Hold |
| Publication condition unmet or unknown | Hold |
| Defect, dispute, failed check or other gap | Hold |
| Verified current independent review + Only deferred acceptance + Draft authorized | `file-pr` draft |
| Default | Hold |

Deferred acceptance means **only** Windows checks unavailable here, explicitly
requested personal inspection or both. Verify the review covered the exact
specification and content and finished all other required work. A ready-only
request or a requirement for approval or all checks before publication
precludes this route.

For an eligible draft, pass the same evidence as at [finish](#finish) to
`file-pr`, including the blocked verdict, review time, scope, saved role
choices, used/limit and each open item's owner, scenario and expected evidence.
Publish only that unchanged content within commit, push and draft authority.
Record intent and recover prior effects before retry. Include the PR or gap
in the decision. Recheck the snapshot after publication steps. Submit
`blocked` for equivalent content. If hooks change it, stop delivery and
return `stale`. Preserve the original verdict, open IDs, controls and charged
attempts even at the cap. Never mark approved, signal release, edit or start
another review to file a draft. On recovery reconcile the PR and published
commit before further action.

## Finish

Recheck approval against current inputs and content. Report behavior,
new and reused results, failures, pending and unrun checks, observed role settings,
fresh review identities, attempts/limit, verdict and unresolved items. Preserve
the uncommitted boundary or follow authorized `file-pr` with scope, conditions,
base, snapshot, check and dated review evidence, saved role choices,
attempts used/limit and open checks.
Submit `decision`, `control` and `result`
(`reported`, `stale` or `blocked`). If the user changed the total during this
step, record it in task history and include `limit` from version 2 onward.
Use `t3_submit_output` for finish in every version.
A completed approval stays closed on generic resume.
