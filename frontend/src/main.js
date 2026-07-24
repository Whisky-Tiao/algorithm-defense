import { GameLoop } from './core/GameLoop.js';
import { Renderer } from './core/Renderer.js';
import { InputManager } from './core/InputManager.js';
import { Path } from './core/Path.js';
import { Tower } from './entities/Tower.js';
import { Projectile } from './entities/Projectile.js';
import { ComplexityManager } from './systems/ComplexityManager.js';
import { WaveManager } from './systems/WaveManager.js';
import { UpgradeSystem } from './systems/UpgradeSystem.js';
import { ScoreSystem } from './systems/ScoreSystem.js';
import { LEVELS } from './data/levels.js';
import { TOWER_CARDS, MODIFIER_CARDS, MODIFIER_STATS } from './data/towerStats.js';
import { STATE, COLORS, GRID_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from './utils/constants.js';
import { CHAPTERS } from './data/chapters.js';
import { getDialogue } from './data/dialogue.js';
import { DialogueSystem } from './ui/DialogueSystem.js';
import { PrepScreen } from './ui/PrepScreen.js';
import { WikiScreen } from './ui/WikiScreen.js';
import { initUsernameInput, getUsername } from './ui/UsernameInput.js';

// ── DOM refs ──
const canvas = document.getElementById('game-canvas');
const menuScreen = document.getElementById('menu-screen');
const cardSelectScreen = document.getElementById('card-select-screen');
const unlockScreen = document.getElementById('unlock-screen');
const resultScreen = document.getElementById('result-screen');
const pauseOverlay = document.getElementById('pause-overlay');
const alertOverlay = document.getElementById('alert-overlay');
const waveAnnounce = document.getElementById('wave-announce');
const towerInfo = document.getElementById('tower-info');
const cardBar = document.getElementById('card-bar');
const levelSelect = document.getElementById('level-select');
const dialogueOverlay = document.getElementById('dialogue-overlay');

const hudLevelTitle = document.getElementById('hud-level-title');
const complexityFill = document.getElementById('complexity-fill');
const complexityText = document.getElementById('complexity-text');
const pressureFill = document.getElementById('pressure-fill');
const pressureText = document.getElementById('pressure-text');
const hudWave = document.getElementById('hud-wave');
const hudLives = document.getElementById('hud-lives');
const hudScore = document.getElementById('hud-score');
const resultTitle = document.getElementById('result-title');
const resultStats = document.getElementById('result-stats');
const resultReview = document.getElementById('result-review');
const refactorOverlay = document.getElementById('refactor-overlay');
const refactorTitle = document.getElementById('refactor-title');
const refactorDesc = document.getElementById('refactor-desc');
const refactorChoices = document.getElementById('refactor-choices');

// ── Core objects ──
const renderer = new Renderer(canvas);
const input = new InputManager(canvas);

// ── Persistent progress (localStorage) ──
const PROGRESS_KEY = 'algoconf_progress_v2';

function defaultProgress() {
  return {
    version: 2,
    username: 'New_Instance',
    unlockedTowers: [],
    unlockedModifiers: [],
    unlockedLevels: [1],
    completedLevels: [],
    unlockedChapters: [1],
    dialogueSeen: [],
    hardware: { cpuLevel: 0, l1: 0, l2: 0 },
  };
}

function migrateProgress(raw) {
  // v1 → v2 migration: old format had no version field
  if (!raw.version) {
    return {
      version: 2,
      username: 'New_Instance',
      unlockedTowers: raw.unlockedTowers || [],
      unlockedModifiers: raw.unlockedModifiers || [],
      unlockedLevels: [1],
      completedLevels: [],
      unlockedChapters: [1],
      dialogueSeen: [],
      hardware: raw.hardware || { cpuLevel: 0, l1: 0, l2: 0 },
    };
  }
  return raw;
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return migrateProgress(JSON.parse(raw));
  } catch (e) { /* ignore */ }
  return defaultProgress();
}

function saveProgress(p) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch (e) { /* ignore */ }
}

let progress = loadProgress();

function isCardUnlocked(cardId) {
  return progress.unlockedTowers.includes(cardId) || progress.unlockedModifiers.includes(cardId);
}

function unlockCard(cardId, isModifier) {
  if (isModifier) {
    if (!progress.unlockedModifiers.includes(cardId)) progress.unlockedModifiers.push(cardId);
  } else {
    if (!progress.unlockedTowers.includes(cardId)) progress.unlockedTowers.push(cardId);
  }
}

// ── UI systems ──
const dialogueSystem = new DialogueSystem(dialogueOverlay, () => {
  // On dialogue complete → smooth transition to prep screen
  gameLoop.setState(STATE.PREP_MODE);
  setTimeout(() => showPrepScreen(pendingLevelId), 150);
});

const prepScreen = new PrepScreen();
const wikiScreen = new WikiScreen(document.getElementById('wiki-screen'));

// Init username input
initUsernameInput(progress);

// ── Game state ──
let currentLevel = null;
let pathRef = null;
let enemies = [];
let towers = [];
let projectiles = [];
let complexityMgr = null;
let waveMgr = null;
let upgradeSys = null;
let scoreSys = null;
let lives = 0;
let selectedCardId = null;
let selectedCardIsMod = false;
let selectedPlacedTower = null;
let alertTimer = 0;
let announceTimer = 0;
let betweenWaveTimer = 0;
let selectedCards = [];
let pendingLevelId = null;
let cardCooldowns = {};
let processingPressure = 0;
let pressureHintCooldown = 0;
let chosenRefactor = null;
let refactorPending = false;
let refactorShown = false;
let runtimePressureLimitBonus = 0;
let peakProcessingPressure = 0;

