// Every tuning number and colour in one place. The playfield is a
// fixed 1280 by 720 area; the renderer scales it to the window, so no
// rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BEST_KEY = 'gobble-run-best';

export const PLAYER = {
  x: 220,
  width: 64,
  height: 58,
  duckHeight: 34,
  jumpSpeed: 1050,
  gravity: 2600,
  moveSpeed: 320,
};

export const LIVES = 3;

/** Distance in metres the turkey must cover to escape the farm. */
export const GOAL = 1000;

export const STAGES = [
  { from: 0, name: 'The Farmyard', sky: '#f7c873', ground: '#c98f4e', hill: '#e8a95c' },
  { from: 300, name: 'The Barn', sky: '#e8a05c', ground: '#a86b3a', hill: '#c97e4a' },
  { from: 650, name: 'The Kitchen', sky: '#d97b4f', ground: '#8a5a3a', hill: '#b06a42' },
];

export const WORLD = {
  baseSpeed: 380,
  speedPerStage: 55,
  spawnInterval: 1.35,
  minSpawnInterval: 0.7,
  cornInterval: 1.9,
};

export const OBSTACLES = {
  fence: { width: 44, height: 66, points: 1 },
  hay: { width: 76, height: 58, points: 1 },
  oven: { width: 96, height: 118, points: 2 },
  knife: { width: 30, height: 85, points: 2, y: 490 },
};

export const CORN = { size: 26, points: 10, goldenPoints: 25 };

export const PALETTE = {
  turkey: '#8a5230',
  turkeyDark: '#6e3f22',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  head: '#e8dcc8',
  wattle: '#e5534b',
  beak: '#f2a93b',
  farmer: '#3a5a8c',
  farmerSkin: '#e8b98a',
  hat: '#f2d06b',
  knife: '#d7dce3',
  knifeHandle: '#5a3a22',
  oven: '#4a4a52',
  ovenDoor: '#2e2e34',
  hay: '#d9a441',
  fence: '#7a5230',
  corn: '#f2c94c',
  panel: '#2b2118',
  text: '#fff8ec',
  muted: '#e8d9b8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
