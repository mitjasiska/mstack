# Author a skill

Start with one outcome. Collect typical requests and a similar one the skill
should skip. For an edit, read the current skill and preserve its other cases.
`skill-creator` and `writing-for-agents` are optional reading.

## When to add a skill

If a fact is missing, improve the documentation. If a skill already covers
the outcome, refine it as needed. Overlapping skills make selection harder
and leave two sets of instructions to maintain.

For a new procedure, weigh how often the work recurs, how complex the steps
are, what a mistake could cost and how much specialized knowledge each run
needs. Even an infrequent task can justify the upkeep if a missed step is
costly.

An occasional [check of repository guidance](../README.md#check-the-linear-mapping)
or a question like “What should I work on next?” can stay conversational.
Both depend on current context and take little explanation. Reconsider if
the same gaps recur or follow-ups get lost or duplicated.

[Refining a Linear issue](../skills/development/create-linear-issue/SKILL.md)
requires checking the target, preserving unrelated labels and verifying the
saved changes. A reusable procedure helps prevent accidental changes to
someone else's work.

## Help the user and agent choose

Name the action in the user's words. In the description, cover each distinct
request once and clarify likely confusion. Keep steps and tools in the body.

| Weak description | More selective description | Why it helps |
| --- | --- | --- |
| Manage, handle and process Linear issues. | Create a Linear issue or update an existing issue's specification. Skip investigation and implementation. | The synonyms could attract any mention of an issue. Create and update describe distinct changes. |
| Read Git history, group commits and format Markdown. | Draft release notes from a commit range. Leave tagging and publication to separate requests. | Naming the deliverable distinguishes this from a code review or a release operation. |

Make the name useful on its own. Automatic selection varies by host.
[Codex CLI](https://learn.chatgpt.com/docs/build-skills) supports `$skill-name`
for explicit selection. Since 0.176.0 it omits descriptions from the initial
list by default. Use current official OpenAI guidance for Codex-specific mechanics.

## Write the instructions

Create `skills/<category>/<skill-name>/SKILL.md`. Development skills live in
`skills/development/`. Match the folder and `name` using lowercase letters,
digits and single hyphens. Here is a first version of `draft-release-notes/SKILL.md`.

```markdown
---
name: draft-release-notes
description: Draft release notes from a commit range. Leave tagging and publication to separate requests.
---

Read the supplied commit range. If an endpoint is missing, ask for it.
Group user-visible changes by feature and fix. Link each item to its commit.
Return the draft in chat. If there are no user-visible changes, say so.
```

Use mStack's flat YAML format. Put `name` and `description` on separate lines
between two `---` lines. Give each a meaningful string. Start plain text with
a letter. Quote text that starts with a digit or includes a colon followed by
a space or a space before `#`. Use single quotes (double an internal apostrophe)
or double quotes with JSON escapes except surrogate escapes (`\uD800` through
`\uDFFF`). Write characters such as `🚀` directly in UTF-8. The check rejects
nested mappings, lists and multiline values.

Write short steps with a visible result. Keep shared decisions, permissions,
stopping conditions and required tools in the body. Leave project mappings,
technology choices, roles and validation policy to each target repository.
Prefer instructions alone. Add scripts or packaging for a concrete need,
such as automating a fragile conversion.

For a revision, suppose public notes need an extra check. Add this line before
returning the draft.

```markdown
For a public release, apply the [public notes checklist](references/public-notes.md).
```

Put the checklist in `draft-release-notes/references/public-notes.md`. For
example, require a public link for each item and flag missing links. Only
public drafts need this detail. Bundle local references and scripts inside
the skill so they travel with a copy.

## Check structure and behavior separately

1. Run `node tests/validate-skills.mjs` from the repository root with Node.js
   22 or later. To try the example outside the checkout, append the path to its
   directory. Check the first version and repeat after the revision.
2. Copy just the skill folder to a temporary directory outside installation
   paths. Follow its local links from the copy and run any changed scripts
   with safe inputs. Check that “Draft public release notes for v1..v2” reaches the
   checklist after the revision, ordinary drafts skip it, and “Tag v2” stays
   outside the skill.
3. Walk through similar requests and record the expected choice and reason.
   Adjust the name or description for selection mistakes and the steps for
   execution mistakes. Repeat the affected cases.

These are illustrative [development workflow](development/linear-task-workflow.md#verification-cases)
decisions. An issue ID alone grants no permission to act.

| Request | Expected choice | Reason |
| --- | --- | --- |
| Let’s examine DEV-167 | Discussion | The user wants to understand the issue. No edit or implementation was requested. |
| Update DEV-167 accordingly | `create-linear-issue` | The requested change is to the issue text. Clarify the revision if the discussion left it unclear. |
| Can we implement DEV-167? | Discussion | The user asks about feasibility. Answer with constraints and options. |
| Implement DEV-167 | `start-linear-issue` → `execute-task` | The command names one issue to implement. The starter handles Linear intake and hands off for permission checks and execution. |

Record structural results, static walkthroughs and any authorized live tests
separately. Only live tests can show what a host actually selected or ran.
