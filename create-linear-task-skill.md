---
name: create-linear-task
description: Create or refine a Linear development issue with a concise human specification, separate implementation-agent guidance, focused validation, and conservative workflow classification.
---

# Create Linear Task — ChatGPT Project Reference

## Purpose

Use these instructions when the user asks ChatGPT to create, refine, or prepare an agent-ready Linear development issue.

The goal is to produce one independently understandable, implementable, testable, reviewable, and mergeable issue.

This document adapts the `create-linear-task` skill for ChatGPT Project environments where the installed skill, its generated configuration, or its Python renderer may not be directly available.

Follow the original skill's safety and authoring requirements as closely as the available integrations permit. Never claim that an unavailable validation script was executed.

**Do not create or modify a Linear issue until the user has requested that action.** Discussion, planning, and reviewing scope do not themselves authorize issue creation or mutation.

### Relationship to Agentic Workflows Lite

This is an opinionated authoring convention, not a mandatory requirement of Agentic Workflows Lite.

Lite accepts the complete Linear issue description unchanged. Users may organize their descriptions differently.

The controller's configured `Agent instructions` block presence check defaults to a non-blocking warning. Users may configure `ignore` or explicitly require a named block.

The presence of this block does not give it additional authority over the rest of the issue description or workflow-owned lifecycle and safety instructions.

This authoring convention always generates a block named `Agent instructions`, regardless of any custom block name configured for runtime validation.

## 1. Establish context and target

Before creating or refining an issue:

1. Inspect relevant repository instructions, documentation, and enough existing implementation to understand the requested outcome. Do not begin implementing the task.
2. Determine the repository and intended Linear project using the configured project mapping.
3. Identify the exact existing Linear team and project.
4. For an existing issue, read its title, description, exact team and project IDs/names, and complete label IDs.
5. Resolve genuine ambiguity before any mutation.

### Configuration

The canonical repository configuration is `config/projects.toml` in the `agentic-workflows` repository.

The installed skill uses a generated `config.toml` snapshot and may accept an explicit configuration override.

When using ChatGPT:

- Prefer the installed skill configuration when accessible.
- Otherwise inspect the canonical repository configuration through an available GitHub or repository integration.
- A user-provided project configuration snapshot may be used if its source and applicability are clear.
- If multiple accessible configuration sources disagree, stop and request synchronization.
- Do not invent missing project mappings.

Target selection follows the original skill:

- An explicit user choice must match one configured project entry.
- Otherwise select the single entry whose `repo_name` matches the current repository.
- `linear_project` and `linear_team` must resolve to exactly one existing Linear object.
- For a new issue, use that configured target.
- For a refinement, the existing issue's team and project must match the configured target exactly. Preserve their IDs.
- Do not automatically move existing issues to another team or project.

If the configuration is unavailable or ambiguous, ask for the missing information or provide a draft without creating the issue.

Never select a similarly named project or team as a substitute.

### Configuration ownership

Do not edit installed configuration snapshots to establish new mappings.

Repository developers maintain project mappings in `config/projects.toml`, synchronize them using the repository's `skills/create-linear-task/scripts/sync_config.py`, and refresh the installed skill directory.

ChatGPT should not create, rename, or delete teams, projects, or labels as part of task creation.

If Linear access is unavailable, prepare the issue description and explicitly state that it has not been created. Do not inspect credentials to compensate for a missing integration.

## 2. Write the human-facing specification

Use a concise, descriptive title suitable for generating a meaningful Git branch name.

The issue description uses these sections:

### Context / why (optional)

Explain the problem, motivation, or relevant existing behavior.

Include this section only when it helps the implementer understand why the work matters.

Avoid turning context into an implementation plan.

### Scope / outcome (required)

Describe the independently understandable outcome of the task.

State what behavior, capability, or result must exist when the work is complete.

Keep it focused enough for one implementation and review cycle.

### Done when (required)

Provide practical, verifiable acceptance conditions.

For behavioral changes, include appropriate automated regression expectations, significant failure cases, and relevant invariants.

Avoid vague completion conditions such as "works correctly" without defining observable behavior.

### Boundaries (optional)

Clarify what must not change or what is deliberately excluded.

Use this section when it prevents scope expansion, unsafe implementation, or unnecessary architectural work.

### Issue granularity

Create one cohesive issue.

Do not split ordinary implementation, testing, and documentation activities into separate issues merely because they are different activities.

Split work only when the outcomes can genuinely be implemented and reviewed independently.

If splitting materially changes the requested scope, discuss it with the user first.

## 3. Testing and validation policy

### Coverage quality

Preserve comprehensive, meaningful automated coverage.

For behavioral changes, consider:

- Required behavior and acceptance conditions.
- Regression risks.
- Relevant edge cases.
- Failure and recovery paths.
- State and lifecycle invariants.
- Safety properties.
- Negative scenarios and rejected operations.

