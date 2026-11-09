# Issue format and classification

Read this reference when resolving execution ownership, preparing a description,
or changing workflow labels.
These are this skill's authoring conventions. If the target repository requires
another canonical authoring workflow, follow that workflow and identify material
differences instead of mixing incompatible policies.

## Execution ownership

Ordinary feature, bug-fix, and research requests use the agent-work branch without
an execution-owner question. A human-readable specification plus `Agent instructions`
describes one agent task; it does not imply human-performed work.

Determine ownership from who can actually perform each required action or produce
its acceptance evidence. Browser/native UI checks, automated tests, and real-data
studies remain agent work when suitable tools, data, and access exist. Record missing
prerequisites as blockers and retain required validation; lack of access alone neither
makes work human-only nor makes it optional. Explicitly requested human testing
uses the Manual testing branch below.

When required scope or completion criteria combine agent delivery with human
operation, observation, or acceptance, resolve the mix before saving a new issue
or refinement:

1. Present the concrete agent and human scopes, proposed owners, prerequisites,
   and handoff. Explain which outstanding human results can block unattended PR
   creation and/or merging under the applicable gates. Automatic end-to-end
   completion cannot be promised while required human results remain pending.
2. Ask whether to separate the work (recommended) or deliberately keep one combined
   issue. Wait for the decision; reuse an explicit informed decision already given
   for the same scope and gates. Material changes to either need a new decision.
3. If separated, give each task its own understandable outcome, acceptance evidence,
   and relevant dependencies. Preserve required human gates across those dependencies
   unless the user explicitly revises them within applicable policy. Create only the
   issues the user authorized; keep additional proposals as drafts until authorized.

For a confirmed combined issue, retain the human requirements in the specification.
Name the agent and human owners, their handoff and prerequisites, and which results
gate implementation, publication, merge, or later product acceptance. Distinguish
later acceptance only when the agreed scope and applicable gates permit it; preserve
required acceptance, blocked verdicts, and consumed review budgets. Use agent-work
classification and agent guidance for its agent portion. Reserve `Manual Testing`
for the separate human-testing branch, since that label excludes an issue from the
agent queue; existing labeled issues still require the explicit conversion below.

## Manual testing

Use the exact `Manual Testing` label for human-performed validation of existing
behavior. Keep the scope, test checklist, completion criteria, and requirements
to record passed, failed, or not-run results with relevant evidence. State that
the work is outside the agent implementation queue and omit `Agent instructions`.
No agent classification metadata or commit/PR change type is required.

Writing or repairing automated tests remains agent-executed implementation work.
Use `Research` only for an actual investigation or decision outcome; it does not
mean human-only execution. Replace a temporary Research classification only when
the requested refinement authorizes that change, preserving unrelated labels.

## Agent-work classification

Track three independent facts in the agent guidance:

- `task_kind`: `implementation`, `research`, `experiment`, or `null` if unclassified.
- `primary_category`: one category below, or `null` if none clearly applies.
- `research_modifier`: whether research is part of the work.

| Primary category | Exact Linear label | Change type |
| --- | --- | --- |
| `feature` | `Feature` | `feat` |
| `bug` | `Bug` | `fix` |
| `chore` | `Chore` | `chore` |
| `docs` | `Docs` | `docs` |
| `refactor` | `Refactor` | `refactor` |

`research_modifier = true` independently adds `Research`. A research task requires
that modifier to be true. Pure research can have no primary category and no change
type. Research combined with a primary category retains that category's change
type. Classify the intended outcome, not merely the subject being investigated.
Ask about material ambiguity or use `null`; avoid a nearest-looking category.

## Conservative label handling

For agent-executed work, the six workflow-label names are `Feature`, `Bug`, `Chore`,
`Docs`, `Refactor`, and `Research`. Before creation or refinement under that branch,
all six must resolve uniquely in the complete active catalog applicable to the selected team,
including names not intended for the current issue.
Missing or ambiguous names stop the write; preserve the existing label catalog.

