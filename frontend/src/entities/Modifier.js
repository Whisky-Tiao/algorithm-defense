import { MODIFIER_STATS } from '../data/towerStats.js';

export class Modifier {
  constructor(type) {
    this.type = type;
    const stats = MODIFIER_STATS[type];
    this.name = stats.name;
    this.nameCn = stats.nameCn;
    this.color = stats.color;
    this.description = stats.description;
  }

  draw(renderer, x, y) {
    renderer.drawGlowRect(x - 12, y - 12, 24, 24, this.color, 6);
    const label = this.type === 'ForLoop' ? 'F' : '?';
    renderer.drawText(label, x, y, '#fff', 12, 'center');
  }
}
