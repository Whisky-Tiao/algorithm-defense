export class ComplexityManager {
  constructor(maxSlots) {
    this.maxSlots = maxSlots;
    this.usedSlots = 0;
    this.towers = [];
    this.cooldownSlots = []; // { gridX, gridY, timer }
    this.GC_COOLDOWN = 5; // seconds
  }

  getRemaining() {
    return this.maxSlots - this.usedSlots;
  }

  canAfford(cost) {
    return this.usedSlots + cost <= this.maxSlots;
  }

  canPlaceAt(gridX, gridY) {
    return !this.cooldownSlots.some(s => s.gridX === gridX && s.gridY === gridY);
  }

  register(tower) {
    this.towers.push(tower);
    this.usedSlots += tower.complexityCost;
  }

  unregister(tower) {
    const idx = this.towers.indexOf(tower);
    if (idx !== -1) {
      this.towers.splice(idx, 1);
      this.usedSlots -= tower.complexityCost;
    }
    // Start GC cooldown on this cell
    this.cooldownSlots.push({
      gridX: tower.gridX,
      gridY: tower.gridY,
      timer: this.GC_COOLDOWN,
    });
  }

  updateCooldowns(dt) {
    for (const slot of this.cooldownSlots) {
      slot.timer -= dt;
    }
    this.cooldownSlots = this.cooldownSlots.filter(s => s.timer > 0);
  }

  updateTowerCost(tower, newCost) {
    const diff = newCost - tower.complexityCost;
    if (this.usedSlots + diff > this.maxSlots) return false;
    this.usedSlots += diff;
    tower.complexityCost = newCost;
    return true;
  }

  getUsageFraction() {
    return this.usedSlots / this.maxSlots;
  }
}
