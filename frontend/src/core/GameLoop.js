import { FIXED_DT, STATE } from '../utils/constants.js';

export class GameLoop {
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.state = STATE.MENU;
    this.accumulator = 0;
    this.lastTime = 0;
    this.running = false;
    this._rafId = null;
    this.speedMultiplier = 1;
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this._tick(this.lastTime);
  }

  stop() {
    this.running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  setState(newState) {
    this.state = newState;
  }

  _tick(now) {
    if (!this.running) return;
    this._rafId = requestAnimationFrame((t) => this._tick(t));

    if (this.state !== STATE.BATTLE_MODE) {
      this.renderFn(0);
      return;
    }

    let frameTime = (now - this.lastTime) / 1000;
    this.lastTime = now;

    // Apply speed multiplier
    frameTime *= this.speedMultiplier;

    // Clamp to avoid spiral of death (scale clamp with speed)
    const maxFrame = 0.25 * this.speedMultiplier;
    if (frameTime > maxFrame) frameTime = maxFrame;

    this.accumulator += frameTime;
    while (this.accumulator >= FIXED_DT) {
      this.updateFn(FIXED_DT);
      this.accumulator -= FIXED_DT;
    }

    this.renderFn(this.accumulator / FIXED_DT);
  }
}
