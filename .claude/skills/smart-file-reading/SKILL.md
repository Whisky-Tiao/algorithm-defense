---
name: smart-file-reading
description: Use when deciding which files to read first so codebase exploration stays narrow, fast, and relevant.
---

# Smart File Reading

## Goal

Find and read the smallest set of files needed to answer or implement the task.

## Process

1. Start from the user's named files, errors, symbols, routes, UI text, or command output.
2. Use filename search before content search when the likely location is clear.
3. Use content search for exact symbols, error strings, labels, API paths, or config keys.
4. Read only the most relevant matching file first.
5. Expand to imports, callers, tests, or config only when the first file does not explain the behavior.
6. Stop once the change path or answer is clear.

## Priority Order

1. User-provided path.
2. Exact error or symbol match.
3. Test file for the behavior.
4. Implementation file.
5. Config / routing / wiring file.
6. Broad architecture docs only if the code path remains unclear.

## Rules

- Avoid reading entire directories through shell output.
- Avoid `node_modules`, virtualenvs, build outputs, generated files, lockfiles, and binary assets unless directly relevant.
- Prefer line references and brief summaries over pasting file contents.
- If more than three search rounds are likely, delegate broad exploration to a search agent.
