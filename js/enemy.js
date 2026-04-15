// ============================================================
// enemy.js - Enemy Class with Path Following
// Tower Defense Game
// ============================================================

class Enemy {
  /**
   * @param {string} type - 'basic', 'fast', 'tank', 'boss'
   * @param {number} waveNum - current wave number (scales stats)
   */
  constructor(type = 'basic', waveNum = 1) {
    this.type = type;
    this.pathIndex = 0;       // Which waypoint we're heading toward
    this.reachedEnd = false;
    this.x = 0;
    this.y = 0;

    // --- Stats by type (scaled by wave) ---
    const scale = 1 + (waveNum - 1) * 0.15; // 15% harder each wave
    const types = {
      basic: { hp: 80,  speed: 80,  reward: 10, points: 10, color: '#e94560', radius: 10, label: '●' },
      fast:  { hp: 40,  speed: 160, reward: 15, points: 15, color: '#f7b731', radius: 7,  label: '▲' },
      tank:  { hp: 300, speed: 45,  reward: 30, points: 30, color: '#4ecdc4', radius: 14, label: '■' },
      boss:  { hp: 800, speed: 35,  reward: 80, points: 100, color: '#a29bfe', radius: 18, label: '★' },
    };

    const stats = types[type] || types.basic;
    this.maxHp  = Math.floor(stats.hp * scale);
    this.hp     = this.maxHp;
    this.speed  = stats.speed;
    this.reward = stats.reward;
    this.points = stats.points;
    this.color  = stats.color;
    this.radius = stats.radius;
    this.label  = stats.label;
  }

  /**
   * Move along the path waypoints using delta time
   * @param {number} dt - delta time in seconds
   * @param {Array} pathPx - array of {x, y} pixel waypoints
   */
  update(dt, pathPx) {
    if (this.reachedEnd || this.hp <= 0) return;

    // Initialize position at first waypoint
    if (this.pathIndex === 0 && this.x === 0 && this.y === 0) {
      this.x = pathPx[0].x;
      this.y = pathPx[0].y;
      this.pathIndex = 1;
    }

    if (this.pathIndex >= pathPx.length) {
      this.reachedEnd = true;
      return;
    }

    const target = pathPx[this.pathIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = this.speed * dt;

    if (step >= dist) {
      // Snap to waypoint and advance
      this.x = target.x;
      this.y = target.y;
      this.pathIndex++;
      if (this.pathIndex >= pathPx.length) {
        this.reachedEnd = true;
      }
    } else {
      // Move toward waypoint
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  /**
   * Draw the enemy on the canvas
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    if (this.hp <= 0) return;

    // Shadow glow
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;

    // Body circle
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Type label
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${this.radius}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.label, this.x, this.y);

    // Health bar (above enemy)
    this.drawHealthBar(ctx);
  }

  /**
   * Draw HP bar above enemy
   * @param {CanvasRenderingContext2D} ctx
   */
  drawHealthBar(ctx) {
    const barW = this.radius * 2.5;
    const barH = 4;
    const bx = this.x - barW / 2;
    const by = this.y - this.radius - 10;
    const hpRatio = this.hp / this.maxHp;

    // Background
    ctx.fillStyle = '#333';
    ctx.fillRect(bx, by, barW, barH);

    // HP fill - green to red based on health
    const r = Math.floor(255 * (1 - hpRatio));
    const g = Math.floor(255 * hpRatio);
    ctx.fillStyle = `rgb(${r},${g},0)`;
    ctx.fillRect(bx, by, barW * hpRatio, barH);

    // Border
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(bx, by, barW, barH);
  }

  /**
   * Take damage from a projectile
   * @param {number} dmg
   */
  takeDamage(dmg) {
    this.hp = Math.max(0, this.hp - dmg);
  }
}