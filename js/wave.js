// ============================================================
// wave.js - Wave Manager (Enemy Spawning & Progression)
// Tower Defense Game
// ============================================================

const MAX_WAVES = 10;

/**
 * Wave configurations — defines which enemy types and how many per wave.
 * Generated from wave_generator.py (Python script in /python folder)
 */
const WAVE_CONFIGS = [
  // Wave 1
  [{ type: 'basic', count: 8,  interval: 1.2 }],
  // Wave 2
  [{ type: 'basic', count: 10, interval: 1.0 }, { type: 'fast', count: 3, interval: 2.0 }],
  // Wave 3
  [{ type: 'basic', count: 12, interval: 0.9 }, { type: 'fast', count: 5, interval: 1.5 }],
  // Wave 4
  [{ type: 'fast',  count: 8,  interval: 0.8 }, { type: 'tank', count: 2, interval: 3.0 }],
  // Wave 5
  [{ type: 'basic', count: 15, interval: 0.7 }, { type: 'tank', count: 3, interval: 2.5 }],
  // Wave 6
  [{ type: 'fast',  count: 12, interval: 0.6 }, { type: 'tank', count: 4, interval: 2.0 }],
  // Wave 7
  [{ type: 'basic', count: 20, interval: 0.5 }, { type: 'fast', count: 8, interval: 0.8 }],
  // Wave 8
  [{ type: 'tank',  count: 6,  interval: 2.0 }, { type: 'fast', count: 10, interval: 0.6 }],
  // Wave 9
  [{ type: 'basic', count: 25, interval: 0.4 }, { type: 'tank', count: 5, interval: 1.5 }, { type: 'fast', count: 10, interval: 0.5 }],
  // Wave 10 — Final wave with boss
  [{ type: 'basic', count: 15, interval: 0.5 }, { type: 'tank', count: 5, interval: 1.5 }, { type: 'boss', count: 1, interval: 5.0 }],
];

class WaveManager {
  /**
   * @param {number} waveNum - 1-indexed wave number
   */
  constructor(waveNum) {
    this.waveNum = waveNum;
    this.done = false;

    // Build a flat spawn queue from the config
    this.spawnQueue = this._buildQueue(waveNum);
    this.spawnTimer = 0;
    this.totalSpawned = 0;
  }

  /**
   * Build ordered spawn queue from wave config
   * Interleaves enemy groups based on their intervals
   */
  _buildQueue(waveNum) {
    const config = WAVE_CONFIGS[Math.min(waveNum - 1, WAVE_CONFIGS.length - 1)];
    const queue = [];

    // Each group spawns independently at its own interval
    // We create a flat list of {type, delay} entries
    config.forEach(group => {
      for (let i = 0; i < group.count; i++) {
        queue.push({
          type: group.type,
          delay: group.interval * i + (config.indexOf(group) * 1.5) // offset each group
        });
      }
    });

    // Sort by delay so enemies spawn in time order
    queue.sort((a, b) => a.delay - b.delay);
    return queue;
  }

  /**
   * Update spawner — call each frame
   * @param {number} dt - delta time in seconds
   * @param {Object} state - game state (to push new enemies)
   */
  update(dt, state) {
    if (this.done) return;

    this.spawnTimer += dt;

    // Check if any enemies in the queue are ready to spawn
    while (
      this.spawnQueue.length > 0 &&
      this.spawnTimer >= this.spawnQueue[0].delay
    ) {
      const entry = this.spawnQueue.shift();
      state.enemies.push(new Enemy(entry.type, this.waveNum));
      this.totalSpawned++;
    }

    // All enemies spawned
    if (this.spawnQueue.length === 0) {
      this.done = true;
    }
  }
}