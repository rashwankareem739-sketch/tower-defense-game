// ============================================================
// main.js - Game Loop & Core State
// Tower Defense Game
// ============================================================
 
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
 
// --- Grid Setup ---
const TILE = 40;           // Each tile is 40x40 pixels
const COLS = canvas.width / TILE;   // 20 columns
const ROWS = canvas.height / TILE;  // 12 rows (500/40 = 12.5, use 12)
 
// --- Enemy Path (tile coordinates [col, row]) ---
const PATH = [
  [0,2],[1,2],[2,2],[3,2],[4,2],[4,3],[4,4],[4,5],
  [5,5],[6,5],[7,5],[7,4],[7,3],[7,2],[8,2],[9,2],
  [10,2],[10,3],[10,4],[10,5],[10,6],[10,7],[11,7],
  [12,7],[13,7],[13,6],[13,5],[13,4],[13,3],[13,2],
  [14,2],[15,2],[16,2],[16,3],[16,4],[16,5],[16,6],
  [16,7],[16,8],[17,8],[18,8],[19,8]
];
 
// Convert PATH tiles to pixel center coordinates
const PATH_PX = PATH.map(([c, r]) => ({
  x: c * TILE + TILE / 2,
  y: r * TILE + TILE / 2
}));
 
// Set of tiles used by the path (for placement blocking)
const PATH_SET = new Set(PATH.map(([c, r]) => `${c},${r}`));
 
// --- Game State ---
const state = {
  lives: 20,
  gold: 150,
  score: 0,
  wave: 1,
  running: false,
  gameOver: false,
  won: false,
  towers: [],
  enemies: [],
  projectiles: [],
  waveManager: null,
};
 
// --- Input: Place Tower on Click ---
canvas.addEventListener('click', (e) => {
  if (state.gameOver) return;
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const col = Math.floor(mx / TILE);
  const row = Math.floor(my / TILE);
  const key = `${col},${row}`;
 
  if (PATH_SET.has(key)) return; // Can't place on path
  if (state.towers.find(t => t.col === col && t.row === row)) return; // Already occupied
  if (state.gold < TOWER_COST) return; // Not enough gold
 
  state.gold -= TOWER_COST;
  state.towers.push(new Tower(col, row));
  updateUI(state);
});
 
// --- Input: Keyboard ---
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!state.gameOver && !state.running) {
      startNextWave();
    }
  }
  if (e.code === 'KeyR') {
    restartGame();
  }
});
 
// --- Start Next Wave ---
function startNextWave() {
  state.running = true;
  state.waveManager = new WaveManager(state.wave);
}
 
// --- Restart Game ---
function restartGame() {
  state.lives = 20;
  state.gold = 150;
  state.score = 0;
  state.wave = 1;
  state.running = false;
  state.gameOver = false;
  state.won = false;
  state.towers = [];
  state.enemies = [];
  state.projectiles = [];
  state.waveManager = null;
  hideMessage();
  updateUI(state);
}
 
// --- Main Game Loop ---
let lastTime = 0;
function gameLoop(timestamp) {
  const dt = (timestamp - lastTime) / 1000; // delta time in seconds
  lastTime = timestamp;
 
  ctx.clearRect(0, 0, canvas.width, canvas.height);
 
  drawGrid(ctx, COLS, ROWS, TILE, PATH_SET);
  drawPath(ctx, PATH_PX, TILE);
 
  if (!state.gameOver) {
    // Spawn enemies from wave manager
    if (state.waveManager) {
      state.waveManager.update(dt, state);
    }
 
    // Update enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const enemy = state.enemies[i];
      enemy.update(dt, PATH_PX);
 
      if (enemy.reachedEnd) {
        state.lives -= 1;
        state.enemies.splice(i, 1);
        updateUI(state);
        if (state.lives <= 0) {
          triggerGameOver(false);
        }
        continue;
      }
      if (enemy.hp <= 0) {
        state.gold += enemy.reward;
        state.score += enemy.points;
        state.enemies.splice(i, 1);
        updateUI(state);
        continue;
      }
      enemy.draw(ctx);
    }
 
    // Update towers (targeting + shooting)
    state.towers.forEach(tower => {
      tower.update(dt, state.enemies, state.projectiles);
      tower.draw(ctx, TILE);
    });
 
    // Update projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.update(dt);
      if (p.hit || p.expired) {
        state.projectiles.splice(i, 1);
        continue;
      }
      p.draw(ctx);
    }
 
    // Check wave complete
    if (state.running && state.waveManager && state.waveManager.done && state.enemies.length === 0) {
      state.running = false;
      if (state.wave >= MAX_WAVES) {
        triggerGameOver(true);
      } else {
        state.wave++;
        state.gold += 25; // End of wave bonus
        updateUI(state);
      }
    }
  }
 
  requestAnimationFrame(gameLoop);
}
 
function triggerGameOver(won) {
  state.gameOver = true;
  state.won = won;
  showMessage(won ? '🏆 YOU WIN!' : '💀 GAME OVER — Press R to Restart');
}
 
// --- Draw Grid ---
function drawGrid(ctx, cols, rows, tile, pathSet) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isPath = pathSet.has(`${c},${r}`);
      ctx.fillStyle = isPath ? '#2a4a3a' : '#16213e';
      ctx.fillRect(c * tile, r * tile, tile, tile);
      ctx.strokeStyle = '#0f3460';
      ctx.strokeRect(c * tile, r * tile, tile, tile);
    }
  }
}
 
// --- Draw Path Arrows (visual guide) ---
function drawPath(ctx, pathPx, tile) {
  ctx.strokeStyle = '#3a7a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  pathPx.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();
  ctx.lineWidth = 1;
 
  // Start and end markers
  ctx.fillStyle = '#00ff88';
  ctx.beginPath();
  ctx.arc(pathPx[0].x, pathPx[0].y, 8, 0, Math.PI * 2);
  ctx.fill();
 
  ctx.fillStyle = '#ff4455';
  ctx.beginPath();
  ctx.arc(pathPx[pathPx.length - 1].x, pathPx[pathPx.length - 1].y, 8, 0, Math.PI * 2);
  ctx.fill();
}
 
// --- Start ---
updateUI(state);
requestAnimationFrame(gameLoop);