import { GRID_SIZE, COLORS } from '../utils/constants.js';
import { TOWER_STATS, COMPLEXITY_ESCALATION, MODIFIER_STATS } from '../data/towerStats.js';

const MAX_MODIFIERS = 2;

let nextId = 0;

export class Tower {
  constructor(gridX, gridY, typeName) {
    this.id = nextId++;
    this.gridX = gridX;
    this.gridY = gridY;
    this.x = gridX * GRID_SIZE + GRID_SIZE / 2;
    this.y = gridY * GRID_SIZE + GRID_SIZE / 2;
    this.typeName = typeName;

    const stats = TOWER_STATS[typeName];
    this.name = stats.name;
    this.nameCn = stats.nameCn;
    this.baseDamage = stats.baseDamage;
    this.damage = stats.baseDamage;
    this.attackCooldown = stats.attackCooldown;
    this.cooldownTimer = 0;
    this.range = stats.range;
    this.color = stats.color;
    this.targetType = stats.targetType || null;
    this.pierce = stats.pierce || false;
    this.armorPen = stats.armorPen || false;
    this.aoe = stats.aoe || false;
    this.aoeRadius = stats.aoeRadius || 0;
    this.revealsCloaked = stats.revealsCloaked || false;
    this.isGC = stats.isGC || false;

    this.complexityClass = stats.complexity;
    this.complexityCost = stats.complexityCost;

    // Target priority (FIRST / LAST / HP_MIN)
    this.targetPriority = stats.targetPriority || 'FIRST';

    // Cache system
    this.lastTargetType = null;
    this.cacheStreak = 0;
    this.cacheTimer = 0;
    this.cacheBonus = 0;

    // Modifier system
    this.modifiers = [];
    this.selected = false;

    // Modulo counter
    this.hitCount = 0;

    // Queue ramp damage tracking (persists across targets, decays on idle)
    this.rampStreak = 0;
    this.rampDamage = stats.rampDamage || 0;
    this.rampCap = stats.rampCap || 0;
    this.rampDecayTimer = 0;

    // Visual
    this.angle = 0;
    this.fireFlash = 0;
  }

  get maxModifiers() { return MAX_MODIFIERS; }

  get canAddModifier() { return this.modifiers.length < MAX_MODIFIERS; }

  cyclePriority() {
    const priorities = ['FIRST', 'LAST', 'HP_MIN'];
    const idx = priorities.indexOf(this.targetPriority);
    this.targetPriority = priorities[(idx + 1) % priorities.length];
  }

  addModifier(modType) {
    if (this.modifiers.includes(modType)) return false;
    if (this.modifiers.length >= MAX_MODIFIERS) return false;
    this.modifiers.push(modType);

    if (modType === 'ForLoop') {
      this.attackCooldown /= 2;
      const esc = COMPLEXITY_ESCALATION[this.complexityClass];
      if (esc && esc.next) {
        this.complexityClass = esc.next;
        this.complexityCost = esc.cost;
      }
    } else if (modType === 'IfElse') {
      this.targetPriority = 'HP_MIN';
    } else if (modType === 'Reference') {
      this.armorPen = true;
    } else if (modType === 'Increment') {
      const bonus = MODIFIER_STATS.Increment?.damageBonus || 0;
      this.damage = this.baseDamage + bonus;
    }
    return true;
  }

  findTarget(enemies) {
    if (this.targetType === 'none') return null;

    const alive = enemies.filter(e => !e.dead && !e.reachedEnd && e.isTargetable);
    let inRange = alive.filter(e => {
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      return Math.sqrt(dx * dx + dy * dy) <= this.range;
    });

    if (inRange.length === 0) return null;

    if (this.targetPriority === 'FIRST') {
      return inRange.reduce((best, e) => e.distance > best.distance ? e : best);
    } else if (this.targetPriority === 'LAST') {
      return inRange.reduce((best, e) => e.distance < best.distance ? e : best);
    } else if (this.targetPriority === 'HP_MIN') {
      return inRange.reduce((best, e) => (e.hp / e.maxHP) < (best.hp / best.maxHP) ? e : best);
    }
    return inRange[0];
  }

