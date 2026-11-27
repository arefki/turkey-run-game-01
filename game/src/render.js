// Everything Turkey Run paints: the dusk farmyard, the turkey, the farmer on its tail,
// the hazards and treats, and the screens (title, play, paused, caught, escaped).
// The world scrolls past the turkey, which stays near the left third of the screen.
import { CANVAS, COLORS, ESCAPE_METRES, FARMER, GROUND_Y, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function ellipse(context, x, y, radiusX, radiusY, rotation = 0) {
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  context.fill();
}

function heart(context, x, y, size, filled) {
  context.beginPath();
  context.moveTo(x, y + size * 0.9);
  context.bezierCurveTo(x - size * 1.2, y, x - size * 0.6, y - size, x, y - size * 0.3);
  context.bezierCurveTo(x + size * 0.6, y - size, x + size * 1.2, y, x, y + size * 0.9);
  context.closePath();
  if (filled) context.fill();
  else context.stroke();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  function drawSky(state) {
    const gradient = context.createLinearGradient(0, 0, 0, GROUND_Y);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(0.55, COLORS.skyMid);
    gradient.addColorStop(1, COLORS.skyLow);
    context.fillStyle = gradient;
    context.fillRect(0, 0, CANVAS.width, GROUND_Y + 2);
    // Low autumn sun, fixed in the sky.
    context.fillStyle = COLORS.sun;
    ellipse(context, 1060, 150, 58, 58);
    context.fillStyle = 'rgba(255, 209, 102, 0.25)';
    ellipse(context, 1060, 150, 86, 86);
    // Clouds drift slower than the ground (parallax).
    context.fillStyle = 'rgba(255, 230, 200, 0.5)';
    for (let index = 0; index < 4; index += 1) {
      const base = index * 340 + 60;
      const x = ((base - state.distancePx * 0.15) % (CANVAS.width + 260) + CANVAS.width + 260) % (CANVAS.width + 260) - 130;
      const y = 70 + index * 42;
      ellipse(context, x, y, 64, 16);
      ellipse(context, x + 40, y + 6, 48, 13);
    }
  }

  function drawHills(state) {
    context.fillStyle = COLORS.hillFar;
    context.beginPath();
    context.moveTo(0, GROUND_Y);
    for (let x = 0; x <= CANVAS.width; x += 80) {
      const wave = Math.sin((x + state.distancePx * 0.3) / 260) * 34;
      context.lineTo(x, GROUND_Y - 90 + wave);
    }
    context.lineTo(CANVAS.width, GROUND_Y);
    context.closePath();
    context.fill();
    // The barn and the silo sit on the far hill and never move with the run.
    context.fillStyle = COLORS.barn;
    context.fillRect(880, GROUND_Y - 148, 150, 96);
    context.fillStyle = COLORS.barnRoof;
    context.beginPath();
    context.moveTo(868, GROUND_Y - 148);
    context.lineTo(955, GROUND_Y - 196);
    context.lineTo(1042, GROUND_Y - 148);
    context.closePath();
    context.fill();
    context.fillStyle = '#d8cdb4';
    context.fillRect(1052, GROUND_Y - 190, 44, 138);
    context.fillStyle = COLORS.barnRoof;
    ellipse(context, 1074, GROUND_Y - 190, 24, 12);
    context.fillStyle = '#3a1c1c';
    context.fillRect(940, GROUND_Y - 108, 34, 56);
  }

  function drawGround(state) {
    context.fillStyle = COLORS.ground;
    context.fillRect(0, GROUND_Y, CANVAS.width, CANVAS.height - GROUND_Y);
    context.fillStyle = COLORS.grass;
    context.fillRect(0, GROUND_Y, CANVAS.width, 10);
    // Fence posts rush past with the ground; grass tufts too.
    context.fillStyle = COLORS.fence;
    const spacing = 130;
    const offset = -(state.distancePx % spacing);
    for (let x = offset; x < CANVAS.width + spacing; x += spacing) {
      context.fillRect(x, GROUND_Y - 52, 8, 52);
      context.fillRect(x - 58, GROUND_Y - 34, 124, 7);
      context.fillRect(x - 58, GROUND_Y - 18, 124, 7);
    }
    context.strokeStyle = COLORS.grass;
    context.lineWidth = 2;
    for (let index = 0; index < 26; index += 1) {
      const x = ((index * 173 - state.distancePx) % (CANVAS.width + 80) + CANVAS.width + 80) % (CANVAS.width + 80) - 40;
      const y = GROUND_Y + 18 + ((index * 37) % 64);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - 4, y - 9);
      context.moveTo(x + 4, y);
      context.lineTo(x + 8, y - 8);
      context.stroke();
    }
  }

  function drawTurkey(state) {
    const turkey = state.turkey;
    const x = TURKEY.x + TURKEY.width / 2;
    const y = turkey.y + (turkey.sliding ? TURKEY.slideHeight : TURKEY.height);
    const bodyY = turkey.sliding ? y - 16 : y - 40;
    const phase = turkey.runPhase;
    const blink = turkey.invincible > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (blink) context.globalAlpha = 0.35;
    const legSwing = turkey.onGround && !turkey.sliding ? Math.sin(phase) * 12 : 0;

    // Tail fan: five feathers behind the body.
    context.fillStyle = COLORS.turkeyTail;
    for (let index = -2; index <= 2; index += 1) {
      const angle = -0.5 + (index + 2) * 0.28;
      context.save();
      context.translate(x - 26, bodyY - 6);
      context.rotate(angle - Math.PI / 2);
      ellipse(context, 0, -26, 9, 26);
      context.restore();
    }
    context.fillStyle = COLORS.turkeyGold;
    for (let index = -2; index <= 2; index += 1) {
      const angle = -0.5 + (index + 2) * 0.28;
      context.save();
      context.translate(x - 26, bodyY - 6);
      context.rotate(angle - Math.PI / 2);
      ellipse(context, 0, -24, 4, 18);
      context.restore();
    }
    // Legs.
    context.strokeStyle = '#e8a33d';
    context.lineWidth = 5;
    context.lineCap = 'round';
    const legTop = turkey.sliding ? y - 8 : y - 12;
    if (turkey.sliding) {
      context.beginPath();
      context.moveTo(x - 8, legTop);
      context.lineTo(x + 22, y);
      context.moveTo(x + 6, legTop);
      context.lineTo(x + 30, y);
      context.stroke();
    } else {
      context.beginPath();
      context.moveTo(x - 10, legTop);
      context.lineTo(x - 12 + legSwing, y);
      context.moveTo(x + 8, legTop);
      context.lineTo(x + 10 - legSwing, y);
      context.stroke();
    }
    // Body.
    context.fillStyle = COLORS.turkeyBody;
    if (turkey.sliding) ellipse(context, x + 4, bodyY, 40, 16);
    else ellipse(context, x, bodyY, 34, 28);
    // Wing.
    context.fillStyle = COLORS.turkeyWing;
    const wingFlap = turkey.onGround ? Math.sin(phase * 1.4) * 4 : -10;
    ellipse(context, x - 6, bodyY + wingFlap * 0.4, 20, 13, -0.3);
    // Head, beak, wattle, eye.
    const headX = turkey.sliding ? x + 40 : x + 26;
    const headY = turkey.sliding ? bodyY - 6 : bodyY - 34;
    context.fillStyle = COLORS.turkeyBody;
    ellipse(context, headX, headY, 15, 14);
    context.fillStyle = '#ff8c1a';
    context.beginPath();
    context.moveTo(headX + 10, headY - 2);
    context.lineTo(headX + 28, headY + 3);
    context.lineTo(headX + 10, headY + 8);
    context.closePath();
    context.fill();
    context.fillStyle = '#d92b2b';
    ellipse(context, headX + 12, headY + 12, 4, 7);
    context.fillStyle = '#1d1d1d';
    ellipse(context, headX + 6, headY - 4, 2.6, 2.6);
    context.globalAlpha = 1;
  }

  function drawFarmer(state) {
    const farmerX = TURKEY.x - state.gap;
    if (farmerX < -120) return;
    const y = GROUND_Y;
    const phase = state.time * 11;
    const swing = Math.sin(phase) * 14;
    // Legs and arms pump as he runs; he leans forward, reaching for the turkey.
    context.strokeStyle = COLORS.farmerOveralls;
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(farmerX, y - 52);
    context.lineTo(farmerX - 12 + swing, y);
    context.moveTo(farmerX, y - 52);
    context.lineTo(farmerX + 10 - swing, y);
    context.stroke();
    context.strokeStyle = COLORS.farmerShirt;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(farmerX + 4, y - 84);
    context.lineTo(farmerX + 30, y - 66 + swing * 0.4);
    context.moveTo(farmerX + 2, y - 84);
    context.lineTo(farmerX - 16, y - 62 - swing * 0.4);
    context.stroke();
    // Body: shirt and overalls.
    context.fillStyle = COLORS.farmerShirt;
    ellipse(context, farmerX, y - 72, 20, 26);
    context.fillStyle = COLORS.farmerOveralls;
    context.fillRect(farmerX - 18, y - 58, 36, 58);
    // Head and straw hat.
    context.fillStyle = '#e8b98a';
    ellipse(context, farmerX + 4, y - 106, 13, 13);
    context.fillStyle = COLORS.farmerHat;
    ellipse(context, farmerX + 4, y - 114, 24, 6);
    ellipse(context, farmerX + 4, y - 120, 13, 9);
    context.fillStyle = '#1d1d1d';
    ellipse(context, farmerX + 10, y - 108, 2.2, 2.2);
  }

  function drawOven(obstacle, state) {
    const { x, y, width, height } = obstacle;
    context.fillStyle = COLORS.oven;
    context.fillRect(x, y, width, height);
    context.fillStyle = '#3a3a44';
    context.fillRect(x + 10, y + 14, width - 20, 34);
    // Fire glow in the oven mouth, flickering with the clock.
    const flicker = 0.7 + Math.sin(state.time * 9 + x) * 0.3;
    context.fillStyle = `rgba(255, 123, 36, ${0.55 * flicker})`;
    ellipse(context, x + width / 2, y + 62, 26, 12);
    context.fillStyle = COLORS.ovenFire;
    context.beginPath();
    context.moveTo(x + width / 2 - 14, y + 70);
    context.lineTo(x + width / 2 - 4, y + 44);
    context.lineTo(x + width / 2 + 4, y + 62);
    context.lineTo(x + width / 2 + 14, y + 70);
    context.closePath();
    context.fill();
    context.fillStyle = COLORS.oven;
    context.fillRect(x + width - 18, y - 26, 14, 26);
    context.fillStyle = '#101016';
    context.fillRect(x + 14, y + 82, 22, 18);
  }

  function drawFenceObstacle(obstacle) {
    const { x, y, width, height } = obstacle;
    context.fillStyle = COLORS.fence;
    context.fillRect(x - 6, y, 10, height);
    context.fillRect(x + width - 4, y, 10, height);
    context.fillRect(x - 14, y + 16, width + 28, 9);
    context.fillRect(x - 14, y + 44, width + 28, 9);
    context.fillStyle = '#a8845a';
    context.beginPath();
    context.moveTo(x - 1, y);
    context.lineTo(x + 4, y - 12);
    context.lineTo(x + 9, y);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(x + width - 9, y);
    context.lineTo(x + width - 4, y - 12);
    context.lineTo(x + width + 1, y);
    context.closePath();
    context.fill();
  }

  function drawKnife(obstacle) {
    const { x, y, width, height } = obstacle;
    context.save();
    context.translate(x + width / 2, y + height / 2);
    context.rotate(obstacle.spin);
    context.fillStyle = COLORS.knifeBlade;
    context.beginPath();
    context.moveTo(-width / 2 + 18, -height / 2 + 2);
    context.lineTo(width / 2 - 6, -height / 2 + 2);
    context.lineTo(width / 2, 0);
    context.lineTo(width / 2 - 6, height / 2 - 2);
    context.lineTo(-width / 2 + 18, height / 2 - 2);
    context.closePath();
    context.fill();
    context.fillStyle = COLORS.knifeHandle;
    context.fillRect(-width / 2 - 2, -height / 2, 22, height);
    context.fillStyle = 'rgba(255, 255, 255, 0.7)';
    context.fillRect(-width / 2 + 24, -height / 2 + 3, width - 40, 3);
    context.restore();
  }

  function drawLine(obstacle) {
    const { x, y, width, height } = obstacle;
    context.fillStyle = COLORS.fence;
    context.fillRect(x, y, 8, height);
    context.fillRect(x + width - 8, y, 8, height);
    context.strokeStyle = '#e8e0c8';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x + 4, y + 8);
    context.quadraticCurveTo(x + width / 2, y + 30, x + width - 4, y + 8);
    context.stroke();
    // The sheet: white, hanging from the line, its bottom the thing to duck.
    context.fillStyle = '#f4efe2';
    context.beginPath();
    context.moveTo(x + width * 0.3, y + 18);
    context.lineTo(x + width * 0.7, y + 18);
    context.lineTo(x + width * 0.68, y + 96);
    context.quadraticCurveTo(x + width * 0.5, y + 104, x + width * 0.32, y + 96);
    context.closePath();
    context.fill();
    context.fillStyle = '#d94f4f';
    context.fillRect(x + width * 0.3, y + 18, width * 0.4, 6);
  }

  function drawPickups(state) {
    for (const pickup of state.pickups) {
      if (pickup.taken) continue;
      const bob = Math.sin(state.time * 4 + pickup.x * 0.05) * 3;
      const cx = pickup.x + pickup.width / 2;
      const cy = pickup.y + pickup.height / 2 + bob;
      if (pickup.kind === 'corn') {
        context.fillStyle = '#4d7a2e';
        context.beginPath();
        context.moveTo(cx - 12, cy + 10);
        context.lineTo(cx - 18, cy - 12);
        context.lineTo(cx - 6, cy + 6);
        context.closePath();
        context.fill();
        context.beginPath();
        context.moveTo(cx + 12, cy + 10);
        context.lineTo(cx + 18, cy - 12);
        context.lineTo(cx + 6, cy + 6);
        context.closePath();
        context.fill();
        context.fillStyle = COLORS.corn;
        ellipse(context, cx, cy, 10, 13);
        context.fillStyle = '#e8b13d';
        for (let row = -1; row <= 1; row += 1) {
          ellipse(context, cx - 5, cy + row * 7, 2, 2);
          ellipse(context, cx + 5, cy + row * 7, 2, 2);
        }
      } else if (pickup.kind === 'pumpkin') {
        context.fillStyle = COLORS.pumpkin;
        ellipse(context, cx, cy, 17, 15);
        context.strokeStyle = '#c85a12';
        context.lineWidth = 2;
        context.beginPath();
        context.ellipse(cx, cy, 9, 15, 0, 0, Math.PI * 2);
        context.stroke();
        context.fillStyle = '#4d7a2e';
        context.fillRect(cx - 2, cy - 20, 5, 8);
      } else {
        context.fillStyle = COLORS.feather;
        context.save();
        context.translate(cx, cy);
        context.rotate(-0.6 + Math.sin(state.time * 3) * 0.15);
        ellipse(context, 0, 0, 6, 15);
        context.restore();
        context.strokeStyle = '#b8860b';
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(cx - 8, cy + 12);
        context.lineTo(cx + 8, cy - 12);
        context.stroke();
      }
    }
  }

  function drawParticles(state) {
    for (const particle of state.particles) {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      ellipse(context, particle.x, particle.y, particle.size, particle.size);
    }
    context.globalAlpha = 1;
  }

  function drawHud(state, best) {
    context.textBaseline = 'top';
    // Score, top left.
    context.fillStyle = COLORS.hudText;
    context.font = 'bold 26px Arial, sans-serif';
    context.textAlign = 'left';
    context.fillText(`SCORE ${Math.floor(state.score)}`, 24, 18);
    context.font = 'bold 16px Arial, sans-serif';
    context.fillStyle = 'rgba(255, 243, 214, 0.75)';
    context.fillText(`BEST ${Math.floor(best)} m`, 24, 50);
    // Distance and the road to the farm gate, top centre.
    const progress = Math.min(1, state.distanceM / ESCAPE_METRES);
    const barX = CANVAS.width / 2 - 180;
    context.fillStyle = 'rgba(0, 0, 0, 0.45)';
    context.fillRect(barX - 6, 16, 372, 44);
    context.fillStyle = COLORS.hudText;
    context.font = 'bold 20px Arial, sans-serif';
    context.textAlign = 'center';
    context.fillText(`${Math.floor(state.distanceM)} m / ${ESCAPE_METRES} m`, CANVAS.width / 2, 22);
    context.fillStyle = 'rgba(255, 255, 255, 0.25)';
    context.fillRect(barX, 48, 360, 8);
    context.fillStyle = COLORS.feather;
    context.fillRect(barX, 48, 360 * progress, 8);
    // Lives as hearts, top right.
    context.fillStyle = '#ff5a5a';
    context.strokeStyle = '#ff5a5a';
    context.lineWidth = 2;
    for (let index = 0; index < 3; index += 1) {
      heart(context, CANVAS.width - 40 - index * 40, 24, 11, index < state.lives);
    }
    // Early hint, while the player learns the keys.
    if (state.time < 6 && state.over === null) {
      context.fillStyle = 'rgba(255, 243, 214, 0.9)';
      context.font = 'bold 18px Arial, sans-serif';
      context.textAlign = 'center';
      context.fillText('SPACE jump  ·  ↓ slide  ·  P pause', CANVAS.width / 2, CANVAS.height - 34);
    }
  }

  function panel(width, height) {
    const x = (CANVAS.width - width) / 2;
    const y = (CANVAS.height - height) / 2 - 20;
    context.fillStyle = 'rgba(20, 12, 32, 0.88)';
    context.fillRect(x, y, width, height);
    context.strokeStyle = COLORS.feather;
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);
    return { x, y };
  }

  function drawTitle(state, best) {
    context.fillStyle = 'rgba(30, 16, 48, 0.45)';
    context.fillRect(0, 0, CANVAS.width, CANVAS.height);
    context.textAlign = 'center';
    context.fillStyle = COLORS.hudText;
    context.font = 'bold 84px Arial, sans-serif';
    context.fillText('TURKEY RUN', CANVAS.width / 2, 130);
    context.fillStyle = COLORS.feather;
    context.font = 'bold 30px Arial, sans-serif';
    context.fillText('ESCAPE THANKSGIVING', CANVAS.width / 2, 224);
    context.fillStyle = COLORS.hudText;
    context.font = '20px Arial, sans-serif';
    context.fillText('The farmer is behind you. The oven is ahead of you. Run.', CANVAS.width / 2, 276);
    context.font = 'bold 26px Arial, sans-serif';
    const pulse = 0.75 + Math.sin(state.time * 3) * 0.25;
    context.globalAlpha = pulse;
    context.fillText('Press SPACE or click to run', CANVAS.width / 2, 340);
    context.globalAlpha = 1;
    context.font = '18px Arial, sans-serif';
    context.fillStyle = 'rgba(255, 243, 214, 0.85)';
    context.fillText('SPACE / ↑ jump   ·   ↓ slide under the washing line   ·   P pause   ·   M sound', CANVAS.width / 2, 392);
    context.fillText('Corn +10   ·   Pumpkin +25   ·   Golden feather +50   ·   Reach 800 m to escape', CANVAS.width / 2, 422);
    if (best > 0) {
      context.fillStyle = COLORS.feather;
      context.font = 'bold 20px Arial, sans-serif';
      context.fillText(`Best run: ${Math.floor(best)} m`, CANVAS.width / 2, 462);
    }
  }

  function drawOver(state, best) {
    const escaped = state.over === 'escaped';
    drawHud(state, best);
    const { x, y } = panel(560, 330);
    context.textAlign = 'center';
    context.fillStyle = escaped ? COLORS.feather : '#ff6b5e';
    context.font = 'bold 64px Arial, sans-serif';
    context.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS.width / 2, y + 28);
    context.fillStyle = COLORS.hudText;
    context.font = '22px Arial, sans-serif';
    context.fillText(
      escaped
        ? 'You slipped past the farm gate. No Thanksgiving dinner for you!'
        : 'The farmer grabbed you by the tail feathers…',
      CANVAS.width / 2,
      y + 112,
    );
    context.font = 'bold 24px Arial, sans-serif';
    context.fillText(`Score ${Math.floor(state.score)}   ·   Distance ${Math.floor(state.distanceM)} m`, CANVAS.width / 2, y + 168);
    context.font = '20px Arial, sans-serif';
    context.fillStyle = 'rgba(255, 243, 214, 0.85)';
    context.fillText(`Best distance: ${Math.floor(Math.max(best, state.distanceM))} m`, CANVAS.width / 2, y + 206);
    const pulse = 0.75 + Math.sin(state.time * 3) * 0.25;
    context.globalAlpha = pulse;
    context.font = 'bold 24px Arial, sans-serif';
    context.fillStyle = COLORS.hudText;
    context.fillText('Press R or click to run again', CANVAS.width / 2, y + 252);
    context.globalAlpha = 1;
  }

  function draw(state, screen, best) {
    drawSky(state);
    drawHills(state);
    drawGround(state);
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === 'oven') drawOven(obstacle, state);
      else if (obstacle.kind === 'fence') drawFenceObstacle(obstacle);
      else if (obstacle.kind === 'knife') drawKnife(obstacle);
      else drawLine(obstacle);
    }
    drawPickups(state);
    drawFarmer(state);
    drawTurkey(state);
    drawParticles(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_PAUSED) {
      context.fillStyle = 'rgba(20, 12, 32, 0.6)';
      context.fillRect(0, 0, CANVAS.width, CANVAS.height);
      context.fillStyle = COLORS.hudText;
      context.font = 'bold 56px Arial, sans-serif';
      context.textAlign = 'center';
      context.fillText('PAUSED', CANVAS.width / 2, CANVAS.height / 2 - 40);
      context.font = '22px Arial, sans-serif';
      context.fillText('Press P to keep running', CANVAS.width / 2, CANVAS.height / 2 + 30);
    }
    if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
