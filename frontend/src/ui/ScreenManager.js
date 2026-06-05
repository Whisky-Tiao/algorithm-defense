// Centralized screen visibility controller
export class ScreenManager {
  constructor() {
    this.screens = {};
    this.activeScreen = null;
  }

  register(id, element) {
    this.screens[id] = element;
  }

  show(id) {
    // Hide current
    if (this.activeScreen && this.screens[this.activeScreen]) {
      this.screens[this.activeScreen].classList.add('hidden');
    }
    // Show target
    if (this.screens[id]) {
      this.screens[id].classList.remove('hidden');
      this.activeScreen = id;
    }
  }

  hide(id) {
    if (this.screens[id]) {
      this.screens[id].classList.add('hidden');
      if (this.activeScreen === id) this.activeScreen = null;
    }
  }

  hideAll(except = []) {
    for (const [id, el] of Object.entries(this.screens)) {
      if (!except.includes(id)) el.classList.add('hidden');
    }
    this.activeScreen = except.length === 1 ? except[0] : null;
  }
}
