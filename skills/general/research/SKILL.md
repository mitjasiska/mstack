---
name: research
description: Start, steer, finish or resume conversational research with one Markdown note per topic. Use for “Let's research this” and follow-ups on active research. Skip ordinary chat, brainstorming and quick lookups.
---

# Research

Take the question from the conversation. “Let's research this” is enough when
the topic is clear. If intent or topic is ambiguous, ask before investigating
or writing. Handle ordinary conversation, brainstorming and “Can you look this
up quickly?” in chat without creating the directory or changing any files.

## Find the topic

Use `~/.mstack/research/` in the agent user's home on this machine, with or
without a repository. On the first clear start, create it automatically.
Never ask for a location or use project, environment or configuration overrides.
Keep notes local, outside projects and synced knowledge bases. Leave machine
settings alone. Do not sync, index or automatically clean up notes.

Search recursively by filename, title and content, including synonyms. Read
likely matches and compare objectives. Reuse the matching note wherever it
lives, even across projects. Clarify uncertain matches or a missing requested
note before writing. Only after a successful search, create a descriptive
`.md` file for a new topic. Follow existing organization and use subfolders
when useful. If storage is unsafe or inaccessible, report the problem without
writing elsewhere.

In a fresh thread, resume only on explicit request. Read the note, recap the last
decision and next step, and recheck evidence affected by time, versions or
changed constraints before relying on it.

Only the main agent writes. Save the objective and next step before dispatch
and share the path.

## Investigate while the conversation continues

For each investigation, brief a fresh background agent with the question,
relevant discussion, constraints, prior findings, depth and evidence checks
below. Have it return cited findings without writing files or delegating.
Stay available for questions and changes of direction. If background work is
unavailable, explain the limitation and ask before switching to foreground work.

- **Broad question** — Present a short, numbered overview of distinct approaches
  with real examples. Explain useful terms and what ideas from adjacent fields
  can and cannot transfer. Compare relevance and trade-offs for this objective,
  recommend directions and wait for the user to choose.
- **Focused question or chosen direction** — Go straight to detailed research.
  Resolve “Go deeper into the second approach” against the numbered overview.
  Keep the same note and explain what the evidence changes.

Use firsthand accounts and discussions as leads. Trace claims to primary
evidence and corroborate important findings where possible. Open each citation
link and verify it supports the adjacent claim. Separate observation, opinion
and inference. Explain conflicts, uncertainty and gaps. Check returned claims
and links before presenting or saving them.

## Keep one working note

Check the latest conversation before each update. A pause or unrelated topic
suspends updates until the user clearly returns. If a follow-up is uncertain,
leave the note alone and clarify. “That's enough for today” saves conclusions,
open questions and the next step, then ends updates until explicitly reopened.
Set aside late results during a pause or after completion. Recheck relevance
before using any results from an earlier direction or session.

Update the active note promptly when verified findings arrive or a decision
or direction changes. Save the user's choice before deeper work. Preserve user
edits. Write complete checkpoints, replacing the file atomically where possible
so an interruption leaves the last save readable. Report failed saves.

Summarize the discussion without a transcript. Keep the objective, constraints,
dated findings with source links, conclusions, rejected options and reasons,
open questions and next step current. Preserve option numbering while a choice
is pending. Transfer findings to documentation or a knowledge base only on
explicit request.
