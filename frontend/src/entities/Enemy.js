import { COLORS } from '../utils/constants.js';
import { ENEMY_TYPES } from '../data/enemyStats.js';

let nextId = 0;

export class Enemy {
  constructor(config, pathRef) {
    this.id = nextId++;
    this.type = config.type;
    this.variant = config.variant || '';
    this.maxHP = config.hp;
    this.hp = config.hp;
    this.speed = config.speed;
    this.baseSpeed = config.speed;
    this.armor = ENEMY_TYPES[this.type]?.armor || 0;
    this.size = ENEMY_TYPES[this.type]?.size || 14;
    this.color = ENEMY_TYPES[this.type]?.color || COLORS.ERROR;
    this.reward = ENEMY_TYPES[this.type]?.reward || 10;
    this.isBoss = ENEMY_TYPES[this.type]?.isBoss || false;
    this.isSegmented = this.type === 'StringSnake';
    this.segmentCount = ENEMY_TYPES[this.type]?.segments || 1;
    this.queryKey = config.queryKey || null;
    this.repeatedQuery = !!config.repeatedQuery;

    this.pathRef = pathRef;
    this.distance = 0;
    this.x = 0;
    this.y = 0;
    this.dead = false;
    this.reachedEnd = false;

    // Overflow boss mechanic
    this.overflowCounter = 0;
    this.overflowThreshold = 2147483647;

    // Visual
    this.flashTimer = 0;
    this.deathAnimTimer = 0;

    // Cloaked state (NullPointer, DanglingPointer)
    this.cloaked = ENEMY_TYPES[this.type]?.cloaked || false;
    this.revealed = false;

    // Slow debuff
    this.slowTimer = 0;
    this.slowFactor = 1;

    // Root debuff (Modulo)
    this.rootTimer = 0;

    // Segmented enemy (StringSnake)
    this.segments = [];

    // RaceCondition: flicker + speed fluctuation
    this.flickerTimer = 0.8;
    this.flickerVisible = true;
    this.speedFluctuationTimer = 1.5;
    this._flickerDisabled = false;

    this._updatePosition();
  }

  get isTargetable() {
    if (this.cloaked && !this.revealed) return false;
    if (this.type === 'RaceCondition' && !this.flickerVisible) return false;
    return true;
  }

  // Damage multiplier system: enemies resist/vulnerable to specific towers/modifiers
  getDamageMultiplier(sourceTowerType, sourceModifiers = []) {
    switch (this.type) {
      case 'StackOverflowBug':
        if (sourceModifiers.includes('cout')) return 2.0;
        return 1.0;
      case 'QueueUnderflowBug':
        if (sourceModifiers.includes('cout')) return 2.0;
        if (sourceTowerType === 'Queue') return 1.5;
        return 1.0;
      case 'BufferOverflowBug':
        if (sourceTowerType === 'Array') return 1.5;
        if (sourceTowerType === 'Stack') return 0.5;
        return 1.0;
      case 'StringSnake':
        if (sourceTowerType === 'Array') return 1.5;
        if (sourceModifiers.includes('Reference')) return 1.25;
        return 1.0;
      case 'NullPointer':
        if (sourceTowerType === 'Assert') return 2.0;
        if (sourceModifiers.includes('Reference')) return 1.5;
        return 1.0;
      case 'MemoryLeak':
        if (sourceModifiers.includes('cout')) return 2.0;
        if (sourceTowerType === 'Function') return 1.5;
        return 1.0;
      case 'DanglingPointer': {
        if (sourceModifiers.includes('Reference')) return 1.0;
        if (sourceTowerType === 'Assert') return 2.0;
        if (sourceTowerType === 'Array') return 1.5;
        if (sourceTowerType === 'Bit' || sourceTowerType === 'Variable' || sourceTowerType === 'Queue') return 0.5;
        return 1.0;
      }
      case 'RaceCondition':
        if (sourceTowerType === 'Queue' || sourceTowerType === 'Stack') return 1.5;
        return 1.0;
      case 'IntOverflowBoss':
        return 1.0;
      default:
        if (this.repeatedQuery && sourceTowerType === 'QuickIndex') return 2.0;
        return 1.0;
    }
  }

  _updatePosition() {
    const pos = this.pathRef.getPositionAtDistance(this.distance);
    this.x = pos.x;
    this.y = pos.y;

    if (this.isSegmented) {
      this.segments = [];
      const segSpacing = this.size * 2;
      for (let i = 0; i < this.segmentCount; i++) {
        const segDist = this.distance - i * segSpacing;
        if (segDist >= 0) {
          this.segments.push(this.pathRef.getPositionAtDistance(segDist));
        }
      }
    }
  }

