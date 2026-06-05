export class Path {
  constructor(waypoints) {
    this.waypoints = waypoints;
    this.segments = [];
    this.totalLength = 0;
    this._buildSegments();
  }

  _buildSegments() {
    for (let i = 1; i < this.waypoints.length; i++) {
      const dx = this.waypoints[i].x - this.waypoints[i - 1].x;
      const dy = this.waypoints[i].y - this.waypoints[i - 1].y;
      const len = Math.sqrt(dx * dx + dy * dy);
      this.segments.push({ dx, dy, len, startIndex: i - 1 });
      this.totalLength += len;
    }
  }

  getPositionAtDistance(dist) {
    if (dist <= 0) return { ...this.waypoints[0] };
    if (dist >= this.totalLength) return { ...this.waypoints[this.waypoints.length - 1] };

    let traveled = 0;
    for (const seg of this.segments) {
      if (traveled + seg.len >= dist) {
        const t = (dist - traveled) / seg.len;
        const start = this.waypoints[seg.startIndex];
        return {
          x: start.x + seg.dx * t,
          y: start.y + seg.dy * t,
        };
      }
      traveled += seg.len;
    }
    return { ...this.waypoints[this.waypoints.length - 1] };
  }

  getProgressFraction(dist) {
    return Math.min(dist / this.totalLength, 1);
  }

  isAtEnd(dist) {
    return dist >= this.totalLength;
  }
}