function cardKey(cardId, isMod) { return isMod ? 'M:' + cardId : 'T:' + cardId; }

// ── Card helpers ──
function getCardDef(cardId, isMod) {
  return isMod ? MODIFIER_CARDS[cardId] : TOWER_CARDS[cardId];
}

function getCardCooldown(cardId, isMod) {
  return cardCooldowns[cardKey(cardId, isMod)] || 0;
}

function setCardCooldown(cardId, isMod, duration) {
  cardCooldowns[cardKey(cardId, isMod)] = duration;
}

// ── Card Bar — Terminal tab labels ──
function buildCardBar() {
  cardBar.innerHTML = '';
  for (const card of selectedCards) {
    const def = getCardDef(card.id, card.isMod);
    if (!def) continue;
    const cd = getCardCooldown(card.id, card.isMod);
    const onCooldown = cd > 0;
    const costColor = def.color || '#565F89';

    const slot = document.createElement('div');
    slot.className = 'card-bar-slot' +
      (card.isMod ? ' modifier-slot' : '') +
      (onCooldown ? ' cooldown' : '');
    slot.dataset.cardId = card.id;
    slot.dataset.isMod = card.isMod ? '1' : '0';
    slot.title = `${def.nameCn || def.name}${onCooldown ? ' [CD:' + Math.ceil(cd) + 's]' : ''}`;

    const icon = document.createElement('span');
    icon.className = 'slot-icon';
    icon.style.color = costColor;
    icon.textContent = card.isMod ? '◇' : '⬡';

    const label = document.createElement('span');
    label.className = 'slot-label';
    label.textContent = def.nameCn || def.name;

    const cost = document.createElement('span');
    cost.className = 'slot-cost';
    cost.style.color = costColor;
    cost.textContent = card.isMod ? 'Mod' : ('O(' + (def.complexityCost || '?') + ')');

    slot.appendChild(icon);
    slot.appendChild(label);
    slot.appendChild(cost);

    slot.addEventListener('click', () => {
      if (getCardCooldown(card.id, card.isMod) > 0) return;
      selectCardBarSlot(card.id, card.isMod);
    });
    cardBar.appendChild(slot);
  }
  updateCardBarSelection();
}

function selectCardBarSlot(cardId, isMod) {
  if (getCardCooldown(cardId, isMod) > 0) return;
  if (selectedCardId === cardId && selectedCardIsMod === isMod) {
    selectedCardId = null;
    selectedCardIsMod = false;
  } else {
    selectedCardId = cardId;
    selectedCardIsMod = isMod;
  }
  updateCardBarSelection();
}

function updateCardBarSelection() {
  document.querySelectorAll('.card-bar-slot').forEach(el => {
    const match = el.dataset.cardId === selectedCardId &&
      (el.dataset.isMod === '1') === selectedCardIsMod;
    el.classList.toggle('selected', match);
  });
}

// ── Prep Screen ──
function showPrepScreen(levelId) {
  const level = LEVELS.find(l => l.id === levelId);
  if (!level) return;

  pendingLevelId = levelId;
  gameLoop.setState(STATE.PREP_MODE);

  prepScreen.show(level, progress.unlockedTowers, progress.unlockedModifiers, () => {
    // On start callback — smooth transition to battle
    selectedCards = [...prepScreen.selectedCards];
    prepScreen.hide();
    setTimeout(() => startLevel(levelId), 200);
  });

  // PrepScreen.show already handles showing card-select-screen
}

// ── Menu ──
function goToMenu() {
  gameLoop.setState(STATE.MENU);
  resultScreen.classList.add('hidden');
  unlockScreen.classList.add('hidden');
  cardSelectScreen.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  if (refactorOverlay) refactorOverlay.classList.add('hidden');
  prepScreen.hide();
  currentLevel = null;
  towers = [];
  enemies = [];
  projectiles = [];
  selectedCards = [];
  cardCooldowns = {};
  selectedCardId = null;
  selectedCardIsMod = false;
  hideTowerInfo();
  buildFileTree();
  menuScreen.classList.remove('hidden');
}

