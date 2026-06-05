import { COLORS } from '../utils/constants.js';
import { MODIFIER_STATS } from '../data/towerStats.js';

let nextId = 0;

export class Projectile {
  constructor(tower, target, type = 'bullet', triggerModulo = false) {
    this.id = nextId++;
    this.type = type; // 'bullet', 'laser', 'explosion'
    this.x = tower.x;
    this.y = tower.y;
    this.targetId = target.id;
    this.targetX = target.x;
    this.targetY = target.y;
    this.speed = 300;
    this.damage = tower.damage;
    this.color = tower.color;
    this.armorPen = tower.armorPen;
    this.pierce = tower.pierce;
    this.aoe = tower.aoe;
    this.aoeRadius = tower.aoeRadius;
    this.hasHit = false;
    this.dead = false;
    this.lifeTimer = type === 'laser' ? 0.25 : (type === 'explosion' ? 0.3 : 2.0);
    this.maxLifeTimer = this.lifeTimer;

    // Tower refs for cache tracking and modifiers
    this.towerId = tower.id;
    this.towerRef = tower;
    this.towerModifiers = [...tower.modifiers];

    // For laser type — extend beam from tower through target
    this.range = tower.range;
    const dx = target.x - tower.x;
    const dy = target.y - tower.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const scale = this.range / dist;
    this.laserEndX = tower.x + dx * scale;
    this.laserEndY = tower.y + dy * scale;

    // For explosion
    this.currentRadius = 0;
    this.maxRadius = tower.aoeRadius || 50;

    // Crit (from IfElse)
    this.isCrit = false;
    this.critMultiplier = 1;

    // Modulo counter (from tower)
    this.triggerModulo = triggerModulo;
  }

