// ============================================================
// ui.js - UI Updates, Messages
// Tower Defense Game
// ============================================================

/**
 * Update all HUD display elements
 * @param {Object} state - game state
 */
function updateUI(state) {
  document.getElementById('livesDisplay').textContent = state.lives;
  document.getElementById('goldDisplay').textContent  = state.gold;
  document.getElementById('waveDisplay').textContent  = `${state.wave} / ${MAX_WAVES}`;
  document.getElementById('scoreDisplay').textContent = state.score;

  // Flash red if lives are low
  const livesEl = document.getElementById('livesDisplay');
  if (state.lives <= 5) {
    livesEl.style.color = '#ff4455';
    livesEl.style.animation = 'pulse 0.5s infinite';
  } else {
    livesEl.style.color = '#e94560';
    livesEl.style.animation = '';
  }

  // Show "Not enough gold" warning in tower cost display
  const costEl = document.querySelector('#ui strong:last-of-type');
  if (costEl) {
    if (state.gold < TOWER_COST) {
      costEl.style.color = '#ff4455';
    } else {
      costEl.style.color = '#e94560';
    }
  }
}

/**
 * Show a big center screen message
 * @param {string} text
 */
function showMessage(text) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.style.display = 'block';
}

/**
 * Hide center screen message
 */
function hideMessage() {
  const el = document.getElementById('message');
  el.style.display = 'none';
}