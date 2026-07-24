import { COLORS, GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.shakeOffset = { x: 0, y: 0 };
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeTimer = 0;
  }

  clear() {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.fillStyle = COLORS.BG;
    this.ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);
    this.ctx.restore();
  }

  drawGrid() {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);

    const gradient = this.ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#161824');
    gradient.addColorStop(0.55, '#1A1B26');
    gradient.addColorStop(1, '#11131C');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.strokeStyle = COLORS.GRID;
    this.ctx.lineWidth = 0.5;
    this.ctx.globalAlpha = 0.13;
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, CANVAS_HEIGHT);
      this.ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CANVAS_WIDTH, y);
      this.ctx.stroke();
    }

    this.ctx.globalAlpha = 0.05;
    this.ctx.strokeStyle = COLORS.PATH_ACTIVE;
    for (let y = 18; y < CANVAS_HEIGHT; y += 80) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CANVAS_WIDTH, y);
      this.ctx.stroke();
    }

    this.ctx.globalAlpha = 0.22;
    this.ctx.fillStyle = COLORS.TEXT_DIM;
    this.ctx.font = "8px 'JetBrains Mono', monospace";
    for (let y = GRID_SIZE; y < CANVAS_HEIGHT; y += GRID_SIZE * 4) {
      const label = `0x${(y * 16).toString(16).toUpperCase().padStart(4, '0')}`;
      this.ctx.fillText(label, 8, y - 8);
    }

    this.ctx.globalAlpha = 1;
    this.ctx.restore();
  }

  drawRect(x, y, w, h, color, filled = true) {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    if (filled) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(x, y, w, h);
    } else {
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, y, w, h);
    }
    this.ctx.restore();
  }

  drawText(text, x, y, color = COLORS.TEXT, size = 12, align = 'left') {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px 'JetBrains Mono', monospace`;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x, y);
    this.ctx.restore();
  }

  drawGlowRect(x, y, w, h, color, blur = 10) {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.shadowBlur = blur;
    this.ctx.shadowColor = color;
    this.ctx.fillStyle = color;
    this.ctx.globalAlpha = 0.6;
    this.ctx.fillRect(x, y, w, h);
    this.ctx.globalAlpha = 1;
    this.ctx.shadowBlur = 0;
    this.ctx.restore();
  }

  drawGlowCircle(x, y, r, color, blur = 10) {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.shadowBlur = blur;
    this.ctx.shadowColor = color;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
    this.ctx.restore();
  }

  drawLine(x1, y1, x2, y2, color, width = 2, blur = 0) {
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    if (blur > 0) {
      this.ctx.shadowBlur = blur;
      this.ctx.shadowColor = color;
    }
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;
    this.ctx.restore();
  }

  drawPath(waypoints) {
    if (waypoints.length < 2) return;
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);

    this.ctx.strokeStyle = '#0F111A';
    this.ctx.lineWidth = GRID_SIZE + 10;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.globalAlpha = 0.85;
    this.ctx.beginPath();
    this.ctx.moveTo(waypoints[0].x, waypoints[0].y);
    for (let i = 1; i < waypoints.length; i++) {
      this.ctx.lineTo(waypoints[i].x, waypoints[i].y);
    }
    this.ctx.stroke();

    this.ctx.strokeStyle = COLORS.PATH;
    this.ctx.lineWidth = GRID_SIZE - 4;
    this.ctx.globalAlpha = 0.42;
    this.ctx.beginPath();
    this.ctx.moveTo(waypoints[0].x, waypoints[0].y);
    for (let i = 1; i < waypoints.length; i++) {
      this.ctx.lineTo(waypoints[i].x, waypoints[i].y);
    }
    this.ctx.stroke();

    this.ctx.strokeStyle = COLORS.PATH_ACTIVE;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([12, 10]);
    this.ctx.lineDashOffset = -Date.now() / 80;
    this.ctx.globalAlpha = 0.75;
    this.ctx.shadowBlur = 8;
    this.ctx.shadowColor = COLORS.PATH_ACTIVE;
    this.ctx.beginPath();
    this.ctx.moveTo(waypoints[0].x, waypoints[0].y);
    for (let i = 1; i < waypoints.length; i++) {
      this.ctx.lineTo(waypoints[i].x, waypoints[i].y);
    }
    this.ctx.stroke();

    this.ctx.setLineDash([]);
    this.ctx.shadowBlur = 0;
    this.ctx.globalAlpha = 1;
    this.ctx.restore();
  }

  drawCodePathNodes(nodes = []) {
    if (!nodes.length) return;
    const kindStyles = {
      in: { badge: 'IN', color: '#7AA2F7' },
      loop: { badge: 'FOR', color: '#E0AF68' },
      process: { badge: 'PROC', color: '#BB9AF7' },
      index: { badge: 'IDX', color: '#73DACA' },
      out: { badge: 'OUT', color: '#F7768E' },
    };

    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.font = "10px 'JetBrains Mono', monospace";
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (const node of nodes) {
      const style = kindStyles[node.kind] || { badge: 'NODE', color: node.color || COLORS.PATH_ACTIVE };
      const color = node.color || style.color;
      const label = node.label;
      const badgeW = Math.max(28, style.badge.length * 7 + 10);
      const labelW = Math.max(62, label.length * 8 + 18);
      const w = badgeW + labelW;
      const h = 26;
      const x = node.x - w / 2;
      const y = node.y - h / 2;

      this.ctx.fillStyle = 'rgba(15, 17, 26, 0.9)';
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 1.5;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = color;
      this.ctx.fillRect(x, y, w, h);
      this.ctx.strokeRect(x, y, w, h);
      this.ctx.shadowBlur = 0;

      this.ctx.fillStyle = color;
      this.ctx.globalAlpha = 0.2;
      this.ctx.fillRect(x, y, badgeW, h);
      this.ctx.globalAlpha = 1;
      this.ctx.fillStyle = color;
      this.ctx.fillText(style.badge, x + badgeW / 2, node.y);
      this.ctx.fillStyle = COLORS.TEXT;
      this.ctx.fillText(label, x + badgeW + labelW / 2, node.y);
    }

    this.ctx.restore();
  }

  shake(intensity = 6, duration = 0.3) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  updateShake(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const factor = this.shakeTimer / this.shakeDuration;
      const mag = this.shakeIntensity * factor;
      this.shakeOffset.x = (Math.random() - 0.5) * mag * 2;
      this.shakeOffset.y = (Math.random() - 0.5) * mag * 2;
    } else {
      this.shakeOffset.x = 0;
      this.shakeOffset.y = 0;
    }
  }

  drawTowerPlacementPreview(gridX, gridY, valid) {
    const x = gridX * GRID_SIZE;
    const y = gridY * GRID_SIZE;
    const color = valid ? COLORS.SAFE : COLORS.ERROR;
    this.ctx.save();
    this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    this.ctx.globalAlpha = 0.3;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, GRID_SIZE, GRID_SIZE);
    this.ctx.globalAlpha = 1;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x, y, GRID_SIZE, GRID_SIZE);
    this.ctx.restore();
  }
}