function buildFileTree() {
  levelSelect.innerHTML = '';

  for (const chapter of Object.values(CHAPTERS)) {
    const chapterLevels = LEVELS.filter(l => l.chapter === chapter.id);
    if (chapterLevels.length === 0) continue;

    const allDone = chapterLevels.every(l => progress.completedLevels.includes(l.id));
    const hasUnlocked = chapterLevels.some(l => progress.unlockedLevels.includes(l.id));
    const isCurrentChapter = hasUnlocked && !allDone;

    // Folder node
    const folder = document.createElement('div');
    folder.className = 'tree-folder' + (allDone || isCurrentChapter ? ' open' : '');
    folder.innerHTML = `
      <span class="folder-arrow">▸</span>
      <span class="folder-icon">${allDone ? '📁' : '📂'}</span>
      <span class="folder-name">Ch.${chapter.id} ${chapter.name}/</span>
      <span class="folder-badge">${allDone ? '✓ all compiled' : hasUnlocked ? (chapterLevels.filter(l => progress.completedLevels.includes(l.id)).length + '/' + chapterLevels.length) : '🔒'}</span>
    `;

    // Files container
    const filesContainer = document.createElement('div');
    filesContainer.className = 'tree-files';

    for (const level of chapterLevels) {
      const unlocked = progress.unlockedLevels.includes(level.id);
      const completed = progress.completedLevels.includes(level.id);

      const ext = level.type === 'challenge' ? '.cpp' : '.c';
      const fileIcon = completed ? '📄' : (unlocked ? '📝' : '🔒');
      let statusClass = 'locked';
      let statusText = 'locked';
      if (completed) { statusClass = 'done'; statusText = '✓ compiled'; }
      else if (unlocked) { statusClass = 'current'; statusText = '● RUN'; }

      const file = document.createElement('div');
      file.className = `tree-file ${statusClass}`;
      file.dataset.level = level.id;
      file.innerHTML = `
        <span class="file-icon">${fileIcon}</span>
        <span class="file-name">${String(level.id).padStart(2,'0')}_${(level.title || 'level').replace(/\s+/g,'_').toLowerCase()}</span><span class="file-ext">${ext}</span>
        <span class="file-status">${statusText}</span>
      `;

      if (unlocked) {
        file.addEventListener('click', (e) => {
          e.stopPropagation();
          startLevelFlow(level.id);
        });
      } else {
        file.addEventListener('click', (e) => {
          e.stopPropagation();
          showAlert('🔒 文件锁定 — 请先编译通过前置关卡。', 1.5);
        });
      }

      filesContainer.appendChild(file);
    }

    // Toggle folder expand/collapse
    folder.addEventListener('click', () => {
      folder.classList.toggle('open');
      const files = folder.nextElementSibling;
      if (files) {
        const isOpen = folder.classList.contains('open');
        for (const f of files.children) {
          f.classList.toggle('hidden-file', !isOpen);
        }
      }
    });

    levelSelect.appendChild(folder);
    levelSelect.appendChild(filesContainer);

    // Hide files in initially collapsed folders
    if (!folder.classList.contains('open')) {
      for (const f of filesContainer.children) {
        f.classList.add('hidden-file');
      }
    }
  }
}

// ── Level flow (dialogue → prep → battle) ──
function startLevelFlow(levelId) {
  const level = LEVELS.find(l => l.id === levelId);
  if (!level) return;

  pendingLevelId = levelId;
  menuScreen.classList.add('hidden');

  // Mark dialogue as seen
  if (!progress.dialogueSeen.includes(levelId)) {
    progress.dialogueSeen.push(levelId);
    saveProgress(progress);
  }

  const dialogue = getDialogue(levelId);
  if (dialogue.length > 0) {
    gameLoop.setState(STATE.STORY_MODE);
    dialogueSystem.start(dialogue, getUsername(progress));
  } else {
    showPrepScreen(levelId);
  }
}

// ── Click handler: card-bar selection → map placement ──
input.onClick((gridX, gridY) => {
  if (!currentLevel || gameLoop.state !== STATE.BATTLE_MODE) return;
  if (gridX < 0 || gridX >= Math.floor(CANVAS_WIDTH / GRID_SIZE)) return;
  if (gridY < 0 || gridY >= Math.floor(CANVAS_HEIGHT / GRID_SIZE)) return;

  const clickedTower = towers.find(t => t.gridX === gridX && t.gridY === gridY);

  if (clickedTower) {
    if (selectedCardId && selectedCardIsMod) {
      if (clickedTower.modifiers.includes(selectedCardId)) {
        showAlert('该塔已有此词条!', 1.0);
        return;
      }
      if (!clickedTower.canAddModifier) {
        showAlert('词条槽已满！每个塔最多 2 个词条。', 1.5);
        return;
      }
      const globalModCount = towers.reduce((sum, t) => sum + t.modifiers.length, 0);
      if (globalModCount >= 6) {
        showAlert('全局词条已达上限！(最多 6 个词条/局)', 1.5);
        return;
      }
      const success = upgradeSys.applyModifier(clickedTower, selectedCardId);
      if (!success) {
        showAlert('Vector Border Exceeded!', 1.5);
      } else {
        showTowerInfo(clickedTower);
        setCardCooldown(selectedCardId, true, 4);
        selectedCardId = null;
        selectedCardIsMod = false;
        buildCardBar();
      }
      return;
    }
    clickedTower.cyclePriority();
    hideTowerInfo();
    showTowerInfo(clickedTower);
    return;
  }

  if (selectedCardId && !selectedCardIsMod) {
    const stats = TOWER_CARDS[selectedCardId];
    if (!stats) return;
    if (isOnPath(gridX, gridY)) return;
    if (!complexityMgr.canAfford(stats.complexityCost)) {
      showAlert('Vector Border Exceeded!', 1.0);
      return;
    }
    if (!complexityMgr.canPlaceAt(gridX, gridY)) {
      showAlert('GC Cooldown! 该格子正在垃圾回收中...', 1.0);
      return;
    }

    const tower = new Tower(gridX, gridY, selectedCardId);
    complexityMgr.register(tower);
    tower.cacheBonus = upgradeSys ? upgradeSys.l1CacheLevel * 0.15 + upgradeSys.l2CacheLevel * 0.25 : 0;
    towers.push(tower);

    setCardCooldown(selectedCardId, false, 5);
    selectedCardId = null;
    selectedCardIsMod = false;
    buildCardBar();
    hideTowerInfo();
    return;
  }

  selectedCardId = null;
  selectedCardIsMod = false;
  updateCardBarSelection();
  hideTowerInfo();
});

function isOnPath(gx, gy) {
  if (!pathRef) return false;
  const cx = gx * GRID_SIZE + GRID_SIZE / 2;
  const cy = gy * GRID_SIZE + GRID_SIZE / 2;
  for (let d = 0; d < pathRef.totalLength; d += 10) {
    const p = pathRef.getPositionAtDistance(d);
    if (Math.abs(p.x - cx) < GRID_SIZE * 0.7 && Math.abs(p.y - cy) < GRID_SIZE * 0.7) return true;
  }
  return false;
}

