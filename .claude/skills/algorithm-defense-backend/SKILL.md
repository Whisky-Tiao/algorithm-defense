---
name: algorithm-defense-backend
description: Use this skill when modifying or reviewing the Django backend for Algorithm Defense levels, leaderboard, battle review, fixtures, serializers, validation, or API integration.
---

# Algorithm Defense Backend

Use this skill for work under `backend/`, especially the Django `game` app.

## Key areas

- Models: `backend/game/models.py`
- Serializers: `backend/game/serializers.py`
- Views/API behavior: `backend/game/views.py`
- Routes: `backend/game/urls.py`
- Fixtures: `backend/game/fixtures/levels.json`
- Django settings: `backend/complexity_war/settings.py`

## Backend role

The backend should support persistent game features:

- Level config delivery when enabled.
- Leaderboard submission and retrieval.
- Battle review / post-game feedback.
- Future progression, analytics, or authoring workflows.

Frontend should remain playable locally unless the task intentionally makes backend required.

## Implementation workflow

1. Inspect models, serializers, views, and routes before changing API shape.
2. Validate client-submitted fields; do not trust score, level id, or card data blindly.
3. Keep migrations tracked and generated caches/databases untracked.
4. Keep fixtures compatible with model schema.
5. If frontend uses an endpoint, align request/response fields with `frontend/src/utils/api.js`.
6. Run Django checks/tests with the project venv when available:
   - `backend/venv/Scripts/python.exe backend/manage.py check`
   - `backend/venv/Scripts/python.exe backend/manage.py test game`

## API design checklist

- Leaderboard submissions include `score` and timing/progress fields consistently.
- Battle review responses are deterministic enough for tests but expressive enough for players.
- Level fixture data does not lag behind active frontend level data once backend levels are enabled.
- CORS/dev settings are acceptable for local development but should not be treated as production-ready.
- API errors should let the frontend fail gracefully.

## Output format

For backend changes, include:

- Endpoint/model behavior changed.
- Request/response compatibility notes.
- Migration/fixture impact.
- Verification commands and results.
