# Personal skills collection

This repository contains the user's skills for multiple projects and tools. Keep
tool dependencies inside the skills that need them.

## Linear task target

For issues authored for this repository, use this default when the user does not
specify a different target:

- Team: Development (key: `DEV`)
- Project: [Skills](https://linear.app/mitjasiska/project/skills-8f0583e1bbde)

## Authoring

- To create or revise a skill, follow the [authoring guide](docs/skill-authoring.md).
  `skill-creator` and `writing-for-agents` are optional. If absent, continue
  from the guide without fetching them or prompting for installation.
- For development workflow planning or development skill responsibilities, read
  [the development workflow](docs/development/WORKFLOW.md).
- Keep development workflow changes consistent with
  `docs/development/linear-task-workflow.md` and the development skills.
- Each target repository owns its project mappings, technology choices,
  implementation roles and validation policy.

## Verification

From the repository root, run `node tests/validate-skills.mjs` with Node.js
22 or later. No packages, Codex installation or helper skills are required.
Check local links and walk through representative requests. For development
workflow changes, include relevant [workflow cases](docs/development/linear-task-workflow.md#verification-cases).
Report automated checks, static walkthroughs and live execution separately.
Live Linear/T3 tests need a user-designated issue and an appropriate target
repository. Documentation examples never authorize implementation.

## Review and installation

Leave authored changes uncommitted for user review unless the user explicitly
authorizes a commit. Obtain separate authorization before pushing or publication.
Creating source files does not authorize installing them or replacing an installed
skill. Check installation collisions and preserve existing skills. Keep this
source checkout separate from task worktrees.
