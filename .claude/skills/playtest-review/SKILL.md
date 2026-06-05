---
name: playtest-review
description: Use this skill when reviewing a playable build, diagnosing player experience issues, evaluating tutorial clarity, or turning test observations into prioritized game improvements.
---

# Playtest Review

Use this skill to evaluate the game as a player experience, not just as code.

## Review lens

Track the player journey:

1. First impression: theme, goal, controls, readability.
2. Onboarding: whether the first actions are obvious and rewarded.
3. Decision quality: whether choices feel meaningful or arbitrary.
4. Feedback: whether hits, misses, danger, rewards, and failure causes are clear.
5. Pacing: whether waiting, overload, difficulty spikes, or UI friction break flow.
6. Learning: whether the player can explain the programming concept after playing.

## Common game-development checks

- A new mechanic appears in a safe context before being required under pressure.
- The UI shows the reason for a failed action.
- Important information is visible before the player commits a choice.
- A loss screen explains the likely cause and offers the next experiment.
- Challenge levels combine previous lessons instead of introducing hidden rules.
- Repeated play should reveal mastery, not randomness or unclear rules.

## Output format

For each issue, provide:

- Severity: P0/P1/P2/P3.
- Player symptom.
- Likely design or implementation cause.
- Minimal fix.
- How to verify through play.