  update(dt, enemies, projectileCallback) {
    if (this.isGC) return;

    // Queue ramp decay
    if (this.rampDamage > 0 && this.rampStreak > 0) {
      this.rampDecayTimer -= dt;
      if (this.rampDecayTimer <= 0) {
        this.rampStreak = Math.max(0, this.rampStreak - 1);
        this.rampDecayTimer = this.rampStreak > 0 ? 3.0 : 0;
        this.damage = this.baseDamage + this.rampStreak * this.rampDamage;
        if (this.modifiers.includes('Increment')) {
          this.damage += MODIFIER_STATS.Increment?.damageBonus || 0;
        }
      }
    }

    // Cache decay
    if (this.cacheTimer > 0) {
      this.cacheTimer -= dt;
      if (this.cacheTimer <= 0) {
        this.cacheStreak = 0;
        this.lastTargetType = null;
      }
    }

    // Effective cooldown with cache bonus
    const cacheMult = 1 + this.cacheBonus * Math.min(this.cacheStreak, 10);
    const effectiveCD = this.attackCooldown / cacheMult;

    if (this.cooldownTimer > 0) this.cooldownTimer -= dt;
    if (this.fireFlash > 0) this.fireFlash -= dt;

    const target = this.findTarget(enemies);
    if (target) {
      this.angle = Math.atan2(target.y - this.y, target.x - this.x);
      if (this.cooldownTimer <= 0) {
        this.cooldownTimer = effectiveCD;
        this.fireFlash = 0.1;
        this.hitCount++;
        const triggerModulo = this.modifiers.includes('Modulo') && this.hitCount % 5 === 0;

        // Queue ramp damage: persists across targets, decays after 3s idle
        if (this.rampDamage > 0) {
          this.rampStreak = Math.min(this.rampStreak + 1, this.rampCap);
          this.rampDecayTimer = 3.0;
          this.damage = this.baseDamage + this.rampStreak * this.rampDamage;
          if (this.modifiers.includes('Increment')) {
            this.damage += MODIFIER_STATS.Increment?.damageBonus || 0;
          }
        }

        projectileCallback(this, target, triggerModulo);
      }
    }
  }

  draw(renderer) {
    const half = GRID_SIZE / 2 - 2;
    const glowColor = this.fireFlash > 0 ? '#fff' : this.color;

    renderer.ctx.save();
    renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);

    const bodyColor = '#24283B';
    const borderColor = glowColor;

    renderer.ctx.shadowBlur = this.selected ? 15 : 8;
    renderer.ctx.shadowColor = borderColor;
    renderer.ctx.fillStyle = bodyColor;
    renderer.ctx.fillRect(this.x - half, this.y - half, half * 2, half * 2);
    renderer.ctx.strokeStyle = borderColor;
    renderer.ctx.lineWidth = 2;
    renderer.ctx.strokeRect(this.x - half, this.y - half, half * 2, half * 2);

    if (this.typeName === 'Bit') {
      renderer.ctx.fillStyle = '#11131C';
      renderer.ctx.fillRect(this.x - 10, this.y - 10, 20, 20);
      renderer.ctx.strokeStyle = this.color;
      renderer.ctx.lineWidth = 1;
      renderer.ctx.strokeRect(this.x - 10, this.y - 10, 20, 20);
      renderer.ctx.fillStyle = this.color;
      renderer.ctx.font = "bold 10px 'JetBrains Mono', monospace";
      renderer.ctx.textAlign = 'center';
      renderer.ctx.textBaseline = 'middle';
      renderer.ctx.fillText('01', this.x, this.y);
      renderer.ctx.globalAlpha = 0.45;
      renderer.ctx.fillText('1', this.x - 12, this.y - 13);
      renderer.ctx.fillText('0', this.x + 12, this.y + 13);
      renderer.ctx.globalAlpha = 1;
    } else if (this.typeName === 'QuickIndex') {
      renderer.ctx.fillStyle = '#11131C';
      renderer.ctx.fillRect(this.x - 11, this.y - 11, 22, 22);
      renderer.ctx.strokeStyle = this.color;
      renderer.ctx.lineWidth = 1;
      renderer.ctx.strokeRect(this.x - 11, this.y - 11, 22, 22);
      renderer.ctx.fillStyle = this.color;
      renderer.ctx.font = "bold 10px 'JetBrains Mono', monospace";
      renderer.ctx.textAlign = 'center';
      renderer.ctx.textBaseline = 'middle';
      renderer.ctx.fillText('#', this.x, this.y);
    }