// ── Tower info / sell ──
function showTowerInfo(tower) {
  selectedPlacedTower = tower;
  tower.selected = true;
  const info = tower.getInfo();
  document.getElementById('info-title').textContent = info.title;
  document.getElementById('info-complexity').textContent = info.complexity;
  document.getElementById('info-modifiers').innerHTML =
    `${info.modifiers}<br><span class="info-row">${info.damage}</span>`;
  document.getElementById('btn-sell').textContent = 'rm -rf ./tower';

  const HUD_H = 50;
  const panelW = 170;
  const panelH = 90;
  let left = tower.x + GRID_SIZE;
  let top = HUD_H + tower.y + GRID_SIZE;
  if (left + panelW > CANVAS_WIDTH) left = tower.x - panelW - GRID_SIZE;
  if (top + panelH > HUD_H + CANVAS_HEIGHT) top = HUD_H + tower.y - panelH - GRID_SIZE;
  if (left < 0) left = GRID_SIZE;
  if (top < HUD_H) top = HUD_H + GRID_SIZE;
  towerInfo.style.left = left + 'px';
  towerInfo.style.top = top + 'px';
  towerInfo.classList.remove('hidden');
}

function hideTowerInfo() {
  if (selectedPlacedTower) selectedPlacedTower.selected = false;
  selectedPlacedTower = null;
  towerInfo.classList.add('hidden');
}

document.getElementById('btn-sell').addEventListener('click', () => {
  if (!selectedPlacedTower) return;
  const tower = selectedPlacedTower;
  complexityMgr.unregister(tower);
  towers = towers.filter(t => t !== tower);
  hideTowerInfo();
});

// ── Alerts ──
function showAlert(text, duration = 1.5) {
  alertOverlay.textContent = text;
  alertOverlay.classList.add('visible');
  alertTimer = duration;
  renderer.shake(8, 0.4);
}

function showWaveAnnouncement(text, duration = 2.0) {
  waveAnnounce.textContent = text;
  waveAnnounce.classList.add('visible');
  announceTimer = duration;
}

function shouldShowRefactorChoice() {
  return currentLevel?.refactorChoices?.length && waveMgr?.currentWave === 0 && !refactorShown && !chosenRefactor;
}

function showRefactorChoice() {
  if (!refactorOverlay || !refactorTitle || !refactorDesc || !refactorChoices) return;
  refactorPending = true;
  refactorShown = true;
  refactorTitle.textContent = currentLevel.refactorPrompt?.title || 'REFACTOR CHECKPOINT';
  refactorDesc.textContent = currentLevel.refactorPrompt?.description || '选择一次重构来影响后续运行压力。';
  refactorChoices.innerHTML = '';

  for (const choice of currentLevel.refactorChoices) {
    const btn = document.createElement('button');
    btn.className = 'refactor-choice';

    const label = document.createElement('span');
    label.className = 'refactor-choice-label';
    label.textContent = choice.label;

    const meta = document.createElement('span');
    meta.className = 'refactor-choice-meta';
    meta.textContent = choice.complexityAfter;

    const desc = document.createElement('span');
    desc.className = 'refactor-choice-desc';
    desc.textContent = choice.description;

    btn.appendChild(label);
    btn.appendChild(meta);
    btn.appendChild(desc);
    btn.addEventListener('click', () => applyRefactorChoice(choice));
    refactorChoices.appendChild(btn);
  }

  refactorOverlay.classList.remove('hidden');
}

function applyRefactorChoice(choice) {
  chosenRefactor = choice;
  refactorPending = false;
  runtimePressureLimitBonus = choice.effects?.pressureLimitBonus || 0;
  if (refactorOverlay) refactorOverlay.classList.add('hidden');

  if (choice.effects?.addTowerCard) {
    const exists = selectedCards.some(card => card.id === choice.effects.addTowerCard && !card.isMod);
    if (!exists) {
      selectedCards.push({ id: choice.effects.addTowerCard, isMod: false });
      buildCardBar();
    }
  }

  const accepted = choice.result === 'accepted';
  showWaveAnnouncement(accepted ? `Refactor applied: ${choice.complexityAfter}` : `TLE risk remains: ${choice.complexityAfter}`, 3.0);
  if (!accepted) showAlert('重构没有降低重复查询压力。', 2.0);
  betweenWaveTimer = 0;
  waveMgr.startNextWave();
}

// ── Projectile callback ──
function onTowerFire(tower, target, triggerModulo) {
  let projType = 'bullet';
  if (tower.pierce) projType = 'laser';
  else if (tower.aoe) projType = 'explosion';
  const proj = new Projectile(tower, target, projType, triggerModulo);
  if (tower.modifiers.includes('IfElse')) {
    if (Math.random() < (MODIFIER_STATS.IfElse?.critChance || 0.5)) {
      proj.isCrit = true;
      proj.critMultiplier = MODIFIER_STATS.IfElse?.critMultiplier || 1.5;
    }
  }
  projectiles.push(proj);
}

