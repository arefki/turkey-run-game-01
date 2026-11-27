// Turkey Run — Escape Thanksgiving. Shared tuning for the whole game.
// One place for every number the world, the renderer and the screenshots agree on.
export const CANVAS = { width: 1280, height: 720 };
export const GROUND_Y = 620;
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'turkey-run-best-distance';

// The run: the turkey covers this many metres before the farm gate lets it out.
export const ESCAPE_METRES = 800;
// One metre of the run is this many pixels of scrolling ground.
export const PX_PER_METRE = 50;

export const TURKEY = {
  x: 240,
  width: 56,
  height: 78,
  slideHeight: 30,
  jumpVelocity: -1020,
  gravity: 2350,
  baseSpeed: 340,
  maxSpeed: 560,
  // Speed grows a little as the run goes on, so late game feels faster.
  speedPerMetre: 0.28,
};

// The farmer starts this far behind the turkey (pixels). At CATCH_GAP he grabs it.
export const FARMER = {
  startGap: 300,
  catchGap: 44,
  // How fast the gap closes on its own, pixels per second.
  closeRate: 3.0,
  hitPenalty: 110,
  cornBonus: 8,
  pumpkinBonus: 18,
  featherBonus: 36,
};

export const SCORE = { corn: 10, pumpkin: 25, feather: 50, perMetre: 1 };

// How far apart, in pixels of travel, the next hazard may appear.
export const SPAWN = { minGap: 520, maxGap: 860 };

// Autumn dusk palette, shared by the renderer.
export const COLORS = {
  skyTop: '#2e1d52',
  skyMid: '#a83a63',
  skyLow: '#ff9e4f',
  sun: '#ffd166',
  hillFar: '#5b2a52',
  hillNear: '#3f1f3d',
  barn: '#7a2e2e',
  barnRoof: '#4a1f1f',
  ground: '#6b4423',
  grass: '#7d9b3a',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#c97b2d',
  turkeyGold: '#e8a33d',
  farmerHat: '#e8c33d',
  farmerShirt: '#3a6ea5',
  farmerOveralls: '#2b4d6f',
  oven: '#23232b',
  ovenFire: '#ff7b24',
  knifeBlade: '#d7dee8',
  knifeHandle: '#5a3a22',
  fence: '#8a6a42',
  corn: '#ffd94d',
  pumpkin: '#ff7b24',
  feather: '#ffd166',
  hudText: '#fff3d6',
};
