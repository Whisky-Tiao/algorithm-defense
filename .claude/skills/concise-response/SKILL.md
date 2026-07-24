---
name: concise-response
description: Use when the user wants a brief answer, status update, explanation, or summary that avoids unnecessary detail while preserving decisions and next steps.
---

# Concise Response

## Goal

Reduce token usage in routine communication without losing important outcomes, blockers, or next actions.

## Process

1. Answer the direct question first.
2. Include only the decision, result, blocker, or next step the user needs.
3. Avoid restating obvious context, tool details, or long background.
4. Use bullets only when they make the answer shorter.
5. Expand only if the user asks for detail or the risk is high.

## Output Format

```markdown
<direct answer in 1-3 sentences>

Optional:
- Changed: <only if work was done>
- Next: <only if action remains>
```

## Rules

- Do not omit warnings, irreversible actions, security concerns, or failed verification.
- Do not summarize every file touched unless the user asks.
- Prefer exact file references over broad descriptions when code is involved.
