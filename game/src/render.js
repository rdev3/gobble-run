// Everything the player sees, drawn on one canvas with plain shapes:
// the farmyard, the barn and the kitchen, the turkey, the farmer, the
// obstacles, the corn, and the title, play, pause and end screens.
// The playfield is a fixed 1280 by 720 area, scaled to the window.

import { FIELD, GOAL, LIVES, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawTurkey(ctx, x, y, width, height, phase, ducking, invulnerable, escaped) {
  ctx.save();
  if (invulnerable > 0 && Math.floor(invulnerable * 10) % 2 === 0) ctx.globalAlpha = 0.4;
  const legSwing = Math.sin(phase) * 8;
  // Tail feathers, fanned out behind the body.
  ctx.save();
  ctx.translate(x + 8, y + height * 0.45);
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
    ctx.beginPath();
    ctx.ellipse(-26, 0, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // Body.
  ctx.fillStyle = PALETTE.turkey;
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + height * 0.55, width * 0.42, height * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + height * 0.62, width * 0.3, height * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  const headX = x + width * 0.78;
  const headY = ducking ? y + height * 0.28 : y + height * 0.08;
  ctx.fillStyle = PALETTE.turkey;
  ctx.fillRect(headX - 6, headY, 12, height * 0.4);
  ctx.fillStyle = PALETTE.head;
  ctx.beginPath();
  ctx.arc(headX + 4, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak and wattle.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(headX + 14, headY - 2);
  ctx.lineTo(headX + 26, headY + 3);
  ctx.lineTo(headX + 14, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(headX + 12, headY + 12, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(headX + 8, headY - 3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs, running.
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + width * 0.4, y + height * 0.92);
  ctx.lineTo(x + width * 0.4 + legSwing, y + height + 8);
  ctx.moveTo(x + width * 0.62, y + height * 0.92);
  ctx.lineTo(x + width * 0.62 - legSwing, y + height + 8);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, x, groundY, phase) {
  const legSwing = Math.sin(phase) * 10;
  ctx.save();
  // Legs.
  ctx.strokeStyle = '#2e3a4a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 20, groundY - 52);
  ctx.lineTo(x + 20 + legSwing, groundY);
  ctx.moveTo(x + 38, groundY - 52);
  ctx.lineTo(x + 38 - legSwing, groundY);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = PALETTE.farmer;
  ctx.fillRect(x + 8, groundY - 96, 44, 48);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + 8, groundY - 96, 44, 12);
  // Arms and pitchfork.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 48, groundY - 84);
  ctx.lineTo(x + 66, groundY - 60);
  ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 62, groundY - 110);
  ctx.lineTo(x + 72, groundY - 20);
  ctx.stroke();
  ctx.strokeStyle = '#d7dce3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 62, groundY - 110);
  ctx.lineTo(x + 56, groundY - 128);
  ctx.moveTo(x + 62, groundY - 110);
  ctx.lineTo(x + 62, groundY - 130);
  ctx.moveTo(x + 62, groundY - 110);
  ctx.lineTo(x + 68, groundY - 128);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(x + 30, groundY - 112, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hat;
  ctx.beginPath();
  ctx.ellipse(x + 30, groundY - 122, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 18, groundY - 138, 24, 16);
  ctx.restore();
}

function drawObstacle(ctx, o) {
  if (o.kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(o.x, o.y + 8, o.width, 10);
    ctx.fillRect(o.x, o.y + 34, o.width, 10);
    ctx.fillRect(o.x + 4, o.y, 8, o.height);
    ctx.fillRect(o.x + o.width - 12, o.y, 8, o.height);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y + o.height / 2, o.height / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y + o.height / 2, o.height / 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.kind === 'oven') {
    ctx.fillStyle = PALETTE.oven;
    ctx.fillRect(o.x, o.y, o.width, o.height);
    ctx.fillStyle = PALETTE.ovenDoor;
    ctx.fillRect(o.x + 12, o.y + 22, o.width - 24, o.height - 44);
    ctx.fillStyle = '#e5534b';
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y + o.height / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d06b';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('HOT', o.x + o.width / 2, o.y + 16);
  } else if (o.kind === 'knife') {
    // Hanging from a rope, swinging at head height: duck under it.
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + o.width / 2, 0);
    ctx.lineTo(o.x + o.width / 2, o.y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(o.x + 4, o.y);
    ctx.lineTo(o.x + o.width - 4, o.y);
    ctx.lineTo(o.x + o.width / 2, o.y + o.height - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(o.x, o.y + o.height - 18, o.width, 18);
  }
}

function drawCorn(ctx, c) {
  ctx.save();
  ctx.translate(c.x + c.size / 2, c.y + c.size / 2);
  ctx.rotate(-0.4);
  ctx.fillStyle = c.golden ? '#ffd94d' : PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, c.size * 0.32, c.size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f1a';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -c.size * 0.4);
    ctx.lineTo(i * 6, c.size * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.ellipse(0, -c.size * 0.6, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = FIELD.width * scale;
    canvas.height = FIELD.height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();

  function drawBackground(state) {
    const stage = state.stage;
    ctx.fillStyle = stage.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 90, 44, 0, Math.PI * 2);
    ctx.fill();
    // Hills, scrolling with distance.
    ctx.fillStyle = stage.hill;
    const offset = (state.distance * 6) % 320;
    for (let i = -1; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 320 - offset + 160, FIELD.groundY + 40, 180, Math.PI, 0);
      ctx.fill();
    }
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = '#7a5a30';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
    // Stage scenery: barn silhouettes, then kitchen windows.
    if (stage.name === 'The Barn') {
      ctx.fillStyle = '#8a3a2a';
      ctx.fillRect(880, 420, 180, 200);
      ctx.beginPath();
      ctx.moveTo(860, 420);
      ctx.lineTo(970, 340);
      ctx.lineTo(1080, 420);
      ctx.closePath();
      ctx.fill();
    } else if (stage.name === 'The Kitchen') {
      ctx.fillStyle = '#5a3a52';
      ctx.fillRect(860, 380, 260, 240);
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(890, 420, 60, 60);
      ctx.fillRect(1000, 420, 60, 60);
    }
    // Distance markers: a fence post every 100 metres.
    const mark = Math.floor(state.distance / 100);
    ctx.fillStyle = '#7a5230';
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${mark * 100} m`, 24, FIELD.groundY + 60);
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(43, 33, 24, 0.85)';
    ctx.fillRect(0, 0, FIELD.width, 56);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`Score ${state.score}`, 20, 36);
    ctx.fillText(`Distance ${Math.floor(state.distance)} / ${GOAL} m`, 240, 36);
    ctx.fillText(state.stage.name, 560, 36);
    ctx.textAlign = 'right';
    ctx.fillText(`Best ${best}`, FIELD.width - 20, 36);
    // Lives as hearts.
    ctx.textAlign = 'left';
    let hearts = '';
    for (let i = 0; i < LIVES; i += 1) hearts += i < state.lives ? '♥ ' : '♡ ';
    ctx.fillStyle = '#ff8a7a';
    ctx.fillText(hearts, 820, 36);
    // Progress bar to escape.
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(20, 64, FIELD.width - 40, 8);
    ctx.fillStyle = '#7ac74f';
    ctx.fillRect(20, 64, (FIELD.width - 40) * Math.min(1, state.distance / GOAL), 8);
  }

  function drawPanel(title, lines, hint) {
    ctx.fillStyle = 'rgba(43, 33, 24, 0.88)';
    ctx.fillRect(240, 150, 800, 420);
    ctx.strokeStyle = PALETTE.corn;
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 150, 800, 420);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 52px ${FONT}`;
    ctx.fillText(title, 640, 240);
    ctx.font = `22px ${FONT}`;
    let y = 300;
    for (const line of lines) {
      ctx.fillText(line, 640, y);
      y += 36;
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `18px ${FONT}`;
    ctx.fillText(hint, 640, 520);
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawBackground(state);
    for (const c of state.corns) if (!c.taken) drawCorn(ctx, c);
    for (const o of state.obstacles) drawObstacle(ctx, o);
    drawFarmer(ctx, state.farmer.x, FIELD.groundY, state.time * 10);
    const t = state.turkey;
    const height = t.ducking ? 34 : 58;
    drawTurkey(ctx, t.x, t.y + (58 - height), t.width, height, t.runPhase, t.ducking, state.invulnerable, state.escaped);
    drawHud(state, best);
    if (screen === SCREEN_TITLE) {
      drawPanel('GOBBLE RUN', [
        'Thanksgiving is coming, and you are the dinner.',
        'Run 1000 metres from the farmyard to the far fence.',
        'Jump the fences, hay bales and ovens. Duck under the swinging knives.',
        'Grab the corn. Three hits and the farmer catches you.',
      ], 'Space, Up or click to jump. Down to duck. P to pause. Press Space to start.');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['The turkey waits, the farmer waits too.'], 'Press P or Space to keep running.');
    } else if (screen === SCREEN_OVER) {
      if (state.escaped) {
        drawPanel('ESCAPED!', [
          `You made it ${Math.floor(state.distance)} metres, past the ovens and the knives.`,
          `Final score ${state.score}. Best ${best}.`,
          'Thanksgiving dinner will have to wait.',
        ], 'Press Space or click to run again.');
      } else {
        drawPanel('CAUGHT!', [
          'The farmer got you. The oven was already hot.',
          `You ran ${Math.floor(state.distance)} metres. Score ${state.score}. Best ${best}.`,
        ], 'Press Space or click to try again.');
      }
    }
  }

  return { draw };
}
