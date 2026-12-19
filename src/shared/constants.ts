/**
 * Tuning constants shared by client + server.
 * CRITICAL: physics values here must match on both sides so the
 * deterministic replay produces an identical tower everywhere.
 */

// ---- Play area (logical units, scaled to the canvas) ----
export const WORLD_WIDTH = 600;
export const WORLD_HEIGHT = 4000; // tall; camera follows the top of the tower
export const FLOOR_Y = WORLD_HEIGHT - 80;
export const PLAY_LEFT = 120;
export const PLAY_RIGHT = WORLD_WIDTH - 120;

// ---- Block geometry ----
export const BLOCK_W = 120;
export const BLOCK_H = 44;
export const MAX_DROP_ROT = 0.35; // radians the player can tilt a block

// ---- Deterministic Matter.js settings (MUST match client + server) ----
export const FIXED_DELTA = 1000 / 60; // ms per physics step
export const SETTLE_STEPS = 90; // steps simulated after each drop to let it settle
export const GRAVITY_Y = 1;
export const PHYSICS_SEED = 'topple-v1'; // any randomness must be seeded with this

// ---- Vote -> physics mapping ----
export const GOLD_THRESHOLD = 5; // score >= this -> gold keystone
export const ROTTEN_THRESHOLD = -3; // score <= this -> rotten/unstable

export const FRICTION = {
  normal: 0.6,
  gold: 0.95, // sticky, load-bearing
  rotten: 0.15, // slippery, destabilizing
} as const;

export const RESTITUTION = {
  normal: 0.02,
  gold: 0.0,
  rotten: 0.08,
} as const;

export const DENSITY = {
  normal: 0.001,
  gold: 0.0008, // lighter
  rotten: 0.0016, // heavier
} as const;

// ---- Collapse detection ----
// If any block's center moves more than this far below its settled rest Y
// (i.e. the structure slid/fell), we call it a topple.
export const COLLAPSE_FALL_PX = 220;
// Max tilt of the tower's top block before we call instability a collapse.
export const COLLAPSE_TILT_RAD = 1.0;

// ---- Contribution limits (anti-spam) ----
export const MAX_TEXT_LEN = 80;
export const MIN_TEXT_LEN = 1;
export const BLOCKS_PER_USER_PER_DAY = 1;
export const NEW_ACCOUNT_DAYS = 5; // accounts younger than this need 1 upvote to "set"

// ---- Cosmetics ----
export const SKINS = ['wood', 'marble', 'glass', 'neon'] as const;

// ---- Themes pool (server picks daily; can be extended by community vote) ----
export const DEFAULT_THEMES = [
  'Unpopular opinions',
  'Worst movie titles if they were honest',
  'Things that are mid',
  'Hills you will die on',
  'Underrated snacks',
  'Worst first-date lines',
  'Lies we tell ourselves',
  'Overrated trends',
  'Things that should not exist',
  'Best advice in 5 words',
];

// ---- Redis key helpers ----
export const KEYS = {
  tower: (sub: string, date: string) => `tower:${sub}:${date}`,
  postForDate: (sub: string, date: string) => `post:${sub}:${date}`,
  record: (sub: string) => `record:${sub}`,
  theme: (date: string) => `theme:${date}`,
  hallOfHeights: (sub: string) => `hall:${sub}`, // sorted set: member=date, score=height
  globalToday: (date: string) => `global:${date}`, // sorted set: member=sub, score=height
  userState: (uid: string) => `user:${uid}`,
  userPlaced: (uid: string, date: string) => `placed:${uid}:${date}`,
  commentBlock: (commentId: string) => `cb:${commentId}`, // commentId -> {sub,date}
} as const;
