---
name: targeted-code-search
description: Use when exploring a codebase while minimizing broad searches, large reads, node_modules traversal, generated files, and irrelevant context.
---

# Targeted Code Search

## Goal

Find the relevant code with the fewest reads and smallest useful context.

## Process

1. Start with filenames, symbols, route names, or user-provided terms.
2. Search by specific patterns before broad patterns.
3. Prefer file lists and line matches before reading full files.
4. Read only the smallest relevant range when files are large.
5. Stop searching once the implementation path is clear.

## Search Order

1. Known path or exact symbol.
2. Narrow grep with file type or glob.
3. Nearby imports/callers.
4. Broader search only if the first three fail.

## Rules

- Avoid `node_modules`, build outputs, lockfile dumps, generated files, logs, and binary assets unless they are explicitly relevant.
- Do not paste large code blocks into the response; cite paths and lines.
- Use a subagent for open-ended searches likely to take more than a few queries.
- If the target is known, read it directly instead of exploring the whole project.
