// The world of Turkey Run: one turkey, one farmer behind it, and a farmyard full of
// ovens, fences, carving knives and washing lines to get past. The turkey runs on its
// own; the player only jumps and slides. The farmer closes in the whole time, so the
// run is a race: reach the farm gate at ESCAPE_METRES, or get caught.
//
// The world advances in fixed STEP slices. step() answers with an event bitmask the
// loop turns into sounds and screen changes. A run is deterministic for one seed.
import {
  CANVAS,
  COLORS,
  ESCAPE_METRES,
  FARMER,
  GROUND_Y,
  LIVES,
  PX_PER_METRE,
  SCORE,
  SPAWN,
  STEP,
  TURKEY,
} from './config.js';
import { createRandom } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_ESCAPED = 8;

const OBSTACLES = {
  oven: { width: 84, height: 96, weight: 30 },
  fence: { width: 36, height: 84, weight: 25 },
  knife: { width: 84, height: 30, weight: 25 },
  line: { width: 120, height: 130, weight: 20 },
};
const PICKUPS = {
  corn: { width: 28, height: 28, value: SCORE.corn, gapBonus: FARMER.cornBonus },
  pumpkin: { width: 36, height: 36, value: SCORE.pumpkin, gapBonus: FARMER.pumpkinBonus },
  feather: { width: 30, height: 30, value: SCORE.feather, gapBonus: FARMER.featherBonus },
};

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(seed) {
  const state = {};
  let random = createRandom(seed);

  function freshState() {
    return {
      time: 0,
      distancePx: 0,
      distanceM: 0,
      score: 0,
      lives: LIVES,
      gap: FARMER.startGap,
      speed: TURKEY.baseSpeed,
      turkey: {
        y: GROUND_Y - TURKEY.height,
        vy: 0,
        onGround: true,
        sliding: false,
        slideTime: 0,
        invincible: 0,
        runPhase: 0,
      },
      obstacles: [],
      pickups: [],
      particles: [],
      spawnIn: 420,
      dustIn: 0,
      lastPickup: null,
      over: null,
    };
  }

  function reset() {
    random = createRandom(seed);
    Object.assign(state, freshState());
  }

  function turkeyBox() {
    const turkey = state.turkey;
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: TURKEY.x, y: turkey.y, width: TURKEY.width, height };
  }

  function addDust() {
    state.particles.push({
      x: TURKEY.x + 8,
      y: GROUND_Y - 2,
      vx: -state.speed * 0.3,
      vy: -random.range(20, 60),
      life: 0.5,
      maxLife: 0.5,
      size: random.range(3, 6),
      color: '#c9a06a',
    });
  }

  function addBurst(x, y, color, count) {
    for (let index = 0; index < count; index += 1) {
      state.particles.push({
        x,
        y,
        vx: random.range(-160, 160),
        vy: random.range(-260, -40),
        life: random.range(0.4, 0.8),
        maxLife: 0.8,
        size: random.range(3, 7),
        color,
      });
    }
  }

  function spawnPattern() {
    const roll = random.next();
    const kinds = Object.keys(OBSTACLES);
    let total = 0;
    for (const kind of kinds) total += OBSTACLES[kind].weight;
    let pick = random.next() * total;
    let kind = 'fence';
    for (const candidate of kinds) {
      pick -= OBSTACLES[candidate].weight;
      if (pick <= 0) {
        kind = candidate;
        break;
      }
    }
    const def = OBSTACLES[kind];
    const x = CANVAS.width + random.range(40, 160);
    state.obstacles.push({
      kind,
      x,
      y: GROUND_Y - def.height,
      width: def.width,
      height: def.height,
      spin: 0,
      hit: false,
    });
    // A treat on the way to the hazard: corn in a little arc, or one prize above it.
    if (roll < 0.35) {
      for (let index = 0; index < 3; index += 1) {
        state.pickups.push({
          kind: 'corn',
          x: x - 260 + index * 52,
          y: GROUND_Y - 120 - Math.sin((index / 2) * Math.PI) * 46,
          width: PICKUPS.corn.width,
          height: PICKUPS.corn.height,
          taken: false,
        });
      }
    } else if (roll < 0.5) {
      const prize = random.next() < 0.7 ? 'pumpkin' : 'feather';
      state.pickups.push({
        kind: prize,
        x: x - 60,
        y: GROUND_Y - 190,
        width: PICKUPS[prize].width,
        height: PICKUPS[prize].height,
        taken: false,
      });
    }
    state.spawnIn = random.range(SPAWN.minGap, SPAWN.maxGap);
  }

  function hitObstacle(obstacle) {
    const turkey = state.turkey;
    state.lives -= 1;
    state.gap -= FARMER.hitPenalty;
    turkey.invincible = 1.2;
    turkey.vy = -260;
    turkey.onGround = false;
    addBurst(TURKEY.x + TURKEY.width / 2, turkey.y + 20, COLORS.turkeyGold, 14);
    obstacle.hit = true;
    if (state.lives <= 0 || state.gap <= FARMER.catchGap) {
      state.over = 'caught';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function step(dt, input, attract) {
    if (state.over !== null) return 0;
    let events = 0;
    state.time += dt;
    const turkey = state.turkey;

    if (attract) {
      // Title screen: the turkey jogs in place and the farm scrolls by. Nothing
      // can hurt it and nothing is collected.
      state.distancePx += TURKEY.baseSpeed * 0.45 * dt;
      turkey.runPhase += dt * 9;
      state.dustIn -= dt;
      if (state.dustIn <= 0) {
        addDust();
        state.dustIn = 0.18;
      }
    } else {
      state.speed = Math.min(
        TURKEY.maxSpeed,
        TURKEY.baseSpeed + state.distanceM * TURKEY.speedPerMetre,
      );
      state.distancePx += state.speed * dt;
      state.distanceM = state.distancePx / PX_PER_METRE;
      state.score += state.speed * dt * 0.02;
      state.gap -= FARMER.closeRate * dt;

      if (state.gap <= FARMER.catchGap) {
        state.over = 'caught';
        return EVENT_OVER;
      }
      if (state.distanceM >= ESCAPE_METRES) {
        state.over = 'escaped';
        return EVENT_OVER | EVENT_ESCAPED;
      }

      // Jump: only from the ground, and it cancels a slide.
      if (input.jump && turkey.onGround) {
        turkey.vy = TURKEY.jumpVelocity;
        turkey.onGround = false;
        turkey.sliding = false;
        turkey.slideTime = 0;
      }
      // Slide: only on the ground; it lasts while the key is held, up to a cap.
      if (input.slide && turkey.onGround) {
        turkey.sliding = true;
        turkey.slideTime += dt;
        if (turkey.slideTime > 0.9) turkey.sliding = false;
      } else if (turkey.onGround) {
        turkey.sliding = false;
        turkey.slideTime = 0;
      }
    }

    // Gravity and the ground.
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - height) {
      turkey.y = GROUND_Y - height;
      turkey.vy = 0;
      turkey.onGround = true;
    } else {
      turkey.onGround = false;
    }
    if (turkey.onGround) turkey.runPhase += dt * (state.speed / 28);
    if (turkey.invincible > 0) turkey.invincible -= dt;

    if (!attract) {
      state.spawnIn -= state.speed * dt;
      if (state.spawnIn <= 0) spawnPattern();

      const box = turkeyBox();
      for (const obstacle of state.obstacles) {
        obstacle.x -= state.speed * dt;
        if (obstacle.kind === 'knife') obstacle.spin += dt * 9;
        if (obstacle.hit || turkey.invincible > 0) continue;
        // The washing line only blocks the sheet: a sliding turkey ducks under it.
        const hitBox =
          obstacle.kind === 'line'
            ? { x: obstacle.x, y: GROUND_Y - 96, width: obstacle.width, height: 62 }
            : obstacle;
        if (overlaps(box, hitBox)) events |= hitObstacle(obstacle);
      }
      for (const pickup of state.pickups) {
        pickup.x -= state.speed * dt;
        if (pickup.taken) continue;
        if (overlaps(box, pickup)) {
          pickup.taken = true;
          const def = PICKUPS[pickup.kind];
          state.score += def.value;
          state.lastPickup = pickup.kind;
          state.gap = Math.min(FARMER.startGap, state.gap + def.gapBonus);
          addBurst(pickup.x + 14, pickup.y + 14, COLORS.feather, 6);
          events |= EVENT_PICKUP;
        }
      }
      state.obstacles = state.obstacles.filter((o) => o.x > -200);
      state.pickups = state.pickups.filter((p) => p.x > -120 && !p.taken);

      state.dustIn -= dt;
      if (state.dustIn <= 0 && turkey.onGround) {
        addDust();
        state.dustIn = 0.14;
      }
    }

    for (const particle of state.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 500 * dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    return events;
  }

  reset();
  return { state, step, reset };
}
