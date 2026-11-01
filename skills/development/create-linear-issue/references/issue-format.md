# Issue format and classification

Read this reference when preparing a description or changing workflow labels.
These are this skill's authoring conventions. If the target repository requires
another canonical authoring workflow, follow that workflow and identify material
differences instead of mixing incompatible policies.

## Classification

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

The six workflow-label names are `Feature`, `Bug`, `Chore`, `Docs`, `Refactor`, and
`Research`. Before any creation or refinement under this convention, all six must
resolve uniquely in the complete active catalog applicable to the selected team,
including names not intended for the current issue.
Missing or ambiguous names stop the write; preserve the existing label catalog.

At most one primary label applies. `Research` can apply alone or beside one primary
label. Record intended labels separately from the existing issue's labels.

For refinement:

- Preserve every unrelated label ID, including opaque archived or unlisted IDs.
- Compute additions/removals only within the six-label workflow set.
- Conflicting existing workflow labels stop preparation unless the target
  repository's configuration explicitly permits workflow-label replacement.
- Even when replacement is permitted, remove only conflicting workflow labels.
- Apply scoped label operations. A fresh read does not make replacing all labels
  safe against concurrent edits.
- After writing, require the workflow-label subset to equal the intended subset
  and ensure unrelated pre-write labels remain present. Extra unrelated labels
  added by another actor can remain.

If a repository-owned renderer supplies these rules, validate with that renderer
and its authoritative configuration. This instruction-only skill has no bundled
renderer or project registry. Report the checks actually performed.

## Collapsed agent guidance

Linear's API Markdown uses `+++ Agent instructions` to open the block and `+++`
to close it. Submit the delimiters as actual description Markdown, outside a code
fence. `>>>` followed by a space is an interactive editor shortcut, not a second
API block format. See
[Linear's collapsible-section documentation](https://linear.app/developers/graphql#adding-collapsible-sections-in-markdown).

Use one block titled exactly `Agent instructions`. Its contents address the agent
executing the issue. Keep acceptance conditions in the human `Done when` section.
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
