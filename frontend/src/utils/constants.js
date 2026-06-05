// Colors - Cyber-Pixel / IDE Dark Mode
export const COLORS = {
  BG: '#1A1B26',
  GRID: '#414868',
  SAFE: '#73DACA',
  ERROR: '#F7768E',
  CACHE: '#7AA2F7',
  TEXT: '#C0CAF5',
  TEXT_DIM: '#565F89',
  TOWER_VAR: '#73DACA',
  TOWER_ARRAY: '#BB9AF7',
  TOWER_STACK: '#FF9E64',
  TOWER_QUEUE: '#7DCFFF',
  TOWER_ASSERT: '#FFB86C',
  TOWER_GC: '#9ECE6A',
  MOD_FORLOOP: '#E0AF68',
  MOD_IFELSE: '#9ECE6A',
  MOD_INCREMENT: '#F7768E',
  MOD_SLEEP: '#9ECE6A',
  MOD_MODULO: '#BB9AF7',
  PATH: '#414868',
  PATH_ACTIVE: '#73DACA',
  CLOAKED: '#565F89',
  ASSERT_GLOW: '#FFB86C',
  TOWER_BIT: '#7DCFFF',
  TOWER_FUNCTION: '#FF9E64',
  MOD_COUT: '#73DACA',
  MOD_REFERENCE: '#BB9AF7',
  CHAR_GCC: '#73DACA',
  CHAR_SEGFAULT: '#BB9AF7',
  CHAR_SENIORDEV: '#FF9E64',
  CHAR_PLAYER: '#7AA2F7',
};

// Target priority modes
export const TARGET_PRIORITY = {
  FIRST: 'FIRST',
  LAST: 'LAST',
  HP_MIN: 'HP_MIN',
};

// Grid
export const GRID_SIZE = 40;
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;
export const PANEL_WIDTH = 200;
export const HUD_HEIGHT = 50;

// Game
export const FIXED_DT = 1 / 60;
export const STARTING_LIVES = 20;

// GC cooldown
export const GC_COOLDOWN = 5;

// States
export const STATE = {
  MENU: 'MENU',
  STORY_MODE: 'STORY_MODE',
  PREP_MODE: 'PREP_MODE',
  BATTLE_MODE: 'BATTLE_MODE',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
  // Legacy alias
  PLAYING: 'BATTLE_MODE',
};
