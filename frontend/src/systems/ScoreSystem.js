export class ScoreSystem {
  constructor() {
    this.kills = 0;
    this.score = 0;
    this.startTime = 0;
    this.elapsedTime = 0;
  }

  start() {
    this.startTime = Date.now();
  }

  addKill(reward) {
    this.kills++;
    this.score += reward;
  }

  update() {
    this.elapsedTime = (Date.now() - this.startTime) / 1000;
  }

  finalize(complexityManager) {
    this.update();
    // Efficiency bonus: fewer slots used = more bonus
    const efficiency = 1 - complexityManager.getUsageFraction();
    const efficiencyBonus = Math.floor(efficiency * 500);
    // Time bonus
    const timeBonus = Math.max(0, Math.floor((300 - this.elapsedTime) * 2));
    this.score += efficiencyBonus + timeBonus;
    return {
      kills: this.kills,
      score: this.score,
      time: Math.floor(this.elapsedTime),
      efficiencyBonus,
      timeBonus,
    };
  }

  getDisplayScore() {
    return `Score: ${this.score}`;
  }
}
