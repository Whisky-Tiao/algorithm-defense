import { Enemy } from '../entities/Enemy.js';

export class WaveManager {
  constructor(waves, pathRef) {
    this.waves = waves;
    this.pathRef = pathRef;
    this.currentWave = -1;
    this.totalWaves = waves.length;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.delayTimer = 0;
    this.waveActive = false;
    this.allWavesComplete = false;
    this.onWaveStart = null;
  }

  startNextWave() {
    this.currentWave++;
    if (this.currentWave >= this.waves.length) {
      this.allWavesComplete = true;
      return;
    }

    const wave = this.waves[this.currentWave];
    this.delayTimer = wave.delayBeforeWave || 3;
    this.spawnQueue = [];

    for (const group of wave.enemies) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          type: group.type,
          variant: group.variant,
          hp: group.hp,
          speed: group.speed,
          queryKey: group.queryKey,
          repeatedQuery: group.repeatedQuery,
          delay: i * group.interval,
        });
      }
    }

    // Sort by delay
    this.spawnQueue.sort((a, b) => a.delay - b.delay);
    this.spawnTimer = 0;
    this.waveActive = true;

    if (this.onWaveStart) {
      this.onWaveStart(this.currentWave + 1, this.totalWaves, wave.hint);
    }
  }

  update(dt, enemies) {
    if (!this.waveActive) return;

    if (this.delayTimer > 0) {
      this.delayTimer -= dt;
      return;
    }

    this.spawnTimer += dt;

    while (this.spawnQueue.length > 0 && this.spawnQueue[0].delay <= this.spawnTimer) {
      const config = this.spawnQueue.shift();
      enemies.push(new Enemy(config, this.pathRef));
    }

    // Check if wave is complete (all spawned, all dead or reached end)
    if (this.spawnQueue.length === 0) {
      const activeEnemies = enemies.filter(e => !e.dead && !e.reachedEnd);
      if (activeEnemies.length === 0) {
        this.waveActive = false;
      }
    }
  }

  isBetweenWaves() {
    return !this.waveActive && !this.allWavesComplete;
  }

  getCurrentWaveDisplay() {
    return `Wave ${Math.min(this.currentWave + 1, this.totalWaves)}/${this.totalWaves}`;
  }
}