// ── Keyboard shortcuts ──
input.onKey('Escape', () => {
  if (dialogueSystem.isActive) {
    dialogueSystem._skipAll();
    return;
  }
  selectedCardId = null;
  selectedCardIsMod = false;
  updateCardBarSelection();
  hideTowerInfo();
});
input.onKey(' ', (e) => {
  e.preventDefault();
  if (gameLoop.state === STATE.BATTLE_MODE) {
    gameLoop.setState(STATE.PAUSED);
    pauseOverlay.classList.remove('hidden');
  } else if (gameLoop.state === STATE.PAUSED) {
    gameLoop.setState(STATE.BATTLE_MODE);
    pauseOverlay.classList.add('hidden');
  }
});
for (let i = 0; i < 9; i++) {
  input.onKey(String(i + 1), () => {
    if (gameLoop.state !== STATE.BATTLE_MODE) return;
    const slot = document.querySelectorAll('.card-bar-slot')[i];
    if (slot) slot.click();
  });
}

// ── Level start ──
function startLevel(levelId) {
  const level = LEVELS.find(l => l.id === levelId);
  if (!level) return;

  currentLevel = level;
  pathRef = new Path(level.path);
  enemies = [];
  towers = [];
  projectiles = [];
  lives = level.lives;
  selectedCardId = null;
  selectedCardIsMod = false;
  selectedPlacedTower = null;
  cardCooldowns = {};
  processingPressure = 0;
  pressureHintCooldown = 0;
  chosenRefactor = null;
  refactorPending = false;
  refactorShown = false;
  runtimePressureLimitBonus = 0;
  peakProcessingPressure = 0;
  _lastHudState = '';

  complexityMgr = new ComplexityManager(level.maxSlots);
  waveMgr = new WaveManager(level.waves, pathRef);
  upgradeSys = new UpgradeSystem(complexityMgr);
  scoreSys = new ScoreSystem();

  if (progress.hardware) {
    for (let i = 0; i < progress.hardware.cpuLevel; i++) upgradeSys.upgradeCPU();
    for (let i = 0; i < progress.hardware.l1; i++) upgradeSys.upgradeL1Cache();
    for (let i = 0; i < progress.hardware.l2; i++) upgradeSys.upgradeL2Cache();
  }

  waveMgr.onWaveStart = (num, total, hint) => {
    if (hint) {
      showWaveAnnouncement(hint, 4.0);
      waveAnnounce.style.fontSize = '14px';
    } else {
      showWaveAnnouncement(`[WAVE ${num}/${total}]`, 2.0);
      waveAnnounce.style.fontSize = '22px';
    }
  };

  buildCardBar();
  hudLevelTitle.textContent = level.title;

  menuScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  hideTowerInfo();

  scoreSys.start();
  updateUpgradeButtons();
  gameLoop.setState(STATE.BATTLE_MODE);

  setTimeout(() => waveMgr.startNextWave(), 1500);
}

function calculateProcessingPressure() {
  const activeEnemies = enemies.filter(enemy => !enemy.dead).length;
  const pressureLimit = (currentLevel?.pressureLimit || 18) + runtimePressureLimitBonus;
  return Math.min(1, activeEnemies / pressureLimit);
}

// ── HUD ──
let _lastHudState = '';
function updateHUD() {
  if (!complexityMgr) return;
  const frac = complexityMgr.getUsageFraction();
  const pct = Math.round(frac * 100);
  const cls = 'complexity-fill' + (frac > 0.9 ? ' danger' : frac > 0.7 ? ' warn' : '');
  const slotsText = `Complexity ${complexityMgr.usedSlots}/${complexityMgr.maxSlots}`;
  const pressurePct = Math.round(processingPressure * 100);
  const pressureCls = 'pressure-fill' + (processingPressure > 0.9 ? ' danger' : processingPressure > 0.65 ? ' warn' : '');
  const pressureLabel = `Runtime ${pressurePct}%`;
  const waveText = waveMgr ? waveMgr.getCurrentWaveDisplay() : 'Wave 0/0';
  const livesText = `♥ ${lives}`;
  const scoreText = scoreSys ? scoreSys.getDisplayScore() : 'Score: 0';
  const stateKey = `${pct}|${cls}|${slotsText}|${pressurePct}|${pressureCls}|${waveText}|${livesText}|${scoreText}`;
  if (stateKey === _lastHudState) return;
  _lastHudState = stateKey;
  complexityFill.style.width = pct + '%';
  complexityFill.className = cls;
  complexityText.textContent = slotsText;
  pressureFill.style.width = pressurePct + '%';
  pressureFill.className = pressureCls;
  pressureText.textContent = pressureLabel;
  hudWave.textContent = waveText;
  hudLives.textContent = livesText;
  hudScore.textContent = scoreText;
}

function maybeShowPressureHint() {
  if (pressureHintCooldown > 0 || processingPressure < 0.72 || !waveMgr?.waveActive) return;

  const repeatCount = enemies.filter(enemy => !enemy.dead && enemy.repeatedQuery).length;
  if (repeatCount >= 4) {
    showAlert('重复查询堆积：快速索引更有效', 2.0);
  } else {
    showAlert('Runtime 压力高：逐个处理正在吃力', 2.0);
  }
  pressureHintCooldown = 8;
}

// ── Game update ──
let _cdRebuildTimer = 0;