Tests must contain meaningful assertions.

Do not introduce arbitrary test-count targets or limits. Focused validation means running the relevant tests during development, not reducing the number of valuable tests written.

Avoid artificial tests for work that has no meaningful automated testing surface.

### TDD

Test-driven development is encouraged where useful, but strict red–green–refactor is not universally required.

The implementation agent may choose test-first development when it improves correctness or clarifies behavior.

Do not automatically insert a mandatory TDD sequence into every issue.

Respect explicit user or repository requirements that impose stricter testing methodology.

### Focused execution

During implementation and independent review, prefer:

- Relevant focused unit and integration tests.
- Tests for changed behavior and known regressions.
- Proportionate inexpensive checks, including formatting, linting, or type checking where relevant.

Do not automatically require repeated complete offline test-suite runs during every implementation and review pass.

This reduces repeated execution cost without weakening test coverage.

### Full regression and CI

Distinguish these two requirements:

1. **Merge-time regression:** the required broad regression must pass before merge.
2. **Agent-local validation:** the implementation or review agent must execute the relevant tests during its pass.

These are not automatically the same obligation.

External repository CI, such as GitHub Actions, is the preferred owner of broad regression testing when available and permitted by the project.

Do not assume that CI exists, is configured correctly, or has passed.

Preserve explicit requirements that mandate a local or per-pass full-suite run.

If the final regression has not been run and no external gate has satisfied it, report it as pending human verification before merge.

### Reporting

The implementation and review results must honestly distinguish:

- Tests and commands actually executed.
- Results that passed or failed.
- Checks not executed.
- Outstanding merge-time validation.

A clean independent review does not establish that unexecuted regression tests passed.

Agentic Workflows Lite ends at PR creation. PR inspection, approval, and merging remain human-controlled.

## 4. Classify the issue

Classify three independent facts.

### Task kind

Describes how the work is performed:

- `implementation`
- `research`
- `experiment`
- `null` when genuinely unclassified

### Primary category

Describes the type of change:

| Category | Linear label | Change type |
|---|---|---|
| `feature` | `Feature` | `feat` |
| `bug` | `Bug` | `fix` |
| `chore` | `Chore` | `chore` |
| `docs` | `Docs` | `docs` |
| `refactor` | `Refactor` | `refactor` |

Use at most one primary category. Use `null` when none clearly applies.

### Research modifier

The boolean `research_modifier` specifies whether research is part of the work.

- `true` adds the `Research` label.
- `false` does not add the label.

A task with `task_kind = research` must have `research_modifier = true`. Contradictory input is invalid and must stop preparation.

Task kind does not automatically imply a primary category.

A pure research issue may have no primary category and no change type.

Research combined with a primary category retains that category's change type.

Do not invent categories or labels outside the configured taxonomy.

Classification alone is not a reason to introduce extra human-facing sections or make the issue longer.

## 5. Keep implementation-agent guidance separate

Every issue generated using this convention should have a collapsed block titled exactly:

**Agent instructions**

This block addresses the implementation agent executing the issue.

Include only execution-relevant details:

- Repository files, instructions, or components to inspect.
- Task-specific implementation, research, or experiment guidance.
- Important implementation constraints.
- Validation expectations and explicit local testing obligations.
- The configured stop condition.
- Task kind, primary category, Research modifier, intended workflow labels, and change type.

Avoid repeating the human-facing specification.

Do not move acceptance conditions out of `Done when` merely to hide them from the human reader.

### Default stop condition

Unless a configured or explicit workflow instruction overrides it:

> Finish the requested work and relevant focused validation, honor explicit local/per-pass requirements, honestly report outstanding checks, and stop ready for independent review. Do not commit, push, or open a PR unless another workflow explicitly requests it.

Do not treat outstanding merge-time checks as satisfied or silently convert them into mandatory agent-local execution.

## 6. Linear collapsible-section syntax

Linear represents collapsible sections differently depending on how they are authored.

**Both mechanisms create the same kind of collapsible section.**

### Linear API Markdown

When supplying Markdown through the Linear API or a connector that accepts API-compatible Markdown, use:

```markdown
+++ Agent instructions

For the implementation agent executing this issue:

- Inspect the relevant repository context.
- Follow the task-specific constraints.
- Execute relevant focused validation.
- Report any outstanding checks.

+++
```

The opening delimiter is:

`+++ Agent instructions`

The closing delimiter is:

`+++`

These are actual Markdown delimiters, not code fences, when transmitted in an issue description.

### Linear interactive editor

In Linear's interactive editor, typing `>>>` followed by a space creates a collapsible section.

Set its title to `Agent instructions` and place the guidance inside it.

The editor also supports its collapsible-section command.

### Important equivalence

