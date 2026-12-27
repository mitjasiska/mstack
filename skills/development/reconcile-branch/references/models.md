# Role models

## Preparation

Use the brief, checkpoint or reconciliation ledger. First match wins.

| Situation | Action |
| --- | --- |
| Saved or caller-supplied resolution | Reuse |
| Prior lookup with missing or failed result | Stop |
| Prior successful lookup, resolution unfinished | Finish from saved inputs |
| New-thread planner | Forward starting selection |
| New task at first readiness, including PR work | Read once |
| New stack at intake | Read once |
| New standalone reconciliation | Read once |
| Worker, retry, review, nested operation or resume | Recover |

Recover the original choices, including legacy settings. Continue unfinished
preparation if the lookup has yet to happen. Stop on uncertain evidence.
Workers use assigned settings. Apply explicit user changes prospectively
from saved inputs without another lookup.

For **Read once**, the owner marks the attempt in history, reads only
`~/.mstack/config.json` under the agent user's home on Linux, macOS or
Windows (user profile), then records normalized inputs, absence or failure.
Skip existence probes and file creation. A missing file means no overrides.

The JSON object accepts `models`, an object keyed by `implementer`, `reviewer`
and `reconciler`. Each role object accepts nonblank `provider` and `model`
strings and an `options` object mapping option IDs to strings or booleans.
All fields are optional. On read errors, malformed JSON, unknown or duplicate
fields or invalid types, stop and report the path and problem without raw contents.

## Selection

Capture the initiating selection with the original request. In T3 reuse
`orchestrator_capabilities` fields `inheritedProviderInstanceId`, `inheritedModel`
and `inheritedOptions` or the verified launch selection. Convert `{id, value}`
lists to maps, preserving booleans. Verify the starting values against the
original session and read-only `t3_thread_configure` evidence as needed.
Leave the orchestrator and coordinator unchanged.

Apply layers in order per role. Later fields win. Omitted fields inherit.

| Layer | Applies to |
| --- | --- |
| Starting selection | Every role |
| Personal | Matching role in `models` |
| Stack | Queue-wide choices |
| Task | Explicit item or standalone request |
| Round | Only the named review attempt |

Use an exact `providerInstanceId` or resolve a name to one runnable instance
by `driverKind` or display name (e.g. Claude may use `claudeAgent`). Verify model
and option IDs and values in that catalog. A provider switch needs a target
model. Take the first match below, overlay options by key and use verified
provider defaults for unset values. Reject invalid explicit options.

| Change | Inherited options |
| --- | --- |
| Different provider instance | None |
| Explicit empty options object | None |
| Different model | Compatible only |
| Otherwise | All |

## Dispatch

Read `orchestrator_capabilities` once per T3 thread before first delegation, again only
after an error or user-named provider change. Check launch support,
`canRunChildTask` and `canRunCrossProviderChildTask` as applicable, including
round choices and nested review. A shortened catalog can omit models.
Report unsupported, ambiguous or unverifiable choices before dependent work.
Stop without substitution.

Save the starting selection, sources and resolved instance/model/options once
per role and item. Keep round choices separate. Index by consumed attempts
plus one, including prior phases. Reuse the same choice for a recovered
dispatch. Start each new attempt from the saved reviewer. Preserve budgets.

Pass the selection in the assignment and T3 delegate `target` as
`{providerInstanceId, model, options}`. For `modelSelection` use
`{instanceId, model, options}`.
Send the full option map, including `{}` to clear inheritance. Verify effective
settings against active run/session evidence and `t3_thread_configure` readback
before work. Stop on mismatch or missing proof. A queued change proves no activation.