function update(dt) {
  // Always update UI timers
  if (alertTimer > 0) {
    alertTimer -= dt;
    if (alertTimer <= 0) alertOverlay.classList.remove('visible');
  }
  if (announceTimer > 0) {
    announceTimer -= dt;
    if (announceTimer <= 0) waveAnnounce.classList.remove('visible');
  }
  if (pressureHintCooldown > 0) pressureHintCooldown -= dt;
  renderer.updateShake(dt);

  // Dialogue system update (even outside battle)
  if (dialogueSystem.isActive) {
    dialogueSystem.update(dt);
  }

  // Only run game logic in BATTLE_MODE
  if (gameLoop.state !== STATE.BATTLE_MODE) return;
  if (refactorPending) return;

  if (complexityMgr) complexityMgr.updateCooldowns(dt);

  let cdChanged = false;
  for (const key in cardCooldowns) {
    if (cardCooldowns[key] > 0) {
      cardCooldowns[key] -= dt;
      if (cardCooldowns[key] <= 0) {
        cardCooldowns[key] = 0;
        cdChanged = true;
      }
    }
  }
  _cdRebuildTimer += dt;
  if (cdChanged || _cdRebuildTimer > 0.5) {
    _cdRebuildTimer = 0;
    buildCardBar();
  }
  waveMgr.update(dt, enemies);

  if (waveMgr.isBetweenWaves()) {
    if (shouldShowRefactorChoice()) {
      showRefactorChoice();
      return;
    }
    betweenWaveTimer += dt;
    if (betweenWaveTimer >= 3.0) {
      betweenWaveTimer = 0;
      waveMgr.startNextWave();
    }
  } else {
    betweenWaveTimer = 0;
  }

  for (const enemy of enemies) enemy.update(dt);
  processingPressure = calculateProcessingPressure();
  peakProcessingPressure = Math.max(peakProcessingPressure, processingPressure);
  maybeShowPressureHint();

  const assertTowers = towers.filter(t => t.revealsCloaked);
  for (const enemy of enemies) {
    if (enemy.cloaked) enemy.revealed = false;
  }
  for (const at of assertTowers) {
    for (const enemy of enemies) {
      if (enemy.dead || !enemy.cloaked) continue;
      const dx = enemy.x - at.x, dy = enemy.y - at.y;
      if (Math.sqrt(dx * dx + dy * dy) <= at.range) enemy.revealed = true;
    }
  }

  for (const enemy of enemies) {
    if (enemy.reachedEnd && !enemy.dead) {
      enemy.dead = true;
      lives -= enemy.isBoss ? 10 : 1;
      if (lives <= 0) { lives = 0; endGame(false); return; }
    }
  }

  for (const tower of towers) {
    if (tower.targetType === 'none') continue;
    tower.update(dt, enemies, onTowerFire);
  }

  for (const proj of projectiles) proj.update(dt, enemies);

  for (const enemy of enemies) {
    if (enemy.dead && !enemy.reachedEnd && enemy._scored === undefined) {
      enemy._scored = true;
      scoreSys.addKill(enemy.reward);
      upgradeSys.addPoints(enemy.reward);
    }
  }

  projectiles = projectiles.filter(p => !p.dead);
  enemies = enemies.filter(e => !e.dead || e.deathAnimTimer > 0);

  if (waveMgr.allWavesComplete && enemies.filter(e => !e.dead).length === 0) {
    endGame(true);
  }

  scoreSys.update();
  updateHUD();
}

// ── Render ──
function render(alpha) {
  renderer.clear();
  renderer.drawGrid();
  if (!currentLevel) return;

  renderer.drawPath(currentLevel.path);
  renderer.drawCodePathNodes(currentLevel.codePathNodes);

  if (selectedCardId && !selectedCardIsMod && input.isInBounds()) {
    const stats = TOWER_CARDS[selectedCardId];
    if (stats) {
      const gx = input.gridX, gy = input.gridY;
      const valid = !isOnPath(gx, gy) &&
        complexityMgr.canAfford(stats.complexityCost) &&
        complexityMgr.canPlaceAt(gx, gy);
      renderer.drawTowerPlacementPreview(gx, gy, valid);

      const cx = gx * GRID_SIZE + GRID_SIZE / 2;
      const cy = gy * GRID_SIZE + GRID_SIZE / 2;
      renderer.ctx.save();
      renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);
      renderer.ctx.strokeStyle = stats.color;
      renderer.ctx.lineWidth = 1;
      renderer.ctx.globalAlpha = 0.15;
      renderer.ctx.beginPath();
      renderer.ctx.arc(cx, cy, stats.range, 0, Math.PI * 2);
      renderer.ctx.stroke();
      renderer.ctx.globalAlpha = 1;
      renderer.ctx.restore();
    }
  }

  for (const tower of towers) tower.draw(renderer);
  for (const enemy of enemies) { if (!enemy.dead) enemy.draw(renderer); }
  for (const proj of projectiles) proj.draw(renderer);

  if (complexityMgr) {
    for (const slot of complexityMgr.cooldownSlots) {
      const cx = slot.gridX * GRID_SIZE + GRID_SIZE / 2;
      const cy = slot.gridY * GRID_SIZE + GRID_SIZE / 2;
      const alpha = 0.3 + (slot.timer / complexityMgr.GC_COOLDOWN) * 0.4;
      renderer.ctx.save();
      renderer.ctx.translate(renderer.shakeOffset.x, renderer.shakeOffset.y);
      renderer.ctx.fillStyle = COLORS.TEXT_DIM;
      renderer.ctx.globalAlpha = alpha;
      renderer.ctx.fillRect(slot.gridX * GRID_SIZE, slot.gridY * GRID_SIZE, GRID_SIZE, GRID_SIZE);
      renderer.ctx.globalAlpha = 1;
      renderer.ctx.fillStyle = COLORS.TEXT_DIM;
      renderer.ctx.font = "9px 'JetBrains Mono', monospace";
      renderer.ctx.textAlign = 'center';
      renderer.ctx.textBaseline = 'middle';
      renderer.ctx.fillText(`GC ${Math.ceil(slot.timer)}s`, cx, cy);
      renderer.ctx.restore();
    }
  }

  input.endFrame();
}