  update(dt) {
    if (this.dead) return;

    // MemoryLeak: HP regen 2%/s
    if (this.type === 'MemoryLeak') {
      this.hp = Math.min(this.maxHP, this.hp + this.maxHP * 0.02 * dt);
    }

    // Slow debuff decay (also disables RaceCondition flicker)
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) {
        this.slowFactor = 1;
        this._flickerDisabled = false;
      }
    }

    // RaceCondition: speed fluctuation
    if (this.type === 'RaceCondition') {
      this.speedFluctuationTimer -= dt;
      if (this.speedFluctuationTimer <= 0) {
        this.speedFluctuationTimer = 1.5;
        this.baseSpeed = ENEMY_TYPES.RaceCondition.baseSpeed * (0.7 + Math.random() * 0.6);
      }
      // Flicker (untargetable for brief moments)
      if (!this._flickerDisabled) {
        this.flickerTimer -= dt;
        if (this.flickerTimer <= 0) {
          this.flickerTimer = 0.8;
          this.flickerVisible = Math.random() > 0.25;
          if (!this.flickerVisible) this._flickerBlindTimer = 0.35;
        }
      }
      if (!this.flickerVisible) {
        this._flickerBlindTimer -= dt;
        if (this._flickerBlindTimer <= 0) this.flickerVisible = true;
      }
    }

    // Root check (immobilized)
    if (this.rootTimer > 0) {
      this.rootTimer -= dt;
      if (this.flashTimer > 0) this.flashTimer -= dt;
      return; // don't move while rooted
    }

    const effectiveSpeed = this.baseSpeed * this.slowFactor;
    this.distance += effectiveSpeed * dt;
    this._updatePosition();

    if (this.flashTimer > 0) this.flashTimer -= dt;

    if (this.pathRef.isAtEnd(this.distance)) {
      this.reachedEnd = true;
    }
  }

  takeDamage(amount, armorPen = false) {
    if (this.dead) return;
    const effectiveArmor = armorPen ? 0 : this.armor;
    const dmg = Math.max(1, amount - effectiveArmor);
    this.hp -= dmg;
    this.flashTimer = 0.1;

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
  }

  applySlow(factor, duration) {
    if (this.type === 'MemoryLeak') return; // MemoryLeak is immune to Sleep
    this.slowFactor = factor;
    this.slowTimer = duration;
    if (this.type === 'RaceCondition') {
      this._flickerDisabled = true;
      this.flickerVisible = true;
    }
  }

  applyRoot(duration) {
    if (this.type === 'RaceCondition') {
      this.rootTimer = duration * 3;
    } else {
      this.rootTimer = duration;
    }
  }

  clearDebuffs() {
    this.slowFactor = 1;
    this.slowTimer = 0;
    this.rootTimer = 0;
  }

  // For overflow boss mechanic: raw damage feeds the overflow counter
  applyOverflowInjection(rawDamage) {
    const OVERFLOW_MULTIPLIER = 1500000;
    this.overflowCounter += rawDamage * OVERFLOW_MULTIPLIER;
    if (this.overflowCounter > this.overflowThreshold) {
      this.hp = 0;
      this.dead = true;
    }
  }

  draw(renderer) {
    if (this.dead) return;

    if (this.isSegmented && this.segments.length > 0) {
      for (let i = 0; i < this.segments.length; i++) {
        const seg = this.segments[i];
        const char = this.variant[i % this.variant.length] || 'S';
        const alpha = 1 - (i / this.segments.length) * 0.4;
        renderer.ctx.save();
        renderer.ctx.globalAlpha = alpha;
        renderer.drawGlowRect(seg.x - this.size, seg.y - this.size, this.size * 2, this.size * 2, this.color, 6);
        renderer.drawText(char, seg.x, seg.y, '#fff', 12, 'center');
        renderer.ctx.restore();
      }
      this._drawHPBar(renderer, this.x, this.y - this.size - 12);
      return;
    }

    const halfSize = this.size;

    // Cloaked visual: translucent ghost
    if (this.cloaked && !this.revealed) {
      const cloakLabel = this.type === 'DanglingPointer' ? 'DP' : 'NPE';
      renderer.ctx.save();
      renderer.ctx.globalAlpha = 0.25 + Math.sin(Date.now() / 400) * 0.1;
      renderer.drawGlowRect(this.x - halfSize, this.y - halfSize, halfSize * 2, halfSize * 2, COLORS.CLOAKED, 4);
      renderer.drawText(cloakLabel, this.x, this.y, COLORS.CLOAKED, 9, 'center');
      renderer.ctx.restore();
      return;
    }

    // Revealed cloaked enemy: pulsing reveal glow
    if (this.cloaked && this.revealed) {
      renderer.ctx.save();
      renderer.ctx.globalAlpha = 0.4 + Math.sin(Date.now() / 150) * 0.3;
      renderer.drawGlowCircle(this.x, this.y, halfSize + 8, COLORS.ASSERT_GLOW, 12);
      renderer.ctx.restore();
    }

    // RaceCondition flicker visual
    if (this.type === 'RaceCondition' && !this.flickerVisible) {
      renderer.ctx.save();
      renderer.ctx.globalAlpha = 0.2;
      renderer.drawGlowRect(this.x - halfSize, this.y - halfSize, halfSize * 2, halfSize * 2, this.color, 4);
      renderer.drawText('...', this.x, this.y, this.color, 11, 'center');
      renderer.ctx.restore();
      return;
    }

    const flashColor = this.flashTimer > 0 ? '#fff' : this.color;

    if (this.isBoss) {
      renderer.drawGlowRect(this.x - halfSize, this.y - halfSize, halfSize * 2, halfSize * 2, flashColor, 15);
      renderer.ctx.save();
      renderer.ctx.globalAlpha = 0.3 + Math.sin(Date.now() / 200) * 0.2;
      renderer.drawGlowRect(this.x - halfSize + 4, this.y - halfSize + 4, halfSize * 2 - 8, halfSize * 2 - 8, '#F7768E', 20);
      renderer.ctx.restore();
      renderer.drawText('BOSS', this.x, this.y, '#fff', 14, 'center');
    } else if (this.type === 'CharBug') {
      renderer.ctx.save();
      renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);
      renderer.ctx.shadowBlur = 8;
      renderer.ctx.shadowColor = flashColor;
      renderer.ctx.fillStyle = '#2D1B2F';
      renderer.ctx.beginPath();
      renderer.ctx.moveTo(this.x, this.y - halfSize);
      renderer.ctx.lineTo(this.x + halfSize, this.y);
      renderer.ctx.lineTo(this.x, this.y + halfSize);
      renderer.ctx.lineTo(this.x - halfSize, this.y);
      renderer.ctx.closePath();
      renderer.ctx.fill();
      renderer.ctx.strokeStyle = flashColor;
      renderer.ctx.lineWidth = 2;
      renderer.ctx.stroke();
      renderer.ctx.shadowBlur = 0;
      renderer.ctx.fillStyle = '#fff';
      renderer.ctx.font = "bold 11px 'JetBrains Mono', monospace";
      renderer.ctx.textAlign = 'center';
      renderer.ctx.textBaseline = 'middle';
      renderer.ctx.fillText(this.variant || '?', this.x, this.y);
      renderer.ctx.restore();
    } else {
      renderer.drawGlowRect(this.x - halfSize, this.y - halfSize, halfSize * 2, halfSize * 2, flashColor, 6);
      renderer.drawText(this.variant || '?', this.x, this.y, '#fff', 11, 'center');
    }

    if (this.repeatedQuery) {
      renderer.drawText('repeat', this.x, this.y - halfSize - 20, '#73DACA', 8, 'center');
    }

    // MemoryLeak: regen glow
    if (this.type === 'MemoryLeak') {
      renderer.drawGlowCircle(this.x, this.y, halfSize + 6, '#9ECE6A', 4);
    }

    // Slow/Root indicators
    if (this.slowTimer > 0) {
      renderer.drawText('Zzz', this.x, this.y - halfSize - 14, '#9ECE6A', 8, 'center');
    }
    if (this.rootTimer > 0) {
      renderer.drawText('STUCK', this.x, this.y + halfSize + 12, '#BB9AF7', 8, 'center');
    }

    this._drawHPBar(renderer, this.x, this.y - halfSize - 8);
  }

  _drawHPBar(renderer, x, y) {
    const barWidth = this.size * 2;
    const barHeight = 3;
    const hpFrac = this.hp / this.maxHP;

    renderer.drawRect(x - barWidth / 2, y, barWidth, barHeight, '#24283B');
    const barColor = hpFrac > 0.5 ? COLORS.SAFE : hpFrac > 0.25 ? '#E0AF68' : COLORS.ERROR;
    renderer.drawRect(x - barWidth / 2, y, barWidth * hpFrac, barHeight, barColor);

    if (this.isBoss) {
      const overflowPct = (this.overflowCounter / this.overflowThreshold) * 100;
      const displayHP = this.overflowCounter > 0
        ? `overflow ${overflowPct.toFixed(2)}%`
        : this.hp.toLocaleString();
      renderer.drawText(displayHP, x, y - 8, COLORS.TEXT, 9, 'center');
    }
  }
}
