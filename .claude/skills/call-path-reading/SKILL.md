---
name: call-path-reading
description: Use when debugging or modifying behavior by following the execution path instead of reading unrelated neighboring files.
---

# Call Path Reading

## Goal

Understand behavior by following the actual path from entry point to implementation to tests.

## Process

1. Identify the entry point:
   - route / command / UI event / test / job / API handler
2. Read the entry point's direct dependencies.
3. Follow only the branch relevant to the user request.
4. Read data models, validation, and side effects only when they affect that branch.
5. Check tests that exercise the same path.
6. Stop when inputs, outputs, side effects, and failure mode are understood.

## Path Template

```markdown
Entry: <file:symbol>
Flow: <caller> -> <handler> -> <service> -> <data/external side effect>
Tests: <test file or missing>
Risk: <what could regress>
```

## Rules

- Do not read sibling modules just because they are nearby.
- Do not trace every abstraction; follow the path that changes behavior.
- Prefer exact symbols and line references.
- If multiple paths are possible, ask or choose the one matching the user's observed symptom.