  update(dt, enemies) {
    this.lifeTimer -= dt;
    if (this.lifeTimer <= 0) {
      this.dead = true;
      return;
    }

    if (this.type === 'bullet') {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 8) {
        this._applyHit(enemies);
        this.dead = true;
        return;
      }
      const move = this.speed * dt;
      this.x += (dx / dist) * move;
      this.y += (dy / dist) * move;
    } else if (this.type === 'laser') {
      if (!this.hasHit) {
        this._applyLaserHit(enemies);
        this.hasHit = true;
      }
    } else if (this.type === 'explosion') {
      const frac = 1 - (this.lifeTimer / this.maxLifeTimer);
      this.currentRadius = this.maxRadius * frac;
      if (!this.hasHit && frac > 0.3) {
        this._applyExplosionHit(enemies);
        this.hasHit = true;
      }
    }
  }

  _applyHit(enemies) {
    const target = enemies.find(e => e.id === this.targetId && !e.dead);
    if (!target) return;

    const baseDmg = this.isCrit ? this.damage * this.critMultiplier : this.damage;
    const mult = target.getDamageMultiplier(this.towerRef?.typeName, this.towerModifiers);
    const dmg = baseDmg * mult;
    target.takeDamage(dmg, this.armorPen);
    if (target.isBoss) target.applyOverflowInjection(this.damage);

    this._applyModifiers(target);
    this._updateCache(target.type);
  }

  _applyLaserHit(enemies) {
    for (const enemy of enemies) {
      if (enemy.dead || !enemy.isTargetable) continue;
      // Check if enemy is on the laser line
      const lineLen = Math.sqrt((this.laserEndX - this.x) ** 2 + (this.laserEndY - this.y) ** 2);
      if (lineLen === 0) continue;
      const t = ((enemy.x - this.x) * (this.laserEndX - this.x) + (enemy.y - this.y) * (this.laserEndY - this.y)) / (lineLen * lineLen);
      if (t < 0 || t > 1) continue;
      const projX = this.x + t * (this.laserEndX - this.x);
      const projY = this.y + t * (this.laserEndY - this.y);
      const dist = Math.sqrt((enemy.x - projX) ** 2 + (enemy.y - projY) ** 2);
      if (dist < 20) {
        const baseDmg = this.isCrit ? this.damage * this.critMultiplier : this.damage;
        const mult = enemy.getDamageMultiplier(this.towerRef?.typeName, this.towerModifiers);
        const dmg = baseDmg * mult;
        enemy.takeDamage(dmg, this.armorPen);
        if (enemy.isBoss) enemy.applyOverflowInjection(this.damage);
        this._applyModifiers(enemy);
      }
    }
  }

  _applyExplosionHit(enemies) {
    for (const enemy of enemies) {
      if (enemy.dead || !enemy.isTargetable) continue;
      const dx = enemy.x - this.targetX;
      const dy = enemy.y - this.targetY;
      if (Math.sqrt(dx * dx + dy * dy) <= this.aoeRadius) {
        const baseDmg = this.isCrit ? this.damage * this.critMultiplier : this.damage;
        const mult = enemy.getDamageMultiplier(this.towerRef?.typeName, this.towerModifiers);
        const dmg = baseDmg * mult;
        enemy.takeDamage(dmg, this.armorPen);
        if (enemy.isBoss) enemy.applyOverflowInjection(this.damage);
        this._applyModifiers(enemy);
      }
    }
  }

  _applyModifiers(enemy) {
    if (this.towerModifiers.includes('Sleep')) {
      const stats = MODIFIER_STATS.Sleep;
      enemy.applySlow(stats.slowAmount, stats.slowDuration);
    }
    if (this.towerModifiers.includes('Modulo') && this.triggerModulo) {
      const dur = MODIFIER_STATS.Modulo?.rootDuration || 2;
      enemy.applyRoot(dur);
    }
    // cout/Increment damage handled by getDamageMultiplier system
  }

  _updateCache(enemyType) {
    if (!this.towerRef) return;
    const tower = this.towerRef;
    if (tower.lastTargetType === enemyType) {
      tower.cacheStreak++;
    } else {
      tower.cacheStreak = 1;
      tower.lastTargetType = enemyType;
    }
    tower.cacheTimer = 3;
  }

  draw(renderer) {
    const alpha = Math.min(1, this.lifeTimer / this.maxLifeTimer * 2);

    if (this.type === 'bullet') {
      if (this.towerRef?.typeName === 'Bit') {
        const bit = this.id % 2 === 0 ? '0' : '1';
        renderer.ctx.save();
        renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);
        renderer.ctx.shadowBlur = 12;
        renderer.ctx.shadowColor = this.color;
        renderer.ctx.fillStyle = this.color;
        renderer.ctx.font = "bold 11px 'JetBrains Mono', monospace";
        renderer.ctx.textAlign = 'center';
        renderer.ctx.textBaseline = 'middle';
        renderer.ctx.fillText(bit, this.x, this.y);
        renderer.ctx.shadowBlur = 0;
        renderer.ctx.restore();
      } else {
        renderer.drawGlowCircle(this.x, this.y, 4, this.color, 10);
      }
    } else if (this.type === 'laser') {
      renderer.ctx.save();
      renderer.ctx.globalAlpha = alpha;
      renderer.drawLine(this.x, this.y, this.laserEndX, this.laserEndY, this.color, 3, 12);
      renderer.drawLine(this.x, this.y, this.laserEndX, this.laserEndY, '#fff', 1, 0);
      renderer.ctx.restore();
    } else if (this.type === 'explosion') {
      renderer.ctx.save();
      renderer.ctx.globalAlpha = alpha * 0.5;
      renderer.ctx.strokeStyle = this.color;
      renderer.ctx.lineWidth = 3;
      renderer.ctx.shadowBlur = 15;
      renderer.ctx.shadowColor = this.color;
      renderer.ctx.beginPath();
      renderer.ctx.arc(this.targetX, this.targetY, this.currentRadius, 0, Math.PI * 2);
      renderer.ctx.stroke();
      renderer.ctx.shadowBlur = 0;
      renderer.ctx.restore();
    }
  }
}
