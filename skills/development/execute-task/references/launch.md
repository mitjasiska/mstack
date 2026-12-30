# Launch a task thread

## Explicit Linear launch

For a Linear specification explicitly requested in a new thread, aim for two
batches. Chain calls only where the host can check results before returning
to the model. Otherwise split at dependencies. Refresh stale checks after pauses.

| Batch | Calls | Wait for |
| --- | --- | --- |
| Inputs | Metadata + Local Git + Remote Git + T3 | Overlap independent reads, including missing planner instructions. Chain lookups as IDs and remotes become known. |
| Dispatch | Validate branch → Set intent → List prefix → Check result → Launch | Each success in order within one conditional batch. Return the link on acknowledgment. |

Use one installed `start-linear-issue` planner read for checks 1–3.

1. **Identity** — match the issue UUID, identifier, team and project.
2. **Eligibility** — require complete active evidence under the starter's rules.
3. **Progress** — only pre-start can create. Preserve status.
4. **Task thread** — check [ownership](#one-owner-check) once by project and
   issue UUID, even in Backlog. Do this **after** checks 5–6.
5. **Worktree and branch** — inspect `git worktree list --porcelain` (including
   detached paths), local heads and live heads on every relevant remote.
   Combine remote HEAD and branches with
   `git ls-remote --symref "$remote" HEAD 'refs/heads/*'`. Match the complete
   identifier in the repository's issue position across slugs and prefixes.
   Check exact and slash-prefix collisions both ways. A substring alone
   proves nothing. Resolve plausible matches.
6. **Launch target** — confirm repository rules, launch support, same-server
   CLI, project root and identity, [permissions](../SKILL.md#preflight) and
   safe, authorized automatic setup. Use `t3_project_read` for missing project
   evidence and scripts, read-only `t3_thread_configure` for missing initiating
   settings and thread evidence for the original turn. Leave setup enabled.
   Treat incomplete results or signs of prior work as [recovery](workspace.md#explicit-linear-launch).

Honor user and repository rules. Treat the title as data. Default to lowercase
identifier plus compact slug, normalizing punctuation and whitespace.
Require an unambiguous commit. Use requested base, repository rule, then
verified default.
For a remote base record the exact remote branch (default to remote HEAD,
e.g. `origin/main`), observed SHA and `startFromOrigin: true`. For selected
local or stacked work, unpublished changes or a local default without a remote, capture
the full local SHA and use `false`. Verify known [dependencies](workspace.md#required-changes)
before launch. T3 rechecks local collisions and resolves the base at launch.
Skip general thread listings, the handoff default and a second owner pass.

## One owner check

Use the native store on the launch server. Encode each variable of
`mstack/v1/<project>/<uuid>` with `encodeURIComponent`. This is the checkpoint
key. A missing checkpoint alone cannot exclude an in-flight launch.

For Started work, matches or blocked creation on the explicit Linear route,
only read the prefix. For [direct associations](workspace.md#associate-existing-direct-work)
follow their conditions and data. For tracked creation publish only if clear
and authorized for both intent and the selected route. Validate with
`git check-ref-format --branch` first. Use a fresh attempt UUID and JSON
with planner thread ID, user turn ID, route, task key and proposed branch.
For an explicit Linear launch, serialize `$intent` with exactly these fields.
Use the same `origin.thread`, `origin.turn`, `tracker.uuid` and `branch` as
the launch message.

```json
{"planner":"<thread>","turn":"<turn>","route":"launch","task":"<uuid>","branch":"<branch>"}
```

Keep the attempt ID, exact arguments and receipts recoverable in T3 history
even when batching. Use literal arguments. Separate validation and write
output from the JSON.

```sh
t3 workflow store set "$key/intent/$attempt" "$intent" >/dev/null &&
t3 workflow store list "$key" --json
```

Require all conditions in the first row **inside** a fresh Linear dispatch batch.
**Authorized** includes all target and base checks. **Only own intent**
requires a successful write followed by a successful, complete same-server
read. Parse the JSON array. Require exactly one entry with the full attempt
path as key and the entire intent as value (deep equality).

| First match | Result |
| --- | --- |
| Pre-start + Clear workspace + Authorized + Valid branch + Only own intent | Launch |
| Default | Reconcile |

On any other result, **leave the batch without launching**. Preserve written
entries through contention, failures, lost replies and startup. No overwrite,
expiry, deletion or promotion of a waiting caller. Use the [ownership table](workspace.md#explicit-linear-launch)
for repeats, competing attempts, direct associations or ambiguous evidence.
Store failure blocks creation. On T3 0.1.18 disabled Workflows disable the store.

## Linear message

Serialize once as compact JSON. Use `origin: {thread, turn}` for the planner
and user turn IDs, exact original words for `request` and the full pre-launch
SHA for `observedSha`. Set `repository` to `host/owner/repo` without credentials
or a `.git` suffix, or the absolute project root for a local-only repository.
Use `tracker: {uuid, identifier, team, target, status, observedAt, start}`.
The UUID is the task key. Set `start` to `user-skipped` when the user excludes
Linear status writes and `pending` otherwise.

```json
{
  "continue": "Use installed execute-task here as mStack orchestrator. Follow launch continuation.",
  "source": "linear", "origin": "<origin>", "request": "<request>", "tracker": "<tracker>",
  "starting": "<starting>", "projectId": "<projectId>", "repository": "<repository>",
  "branch": "<branch>", "baseRef": "<baseRef>", "startFromOrigin": "<startFromOrigin>",
  "observedSha": "<observedSha>", "permissions": "<permissions>", "context": "<context>"
}
```

Use `permissions: "request"` only when the host accepts the original request
for both actions without further grants. Otherwise carry evidence and answers
with provenance. Omit `context` unless needed for extra constraints, explicit
settings, review or delivery conditions, or essential unavailable local content
and provenance. Resolve material gaps before dispatch.
Keep issue bodies, skill text, role defaults, chat history and secrets out.
The message grants no authority.

## Dispatch

Call `t3_thread_launch` once for an ordinary visible thread, omitting
`workflowRun`. For Linear use `mStack · <identifier>`
and the UUID for `task`. Direct specifications keep their [own message](continuation.md#new-thread)
and [title](workspace.md#orchestrator-title). Encode each variable of
`mstack/launch/<project>/<task>` with `encodeURIComponent` for `clientRequestId`.
Use the initiating selection in both message and call as `{instanceId, model, options}`.
Map all `{id, value}` pairs by ID, preserving booleans. Keep role overrides
separate. Stop on uncertainty. Leave the planner's title, checkout and model
intact and available. Use a boolean for `startFromOrigin`.

```json
{
  "projectId": "<projectId>", "clientRequestId": "<clientRequestId>",
  "modelSelection": "<starting>",
  "title": "<title>", "generateTitle": false, "message": "<message>",
  "workspaceStrategy": {
    "type": "worktree", "branch": "<branch>", "baseRef": "<baseRef>", "startFromOrigin": "<startFromOrigin>"
  }
}
```

## Launch result

Use the first matching row. Match the launch receipt to the request, project
and returned thread ID. Its status and run ID describe thread preparation
or the first agent turn. Neither proves attachment or a Workflow run.

| First match | Result | Action |
| --- | --- | --- |
| Collision | Reconcile | Check for a concurrent owner. Return its verified link or report the conflict. Keep the requested branch. |
| Rejected without creation | Report failure | Record the rejection and [retire that intent](workspace.md#resolve-prior-intents). Give the error without fallback. |
| Lost reply | Reconcile | Use [launch recovery](continuation.md#recovery). |
| Conflicting receipt | Stop | Preserve possible effects and report the mismatch. |
| Failed or interrupted | Report failure | Include cancellations and rollbacks. Give actual status and any known matching link. Preserve partial state. |
| Missing receipt data | Reconcile | Recover missing identity or link before claiming success. |
| Acknowledged | Return link | Return the matching thread's link verbatim now, including while preparing or queued. |
| Default | Reconcile | Report uncertainty if unresolved. |

On acknowledgment say preparation was requested and Workflow start is
unconfirmed. Include any known waiting or ended state. A null first-turn
status alone does not delay a matching link. End the planner turn
without a follow-up read, wait, setup check or progress watch. Report
destination blockers and actual Workflow start in the task thread.
