import { COMPLEXITY_ESCALATION } from '../data/towerStats.js';

export class UpgradeSystem {
  constructor(complexityManager) {
    this.complexityManager = complexityManager;
    this.cpuLevel = 0;
    this.l1CacheLevel = 0;
    this.l2CacheLevel = 0;
    this.points = 0;
  }

  addPoints(pts) {
    this.points += pts;
  }

  // Apply modifier to tower, returns true if successful
  applyModifier(tower, modType) {
    if (tower.modifiers.includes(modType)) return false;

    if (modType === 'ForLoop') {
      const esc = COMPLEXITY_ESCALATION[tower.complexityClass];
      if (!esc || !esc.next) return false; // Already maxed
      const newCost = esc.cost;
      const diff = newCost - tower.complexityCost;
      if (!this.complexityManager.canAfford(this.complexityManager.usedSlots + diff)) {
        return false; // Would exceed budget
      }
      tower.addModifier('ForLoop');
      this.complexityManager.usedSlots += diff;
      return true;
    } else if (modType === 'IfElse') {
      tower.addModifier('IfElse');
      return true;
    } else if (modType === 'Sleep') {
      tower.addModifier('Sleep');
      return true;
    } else if (modType === 'Modulo') {
      tower.addModifier('Modulo');
      return true;
    } else if (modType === 'Increment') {
      tower.addModifier('Increment');
      return true;
    } else if (modType === 'cout') {
      tower.addModifier('cout');
      return true;
    } else if (modType === 'Reference') {
      tower.addModifier('Reference');
      return true;
    }
    return false;
  }

  // Hardware upgrades
  upgradeCPU() {
    const cost = (this.cpuLevel + 1) * 100;
    if (this.points < cost) return false;
    this.points -= cost;
    this.cpuLevel++;
    this.complexityManager.maxSlots += 2;
    return true;
  }

  upgradeL1Cache() {
    const cost = (this.l1CacheLevel + 1) * 80;
    if (this.points < cost) return false;
    this.points -= cost;
    this.l1CacheLevel++;
    return true;
  }

  upgradeL2Cache() {
    const cost = (this.l2CacheLevel + 1) * 80;
    if (this.points < cost) return false;
    this.points -= cost;
    this.l2CacheLevel++;
    return true;
  }
}
