---
name: compact-status
description: Use when providing progress updates, handoffs, or end-of-task summaries that should be compact but still preserve key state.
---

# Compact Status

## Goal

Keep progress and handoff messages short while preserving what changed, what was verified, and what remains.

## Process

1. State the current status in one sentence.
2. List only material changes, blockers, and verification results.
3. Omit tool logs, repeated context, and low-value narration.
4. If handing off, include the next concrete action and relevant paths.

## Output Format

```markdown
Status: <done / in progress / blocked>
Changed: <short list or "none">
Verified: <command or check, or "not run">
Next: <one action, or "none">
```

## Rules

- Always mention failed tests, skipped verification, or unresolved blockers.
- Keep routine updates under five lines.
- Use exact paths when the next person needs to continue work.