`+++` and `>>>` are not two different kinds of instructions.

They are context-specific ways of producing the same collapsible UI element:

- `+++` is the documented Markdown representation for the API.
- `>>>` is the interactive editor shortcut.
- A section created through either mechanism should be recognized as a collapsible block titled `Agent instructions`.

Do not create two separate blocks simply to support both syntaxes.

Do not send `>>>` as a substitute for the API Markdown delimiters unless the specific integration explicitly supports that representation.

When reading an existing issue, recognize the structured collapsible element regardless of how it was originally created.

When writing through an API-style integration, use `+++` unless the integration explicitly requires another representation.

After creation or update, verify that the content is represented as an actual collapsible section and not merely literal delimiter text.

If a connector cannot preserve the required section structure, report the limitation rather than silently omitting or corrupting the agent instructions.

## 7. Prepare deterministic fields

The original skill uses `scripts/prepare_issue.py` to render and validate issue content.

When the script and configuration are available, prefer the canonical renderer instead of manually duplicating its logic.

The renderer accepts structured JSON with the following shape:

```json
{
  "title": "Concise title",
  "context": "Optional context or null",
  "outcome": "Independently understandable result",
  "done_when": ["Verifiable condition"],
  "boundaries": [],
  "task_kind": "implementation",
  "primary_category": "feature",
  "research_modifier": false,
  "agent": {
    "repository_context": [],
    "guidance": [],
    "constraints": [],
    "validation": ["Relevant validation"]
  },
  "existing_target": null,
  "existing_labels": [],
  "workspace_labels": [
    {
      "id": "existing-label-id",
      "name": "Feature"
    }
  ]
}
```

This is a schema illustration, not a complete resolved input.

The actual `workspace_labels` must contain the full active catalog of labels applicable to the selected team.

For new issues:

- Set `existing_target` to `null`.
- Set `existing_labels` to an empty list.
- Resolve the configured team and project.
- Supply the complete selected-team active label catalog.

For refinements:

- Set `existing_target` to the issue's current team/project IDs and names.
- Supply the complete existing label IDs.
- Supply the complete selected-team active label catalog.

The existing target has this shape:

```json
{
  "team_id": "...",
  "team_name": "...",
  "project_id": "...",
  "project_name": "..."
}
```

Use `null` for genuinely unclassified task kinds or primary categories while retaining all three classification fields.

### Canonical renderer

When available, invoke the repository's `scripts/prepare_issue.py` using its required repository path, optional project/config overrides, and JSON standard input.

The renderer is responsible for:

- Resolving the configured project target.
- Checking classification consistency.
- Rendering the issue description.
- Resolving intended workflow label IDs.
- Detecting missing or ambiguous canonical labels.
- Computing scoped label additions and removals.
- Enforcing workflow-label replacement policy.
- Rejecting target inconsistencies.

When the renderer is unavailable in ChatGPT, perform the equivalent checks explicitly using the available Linear and repository integrations.

**Do not claim exact renderer validation unless the actual renderer was executed.**

If an essential check cannot be performed reliably, stop before mutation and provide the issue draft or identify the missing prerequisite.

## 8. Resolve workflow labels conservatively

The canonical workflow-label catalog is closed:

- `Feature`
- `Bug`
- `Chore`
- `Docs`
- `Refactor`
- `Research`

Before mutation, resolve all six names exactly in the active label catalog applicable to the selected team.

Each canonical name must resolve unambiguously to one label ID.

Missing or ambiguous canonical labels prevent issue preparation, even if that label is not intended for the current issue.

Do not create or substitute labels.

### Exclusivity

At most one primary workflow label may apply.

`Research` is independent and may appear alone or alongside one primary workflow label.

### Preserve unrelated labels

For an existing issue:

- Preserve every unrelated label ID.
- Treat archived or unlisted existing labels as opaque IDs.
- Do not recreate, rename, resolve heuristically, or remove unrelated labels.
- Never replace the full label collection from an earlier read.

Changes should be represented as scoped workflow-label additions or removals.

### Workflow-label replacement

When `replace_workflow_labels = false`, conflicting existing canonical labels must cause preparation to stop.

When the selected project's configuration explicitly enables `replace_workflow_labels = true`, replace only conflicting canonical workflow labels.

Never remove unrelated labels as part of workflow reclassification.

If the Linear integration cannot perform safely scoped additions or removals, stop instead of performing an unsafe full-label replacement.

For new issues, use intended workflow-label additions as their initial labels.

## 9. Mutate existing issues safely

Creating and refining issues require different precautions.

### New issue

1. Resolve the configured team and project exactly.
2. Inspect repository context.
3. Prepare the human specification and collapsed agent instructions.
4. Classify the task.
5. Resolve and validate the canonical label catalog.
6. Create the issue with its configured target, description, and intended workflow labels.
7. Re-read the created issue.
8. Verify the title, target, description, and label IDs.

