const API_BASE = 'http://localhost:8000/api/v1';

export async function fetchLevelConfig(levelId) {
  try {
    const res = await fetch(`${API_BASE}/levels/${levelId}/`);
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return null; // Fallback to local data
  }
}

export async function submitScore(playerName, levelId, status, timeSpent, tokensUsed) {
  try {
    const res = await fetch(`${API_BASE}/leaderboard/submit/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        player_name: playerName,
        level_id: levelId,
        status,
        time_spent_sec: timeSpent,
        final_tokens_used: tokensUsed,
      }),
    });
    return await res.json();
  } catch {
    return null;
  }
}

export async function requestBattleReview(levelId, score, towerPlacements) {
  try {
    const res = await fetch(`${API_BASE}/battle/review/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level_id: levelId,
        score,
        tower_placements: towerPlacements,
      }),
    });
    return await res.json();
  } catch {
    return null;
  }
}