For manual testing, resolve `Manual Testing` and any other labels implicated by
the requested change. Its absence does not block unrelated agent-work issues.
The manual-testing workflow-label set also includes `Manual Testing`; use its
current team-applicable ID rather than creating or guessing a substitute.

When the user explicitly converts a manual-testing issue into agent work, include
`Manual Testing` in that refinement's workflow-label set and remove its existing
label ID. Apply the agent-work classification and guidance, preserve unrelated
labels, and verify that `Manual Testing` is absent. Otherwise preserve the label
and human-testing scope.

At most one primary label applies. `Research` can apply alone or beside one primary
label. Record intended labels separately from the existing issue's labels.

For refinement:

- Preserve every unrelated label ID, including opaque archived or unlisted IDs.
- Compute additions/removals only within the applicable workflow-label set.
- Conflicting existing workflow labels stop preparation unless the explicit
  conversion above or target repository configuration permits their replacement.
- Even when replacement is permitted, remove only conflicting workflow labels.
- Apply scoped label operations. A fresh read does not make replacing all labels
  safe against concurrent edits.
- After writing, require the workflow-label subset to equal the intended subset
  and ensure unrelated pre-write labels remain present. Extra unrelated labels
  added by another actor can remain.

If a repository-owned renderer supplies these rules, validate with that renderer
and its authoritative configuration. This instruction-only skill has no bundled
renderer or project registry. Report the checks actually performed.

## Execution boundaries

Write `Agent instructions` for the future executing agent. Keep the current
authoring run's permissions separate: directions to preserve tracker state while
creating or refining an issue apply to authoring. Carry them into the future task
only when the user explicitly makes them execution constraints.

The default execution stop condition is to finish the scoped deliverable and relevant
validation, report outstanding checks, and leave changes uncommitted for user review.
A commit requires user authorization; a push requires separate authorization.
Leave lifecycle transitions to the selected execution workflow, including its
conditional start transition and completion owner. Add lifecycle restrictions only
when the user or target repository explicitly requires them for execution. Scope
related-issue preservation to those related issues.

## Collapsed agent guidance

Linear's API Markdown uses `+++ Agent instructions` to open the block and `+++`
to close it. Submit the delimiters as actual description Markdown, outside a code
fence. `>>>` followed by a space is an interactive editor shortcut, not a second
API block format. See
[Linear's collapsible-section documentation](https://linear.app/developers/graphql#adding-collapsible-sections-in-markdown).

For agent-executed work, use one block titled exactly `Agent instructions`. Its
contents address the agent executing the issue. Keep acceptance conditions in the human `Done when` section.
Include only useful context, constraints, validation, classification, and the stop
condition. Avoid turning a repository-specific technology stack or workflow role
into a rule for every project.

Example description; replace the illustrative content with the actual outcome:

```markdown
## Context / why

A failed sign-in currently gives no recovery guidance.

## Scope / outcome

Explain the supported retry action when sign-in fails.

## Done when

- A failed sign-in shows the appropriate recovery action.
- Existing successful sign-in behavior remains covered.
- The main implementer exercises failed and successful sign-in in a browser; the
  reviewer independently verifies both flows.
- Relevant failure cases have meaningful regression coverage.
- Required focused checks are reported, including anything left unverified.

## Boundaries

- Keep the authentication protocol unchanged.

+++ Agent instructions

For the agent executing this issue:

- Inspect the repository instructions and the sign-in failure handling.
- Follow repository implementation roles and validation requirements.
- Use the repository's browser setup/instructions and report unavailable access or
  browser behavior left unverified.
- Run relevant checks and distinguish them from outstanding merge-time regression.
- Classification: task_kind=implementation; primary_category=bug;
  research_modifier=false; intended labels=Bug; change_type=fix.
- Finish implementation and validation, report outstanding checks, and leave
  changes uncommitted for user review. Commit only with user authorization;
  obtain separate authorization before pushing.

+++
```
