// ============================================================
// tower.js - Tower Class, Projectile Class
// Tower Defense Game
// ============================================================

const TOWER_COST = 50;

class Tower {
  /**
   * @param {number} col - grid column
   * @param {number} row - grid row
   */
  constructor(col, row) {
    this.col = col;
    this.row = row;
    this.x = col * TILE + TILE / 2;
    this.y = row * TILE + TILE / 2;

    // Tower stats
    this.range    = 120;     // Pixels
    this.damage   = 25;
    this.fireRate = 1.2;     // Shots per second
    this.fireCooldown = 0;
    this.level    = 1;
    this.target   = null;
  }

  /**
   * Find nearest enemy in range and shoot
   * @param {number} dt
   * @param {Enemy[]} enemies
   * @param {Projectile[]} projectiles
   */
  update(dt, enemies, projectiles) {
    this.fireCooldown -= dt;

    // Find target: enemy furthest along the path in range
    this.target = null;
    let bestIndex = -1;

    for (const enemy of enemies) {
      if (enemy.hp <= 0 || enemy.reachedEnd) continue;
      const dist = Math.hypot(enemy.x - this.x, enemy.y - this.y);
      if (dist <= this.range && enemy.pathIndex > bestIndex) {
        bestIndex = enemy.pathIndex;
        this.target = enemy;
      }
    }

    // Fire at target
    if (this.target && this.fireCooldown <= 0) {
      projectiles.push(new Projectile(this.x, this.y, this.target, this.damage));
      this.fireCooldown = 1 / this.fireRate;
    }
  }

  /**
   * Draw the tower
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} tile
   */
  draw(ctx, tile) {
    const x = this.x;
    const y = this.y;
    const half = tile / 2 - 4;

    // Draw range circle (faint) when hovered — always draw faintly
    ctx.beginPath();
    ctx.arc(x, y, this.range, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100,200,255,0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tower base (square)
    ctx.fillStyle = this.level === 1 ? '#457b9d' : this.level === 2 ? '#2a9d8f' : '#e9c46a';
    ctx.fillRect(x - half, y - half, half * 2, half * 2);

    // Tower top (smaller rotated square)
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    const inner = half * 0.55;
    ctx.fillStyle = this.level === 1 ? '#1d3557' : this.level === 2 ? '#264653' : '#f4a261';
    ctx.fillRect(-inner, -inner, inner * 2, inner * 2);
    ctx.restore();

    // Barrel pointing at target
    if (this.target) {
      const angle = Math.atan2(this.target.y - y, this.target.x - x);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#ccc';
      ctx.fillRect(0, -3, 18, 6);
      ctx.restore();
    }

    // Level indicator
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`L${this.level}`, x, y);
  }
}

// ============================================================
// Projectile Class
// ============================================================
class Projectile {
  /**
   * @param {number} x - origin x
   * @param {number} y - origin y
   * @param {Enemy} target - enemy to home in on
   * @param {number} damage
   */
  constructor(x, y, target, damage) {
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = damage;
    this.speed = 300;   // pixels per second
    this.radius = 4;
    this.hit = false;
    this.expired = false;
    this.maxAge = 3;    // seconds before expiring if no hit
    this.age = 0;
  }

  update(dt) {
    this.age += dt;
    if (this.age > this.maxAge) { this.expired = true; return; }
    if (!this.target || this.target.hp <= 0) { this.expired = true; return; }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = this.speed * dt;

    if (step >= dist) {
      // Hit!
      this.target.takeDamage(this.damage);
      this.hit = true;
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  draw(ctx) {
    ctx.shadowColor = '#ffdd57';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffdd57';
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}