    if (this.fireFlash > 0) {
      renderer.ctx.strokeStyle = '#fff';
      renderer.ctx.lineWidth = 1;
      renderer.ctx.globalAlpha = 0.8;
      renderer.ctx.strokeRect(this.x - half - 3, this.y - half - 3, half * 2 + 6, half * 2 + 6);
      renderer.ctx.globalAlpha = 1;
    }

    // Assert tower: draw detection circle
    if (this.revealsCloaked) {
      renderer.ctx.shadowColor = COLORS.ASSERT_GLOW;
      renderer.ctx.shadowBlur = 15;
      renderer.ctx.strokeStyle = COLORS.ASSERT_GLOW;
      renderer.ctx.lineWidth = 1.5;
      renderer.ctx.globalAlpha = 0.25 + Math.sin(Date.now() / 600) * 0.15;
      renderer.ctx.beginPath();
      renderer.ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
      renderer.ctx.stroke();
      renderer.ctx.globalAlpha = 1;
    }

    if (this.typeName !== 'Bit') {
      const barrelLen = half * 0.8;
      renderer.ctx.strokeStyle = glowColor;
      renderer.ctx.lineWidth = 3;
      renderer.ctx.beginPath();
      renderer.ctx.moveTo(this.x, this.y);
      renderer.ctx.lineTo(this.x + Math.cos(this.angle) * barrelLen, this.y + Math.sin(this.angle) * barrelLen);
      renderer.ctx.stroke();
    } else {
      const pulseLen = half * 0.65;
      renderer.ctx.strokeStyle = glowColor;
      renderer.ctx.lineWidth = 2;
      renderer.ctx.beginPath();
      renderer.ctx.moveTo(this.x + Math.cos(this.angle) * 8, this.y + Math.sin(this.angle) * 8);
      renderer.ctx.lineTo(this.x + Math.cos(this.angle) * pulseLen, this.y + Math.sin(this.angle) * pulseLen);
      renderer.ctx.stroke();
    }

    renderer.ctx.shadowBlur = 0;

    // Complexity label
    renderer.ctx.fillStyle = this.color;
    renderer.ctx.font = "bold 9px 'JetBrains Mono', monospace";
    renderer.ctx.textAlign = 'center';
    renderer.ctx.textBaseline = 'middle';
    renderer.ctx.fillText(this.complexityClass, this.x, this.y - half - 8);

    // Modifier indicators
    if (this.modifiers.length > 0) {
      const modStr = this.modifiers.map(m => {
        if (m === 'ForLoop') return 'F';
        if (m === 'IfElse') return 'I';
        if (m === 'Sleep') return 'Z';
        if (m === 'Modulo') return '%';
        if (m === 'Increment') return '++';
        if (m === 'cout') return 'C';
        if (m === 'Reference') return '&';
        return m[0];
      }).join('');
      renderer.ctx.fillStyle = '#E0AF68';
      renderer.ctx.fillText(modStr, this.x, this.y + half + 10);
    }

    // Assert label
    if (this.revealsCloaked) {
      renderer.ctx.fillStyle = COLORS.ASSERT_GLOW;
      renderer.ctx.font = "bold 8px 'JetBrains Mono', monospace";
      renderer.ctx.fillText('ASSERT', this.x, this.y + half + 20);
    }

    renderer.ctx.restore();

    // Range circle when selected
    if (this.selected) {
      renderer.ctx.save();
      renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);
      renderer.ctx.strokeStyle = this.color;
      renderer.ctx.lineWidth = 1;
      renderer.ctx.globalAlpha = 0.2;
      renderer.ctx.beginPath();
      renderer.ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
      renderer.ctx.stroke();
      renderer.ctx.globalAlpha = 1;
      renderer.ctx.restore();
    }
  }

  getInfo() {
    const priorityLabel = { FIRST: 'FIRST', LAST: 'LAST', HP_MIN: 'HP_MIN' };
    return {
      title: `// ${this.nameCn} {`,
      complexity: `  complexity: ${this.complexityClass}(${this.complexityCost}s) | priority: ${priorityLabel[this.targetPriority] || this.targetPriority}`,
      modifiers: `  mods: [${this.modifiers.length > 0 ? this.modifiers.join(', ') : 'none'}]`,
      damage: `  dmg: ${this.damage} | speed: ${(1 / this.attackCooldown).toFixed(1)}/s }`,
    };
  }
}
