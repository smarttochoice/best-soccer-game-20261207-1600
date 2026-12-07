// VOLTA ARENA — tuning, palette, teams and pitch geometry. One place for every
// number the rest of the game reads, so a balance change is a one-line edit here.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The pitch lives inside the stands: a border of crowd all round.
export const PITCH = { x: 110, y: 110, w: 1060, h: 500 };
export const GOAL_HALF = 58; // half-height of the goal mouth, in px
export const GOAL_DEPTH = 26; // how far the net sticks out past the line
export const MATCH_SECONDS = 180; // 3:00 a match
export const GOAL_BANNER_MS = 2600;
export const KICKOFF_MS = 1400;

export const TEAMS = {
  home: { name: 'VOLTA REDS', short: 'VOL', color: '#e8352c', trim: '#ffffff', dark: '#8f130c', attack: 1 },
  away: { name: 'AZURE FC', short: 'AZU', color: '#2b6fe0', trim: '#bfe0ff', dark: '#123a7d', attack: -1 },
};

// Formation slots (fractions of the pitch, from the team's own goal line).
// Roles: GK, DF, DF, FW, FW — 5v5.
export const FORMATION = [
  { role: 'GK', x: 0.04, y: 0.50 },
  { role: 'DF', x: 0.28, y: 0.26 },
  { role: 'DF', x: 0.28, y: 0.74 },
  { role: 'FW', x: 0.58, y: 0.32 },
  { role: 'FW', x: 0.58, y: 0.68 },
];

export const PLAYER = {
  radius: 15,
  walk: 235, // px/s
  sprint: 335,
  withBall: 205,
  accel: 2600,
  friction: 6.5,
  staminaMax: 100,
  sprintDrain: 26, // per second
  staminaRegen: 14,
  kickPower: 640,
  passPower: 520,
  shootPower: 880,
  stealRadius: 26,
  stealCooldown: 0.9,
};

export const BALL = {
  radius: 9,
  friction: 1.15, // per second, ground roll
  airFriction: 0.35,
  maxSpeed: 1150,
  bounce: 0.55,
};

// Deterministic RNG so staged screenshots look the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PALETTE = {
  grassA: '#3da33f',
  grassB: '#359138',
  line: 'rgba(255,255,255,0.85)',
  stand: '#1d2b4a',
  standRoof: '#16223a',
  crowdDot: ['#ffd166', '#ef476f', '#06d6a0', '#f8f9fa', '#ff9f1c', '#a06cd5'],
  shadow: 'rgba(0,0,0,0.35)',
  hud: '#101828',
  hudText: '#ffffff',
  banner: '#101828',
  gold: '#ffd166',
};
