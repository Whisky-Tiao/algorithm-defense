---
name: diff-first-review
description: Use when reviewing or understanding changes while minimizing token usage by starting from diffs and only reading surrounding code as needed.
---

# Diff-First Review

## Goal

Review changed work efficiently by focusing on actual deltas, then expanding only around risky or unclear changes.

## Process

1. Inspect changed files and diffs first.
2. Identify behavior changes, interfaces, data flow, and tests touched.
3. Read surrounding code only for changed functions or unclear dependencies.
4. Prioritize correctness, regressions, security, and missing validation.
5. Report only high-confidence findings.

## Output Format

```markdown
## Findings
- [Severity] `path:line` — <issue and impact>

## Verification
- Checked:
- Missing:

## Summary
- <one sentence>
```

## Rules

- Do not perform broad architecture review unless requested.
- Do not include style comments that do not affect maintainability or correctness.
- Do not quote long diffs; reference file paths and line numbers.
