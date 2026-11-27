// The screenshot scenes behind ?shot=start|play|danger|caught|escaped. Each one plays
// the real rules forward from a fresh world for a fixed stretch, steered by a simple
// autopilot (jump the hazard in front, slide under a washing line), so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 17;
const DANGER_SECONDS = 12;
const END_LIMIT_SECONDS = 240;
const SAMPLE = 1 / 30;
/**
 * Jump windows, in seconds before the turkey reaches a hazard. The jump rises for
 * 0.43 s and lands after 0.87 s, and a hazard stays under the turkey while it passes
 * (its width plus the turkey's), so a tall oven must be jumped late (0.23 s) and a
 * low knife may be jumped at the same moment; jumping at 0.85 s lands on the hazard.
 */
const JUMP_HORIZON = { oven: 0.23, fence: 0.3, knife: 0.23 };
const SLIDE_HORIZON = 0.35;
/** A hurried pilot that jumps too late (0.75 s) and lands on the hazard instead. */
const HORIZON_BAD = 0.75;

function nearestHazard(state) {
  let nearest = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < 180 || obstacle.hit) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  return nearest;
}

/** Jump when a jumpable hazard is close, slide when a washing line is close. */
function autopilot(state, bad) {
  const turkey = state.turkey;
  const hazard = nearestHazard(state);
  if (hazard === null) return { jump: false, slide: false };
  const distance = hazard.x - (240 + 56);
  const timeToReach = distance / Math.max(120, state.speed);
  if (hazard.kind === 'line') {
    const horizon = bad ? HORIZON_BAD : SLIDE_HORIZON;
    return { jump: false, slide: timeToReach < horizon && turkey.onGround };
  }
  const horizon = bad ? HORIZON_BAD : JUMP_HORIZON[hazard.kind];
  return { jump: timeToReach < horizon && turkey.onGround, slide: false };
}

/**
 * Set `world` to the named scene (start, play, danger, caught or escaped; any other
 * name is start) and return the screen to draw over it and the best distance to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'danger' && name !== 'caught' && name !== 'escaped') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { jump: false, slide: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state, false), false) & EVENT_OVER) break;
    }
    return { screen: world.state.over === null ? SCREEN_PLAY : SCREEN_OVER, best: world.state.distanceM };
  }
  if (name === 'danger') {
    // The farmer starts almost on the turkey, so the frame is the chase at its
    // closest: the pilot plays well and the gap stays small for the whole scene.
    world.state.gap = 130;
    for (let index = 0; index < DANGER_SECONDS / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state, false), false) & EVENT_OVER) break;
    }
    return { screen: world.state.over === null ? SCREEN_PLAY : SCREEN_OVER, best: world.state.distanceM };
  }
  // Caught: a hurried pilot that jumps too late and lands on the hazards.
  // Escaped: a careful pilot that plays all the way to the farm gate.
  const bad = name !== 'escaped';
  for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, bad), false) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.distanceM };
}
