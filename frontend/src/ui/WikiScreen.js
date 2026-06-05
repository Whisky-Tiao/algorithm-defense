import { TOWER_CARDS, MODIFIER_CARDS } from '../data/towerStats.js';

export class WikiScreen {
  constructor(wikiScreen) {
    this.screen = wikiScreen;
    this.currentTab = 'towers';
    this.isOpen = false;
    this._initEvents();
  }

  _initEvents() {
    // Tab switching
    this.screen.querySelectorAll('.wiki-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.screen.querySelectorAll('.wiki-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentTab = tab.dataset.wikiTab;
        this._showGrid();
      });
    });

    // Back to menu
    document.getElementById('wiki-back').addEventListener('click', () => this.close());

    // Detail back
    document.getElementById('wiki-detail-back').addEventListener('click', () => {
      document.getElementById('wiki-detail').classList.add('hidden');
      document.getElementById('wiki-grid').style.display = '';
    });

    // Detail tabs
    this.screen.querySelectorAll('.wiki-detail-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.screen.querySelectorAll('.wiki-detail-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const dtab = tab.dataset.wikiDtab;
        document.getElementById('wiki-detail-game').classList.toggle('hidden', dtab !== 'game');
        document.getElementById('wiki-detail-cs').classList.toggle('hidden', dtab !== 'cs');
      });
    });
  }

  open(unlockedTowers, unlockedMods) {
    this.unlockedTowers = unlockedTowers;
    this.unlockedMods = unlockedMods;
    this.isOpen = true;
    this.screen.classList.remove('hidden');
    document.getElementById('wiki-detail').classList.add('hidden');
    document.getElementById('wiki-grid').style.display = '';
    this._showGrid();
  }

  close() {
    this.isOpen = false;
    this.screen.classList.add('hidden');
  }

  _showGrid() {
    const grid = document.getElementById('wiki-grid');
    grid.innerHTML = '';
    const cards = this.currentTab === 'towers'
      ? Object.values(TOWER_CARDS)
      : Object.values(MODIFIER_CARDS);

    for (const card of cards) {
      const unlocked = this.currentTab === 'towers'
        ? this.unlockedTowers.includes(card.id)
        : this.unlockedMods.includes(card.id);

      const el = document.createElement('div');
      el.className = 'wiki-card' + (unlocked ? '' : ' locked');
      el.innerHTML = `
        <div class="wiki-icon" style="color:${card.color}">⬡</div>
        <div class="wiki-name">${card.nameCn || card.name}</div>
        <div class="wiki-chapter">${unlocked ? '已解锁' : '第' + card.unlockChapter + '章解锁'}</div>
      `;
      el.addEventListener('click', () => {
        if (!unlocked) return;
        this._showDetail(card);
      });
      grid.appendChild(el);
    }
  }

  _showDetail(card) {
    document.getElementById('wiki-grid').style.display = 'none';
    const detail = document.getElementById('wiki-detail');
    detail.classList.remove('hidden');

    document.getElementById('wiki-detail-icon').innerHTML =
      `<span style="color:${card.color};font-size:28px">⬡</span>`;
    document.getElementById('wiki-detail-name').textContent = card.nameCn || card.name;

    // Reset detail tabs
    this.screen.querySelectorAll('.wiki-detail-tab').forEach(t => t.classList.remove('active'));
    this.screen.querySelector('.wiki-detail-tab[data-wiki-dtab="game"]').classList.add('active');
    document.getElementById('wiki-detail-game').classList.remove('hidden');
    document.getElementById('wiki-detail-cs').classList.add('hidden');

    // Game knowledge panel
    const gamePanel = document.getElementById('wiki-detail-game');
    let gameHTML = '';
    if (card.baseDamage !== undefined) {
      gameHTML += this._statRow('攻击力', card.baseDamage);
      gameHTML += this._statRow('攻击间隔', card.attackCooldown + 's');
      gameHTML += this._statRow('射程', card.range + 'px');
      gameHTML += this._statRow('复杂度', card.complexity);
      gameHTML += this._statRow('算力消耗', card.complexityCost + ' slots');
      gameHTML += this._statRow('解锁章节', '第' + card.unlockChapter + '章');
      if (card.pierce) gameHTML += this._statRow('特性', '贯穿激光');
      if (card.aoe) gameHTML += this._statRow('特性', 'AOE 范围爆炸');
      if (card.armorPen) gameHTML += this._statRow('特性', '破甲攻击');
      if (card.revealsCloaked) gameHTML += this._statRow('特性', '探照揭示隐匿');
      if (card.targetPriority) {
        const pLabels = { FIRST: '队首优先', LAST: '队尾优先', HP_MIN: '残血优先' };
        gameHTML += this._statRow('优先策略', pLabels[card.targetPriority] || card.targetPriority);
      }
    } else {
      // Modifier
      gameHTML += this._statRow('类型', '词条 (Modifier)');
      gameHTML += this._statRow('解锁章节', '第' + card.unlockChapter + '章');
      if (card.slowAmount) gameHTML += this._statRow('减速效果', (card.slowAmount * 100) + '% · ' + card.slowDuration + 's');
      if (card.critChance) gameHTML += this._statRow('暴击率', (card.critChance * 100) + '% · x' + card.critMultiplier);
      if (card.rootInterval) gameHTML += this._statRow('定身', '每' + card.rootInterval + '次攻击 · ' + card.rootDuration + 's');
      if (card.overflowMultiplier) gameHTML += this._statRow('溢出注入', 'x' + card.overflowMultiplier);
      if (card.description) gameHTML += this._statRow('效果', card.description);
    }
    gamePanel.innerHTML = gameHTML;

    // CS knowledge panel
    const csPanel = document.getElementById('wiki-detail-cs');
    csPanel.innerHTML = `
      <p style="color:#C0CAF5;line-height:1.9;white-space:pre-line;margin-bottom:12px">${card.flavorText || ''}</p>
      ${card.flavorCode ? `<pre style="background:#0D0E14;padding:10px;border-radius:4px;color:#73DACA;font-size:10px;line-height:1.7;white-space:pre-line">${card.flavorCode}</pre>` : ''}
    `;
  }

  _statRow(label, value) {
    return `<div class="wiki-stat-row"><span class="wiki-stat-label">${label}</span><span class="wiki-stat-value">${value}</span></div>`;
  }
}