// ── End game ──
function renderBattleReview(victory, stats) {
  if (!resultReview) return;
  const snippet = currentLevel?.codeSnippet;
  const settlement = currentLevel?.settlement;
  if (!snippet && !settlement && !chosenRefactor) {
    resultReview.classList.add('hidden');
    resultReview.textContent = '';
    return;
  }

  const before = snippet?.complexityBefore || 'unknown';
  const after = chosenRefactor?.complexityAfter || 'not refactored';
  const review = victory ? settlement?.localReview?.accepted : settlement?.localReview?.failed;
  const fallback = victory
    ? 'Accepted. 运行压力保持在预算内，程序通过了本轮输入。'
    : 'TLE. 运行压力超过预算，程序没有在限制内完成。';

  resultReview.innerHTML = `
<strong>Post-battle review</strong>
Bottleneck: ${before} repeated query scan
Refactor: ${chosenRefactor?.label || 'none'} (${after})
Peak Runtime: ${Math.round(peakProcessingPressure * 100)}%
${review || fallback}
  `.trim();
  resultReview.classList.remove('hidden');
}

function endGame(victory) {
  gameLoop.setState(victory ? STATE.VICTORY : STATE.GAME_OVER);
  const stats = scoreSys.finalize(complexityMgr);

  const victoryMsgs = { 1: 'COMPILE SUCCESS', 2: 'BUILD PASSED', 3: 'LOOP UNROLLED', 4: 'VARIABLE INITIALIZED', 5: 'STACK POPPED', 6: 'DEADLOCK BROKEN', 7: 'QUEUE CLEARED', 8: 'LOOP OPTIMIZED', 9: 'LOGIC VERIFIED', 10: 'FUNCTION COMPILED', 11: 'ARRAY BOUND CHECKED', 12: 'MODULO HARMONY', 13: 'ASSERTION PASSED', 14: 'STD LIB MASTERED' };
  const defeatMsgs = { 1: 'SEGFAULT', 2: 'STACK OVERFLOW', 3: 'INTEGER OVERFLOW', 4: 'GARBAGE DATA', 5: 'STACK UNDERFLOW', 6: 'INFINITE LOOP', 7: 'QUEUE UNDERFLOW', 8: 'LOOP UNROLL FAILED', 9: 'LOGIC ERROR', 10: 'LINK ERROR', 11: 'ARRAY OUT OF BOUNDS', 12: 'DIVISION BY ZERO', 13: 'NULL POINTER', 14: 'COMPILATION FAILED' };

  if (victory && currentLevel) {
    if (!progress.completedLevels.includes(currentLevel.id)) progress.completedLevels.push(currentLevel.id);

    // Unlock next level
    const nextId = currentLevel.id + 1;
    if (nextId <= LEVELS.length && !progress.unlockedLevels.includes(nextId)) {
      progress.unlockedLevels.push(nextId);
    }

    // Unlock next chapter
    if (currentLevel.chapterEnd && currentLevel.nextChapter) {
      if (!progress.unlockedChapters.includes(currentLevel.nextChapter)) {
        progress.unlockedChapters.push(currentLevel.nextChapter);
      }
    }

    // Unlock reward cards
    const reward = currentLevel.unlockReward;
    if (reward) {
      for (const tid of reward.towers) unlockCard(tid, false);
      for (const mid of reward.modifiers) unlockCard(mid, true);
    }

    // Save hardware
    progress.hardware = {
      cpuLevel: upgradeSys?.cpuLevel || 0,
      l1: upgradeSys?.l1CacheLevel || 0,
      l2: upgradeSys?.l2CacheLevel || 0,
    };
    saveProgress(progress);

    // Show unlock screen, then result
    if (currentLevel.unlockReward) {
      resultScreen.classList.add('hidden');
      const reward = currentLevel.unlockReward;
      const pkgName = reward.subtitle || 'new-package';
      document.getElementById('unlock-badge').textContent = pkgName.replace(/\s+/g, '-').toLowerCase();
      const cardsContainer = document.getElementById('unlock-cards');
      cardsContainer.innerHTML = '';
      let primaryCard = null;
      for (const tid of reward.towers) {
        const def = TOWER_CARDS[tid];
        if (!def) continue;
        if (!primaryCard) primaryCard = def;
        const el = document.createElement('div');
        el.className = 'unlock-card';
        el.innerHTML = `  <span class="uc-icon" style="color:${def.color}">⬡</span> <span class="uc-name">${def.nameCn || def.name}</span> <span class="uc-type">(${def.complexity || '?'})</span>`;
        cardsContainer.appendChild(el);
      }
      for (const mid of reward.modifiers) {
        const def = MODIFIER_CARDS[mid];
        if (!def) continue;
        if (!primaryCard) primaryCard = def;
        const el = document.createElement('div');
        el.className = 'unlock-card';
        el.innerHTML = `  <span class="uc-icon" style="color:${def.color}">◇</span> <span class="uc-name">${def.nameCn || def.name}</span> <span class="uc-type">(Mod)</span>`;
        cardsContainer.appendChild(el);
      }
      if (primaryCard) {
        document.getElementById('flavor-title').textContent = '/* ' + ((primaryCard.flavorTitle || '') + ' — ' + (primaryCard.unlockTitle || '')) + ' */';
        document.getElementById('flavor-text').textContent = primaryCard.flavorText || '';
        document.getElementById('flavor-code').textContent = primaryCard.flavorCode || '';
      }
      unlockScreen.classList.remove('hidden');
      return;
    }
  }

  // Regular result screen (defeat or final level / no reward)
  const settlement = currentLevel?.settlement;
  const titleText = victory
    ? (settlement?.acceptedTitle || victoryMsgs[currentLevel?.id] || 'COMPILE SUCCESS')
    : (settlement?.failedTitle || defeatMsgs[currentLevel?.id] || 'SEGFAULT - GAME OVER');
  resultTitle.textContent = titleText;
  resultTitle.className = victory ? 'result-ok' : 'result-error';

  const snippet = currentLevel?.codeSnippet;
  const refactorLine = snippet || chosenRefactor
    ? `<br>Complexity: ${snippet?.complexityBefore || '?'} → ${chosenRefactor?.complexityAfter || 'not refactored'}<br>Refactor: ${chosenRefactor?.label || 'none'}  |  Peak Runtime: ${Math.round(peakProcessingPressure * 100)}%`
    : '';
  resultStats.innerHTML = `
    Time: ${stats.time}s  |  Kills: ${stats.kills}<br>
    Efficiency: +${stats.efficiencyBonus}  |  Time Bonus: +${stats.timeBonus}<br>
    <strong>Score: ${stats.score}</strong>${refactorLine}
  `;
  renderBattleReview(victory, stats);
  resultScreen.classList.remove('hidden');
}

