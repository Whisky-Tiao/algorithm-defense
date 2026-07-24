import { TOWER_CARDS, MODIFIER_CARDS } from '../data/towerStats.js';

export class PrepScreen {
  constructor() {
    this.selectedCards = [];
    this.level = null;
    this.onStart = null;
  }

  // Returns the HTML elements for enemy intel badges
  _renderEnemyIntel(intel) {
    if (!intel) return;
    const typesEl = document.getElementById('intel-types');
    const hintsEl = document.getElementById('intel-hints');
    if (!typesEl || !hintsEl) return;

    typesEl.innerHTML = '';
    hintsEl.innerHTML = '';

    const enemyColors = {
      CharBug: '#F7768E',
      StackOverflowBug: '#FF9E64',
      BufferOverflowBug: '#E0AF68',
      QueueUnderflowBug: '#7DCFFF',
      StringSnake: '#BB9AF7',
      NullPointer: '#565F89',
      MemoryLeak: '#9ECE6A',
      DanglingPointer: '#565F89',
      RaceCondition: '#E0AF68',
      IntOverflowBoss: '#F7768E',
    };

    for (const t of intel.types) {
      const badge = document.createElement('span');
      badge.className = 'intel-type-badge';
      badge.style.background = (enemyColors[t] || '#565F89') + '22';
      badge.style.color = enemyColors[t] || '#565F89';
      badge.textContent = t;
      typesEl.appendChild(badge);
    }

    for (const hint of (intel.hints || [])) {
      const li = document.createElement('li');
      li.textContent = hint;
      hintsEl.appendChild(li);
    }

    document.getElementById('enemy-intel-panel').classList.remove('hidden');
  }

  _hideEnemyIntel() {
    document.getElementById('enemy-intel-panel').classList.add('hidden');
  }

  _renderCodeSnippet(snippet) {
    const panel = document.getElementById('code-snippet-panel');
    const title = document.getElementById('code-snippet-title');
    const code = document.getElementById('code-snippet-before');
    const meta = document.getElementById('code-snippet-meta');
    const goal = document.getElementById('code-snippet-goal');
    if (!panel || !title || !code || !meta || !goal) return;

    title.textContent = `[${snippet.language || 'code'}] ${snippet.title || 'code path'}`;
    code.textContent = (snippet.before || []).join('\n');
    meta.textContent = snippet.complexityBefore ? `current complexity: ${snippet.complexityBefore}` : '';
    goal.textContent = snippet.goal ? `goal: ${snippet.goal}` : '';
    panel.classList.remove('hidden');
  }

  _hideCodeSnippet() {
    const panel = document.getElementById('code-snippet-panel');
    if (panel) panel.classList.add('hidden');
  }

  // Show the prep screen for a given level
  show(level, unlockedTowers, unlockedMods, onStart) {
    this.level = level;
    this.onStart = onStart;
    this.selectedCards = [];

    document.getElementById('cs-cmd-title').textContent = '--' + (level.title || 'mission').replace(/\s+/g, '-').toLowerCase();
    document.getElementById('cs-subtitle').textContent = '// ' + (level.intro || '');
    if (level.codeSnippet) {
      this._renderCodeSnippet(level.codeSnippet);
    } else {
      this._hideCodeSnippet();
    }

    const grid = document.getElementById('cs-grid');
    grid.innerHTML = '';

    if (level.type === 'tutorial' && level.lockedDeck) {
      for (const card of level.lockedDeck) {
        this.selectedCards.push({ ...card });
        const def = card.isMod ? MODIFIER_CARDS[card.id] : TOWER_CARDS[card.id];
        if (!def) continue;
        const el = this._createCardEl(card.id, card.isMod, def, true);
        grid.appendChild(el);
      }
      document.getElementById('cs-count').innerHTML = '卡组已锁定 <span>(教学关)</span>';
      document.getElementById('btn-start-level').disabled = false;
      this._hideEnemyIntel();
    } else {
      for (const cardId of level.availableTowers) {
        if (!unlockedTowers.includes(cardId)) continue;
        const def = TOWER_CARDS[cardId];
        if (!def) continue;
        const el = this._createCardEl(cardId, false, def, false);
        grid.appendChild(el);
      }
      for (const cardId of level.availableModifiers) {
        if (!unlockedMods.includes(cardId)) continue;
        const def = MODIFIER_CARDS[cardId];
        if (!def) continue;
        const el = this._createCardEl(cardId, true, def, false);
        grid.appendChild(el);
      }
      this._updateCount();

      if (level.type === 'challenge' && level.enemyIntel) {
        this._renderEnemyIntel(level.enemyIntel);
      } else {
        this._hideEnemyIntel();
      }
    }

    document.getElementById('card-select-screen').classList.remove('hidden');
  }

  _createCardEl(cardId, isMod, def, locked) {
    const el = document.createElement('div');
    el.className = 'cs-card' + (locked ? ' selected locked' : '');
    el.dataset.cardId = cardId;
    el.dataset.isMod = isMod ? '1' : '0';

    const costColor = def.color || '#565F89';
    const costLabel = isMod ? 'Mod' : ('O(' + (def.complexity || '?') + ')');

    el.innerHTML = `
      <span class="cs-check">${locked ? '#' : '[ ]'}</span>
      <span class="cs-icon" style="color:${costColor}">${isMod ? '◇' : '⬡'}</span>
      <span class="cs-name">${def.nameCn || def.name}</span>
      <span class="cs-cost" style="color:${costColor}">${costLabel}</span>
      <span class="cs-meta">${def.description || ''}</span>
    `;
    if (!locked) {
      el.addEventListener('click', () => this._toggleCard(cardId, isMod, el));
    }
    return el;
  }

  _toggleCard(cardId, isMod, el) {
    const idx = this.selectedCards.findIndex(c => c.id === cardId && c.isMod === isMod);
    if (idx >= 0) {
      this.selectedCards.splice(idx, 1);
      el.classList.remove('selected');
      el.querySelector('.cs-check').textContent = '[ ]';
    } else {
      if (this.selectedCards.length >= (this.level?.cardSlots || 5)) return;
      this.selectedCards.push({ id: cardId, isMod });
      el.classList.add('selected');
      el.querySelector('.cs-check').textContent = '[x]';
    }
    this._updateCount();
  }

  _updateCount() {
    const max = this.level?.cardSlots || 5;
    document.getElementById('cs-count').innerHTML = `已选 <span>${this.selectedCards.length}</span> / ${max}`;
    document.getElementById('btn-start-level').disabled = this.selectedCards.length === 0;
  }

  hide() {
    document.getElementById('card-select-screen').classList.add('hidden');
    this._hideEnemyIntel();
    this._hideCodeSnippet();
  }
}
