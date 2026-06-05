---
name: algorithm-defense-levels
description: Use this skill when creating, reviewing, or fixing levels, waves, unlocks, enemy intel, dialogue timing, chapter progression, or teaching goals for Algorithm Defense: Complexity War.
---

# Algorithm Defense Level Design

Use this skill for `frontend/src/data/levels.js`, `frontend/src/data/dialogue.js`, `frontend/src/data/chapters.js`, and related backend fixture work.

## Project intent

This game teaches C/C++ and algorithm concepts through tower-defense decisions. A good level should connect:

- Story setup.
- New programming concept.
- Player tool unlock.
- Enemy behavior.
- A visible reason the concept works.
- A challenge that checks understanding.

## Level review workflow

1. Identify whether the level is tutorial or challenge.
2. Confirm all recommended towers/modifiers are unlocked or intentionally provided by `lockedDeck`.
3. Confirm the new concept appears first in a safe teaching context.
4. Check `enemyIntel` does not reveal impossible or misleading advice.
5. Check rewards unlock the next useful decision at the right time.
6. Verify waves escalate by composition and timing, not only by HP inflation.
7. Ensure dialogue and title match actual playable mechanics.

## Data consistency checklist

- `availableTowers` and `availableModifiers` match unlock state.
- `lockedDeck` is used for forced tutorials.
- Challenge levels do not introduce a brand-new required tool.
- Boss mechanics are supported by both data and UI feedback.
- Chapter progression matches `chapters.js` and dialogue references.
- Frontend level data and backend fixtures should not diverge when backend levels are enabled.

## Known roadmap priorities

Before expanding chapters, prioritize:

1. Stabilize the 14-level main flow.
2. Fix misleading enemy intel and unlock contradictions.
3. Add post-battle review.
4. Then sync backend fixtures or add new chapters.

## Output format

For proposed level changes, include:

- Level id/title.
- Teaching goal.
- Current contradiction or opportunity.
- Exact fields to change.
- Expected player experience.
- Playtest scenario.