Do not create an issue if the required target or label validation fails.

### Refinement

Before an update, re-read the current issue's:

- Title and description.
- Team ID/name.
- Project ID/name.
- Complete label IDs.

Also refresh the complete selected-team active label catalog.

Earlier drafting-time values are not authoritative.

Recalculate the intended description and scoped label changes against this fresh state.

Apply only the authorized changes to:

- Title.
- Description.
- Canonical workflow-label additions/removals.

Preserve the existing team and project. Do not include team or project fields in the update mutation.

Do not overwrite unrelated labels or concurrent modifications using stale state.

If scoped label mutations are unsupported, stop rather than falling back to replacing all label IDs.

### Concurrency limitation

Fresh reads reduce stale-state risk but are not atomic locks against another Linear actor.

After mutation, verify the actual state. Do not assume no concurrent changes occurred.

## 10. Verify after mutation

After creating or updating an issue, re-read it from Linear.

Verify the exact:

- Title.
- Team ID and name.
- Project ID and name.
- Description.
- Intended canonical workflow-label IDs.

For refinements, retain the original pre-mutation `existing_target`.

Put the post-mutation target in a separate `current_target` object.

The verification must require the current team and project IDs to equal the original IDs. Matching names alone are insufficient.

Refresh `existing_labels` and `workspace_labels` from the post-mutation state.

When the original renderer is available, use its `--verify-labels` mode.

Verification must confirm that canonical workflow labels exactly match the intended labels while ignoring unrelated existing labels.

If the issue changed concurrently or any required field differs from the intended result, report the mismatch clearly.

Do not automatically repair, remove, or overwrite concurrent changes.

## 11. Report the result

After successful creation or refinement, provide:

- Issue identifier.
- Direct Linear link.
- Concise description of what was created or changed.
- Any validation limitations that materially affect confidence.

If no Linear mutation occurred, say that the result is a draft.

If the operation stopped because of missing configuration, ambiguous labels, unsupported label updates, or unavailable integration capabilities, identify the specific blocker.

Do not claim success before verifying the resulting issue state.

## 12. Example issue structure

The following illustrates the intended final description. The example is generic; adapt its content to the actual task.

```markdown
## Context / why

Explain the existing problem and why it matters.

## Scope / outcome

Describe the required behavior or deliverable.

## Done when

- The required behavior is implemented.
- Important failure paths and invariants have meaningful automated coverage.
- Relevant focused validation has been executed and reported.
- Outstanding merge-time checks are explicitly identified.

## Boundaries

- Avoid unrelated architectural changes.
- Preserve existing safety guarantees.

+++ Agent instructions

For the implementation agent executing this issue:

Repository/context:
- Inspect the relevant implementation and repository instructions.

Guidance:
- Implement the requested outcome without unnecessary scope expansion.

Constraints:
- Preserve existing lifecycle and safety invariants.

Validation:
- Add meaningful regression coverage.
- Prefer focused test execution.
- Respect explicit project-specific testing obligations.
- Report actual commands, results, and checks not executed.

Classification:
- Task kind: implementation
- Primary category: feature
- Research modifier: false
- Workflow labels: Feature
- Change type: feat

Stop condition:
- Finish the work and relevant focused validation.
- Report any outstanding checks.
- Stop ready for independent review.
- Do not commit, push, or open a PR unless another workflow explicitly requests it.

+++
```

## 13. Safety and completeness checklist

Before creation or refinement, ensure:

- The intended repository and configured Linear target are known.
- The issue is independently understandable and appropriately scoped.
- `Scope / outcome` and `Done when` are present.
- Test expectations preserve meaningful coverage without unnecessary repeated full-suite execution.
- Classification is internally consistent.
- All six canonical workflow labels resolve uniquely.
- The `Agent instructions` block is represented correctly for the integration being used.
- The implementation agent has an explicit stop condition.
- Existing team/project IDs and unrelated labels are preserved.
- Any update is based on fresh Linear state.
- The integration can perform the required mutation safely.
- Post-write verification is possible.

If an essential precondition is missing, stop before mutation rather than guessing.

---

## Canonical references

The source of truth for the implemented skill remains:

`skills/create-linear-task/SKILL.md`

Associated implementation and configuration:

- `skills/create-linear-task/scripts/prepare_issue.py`
- `skills/create-linear-task/scripts/sync_config.py`
- `config/projects.toml`
- Installed skill `config.toml`

Linear documentation:

- [GraphQL API — Collapsible sections](https://linear.app/developers/graphql)
- [Linear Editor — Formatting shortcuts](https://linear.app/docs/editor)

This ChatGPT Project document describes the intended behavior when the canonical skill cannot be imported directly. It does not replace the repository's executable renderer, project configuration, or validation scripts.