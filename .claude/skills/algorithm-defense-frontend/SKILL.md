---
name: algorithm-defense-frontend
description: Use this skill when modifying or reviewing the Algorithm Defense frontend gameplay loop, Canvas rendering, UI states, towers, enemies, modifiers, local progress, or player feedback.
---

# Algorithm Defense Frontend

Use this skill for work under `frontend/src/`.

## Key areas

- Main gameplay orchestration: `frontend/src/main.js`
- Game states/constants: `frontend/src/utils/constants.js`
- Level and content data: `frontend/src/data/`
- Entities: `frontend/src/entities/`
- Systems: `frontend/src/systems/`
- UI screens: `frontend/src/ui/`
- API bridge: `frontend/src/utils/api.js`

## Implementation workflow

1. Identify the player-facing state transition being changed.
2. Trace the current path through `main.js`, UI systems, entities, and data files.
3. Prefer data-driven changes for levels, towers, enemies, and dialogue.
4. Keep gameplay feedback immediate: visual, textual, and score/progress feedback should agree.
5. Avoid hidden rules; if an action fails, show why.
6. Preserve local playability even when backend APIs are unavailable unless the task explicitly changes that.
7. Run `npm --prefix frontend run build` after code changes.

## Gameplay UI checklist

- Menus, story, prep, battle, victory, and game-over states transition reliably.
- A singleton UI component must be reusable across levels.
- Tutorial flows cannot strand the player after Skip or completion.
- Card availability matches unlocks and `lockedDeck` rules.
- Canvas feedback clarifies hits, slows, roots, reveals, overflow, and boss progress.
- Keyboard/mouse interactions remain responsive and deterministic.

## Current high-priority checks

When touching related files, watch for:

- Dialogue completion callbacks being reusable across multiple levels.
- Complexity budget calculations using incremental cost, not double-counted used slots.
- Username changes being persisted when intended.
- Score and battle result data being available for post-battle review/backend submission.

## Output format

For frontend changes, report:

- Player-visible behavior changed.
- Files touched.
- State/data path affected.
- Build/playtest verification.
