export const Collision = {
  distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  },

  pointInRect(px, py, rx, ry, rw, rh) {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
  },

  linePointDistance(lx1, ly1, lx2, ly2, px, py) {
    const dx = lx2 - lx1;
    const dy = ly2 - ly1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return this.distance(lx1, ly1, px, py);
    let t = ((px - lx1) * dx + (py - ly1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = lx1 + t * dx;
    const projY = ly1 + t * dy;
    return this.distance(px, py, projX, projY);
  },

  // Check if a line segment intersects a circle (for Array tower pierce)
  lineIntersectsCircle(lx1, ly1, lx2, ly2, cx, cy, radius) {
    return this.linePointDistance(lx1, ly1, lx2, ly2, cx, cy) <= radius;
  },
};