// ── Button handlers ──

// Start level (from prep screen)
document.getElementById('btn-start-level').addEventListener('click', () => {
  // PrepScreen handles its own start button via its internal event listener.
  // This button's actual handler is set up by PrepScreen._toggleCard/etc.
  // Fallback: if prepScreen has selectedCards and pendingLevelId, start
  if (prepScreen.selectedCards.length === 0 || !pendingLevelId) return;
  prepScreen.hide();
  selectedCards = [...prepScreen.selectedCards];
  startLevel(pendingLevelId);
});

// Next level / continue (from unlock screen)
document.getElementById('btn-next-level').addEventListener('click', () => {
  unlockScreen.classList.add('hidden');
  goToMenu();
});

// Retry
document.getElementById('btn-retry').addEventListener('click', () => {
  if (currentLevel) startLevelFlow(currentLevel.id);
});
document.getElementById('btn-menu').addEventListener('click', goToMenu);

// Wiki open button
document.getElementById('wiki-open-btn').addEventListener('click', () => {
  wikiScreen.open(progress.unlockedTowers, progress.unlockedModifiers);
});

// Unlock all (demo)
document.getElementById('btn-unlock-all').addEventListener('click', () => {
  progress.unlockedLevels = LEVELS.map(l => l.id);
  progress.completedLevels = LEVELS.map(l => l.id);
  progress.unlockedTowers = Object.keys(TOWER_CARDS);
  progress.unlockedModifiers = Object.keys(MODIFIER_CARDS);
  progress.unlockedChapters = Object.values(CHAPTERS).map(c => c.id);
  saveProgress(progress);
  buildFileTree();
});

// ── Speed control ──
document.querySelectorAll('#speed-control button').forEach(btn => {
  btn.addEventListener('click', () => {
    const speed = parseFloat(btn.dataset.speed);
    gameLoop.speedMultiplier = speed;
    document.querySelectorAll('#speed-control button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ── Hardware upgrades ──
function updateUpgradeButtons() {
  if (!upgradeSys) return;
  document.getElementById('btn-cpu').textContent = `[U] CPU:${upgradeSys.cpuLevel}`;
  document.getElementById('btn-l1').textContent = `[I] L1:${upgradeSys.l1CacheLevel}`;
  document.getElementById('btn-l2').textContent = `[O] L2:${upgradeSys.l2CacheLevel}`;
  const bonus = upgradeSys.l1CacheLevel * 0.15 + upgradeSys.l2CacheLevel * 0.25;
  for (const t of towers) t.cacheBonus = bonus;
}

document.getElementById('btn-cpu').addEventListener('click', () => {
  if (!upgradeSys) return;
  if (upgradeSys.upgradeCPU()) updateUpgradeButtons();
  else showAlert('积分不足!', 1.0);
});
document.getElementById('btn-l1').addEventListener('click', () => {
  if (!upgradeSys) return;
  if (upgradeSys.upgradeL1Cache()) updateUpgradeButtons();
  else showAlert('积分不足!', 1.0);
});
document.getElementById('btn-l2').addEventListener('click', () => {
  if (!upgradeSys) return;
  if (upgradeSys.upgradeL2Cache()) updateUpgradeButtons();
  else showAlert('积分不足!', 1.0);
});
input.onKey('u', () => { if (gameLoop.state === STATE.BATTLE_MODE) document.getElementById('btn-cpu').click(); });
input.onKey('i', () => { if (gameLoop.state === STATE.BATTLE_MODE) document.getElementById('btn-l1').click(); });
input.onKey('o', () => { if (gameLoop.state === STATE.BATTLE_MODE) document.getElementById('btn-l2').click(); });

// ── Init ──
function init() {
  // Init progress: ensure fresh format
  if (!progress.version) {
    progress = migrateProgress(progress);
    saveProgress(progress);
  }

  buildFileTree();
  menuScreen.classList.remove('hidden');
}

// If first time ever, ensure progress is fresh
if (!localStorage.getItem(PROGRESS_KEY)) {
  saveProgress(defaultProgress());
  progress = defaultProgress();
}

// ── Game loop ──
const gameLoop = new GameLoop(update, render);
gameLoop.start();
init();
