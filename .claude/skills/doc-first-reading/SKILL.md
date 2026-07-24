---
name: doc-first-reading
description: Use when onboarding to a project or feature by reading the smallest authoritative docs before diving into implementation files.
---

# Doc-First Reading

## Goal

Use project documentation to orient quickly, then verify against code instead of exploring randomly.

## Process

1. Check for concise authoritative docs first:
   - `CLAUDE.md`
   - `README.md`
   - `docs/` index or architecture overview
   - package scripts / project manifest
2. Extract only conventions relevant to the task.
3. Verify any actionable claim against current code before relying on it.
4. Move from docs to the specific implementation path.

## Good Uses

- New project onboarding.
- Build/test command discovery.
- Repo-specific conventions.
- Deployment or environment notes.

## Rules

- Do not read all docs by default.
- Treat docs as orientation, not proof of current behavior.
- Prefer short root docs before deep design docs.
- Do not create or update docs unless the user asks.
