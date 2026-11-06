# Personal skills collection

This repository contains the user's skills for multiple projects and tools. Keep
tool dependencies inside the skills that need them.

## Linear task target

For issues authored for this repository, use this default when the user does not
specify a different target:

- Team: Development (key: `DEV`)
- Project: [Skills](https://linear.app/mitjasiska/project/skills-8f0583e1bbde)

## Authoring

- For development workflow planning or development skill responsibilities, read
  [the development workflow](docs/development/WORKFLOW.md).
- Read `skill-creator` and `writing-for-agents` when creating or changing skills.
  Use current official OpenAI documentation for Codex-specific mechanics.
- Each installable skill has its own directory and `SKILL.md` with `name` and
  `description` frontmatter. Keep instructions concise and references inside that
  skill directory so a copied installation remains complete.
- Keep development skills under `skills/development/<skill-name>/`.
- Prefer instruction-only skills. Add scripts or packaging only for a concrete
  need. Keep project mappings, technology choices, implementation roles, and
  validation policy owned by each target repository.
- Keep development workflow changes consistent with
  `docs/development/linear-task-workflow.md` and the development skills.

## Verification

Run the `skill-creator` bundled `scripts/quick_validate.py` for each changed skill.
Also check local links. For development workflow changes, walk through relevant
cases in `docs/development/linear-task-workflow.md`. Distinguish static review from
live execution. Live Linear/T3 tests need a user-designated issue and an appropriate
target repository; documentation identifiers do not authorize implementation.

## Review and installation

Leave authored changes uncommitted for user review unless the user explicitly
authorizes a commit. Obtain separate authorization before pushing or publication.
Creating source files does not authorize installing them or replacing an installed
skill. Check installation collisions and preserve existing skills. Keep this
source checkout separate from task worktrees.
