import { GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.gridX = 0;
    this.gridY = 0;
    this.clicked = false;
    this.rightClicked = false;
    this.mouseDown = false;
    this.mouseUp = false;
    this.mouseDownGridX = 0;
    this.mouseDownGridY = 0;
    this.mouseDownX = 0;
    this.mouseDownY = 0;
    this.keys = {};
    this._onClickHandlers = [];
    this._onMouseDownHandlers = [];
    this._onMouseUpHandlers = [];
    this._onKeyHandlers = {};

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const scaleY = CANVAS_HEIGHT / rect.height;
      this.mouseX = (e.clientX - rect.left) * scaleX;
      this.mouseY = (e.clientY - rect.top) * scaleY;
      this.gridX = Math.floor(this.mouseX / GRID_SIZE);
      this.gridY = Math.floor(this.mouseY / GRID_SIZE);
    });

    canvas.addEventListener('mousedown', (e) => {
      this.mouseDown = true;
      this.mouseDownGridX = this.gridX;
      this.mouseDownGridY = this.gridY;
      this.mouseDownX = this.mouseX;
      this.mouseDownY = this.mouseY;
      for (const handler of this._onMouseDownHandlers) {
        handler(this.gridX, this.gridY, this.mouseX, this.mouseY);
      }
    });

    canvas.addEventListener('mouseup', (e) => {
      this.mouseUp = true;
      for (const handler of this._onMouseUpHandlers) {
        handler(this.gridX, this.gridY, this.mouseX, this.mouseY);
      }
    });

    canvas.addEventListener('click', (e) => {
      this.clicked = true;
      for (const handler of this._onClickHandlers) {
        handler(this.gridX, this.gridY, this.mouseX, this.mouseY);
      }
    });

    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.rightClicked = true;
    });

    window.addEventListener('keydown', (e) => {
      this.keys[e.key] = true;
      if (this._onKeyHandlers[e.key]) {
        for (const handler of this._onKeyHandlers[e.key]) {
          handler(e);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
  }

  onClick(handler) {
    this._onClickHandlers.push(handler);
  }

  onMouseDown(handler) {
    this._onMouseDownHandlers.push(handler);
  }

  onMouseUp(handler) {
    this._onMouseUpHandlers.push(handler);
  }

  onKey(key, handler) {
    if (!this._onKeyHandlers[key]) this._onKeyHandlers[key] = [];
    this._onKeyHandlers[key].push(handler);
  }

  isInBounds() {
    return this.mouseX >= 0 && this.mouseX < CANVAS_WIDTH &&
           this.mouseY >= 0 && this.mouseY < CANVAS_HEIGHT;
  }

  endFrame() {
    this.clicked = false;
    this.rightClicked = false;
    this.mouseDown = false;
    this.mouseUp = false;
  }
}
