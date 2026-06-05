import { CHARACTERS } from '../data/chapters.js';

export class DialogueSystem {
  constructor(dialogueOverlay, onComplete) {
    this.overlay = dialogueOverlay;
    this.onComplete = onComplete;
    this.queue = [];
    this.currentIndex = 0;
    this.isTyping = false;
    this.typeTimer = 0;
    this.typeSpeed = 0.03;
    this.displayedChars = 0;
    this.currentText = '';
    this._finished = false;

    // Stable bound handlers (created once, never recreated)
    this._onClick = (e) => {
      if (e.target.id === 'dialogue-skip') return;
      this._advance();
    };
    this._onSkip = () => this._skipAll();
  }

  start(dialogueArray, playerName) {
    this.queue = dialogueArray.map(d => ({
      ...d,
      text: d.text.replace(/\{username\}/g, playerName || 'New_Instance'),
    }));
    this.currentIndex = 0;
    this._finished = false;
    this.overlay.classList.remove('hidden');
    this._showEntry(this.currentIndex);

    // Use stable references — no accumulation
    this.overlay.removeEventListener('click', this._onClick);
    this.overlay.addEventListener('click', this._onClick);

    const skipBtn = document.getElementById('dialogue-skip');
    if (skipBtn) {
      skipBtn.removeEventListener('click', this._onSkip);
      skipBtn.addEventListener('click', this._onSkip);
    }
  }

  _showEntry(index) {
    if (index >= this.queue.length) {
      this._finish();
      return;
    }
    const entry = this.queue[index];
    const speaker = CHARACTERS[entry.speaker] || CHARACTERS['player'];

    const speakerName = entry.speaker === 'player'
      ? (document.getElementById('username-input')?.value || 'New_Instance')
      : speaker.name;
    document.getElementById('dialogue-speaker').textContent =
      `${speakerName}${speaker.title ? ' · ' + speaker.title : ''}`;

    const leftAv = document.getElementById('dialogue-avatar-left');
    const rightAv = document.getElementById('dialogue-avatar-right');
    const spriteL = document.getElementById('avatar-sprite-left');
    const spriteR = document.getElementById('avatar-sprite-right');
    const nameL = document.getElementById('avatar-name-left');
    const nameR = document.getElementById('avatar-name-right');

    leftAv.classList.remove('active');
    rightAv.classList.remove('active');
    spriteL.className = 'avatar-sprite';
    spriteR.className = 'avatar-sprite';

    if (entry.avatarSide === 'left') {
      spriteL.classList.add(speaker.avatarClass);
      spriteL.textContent = speaker.avatarEmoji;
      nameL.textContent = speakerName;
      leftAv.classList.add('active');
    } else {
      spriteR.classList.add(speaker.avatarClass);
      spriteR.textContent = speaker.avatarEmoji;
      nameR.textContent = speakerName;
      rightAv.classList.add('active');
    }

    this.currentText = entry.text;
    this.displayedChars = 0;
    this.isTyping = true;
    this.typeTimer = 0;
    document.getElementById('dialogue-text').textContent = '';
    document.querySelector('.dialogue-continue').style.display = 'none';
  }

  _advance() {
    if (this._finished) return;
    if (this.isTyping) {
      this.displayedChars = this.currentText.length;
      document.getElementById('dialogue-text').textContent = this.currentText;
      this.isTyping = false;
      document.querySelector('.dialogue-continue').style.display = 'block';
      return;
    }
    this.currentIndex++;
    this._showEntry(this.currentIndex);
  }

  _skipAll() {
    if (this._finished) return;
    this.isTyping = false;
    this._finish();
  }

  _finish() {
    if (this._finished) return;
    this._finished = true;
    this.isTyping = false;
    this.overlay.classList.add('hidden');
    this.overlay.removeEventListener('click', this._onClick);

    const skipBtn = document.getElementById('dialogue-skip');
    if (skipBtn) skipBtn.removeEventListener('click', this._onSkip);

    if (this.onComplete) {
      const cb = this.onComplete;
      this.onComplete = null;
      cb();
    }
  }

  update(dt) {
    if (!this.isTyping) return;
    this.typeTimer += dt;
    while (this.typeTimer >= this.typeSpeed && this.displayedChars < this.currentText.length) {
      this.typeTimer -= this.typeSpeed;
      this.displayedChars++;
    }
    document.getElementById('dialogue-text').textContent =
      this.currentText.substring(0, this.displayedChars);
    if (this.displayedChars >= this.currentText.length) {
      this.isTyping = false;
      document.querySelector('.dialogue-continue').style.display = 'block';
    }
  }

  get isActive() {
    return !this.overlay.classList.contains('hidden');
  }
}
