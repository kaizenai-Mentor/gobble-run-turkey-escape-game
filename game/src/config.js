// Gobble Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The turkey runs left-to-right; x is fixed, the world scrolls past. */
export const TURKEY = {
  x: 260,
  width: 64,
  height: 58,
  duckHeight: 36,
  jumpVelocity: -880,
  gravity: 2600,
  /** Seconds of grace after a stumble before the next hit can land. */
  stumbleInvulnerable: 1.2,
};

export const LIVES = 3;

/** The farmer starts this far behind the turkey (pixels). Catch him = caught. */
export const FARMER = {
  startGap: 150,
  catchGap: 34,
  /** Farmer speed, pixels/second, relative to the world scroll. */
  chaseSpeed: 100,
  fallBackSpeed: 110,
  /** How close the farmer gets after each stumble. */
  stumbleGain: 62,
};

/** Distance in metres the turkey must cover to escape into the forest. */
export const ESCAPE_DISTANCE = 3000;

/** World scroll speed in pixels/second, rising with each stage. */
export const SPEED = { base: 300, perStage: 55, burst: 170 };

/** Stages of the run: farmyard, then the kitchen approach, then the forest. */
export const STAGES = [
  { name: 'The Farmyard', until: 1000, sky: '#f7c873', hill: '#7da95c', ground: '#a4713e' },
  { name: 'The Kitchen', until: 2000, sky: '#e8a06a', hill: '#8a6f4d', ground: '#6b4a2f' },
  { name: 'The Forest', until: 3000, sky: '#9fc48a', hill: '#3f6b3a', ground: '#5d7a44' },
];

/** Ground obstacles: fence, hay bale, oven, knife rack. */
export const OBSTACLES = {
  fence: { width: 46, height: 58, points: 5 },
  hay: { width: 66, height: 52, points: 5 },
  oven: { width: 92, height: 96, points: 10 },
  rack: { width: 40, height: 70, points: 5 },
};

/** Carving knives the farmer throws: they arc in from the left. */
export const KNIFE = {
  width: 54,
  height: 14,
  speed: 420,
  interval: 2.6,
  intervalJitter: 1.4,
  points: 15,
};

/** Corn kernels: food that scores and slows the farmer a little. */
export const CORN = {
  size: 22,
  points: 10,
  farmerSlow: 18,
  interval: 1.1,
  intervalJitter: 0.9,
};

export const PALETTE = {
  panel: '#2b2118',
  text: '#fff7e8',
  muted: '#e8cfa8',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c'],
  turkeyHead: '#f2e6d0',
  wattle: '#e5534b',
  beak: '#f2a93b',
  farmerShirt: '#4a6fa5',
  farmerHat: '#c9a227',
  farmerSkin: '#e8b98a',
  knifeBlade: '#dfe3e8',
  knifeHandle: '#5a3a1e',
  corn: '#f2c94c',
  ovenBody: '#3d3d46',
  ovenDoor: '#22222a',
  ovenFire: '#ff7a2f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
